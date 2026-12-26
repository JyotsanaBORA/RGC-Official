import { NextResponse } from 'next/server';
import { connectDB } from '../../../lib/mongodb';
import Order from '../../../models/Order';
import { getISTTimestamp } from '../../../lib/date';

/**
 * POST /api/lead-draft
 * Captures in-progress form leads when users enter contact details (email or phone).
 * If the user later completes payment, this draft is promoted to a live order.
 * If the user abandons the form, this lead remains available in the Admin Panel for CRM outreach.
 */
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const customerPhone = String(body.phone || body.customerPhone || '').trim();
    const customerEmail = String(body.email || body.customerEmail || '').trim().toLowerCase();
    const customerName = String(body.name || body.customerName || '').trim();
    const customerCompany = String(body.company || body.customerCompany || '').trim();
    const customerGst = String(body.gstNumber || body.customerGst || '').toUpperCase().trim();
    const service = body.service || 'Strategic Business Consultancy';
    const selectedPackage = body.selectedPackage || body.package || 'Consultation';
    const packageId = body.packageId || '';
    // 0 is a real price (free ad callbacks), so only fall back to ₹99 when no price was sent
    const hasValue = (v) => v !== undefined && v !== null && v !== '' && !Number.isNaN(Number(v));
    const packagePrice = hasValue(body.packagePrice) ? Number(body.packagePrice) : 99;
    const interestedPlan = String(body.interestedPlan || body.notes?.interested_plan || '').slice(0, 120);
    const amountInPaise = hasValue(body.amount) ? Number(body.amount) : packagePrice * 100;
    const amountInRupees = Math.round(amountInPaise / 100);

    const hasValidPhone = customerPhone.replace(/\D/g, '').length >= 7;
    const hasValidEmail = customerEmail.includes('@') && customerEmail.includes('.');

    // Require at least a valid contact identifier (phone or email)
    if (!hasValidPhone && !hasValidEmail) {
      return NextResponse.json(
        { error: 'Contact phone or email is required to capture lead draft.' },
        { status: 400 }
      );
    }

    const db = await connectDB();
    if (!db) {
      return NextResponse.json({ error: 'Database connection unavailable' }, { status: 503 });
    }

    // Capture traffic source & marketing attribution
    const attr = body.attribution || {};
    const attributionData = {
      source: attr.source || body.notes?.utm_source || 'direct',
      medium: attr.medium || body.notes?.utm_medium || 'none',
      campaign: attr.campaign || body.notes?.utm_campaign || 'none',
      content: attr.content || body.notes?.utm_content || '',
      term: attr.term || body.notes?.utm_term || '',
      fbclid: attr.fbclid || body.notes?.fbclid || '',
      gclid: attr.gclid || body.notes?.gclid || '',
      landingPage: attr.landingPage || body.notes?.landing_page || '/',
      referrer: attr.referrer || '',
    };

    const now = new Date();
    const updatePayload = {
      email: customerEmail,
      customerName,
      customerEmail,
      customerPhone,
      customerCompany,
      customerGst,
      gstNumber: customerGst,
      selectedPackage,
      packageId,
      packagePrice,
      interestedPlan,
      amount: amountInPaise,
      amountInRupees,
      currency: 'INR',
      service,
      customer: {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
        company: customerCompany,
        gstNumber: customerGst,
      },
      notes: {
        ...(body.notes || {}),
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        company: customerCompany,
        gst_number: customerGst,
        selected_package: selectedPackage,
        interested_plan: interestedPlan,
        lead_stage: body.notes?.lead_stage || 'abandoned_in_form',
      },
      attribution: attributionData,
      status: 'abandoned',
      failureReason: body.failureReason || 'Left in form before initiating payment',
    };

    const rawLeadId = String(body.leadId || '').trim();
    const isCallbackStage = (stage) =>
      stage === 'ad_callback_submitted' || stage === 'homepage_callback_submitted';

    // 1. Check existing record by client leadId (never downgrade an active/paid order or overwrite a submitted callback)
    if (rawLeadId) {
      const existingById = await Order.findOne({ orderId: rawLeadId }).select('_id orderId status notes.lead_stage').lean();
      if (existingById) {
        const isAlreadySubmitted = isCallbackStage(existingById.notes?.lead_stage);
        if (existingById.status === 'abandoned' && !isAlreadySubmitted) {
          await Order.updateOne({ _id: existingById._id, status: 'abandoned' }, { $set: updatePayload });
          return NextResponse.json({
            success: true,
            leadId: existingById.orderId,
            message: 'Draft lead updated',
          });
        }
        // Same visitor submitting the callback form again (double-click, re-submit): refresh their details, no duplicate lead
        if (isAlreadySubmitted && isCallbackStage(body.notes?.lead_stage)) {
          await Order.updateOne({ _id: existingById._id, status: 'abandoned' }, { $set: updatePayload });
          return NextResponse.json({
            success: true,
            leadId: existingById.orderId,
            message: 'Callback request updated',
          });
        }
        if (!isAlreadySubmitted || !isCallbackStage(body.notes?.lead_stage)) {
          return NextResponse.json({
            success: true,
            leadId: existingById.orderId,
            message: 'Already processed',
          });
        }
      }
    }

    // 2. Fallback deduplication: reuse recent in-progress draft matching email/phone for the SAME service
    // Never overwrite already-submitted callbacks or leads from a different landing page/service.
    const contactConditions = [];
    if (hasValidEmail) contactConditions.push({ customerEmail });
    if (hasValidPhone) contactConditions.push({ customerPhone });

    if (contactConditions.length > 0) {
      const draftScopeFilter = {
        status: 'abandoned',
        service,
        'notes.lead_stage': { $nin: ['ad_callback_submitted', 'homepage_callback_submitted'] },
        $or: contactConditions,
      };
      if (body.notes?.service_slug) {
        draftScopeFilter['notes.service_slug'] = body.notes.service_slug;
      }

      const existingContactDraft = await Order.findOne(draftScopeFilter)
        .sort({ createdAt: -1 })
        .select('_id orderId')
        .lean();

      if (existingContactDraft) {
        await Order.updateOne({ _id: existingContactDraft._id, status: 'abandoned' }, { $set: updatePayload });
        return NextResponse.json({
          success: true,
          leadId: existingContactDraft.orderId,
          message: 'Draft lead updated',
        });
      }
    }

    // 3. Atomic upsert for new abandoned lead session
    const shouldMintFreshId =
      !rawLeadId ||
      !/^lead_[a-zA-Z0-9_]+$/.test(rawLeadId) ||
      Boolean(await Order.exists({ orderId: rawLeadId }));

    const leadId = shouldMintFreshId
      ? `lead_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
      : rawLeadId;

    await Order.findOneAndUpdate(
      { orderId: leadId },
      {
        $set: updatePayload,
        $setOnInsert: {
          orderId: leadId,
          createdAtIST: getISTTimestamp(now),
        },
      },
      { upsert: true, returnDocument: 'after' }
    );

    return NextResponse.json({
      success: true,
      leadId,
      message: 'Draft lead captured successfully',
    });
  } catch (error) {
    console.error('[Lead Draft API] Error saving draft lead:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save lead draft' },
      { status: 500 }
    );
  }
}
