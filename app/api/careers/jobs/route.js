import { NextResponse } from 'next/server';
import { connectDB } from '../../../../lib/mongodb';
import JobPosting from '../../../../models/JobPosting';

export const dynamic = 'force-dynamic';

/**
 * GET /api/careers/jobs
 * Returns active job postings managed from the Admin Portal.
 */
export async function GET() {
  try {
    const db = await connectDB();
    if (!db) {
      return NextResponse.json({ success: true, jobs: [] });
    }

    const jobs = await JobPosting.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    const formatted = jobs.map((j) => ({
      _id: j._id.toString(),
      title: j.title,
      slug: j.slug,
      department: j.department,
      location: j.location,
      employmentType: j.employmentType,
      experience: j.experience,
      salaryRange: j.salaryRange,
      openings: j.openings,
      description: j.description,
      highlights: j.highlights || [],
      cvFolder: j.cvFolder,
      createdAt: j.createdAt,
    }));

    return NextResponse.json({ success: true, jobs: formatted });
  } catch (error) {
    console.error('[Careers Jobs API] GET error:', error);
    return NextResponse.json({ error: 'Failed to load open positions' }, { status: 500 });
  }
}
