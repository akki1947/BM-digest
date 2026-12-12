import Parser from 'rss-parser';
import sources from '@/data/sources.json';

const parser = new Parser({
  timeout: 8000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; BiomedicalIntel/1.0; +https://vercel.app)',
    'Accept': 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8'
  }
});

async function fetchOpenFdaRecalls() {
  try {
    const res = await fetch(
      'https://fda.gov',
      { next: { revalidate: 21600 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results || []).map((item, idx) => {
      const rawDate = item.event_date_initiated || '';
      const isoDate =
        rawDate.length === 8
          ? rawDate.slice(0, 4) + '-' + rawDate.slice(4, 6) + '-' + rawDate.slice(6, 8) + 'T00:00:00.000Z'
          : new Date().toISOString();

      const desc = item.product_description || 'Medical Device Safety Notice';
      const reason = item.reason_for_recall || 'See official FDA recall notice for clinical engineering guidance.';

      return {
        id: 'openfda-' + (item.res_event_number || idx),
        title: (item.recalling_firm ? item.recalling_firm + ': ' : '') + desc.slice(0, 110),
        link: 'https://fda.gov' + (item.res_event_number || ''),
        pubDate: isoDate,
        summary: reason.length > 175 ? reason.slice(0, 175) + '...' : reason,
        sourceName: 'OpenFDA Device Recalls',
        category: 'Regulations & Standards',
        role: 'Clinical/HTM'
      };
    });
  } catch (err) {
    console.warn('[OpenFDA] Skipped: ' + err.message);
    return [];
  }
}

export async function getAggregatedFeed() {
  const feedPromises = sources.map(async (source) => {
    try {
      const feed = await parser.parseURL(source.url);
      return (feed.items || []).slice(0, 10).map((item, index) => {
        const rawSnippet = item.contentSnippet || item.content || '';
        const cleanSnippet = rawSnippet
          .replace(/<[^>]*>?/gm, '')
          .replace(/\s+/g, ' ')
          .trim();

        return {
          id: item.guid || item.link || source.name + '-' + index,
          title: (item.title && item.title.trim()) || 'Untitled Technical Update',
          link: item.link || '#',
          pubDate: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
          summary: cleanSnippet
            ? (cleanSnippet.length > 175 ? cleanSnippet.slice(0, 175) + '...' : cleanSnippet)
            : 'Click through to read the full technical briefing at the original publisher.',
          sourceName: source.name,
          category: source.category,
          role: source.role
        };
      });
    } catch (error) {
      console.warn('[Aggregator] Skipped ' + source.name + ': ' + error.message);
      return [];
    }
  });

  const [rssResults, fdaRecalls] = await Promise.all([
    Promise.all(feedPromises),
    fetchOpenFdaRecalls()
  ]);

  const flatItems = [...rssResults.flat(), ...fdaRecalls];

  const seen = new Set();
  const uniqueItems = flatItems.filter((item) => {
    const key = item.title.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return uniqueItems.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
}