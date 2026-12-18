import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '../../../../lib/mongodb';
import { verifyAdminAuth } from '../../../../lib/admin-auth';
import JobPosting from '../../../../models/JobPosting';
import JobApplication from '../../../../models/JobApplication';
import { toPositionSlug, getCvFolderPath, deleteCvFromGridFS } from '../../../../lib/cv-storage';

export const dynamic = 'force-dynamic';

function formatCsvCell(val) {
  if (val === null || val === undefined) return '';
  const str = String(val).trim();
  if (str === '') return '';
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildApplicationsCsv(apps) {
  const headers = [
    'Application ID',
    'Status',
    'Position Title',
    'CV Folder',
    'Full Name',
    'Email',
    'Phone',
    'Location',
    'Experience (Years)',
    'Notice Period',
    'Current CTC',
    'Expected CTC',
    'LinkedIn',
    'CV File Name',
    'CV Stored Path',
    'Traffic Source',
    'Campaign',
    'HR Notes',
    'Submitted At (IST)',
  ];

  const rows = apps.map((a) => [
    a.applicationId || '',
    a.status || '',
    a.positionTitle || '',
    a.cvFolder || '',
    a.fullName || `${a.firstName || ''} ${a.lastName || ''}`.trim(),
    a.email || '',
    a.phone || '',
    a.location || '',
    a.experienceYears || '',
    a.noticePeriod || '',
    a.currentCtc || '',
    a.expectedCtc || '',
    a.linkedinUrl || '',
    a.cvFileName || '',
    a.cvStoredPath || '',
    a.attribution?.source || 'direct',
    a.attribution?.campaign || 'none',
    a.hrNotes || '',
    a.submittedAtIST || a.createdAtIST || '',
  ]);

  const lines = [headers, ...rows].map((row) => row.map(formatCsvCell).join(','));
  return '\uFEFF' + lines.join('\r\n');
}

/**
 * GET /api/admin/careers
 * Returns all job postings, all candidate applications, and CV Pool folder breakdown.
 * Supports ?export=csv&folder=<positionSlug> for instant pool CSV export.
 */
export async function GET(req) {
  if (!verifyAdminAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();

    const exportFormat = req.nextUrl.searchParams.get('export');
    const folderFilter = req.nextUrl.searchParams.get('folder');

    if (exportFormat === 'csv') {
      const filter =
        folderFilter && folderFilter !== 'all'
          ? { $or: [{ positionSlug: folderFilter }, { cvFolder: folderFilter }] }
          : {};
      const targetApps = await JobApplication.find(filter).sort({ createdAt: -1 }).lean();
      const csv = buildApplicationsCsv(targetApps);
      const slugLabel = folderFilter && folderFilter !== 'all' ? folderFilter : 'all-positions';
      const dateStr = new Date().toISOString().split('T')[0];
      return new NextResponse(Buffer.from(csv, 'utf-8'), {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="Reddington_CV_Pool_${slugLabel}_${dateStr}.csv"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    const limitParam = req.nextUrl.searchParams.get('limit');
    const parsedLimit = limitParam === 'all' ? 0 : Math.min(Math.max(parseInt(limitParam || '150', 10) || 150, 1), 2000);

    let appsQuery = JobApplication.find({}).sort({ createdAt: -1 });
    if (parsedLimit > 0) {
      appsQuery = appsQuery.limit(parsedLimit);
    }

    const [jobs, applications, folderStats] = await Promise.all([
      JobPosting.find({}).sort({ sortOrder: 1, createdAt: -1 }).lean(),
      appsQuery.lean(),
      JobApplication.aggregate([
        {
          $group: {
            _id: { $ifNull: ['$positionSlug', 'general-pool'] },
            positionTitle: { $first: '$positionTitle' },
            cvFolder: { $first: '$cvFolder' },
            total: { $sum: 1 },
            withCv: { $sum: { $cond: [{ $ne: ['$cvFileId', null] }, 1, 0] } },
            submitted: { $sum: { $cond: [{ $eq: ['$status', 'submitted'] }, 1, 0] } },
            shortlisted: { $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] } },
            interview: { $sum: { $cond: [{ $eq: ['$status', 'interview'] }, 1, 0] } },
            hired: { $sum: { $cond: [{ $eq: ['$status', 'hired'] }, 1, 0] } },
            rejected: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } },
            dropped: { $sum: { $cond: [{ $eq: ['$status', 'draft_abandoned'] }, 1, 0] } },
          },
        },
      ]),
    ]);

    // Build CV folder summary grouped by positionSlug
    const folderMap = new Map();

    // Seed folders from all JobPostings so even new roles show their folder
    jobs.forEach((job) => {
      folderMap.set(job.slug, {
        positionSlug: job.slug,
        positionTitle: job.title,
        cvFolder: job.cvFolder || getCvFolderPath(job.slug),
        department: job.department,
        isActive: job.isActive,
        total: 0,
        withCv: 0,
        submitted: 0,
        shortlisted: 0,
        interview: 0,
        hired: 0,
        rejected: 0,
        dropped: 0,
      });
    });

    let totalApplications = 0;
    let totalCvs = 0;
    let droppedCount = 0;
    let shortlistedCount = 0;

    folderStats.forEach((stat) => {
      const slug = stat._id || 'general-pool';
      totalApplications += stat.total || 0;
      totalCvs += stat.withCv || 0;
      droppedCount += stat.dropped || 0;
      shortlistedCount += (stat.shortlisted || 0) + (stat.interview || 0);

      if (!folderMap.has(slug)) {
        folderMap.set(slug, {
          positionSlug: slug,
          positionTitle: stat.positionTitle || (slug === 'general-pool' ? 'General Application' : slug),
          cvFolder: stat.cvFolder || getCvFolderPath(slug),
          department: slug === 'general-pool' ? 'General Pool' : 'Archived Role',
          isActive: false,
          total: 0,
          withCv: 0,
          submitted: 0,
          shortlisted: 0,
          interview: 0,
          hired: 0,
          rejected: 0,
          dropped: 0,
        });
      }

      const bucket = folderMap.get(slug);
      bucket.total += stat.total || 0;
      bucket.withCv += stat.withCv || 0;
      bucket.submitted += stat.submitted || 0;
      bucket.shortlisted += stat.shortlisted || 0;
      bucket.interview += stat.interview || 0;
      bucket.hired += stat.hired || 0;
      bucket.rejected += stat.rejected || 0;
      bucket.dropped += stat.dropped || 0;
    });

    const formattedJobs = jobs.map((j) => ({
      ...j,
      _id: j._id.toString(),
    }));

    const formattedApps = applications.map((a) => ({
      ...a,
      _id: a._id.toString(),
      jobId: a.jobId ? a.jobId.toString() : null,
      cvFileId: a.cvFileId ? a.cvFileId.toString() : null,
    }));

    return NextResponse.json({
      success: true,
      jobs: formattedJobs,
      applications: formattedApps,
      folders: Array.from(folderMap.values()),
      totalApplications,
      hasMore: totalApplications > formattedApps.length,
      metrics: {
        totalApplications,
        totalCvs,
        droppedCount,
        shortlistedCount,
      },
    });
  } catch (error) {
    console.error('[Admin Careers API] GET error:', error);
    return NextResponse.json({ error: error.message || 'Failed to load careers data' }, { status: 500 });
  }
}

/**
 * POST /api/admin/careers
 * Handles job posting CRUD and candidate application pipeline updates.
 */
export async function POST(req) {
  if (!verifyAdminAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { action } = body;
    await connectDB();

    if (action === 'create_job') {
      const title = String(body.title || '').trim();
      if (!title) {
        return NextResponse.json({ error: 'Job title is required' }, { status: 400 });
      }

      let slug = toPositionSlug(body.slug || title);
      const existing = await JobPosting.findOne({ slug }).lean();
      if (existing) {
        slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
      }

      const highlights = Array.isArray(body.highlights)
        ? body.highlights.map((h) => String(h).trim()).filter(Boolean)
        : String(body.highlights || '')
            .split(/\r?\n|,/)
            .map((h) => h.trim())
            .filter(Boolean);

      const job = await JobPosting.create({
        title,
        slug,
        cvFolder: getCvFolderPath(slug),
        department: String(body.department || 'Operations').trim(),
        location: String(body.location || 'Gurugram / On-Site').trim(),
        employmentType: String(body.employmentType || 'Full-Time').trim(),
        experience: String(body.experience || '0–3 Years').trim(),
        salaryRange: String(body.salaryRange || 'Competitive + Incentives').trim(),
        openings: Number(body.openings) || 1,
        description: String(body.description || '').trim(),
        highlights,
        isActive: body.isActive !== false,
        sortOrder: Number(body.sortOrder) || 0,
      });

      return NextResponse.json({ success: true, job: { ...job.toObject(), _id: job._id.toString() } });
    }

    if (action === 'update_job') {
      const { jobId } = body;
      if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
        return NextResponse.json({ error: 'Valid jobId is required' }, { status: 400 });
      }

      const updates = {};
      if (body.title !== undefined) updates.title = String(body.title).trim();
      if (body.department !== undefined) updates.department = String(body.department).trim();
      if (body.location !== undefined) updates.location = String(body.location).trim();
      if (body.employmentType !== undefined) updates.employmentType = String(body.employmentType).trim();
      if (body.experience !== undefined) updates.experience = String(body.experience).trim();
      if (body.salaryRange !== undefined) updates.salaryRange = String(body.salaryRange).trim();
      if (body.openings !== undefined) updates.openings = Number(body.openings) || 1;
      if (body.description !== undefined) updates.description = String(body.description).trim();
      if (body.isActive !== undefined) updates.isActive = Boolean(body.isActive);
      if (body.highlights !== undefined) {
        updates.highlights = Array.isArray(body.highlights)
          ? body.highlights.map((h) => String(h).trim()).filter(Boolean)
          : String(body.highlights)
              .split(/\r?\n|,/)
              .map((h) => h.trim())
              .filter(Boolean);
      }

      const updated = await JobPosting.findByIdAndUpdate(jobId, { $set: updates }, { new: true }).lean();
      if (!updated) {
        return NextResponse.json({ error: 'Job posting not found' }, { status: 404 });
      }

      return NextResponse.json({ success: true, job: { ...updated, _id: updated._id.toString() } });
    }

    if (action === 'toggle_job') {
      const { jobId, isActive } = body;
      if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
        return NextResponse.json({ error: 'Valid jobId is required' }, { status: 400 });
      }
      const updated = await JobPosting.findByIdAndUpdate(
        jobId,
        { $set: { isActive: Boolean(isActive) } },
        { new: true }
      ).lean();
      if (!updated) {
        return NextResponse.json({ error: 'Job posting not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, isActive: updated.isActive });
    }

    if (action === 'delete_job') {
      const { jobId } = body;
      if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
        return NextResponse.json({ error: 'Valid jobId is required' }, { status: 400 });
      }
      await JobPosting.findByIdAndDelete(jobId);
      return NextResponse.json({ success: true });
    }

    if (action === 'update_application') {
      const { applicationId, status, hrNotes } = body;
      if (!applicationId) {
        return NextResponse.json({ error: 'applicationId is required' }, { status: 400 });
      }

      const updates = {};
      if (status !== undefined) updates.status = status;
      if (hrNotes !== undefined) updates.hrNotes = hrNotes;

      const updated = await JobApplication.findOneAndUpdate(
        { applicationId },
        { $set: updates },
        { new: true }
      ).lean();

      if (!updated) {
        return NextResponse.json({ error: 'Application not found' }, { status: 404 });
      }

      return NextResponse.json({ success: true, applicationId, status: updated.status, hrNotes: updated.hrNotes });
    }

    if (action === 'delete_application') {
      const { applicationId } = body;
      if (!applicationId) {
        return NextResponse.json({ error: 'applicationId is required' }, { status: 400 });
      }

      const doc = await JobApplication.findOneAndDelete({ applicationId }).lean();
      if (!doc) {
        return NextResponse.json({ error: 'Application not found' }, { status: 404 });
      }

      if (doc.cvFileId) {
        await deleteCvFromGridFS(doc.cvFileId);
      }

      return NextResponse.json({ success: true, applicationId });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('[Admin Careers API] POST error:', error);
    return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 });
  }
}
