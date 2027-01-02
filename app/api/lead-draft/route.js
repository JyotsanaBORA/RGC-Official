import { NextResponse } from 'next/server';
import { connectDB } from '../../../lib/mongodb';
import Order from '../../../models/Order';
import { getISTTimestamp } from '../../../lib/date';
import { CALLBACK_STAGES } from '../../../lib/lead-status';
import { buildLeadDraftUpdate, isCallbackStage } from '../../../lib/lead-draft';

/**
 * POST /api/lead-draft
 * Captures in-progress enquiry drafts and final callback submissions into MongoDB for /admin.
 */
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const {
      hasValidPhone,
      hasValidEmail,
      customerEmail,
      customerPhone,
      service,
      updatePayload,
    } = buildLeadDraftUpdate(body);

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

    const now = new Date();
    const rawLeadId = String(body.leadId || '').trim();

    // 1. Check existing record by client leadId (never overwrite a submitted callback with a draft)
    if (rawLeadId) {
      const existingById = await Order.findOne({ orderId: rawLeadId })
        .select('_id orderId status notes.lead_stage')
        .lean();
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
        // Same visitor submitting the callback form again: refresh their details without duplicating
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

    // 2. Fallback deduplication: reuse recent in-progress draft matching email/phone for the same service
    const contactConditions = [];
    if (hasValidEmail) contactConditions.push({ customerEmail });
    if (hasValidPhone) contactConditions.push({ customerPhone });

    if (contactConditions.length > 0) {
      const draftScopeFilter = {
        status: 'abandoned',
        service,
        'notes.lead_stage': { $nin: CALLBACK_STAGES },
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

    // 3. Atomic upsert for new lead session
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
