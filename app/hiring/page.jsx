import { Suspense } from 'react';
import { getActiveJobs } from '../../lib/jobs';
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
    images: [{ url: '/assets/img/trial-logo-opt.png', width: 800, height: 485, alt: 'Reddington Global' }],
  },
};

export default async function HiringLandingPage({ searchParams }) {
  let jobs = [];

  try {
    jobs = await getActiveJobs();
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
