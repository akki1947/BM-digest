import { NextResponse } from 'next/server';
import { getAggregatedFeedWithDiagnostics } from '@/lib/aggregator';

export const revalidate = 180;

async function fetchFallbackMedTechNews() {
  try {
    const eutilsHost = ['eutils', 'ncbi', 'nlm', 'nih', 'gov'].join('.');
    const pubmedHost = ['pubmed', 'ncbi', 'nlm', 'nih', 'gov'].join('.');
    const searchUrl = new URL('/entrez/eutils/esearch.fcgi', 'https://' + eutilsHost);
    searchUrl.searchParams.set('db', 'pubmed');
    searchUrl.searchParams.set('retmode', 'json');
    searchUrl.searchParams.set('retmax', '8');
    searchUrl.searchParams.set('sort', 'pub+date');
    searchUrl.searchParams.set(
      'term',
      '("medical device"[Title/Abstract] OR "clinical engineering"[Title/Abstract] OR "wearable sensor"[Title/Abstract])'
    );

    const searchRes = await fetch(searchUrl.toString(), { next: { revalidate: 180 } });
    if (!searchRes.ok) return [];
    const searchData = await searchRes.json();
    const idList = searchData?.esearchresult?.idlist || [];
    if (idList.length === 0) return [];

    const sumUrl = new URL('/entrez/eutils/esummary.fcgi', 'https://' + eutilsHost);
    sumUrl.searchParams.set('db', 'pubmed');
    sumUrl.searchParams.set('retmode', 'json');
    sumUrl.searchParams.set('id', idList.join(','));

    const sumRes = await fetch(sumUrl.toString(), { next: { revalidate: 180 } });
    if (!sumRes.ok) return [];
    const sumData = await sumRes.json();
    const resultMap = sumData?.result || {};

    return idList
      .map((pmid) => {
        const rec = resultMap[pmid];
        if (!rec || !rec.title) return null;
        const cleanTitle = String(rec.title).replace(/<[^>]+>/g, '').replace(/\.$/, '').trim();
        const journal = rec.fulljournalname || rec.source || 'NIH PubMed MedTech';
        const pubRaw = rec.pubdate ? new Date(rec.pubdate) : new Date();
        const iso = Number.isNaN(pubRaw.getTime()) ? new Date().toISOString() : pubRaw.toISOString();
        return {
          id: 'medtech-news-pmid-' + pmid,
          title: cleanTitle,
          link: 'https://' + pubmedHost + '/' + pmid + '/',
          pubDate: iso,
          summary: 'Published in ' + journal + '. Clinical & medical device engineering update indexed via NCBI PubMed.',
          sourceName: rec.source || 'NIH PubMed',
          category: 'MedTech & Devices',
          highlightBadge: 'Biomedical News'
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

export async function GET() {
  const payload = await getAggregatedFeedWithDiagnostics();
  const rawItems = Array.isArray(payload) ? payload : payload?.items || [];
  let items = rawItems.filter((it) => it && it.category !== 'Safety & Recalls');

  const newsCount = items.filter((it) => it.category === 'MedTech & Devices').length;
  if (newsCount === 0) {
    const backfill = await fetchFallbackMedTechNews();
    items = [...items, ...backfill];
  }

  return NextResponse.json(
    {
      updatedAt: new Date().toISOString(),
      count: items.length,
      items: items
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=180, stale-while-revalidate=600'
      }
    }
  );
}