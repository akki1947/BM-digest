import Parser from 'rss-parser';
import sources from '@/data/sources.json';

const parser = new Parser({
  timeout: 8000,
  headers: {
    'User-Agent': 'BiomedicalIntel-Aggregator/1.0'
  }
});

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

  const results = await Promise.all(feedPromises);
  const flatItems = results.flat();

  const seen = new Set();
  const uniqueItems = flatItems.filter((item) => {
    const key = item.title.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return uniqueItems.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
}