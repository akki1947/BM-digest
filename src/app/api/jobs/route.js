import { NextResponse } from 'next/server';
import { getAggregatedJobs } from '@/lib/feeds/jobs';

export const revalidate = 600;

export async function GET() {
  const jobs = await getAggregatedJobs();
  return NextResponse.json(
    {
      updatedAt: new Date().toISOString(),
      count: jobs.length,
      jobs: jobs
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1800'
      }
    }
  );
}