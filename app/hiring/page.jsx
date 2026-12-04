import { Suspense } from 'react';
import { connectDB } from '../../lib/mongodb';
import JobPosting from '../../models/JobPosting';
import HiringLandingClient from './HiringLandingClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Now Hiring — Build Your Career at Reddington Global',
  description:
    'Apply directly for open positions at Reddington Global Consultancy in Gurugram. Fast-track 48-hour HR callback, global US/UK client exposure, and competitive packages.',
  openGraph: {
    title: 'Careers & Open Positions | Reddington Global',
    description:
      'Apply in 60 seconds and upload your CV for immediate & upcoming opportunities at Reddington Global.',
    type: 'website',
    images: [{ url: '/assets/img/rgc-logo-opt.png', width: 800, height: 456, alt: 'Reddington Global' }],
  },
};

export default async function HiringLandingPage({ searchParams }) {
  let jobs = [];

  try {
    const db = await connectDB();
    if (db) {
      const docs = await JobPosting.find({ isActive: true })
        .sort({ sortOrder: 1, createdAt: -1 })
        .lean();

      jobs = docs.map((j) => ({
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
      }));
    }
  } catch (err) {
    console.error('[Hiring Page] Failed to load jobs:', err);
    jobs = [];
  }

  const preselectedRole = typeof searchParams?.role === 'string' ? searchParams.role : '';

  return (
    <Suspense fallback={null}>
      <HiringLandingClient initialJobs={jobs} preselectedRole={preselectedRole} />
    </Suspense>
  );
}
