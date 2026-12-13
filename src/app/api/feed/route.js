import { NextResponse } from 'next/server';
import { getAggregatedFeedWithDiagnostics } from '@/lib/aggregator';
export const revalidate = 180;
export async function GET() {
const payload = await getAggregatedFeedWithDiagnostics();
return NextResponse.json(payload, {
status: 200,
headers: {
'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=900'
}
});
}