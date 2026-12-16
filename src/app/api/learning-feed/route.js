import { NextResponse } from 'next/server';
import {
  LEARNING_RSS_FEEDS,
  LEARNING_TRACKS,
  partitionLearningFeed
} from '@/lib/feeds/learningFeeds';

export const revalidate = 300;

function stripTags(input) {
  return String(input || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function parseFeedXml(xml, sourceName) {
  const items = [];
  const blocks = String(xml || '').match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) || [];

  for (const block of blocks.slice(0, 25)) {
    const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    const linkHrefMatch = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
    const linkTextMatch = block.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i);
    const descMatch = block.match(/<(description|summary|content)\b[^>]*>([\s\S]*?)<\/\1>/i);
    const dateMatch = block.match(/<(pubDate|published|updated|dc:date)\b[^>]*>([\s\S]*?)<\/\1>/i);

    const title = stripTags(titleMatch ? titleMatch[1] : '');
    const rawUrl = stripTags(
      linkHrefMatch ? linkHrefMatch[1] : (linkTextMatch ? linkTextMatch[1] : '')
    );
    const summary = stripTags(descMatch ? descMatch[2] : '').slice(0, 320);
    const pubDate = stripTags(dateMatch ? dateMatch[2] : '');

    if (title && rawUrl.startsWith('https://')) {
      items.push({
        title: title,
        summary: summary,
        url: rawUrl,
        source: sourceName,
        pubDate: pubDate || null
      });
    }
  }
  return items;
}

async function fetchSingleFeed(feed) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'BiomedicalIntelLearningBot/1.0' },
      next: { revalidate: 300 }
    });
    if (!res.ok) {
      return [];
    }
    const xml = await res.text();
    return parseFeedXml(xml, feed.name);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function GET() {
  const settled = await Promise.all(LEARNING_RSS_FEEDS.map(fetchSingleFeed));
  const merged = settled.flat();
  const buckets = partitionLearningFeed(merged);
  const totalAccepted = Object.values(buckets).reduce((sum, list) => sum + list.length, 0);

  return NextResponse.json({
    tracks: LEARNING_TRACKS,
    buckets: buckets,
    totalScanned: merged.length,
    totalAccepted: totalAccepted,
    updatedAt: new Date().toISOString()
  });
}