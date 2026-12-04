import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '../../../../lib/mongodb';
import JobPosting from '../../../../models/JobPosting';
import JobApplication from '../../../../models/JobApplication';
import { getISTTimestamp } from '../../../../lib/date';
import { toPositionSlug, getCvFolderPath } from '../../../../lib/cv-storage';

/**
 * POST /api/careers/draft
 * Auto-captures partial candidate leads when phone or email is entered on /hiring,
 * preventing Meta Ads traffic loss before CV upload completion.
 * Deduplicates by applicationId OR matching active draft email/phone so concurrent
 * blur/debounce/beacon requests never create duplicate rows.
 */
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const firstName = String(body.firstName || '').trim();
    const lastName = String(body.lastName || '').trim();
    const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();

    if (!phone && !email) {
      return NextResponse.json(
        { error: 'Phone or email is required to save draft.' },
        { status: 400 }
      );
    }

    const db = await connectDB();
    if (!db) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }

    // Resolve position folder
    let jobId = null;
    let positionTitle = String(body.positionTitle || 'General Application').trim() || 'General Application';
    let positionSlug = toPositionSlug(body.positionSlug || positionTitle);

    if (body.jobId && mongoose.Types.ObjectId.isValid(body.jobId)) {
      const job = await JobPosting.findById(body.jobId).lean();
      if (job) {
        jobId = job._id;
        positionTitle = job.title;
        positionSlug = job.slug;
      }
    }

    const cvFolder = getCvFolderPath(positionSlug);
    const attr = body.attribution || {};
    const attributionData = {
      source: attr.source || 'direct',
      medium: attr.medium || 'none',
      campaign: attr.campaign || 'none',
      content: attr.content || '',
      term: attr.term || '',
      fbclid: attr.fbclid || '',
      gclid: attr.gclid || '',
      landingPage: attr.landingPage || '/hiring',
      referrer: attr.referrer || '',
    };

    const updatePayload = {
      jobId,
      positionTitle,
      positionSlug,
      cvFolder,
      firstName,
      lastName,
      fullName,
      email,
      phone,
      location: String(body.location || '').trim(),
      experienceYears: String(body.experienceYears || '').trim(),
      currentCtc: String(body.currentCtc || '').trim(),
      expectedCtc: String(body.expectedCtc || '').trim(),
      noticePeriod: String(body.noticePeriod || '').trim(),
      linkedinUrl: String(body.linkedinUrl || '').trim(),
      coverNote: String(body.coverNote || '').trim(),
      attribution: attributionData,
    };

    const clientAppId = String(body.applicationId || '').trim();

    // 1. Check if this applicationId already exists (either draft or already submitted)
    if (clientAppId) {
      const existingById = await JobApplication.findOne({ applicationId: clientAppId });
      if (existingById) {
        if (existingById.status === 'draft_abandoned') {
          await JobApplication.updateOne({ _id: existingById._id }, { $set: updatePayload });
        }
        return NextResponse.json({
          success: true,
          applicationId: existingById.applicationId,
          cvFolder,
          message: existingById.status === 'draft_abandoned' ? 'Draft updated' : 'Already submitted',
        });
      }
    }

    // 2. Fallback deduplication: reuse any recent draft_abandoned for the same email or phone
    const contactConditions = [];
    if (email) contactConditions.push({ email });
    if (phone && phone.replace(/\D/g, '').length >= 7) contactConditions.push({ phone });

    if (contactConditions.length > 0) {
      const existingContactDraft = await JobApplication.findOne({
        status: 'draft_abandoned',
        $or: contactConditions,
      }).sort({ createdAt: -1 });

      if (existingContactDraft) {
        await JobApplication.updateOne({ _id: existingContactDraft._id }, { $set: updatePayload });
        return NextResponse.json({
          success: true,
          applicationId: existingContactDraft.applicationId,
          cvFolder,
          message: 'Draft updated',
        });
      }
    }

    // 3. Atomic upsert using clientAppId (prevents duplicate inserts on parallel requests)
    const applicationId =
      clientAppId && /^app_[a-zA-Z0-9_]+$/.test(clientAppId)
        ? clientAppId
        : `app_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    await JobApplication.findOneAndUpdate(
      { applicationId },
      {
        $set: updatePayload,
        $setOnInsert: {
          applicationId,
          status: 'draft_abandoned',
          createdAtIST: getISTTimestamp(new Date()),
        },
      },
      { upsert: true, returnDocument: 'after' }
    );

    return NextResponse.json({
      success: true,
      applicationId,
      cvFolder,
      message: 'Draft saved',
    });
  } catch (error) {
    console.error('[Careers Draft API] Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to save draft' }, { status: 500 });
  }
}
