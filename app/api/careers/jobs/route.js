import { NextResponse } from 'next/server';
import { getActiveJobs } from '../../../../lib/jobs';

export const dynamic = 'force-dynamic';

/**
 * GET /api/careers/jobs
 * Returns active job postings managed from the Admin Portal.
 */
export async function GET() {
  try {
    return NextResponse.json({ success: true, jobs: await getActiveJobs() });
  } catch (error) {
    console.error('[Careers Jobs API] GET error:', error);
    return NextResponse.json({ error: 'Failed to load open positions' }, { status: 500 });
  }
}
