import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '../../../../lib/mongodb';
import JobPosting from '../../../../models/JobPosting';
import JobApplication from '../../../../models/JobApplication';
import { getISTTimestamp } from '../../../../lib/date';
import { toPositionSlug, getCvFolderPath, uploadCvToGridFS } from '../../../../lib/cv-storage';

const ALLOWED_EXTS = new Set(['.pdf', '.doc', '.docx']);
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB

/**
 * POST /api/careers/apply
 * Receives multipart form application + CV upload, stores CV in MongoDB GridFS
 * under bucket "cv" and folder "cv/<positionSlug>/", and records/promotes candidate lead.
 */
export async function POST(req) {
  try {
    const formData = await req.formData();

    // Honeypot bot guard
    if (formData.get('_hp')) {
      return NextResponse.json({ success: true, message: 'Application received.' });
    }

    const firstName = String(formData.get('firstName') || '').trim();
    const lastName = String(formData.get('lastName') || '').trim();
    const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const phone = String(formData.get('phone') || '').trim();
    const jobSelection = String(formData.get('jobId') || formData.get('jobAppliedFor') || '').trim();
    const resumeFile = formData.get('resume');

    if (!firstName || !email || !phone) {
      return NextResponse.json(
        { error: 'First name, email address, and phone number are required.' },
        { status: 400 }
      );
    }

    if (!resumeFile || typeof resumeFile === 'string' || typeof resumeFile.arrayBuffer !== 'function') {
      return NextResponse.json(
        { error: 'Please attach your CV / Resume (PDF, DOC, or DOCX).' },
        { status: 400 }
      );
    }

    const originalName = resumeFile.name || 'resume.pdf';
    const ext = '.' + originalName.split('.').pop().toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
      return NextResponse.json(
        { error: 'Unsupported file format. Please upload a PDF, DOC, or DOCX file.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await resumeFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    if (buffer.length === 0 || buffer.length > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: 'Resume file must be non-empty and under 10MB.' },
        { status: 400 }
      );
    }

    const db = await connectDB();
    if (!db) {
      return NextResponse.json({ error: 'Database connection unavailable.' }, { status: 503 });
    }

    // Resolve JobPosting and canonical CV folder
    let jobId = null;
    let positionTitle = String(formData.get('positionTitle') || 'General Application').trim() || 'General Application';
    let positionSlug = toPositionSlug(formData.get('positionSlug') || 'general-pool');

    if (jobSelection && jobSelection !== 'general-pool' && jobSelection !== 'General Application') {
      if (mongoose.Types.ObjectId.isValid(jobSelection)) {
        const job = await JobPosting.findById(jobSelection).lean();
        if (job) {
          jobId = job._id;
          positionTitle = job.title;
          positionSlug = job.slug;
        }
      } else {
        const slugCandidate = toPositionSlug(jobSelection);
        const jobBySlug = await JobPosting.findOne({ slug: slugCandidate }).lean();
        if (jobBySlug) {
          jobId = jobBySlug._id;
          positionTitle = jobBySlug.title;
          positionSlug = jobBySlug.slug;
        } else {
          positionSlug = slugCandidate;
        }
      }
    } else {
      positionTitle = 'General Application';
      positionSlug = 'general-pool';
    }

    const cvFolder = getCvFolderPath(positionSlug);

    // Check if promoting an existing draft lead (by applicationId OR matching email/phone draft)
    const draftApplicationId = String(formData.get('applicationId') || '').trim();
    let existingDraft = draftApplicationId
      ? await JobApplication.findOne({ applicationId: draftApplicationId })
      : null;

    const contactConditions = [];
    if (email) contactConditions.push({ email });
    if (phone && phone.replace(/\D/g, '').length >= 7) contactConditions.push({ phone });

    if (!existingDraft && contactConditions.length > 0) {
      existingDraft = await JobApplication.findOne({
        status: 'draft_abandoned',
        $or: contactConditions,
      }).sort({ createdAt: -1 });
    }

    const applicationId =
      existingDraft && existingDraft.status === 'draft_abandoned'
        ? existingDraft.applicationId
        : draftApplicationId && /^app_[a-zA-Z0-9_]+$/.test(draftApplicationId)
          ? draftApplicationId
          : `app_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    // Upload CV file into MongoDB GridFS bucket "cv" inside position folder
    const cvMeta = await uploadCvToGridFS({
      buffer,
      originalName,
      contentType: resumeFile.type || 'application/octet-stream',
      positionSlug,
      positionTitle,
      applicationId,
    });

    // Parse attribution JSON safely
    let attribution = {};
    try {
      const attrRaw = formData.get('attribution');
      if (attrRaw) attribution = JSON.parse(String(attrRaw));
    } catch {
      attribution = {};
    }

    const now = new Date();
    const applicationPayload = {
      jobId,
      positionTitle,
      positionSlug,
      cvFolder,
      firstName,
      lastName,
      fullName,
      email,
      phone,
      location: String(formData.get('location') || '').trim(),
      experienceYears: String(formData.get('experienceYears') || '').trim(),
      currentCtc: String(formData.get('currentCtc') || '').trim(),
      expectedCtc: String(formData.get('expectedCtc') || '').trim(),
      noticePeriod: String(formData.get('noticePeriod') || '').trim(),
      linkedinUrl: String(formData.get('linkedinUrl') || '').trim(),
      coverNote: String(formData.get('coverNote') || '').trim(),
      cvFileId: cvMeta.cvFileId,
      cvFileName: cvMeta.cvFileName,
      cvStoredPath: cvMeta.cvStoredPath,
      cvMimeType: cvMeta.cvMimeType,
      cvSizeBytes: cvMeta.cvSizeBytes,
      status: 'submitted',
      submittedAt: now,
      submittedAtIST: getISTTimestamp(now),
      attribution: {
        source: attribution.source || 'direct',
        medium: attribution.medium || 'none',
        campaign: attribution.campaign || 'none',
        content: attribution.content || '',
        term: attribution.term || '',
        fbclid: attribution.fbclid || '',
        gclid: attribution.gclid || '',
        landingPage: attribution.landingPage || '/hiring',
        referrer: attribution.referrer || '',
      },
    };

    if (existingDraft && existingDraft.status === 'draft_abandoned') {
      await JobApplication.updateOne({ _id: existingDraft._id }, { $set: applicationPayload });
    } else {
      await JobApplication.create({
        ...applicationPayload,
        applicationId,
        createdAtIST: getISTTimestamp(now),
      });
    }

    // Remove any leftover draft_abandoned rows for the same email/phone so candidate isn't duplicated
    if (contactConditions.length > 0) {
      await JobApplication.deleteMany({
        status: 'draft_abandoned',
        applicationId: { $ne: applicationId },
        $or: contactConditions,
      });
    }

    return NextResponse.json({
      success: true,
      applicationId,
      positionTitle,
      positionSlug,
      cvFolder,
      cvStoredPath: cvMeta.cvStoredPath,
      message: 'Application and CV submitted successfully!',
    });
  } catch (error) {
    console.error('[Careers Apply API] Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to submit application.' },
      { status: 500 }
    );
  }
}
