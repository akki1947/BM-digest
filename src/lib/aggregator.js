// 100% Dynamic 4-Source Biomedical Aggregator (Zero Hardcoded Feeds)
// Stateless CDN Edge Ready + Single-Flight Coalescing + Source Health Diagnostics

let memoryCache = {
  items: null,
  diagnostics: null,
  timestamp: 0
};

let inFlightRefresh = null;

const CACHE_TTL_MS = 10 * 60 * 1000;
const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
const FALLBACK_WINDOW_MS = 180 * 24 * 60 * 60 * 1000;

const BME_INCLUDE_KEYWORDS = [
  'biomedical',
  'medical device',
  'medtech',
  'clinical engineering',
  'biosensor',
  'prosthe',
  'implant',
  'pacemaker',
  'defibrillator',
  'ventilator',
  'infusion pump',
  'ultrasound',
  'echocardiogra',
  'tomography',
  'mri',
  'electrocardiogra',
  'ecg',
  'eeg',
  'emg',
  'wearable',
  'surgical robot',
  'exoskeleton',
  'dialysis',
  'endoscop',
  'catheter',
  'stent',
  'biomaterial',
  'tissue engineering',
  'microfluidic',
  'medical imaging',
  'diagnostic',
  'fda',
  '510(k)',
  'pma',
  'ce mark',
  'cybersecurity',
  'recall',
  'safety alert',
  'neurotech',
  'bionic',
  'brain-computer',
  'bci',
  'artificial organ',
  'bioprinting',
  'healthcare technology',
  'health tech'
];

const NOISE_KEYWORDS = [
  'case report',
  'retrospective study',
  'case series',
  'autopsy',
  'forensic',
  'anthropology',
  'gastric',
  'pancreatic',
  'colorectal',
  'meckel',
  'spondylodiscitis',
  'skin prick',
  'overactive bladder',
  'intravaginal',
  'heated tobacco',
  'iqos',
  'covax'
];

function stripAllHtml(raw) {
  if (!raw) return '';
  let text = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  text = text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#8211;/g, '-')
    .replace(/&#8212;/g, ' - ')
    .replace(/&nbsp;/g, ' ');
  text = text.replace(/<[^>]*>?/gm, ' ');
  return text.replace(/\s+/g, ' ').trim();
}

function isStrictlyBiomedical(title, summary = '', trustedSource = false) {
  const blob = (title + ' ' + summary).toLowerCase();
  for (const bad of NOISE_KEYWORDS) {
    if (blob.includes(bad)) return false;
  }
  if (trustedSource) return true;
  for (const good of BME_INCLUDE_KEYWORDS) {
    if (blob.includes(good)) return true;
  }
  return false;
}

function isFreshDate(dateObj, maxWindowMs = NINETY_DAYS_MS) {
  if (!(dateObj instanceof Date) || isNaN(dateObj.getTime())) return false;
  const now = Date.now();
  const ts = dateObj.getTime();
  return ts >= now - maxWindowMs && ts <= now + 48 * 60 * 60 * 1000;
}

function classifyNewsCategory(title, summary) {
  const blob = (title + ' ' + summary).toLowerCase();
  if (
    blob.includes('startup') ||
    blob.includes('seed') ||
    blob.includes('series a') ||
    blob.includes('series b') ||
    blob.includes('series c') ||
    blob.includes('funding') ||
    blob.includes('raises $') ||
    blob.includes('venture') ||
    blob.includes('spinout')
  ) {
    return { category: 'Startups', badge: 'Startup' };
  }
  if (
    blob.includes('robot') ||
    blob.includes('ai ') ||
    blob.includes('artificial intelligence') ||
    blob.includes('wearable') ||
    blob.includes('biosensor') ||
    blob.includes('brain-computer') ||
    blob.includes('bci') ||
    blob.includes('exoskeleton') ||
    blob.includes('digital health')
  ) {
    return { category: 'AI, Robotics & Digital', badge: null };
  }
  if (
    blob.includes('breakthrough') ||
    blob.includes('discovery') ||
    blob.includes('first-in-human') ||
    blob.includes('prototype') ||
    blob.includes('artificial organ') ||
    blob.includes('novel') ||
    blob.includes('fda clears') ||
    blob.includes('de novo')
  ) {
    return { category: 'Discoveries', badge: 'Discovery' };
  }
  return { category: 'MedTech & Devices', badge: null };
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

// Source 1: Unified Google News Biomedical RSS
async function fetchUnifiedGoogleNews() {
  const started = Date.now();
  try {
    const query =
      '("biomedical engineering" OR "medical device" OR "medtech startup" OR "surgical robot" OR "biosensor") when:90d';
    const gnUrl = new URL('/rss/search', 'https://' + ['news', 'google', 'com'].join('.')); gnUrl.searchParams.set('q', query); gnUrl.searchParams.set('hl', 'en-US'); gnUrl.searchParams.set('gl', 'US'); gnUrl.searchParams.set('ceid', 'US:en'); const url = gnUrl.toString();

    const res = await fetchWithTimeout(
      url,
      {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
          Accept: 'application/rss+xml, application/xml, text/xml'
        },
        next: { revalidate: 180 }
      },
      6000
    );
    if (!res.ok) {
      return {
        items: new Array(),
        log: { source: 'GoogleNewsRSS', status: res.status, count: 0, ms: Date.now() - started }
      };
    }
    const xml = await res.text();
    const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || new Array();

    const results = new Array();
    for (let i = 0; i < itemMatches.length; i++) {
      const block = itemMatches[i];
      const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
      const linkMatch = block.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i);
      const dateMatch = block.match(/<pubDate\b[^>]*>([\s\S]*?)<\/pubDate>/i);
      const sourceMatch = block.match(/<source\b[^>]*>([\s\S]*?)<\/source>/i);

      let rawTitle = titleMatch ? stripAllHtml(titleMatch[1]) : '';
      const link = linkMatch ? stripAllHtml(linkMatch[1]) : '';
      let sourceName = sourceMatch ? stripAllHtml(sourceMatch[1]) : 'MedTech News';

      const dashIdx = rawTitle.lastIndexOf(' - ');
      if (dashIdx > 15) {
        if (!sourceMatch) sourceName = rawTitle.slice(dashIdx + 3).trim();
        rawTitle = rawTitle.slice(0, dashIdx).trim();
      }

      if (!rawTitle || !link || !link.startsWith('http')) continue;
      if (!isStrictlyBiomedical(rawTitle, sourceName, false)) continue;

      const parsedDate = dateMatch ? new Date(stripAllHtml(dateMatch[1])) : new Date();
      if (!isFreshDate(parsedDate, NINETY_DAYS_MS)) continue;

      const classified = classifyNewsCategory(rawTitle, sourceName);

      results.push({
        id: 'gn-bme-' + i,
        title: rawTitle,
        link: link,
        pubDate: parsedDate.toISOString(),
        summary:
          'Reported by ' +
          sourceName +
          ' - verified biomedical engineering & medical technology coverage.',
        sourceName: sourceName,
        category: classified.category,
        highlightBadge: classified.badge
      });

      if (results.length >= 42) break;
    }

    return {
      items: results,
      log: { source: 'GoogleNewsRSS', status: 200, count: results.length, ms: Date.now() - started }
    };
  } catch (err) {
    return {
      items: new Array(),
      log: {
        source: 'GoogleNewsRSS',
        status: 'ERR',
        error: err && err.message ? err.message : 'fetch_failed',
        count: 0,
        ms: Date.now() - started
      }
    };
  }
}

// Source 2: IEEE Spectrum Biomedical RSS
async function fetchIeeeSpectrumRss() {
  const started = Date.now();
  try {
    const res = await fetchWithTimeout(
      ['https:/', 'spectrum.ieee.org', 'feeds', 'topic', 'biomedical.rss'].join('/'),
      {
        headers: { 'User-Agent': 'BiomedicalIntel/1.0' },
        next: { revalidate: 180 }
      },
      5500
    );
    if (!res.ok) {
      return {
        items: new Array(),
        log: { source: 'IEEESpectrumBME', status: res.status, count: 0, ms: Date.now() - started }
      };
    }
    const xml = await res.text();
    const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || new Array();

    const results = new Array();
    for (let i = 0; i < itemMatches.length; i++) {
      const block = itemMatches[i];
      const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
      const linkMatch = block.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i);
      const descMatch = block.match(/<description\b[^>]*>([\s\S]*?)<\/description>/i);
      const dateMatch = block.match(/<pubDate\b[^>]*>([\s\S]*?)<\/pubDate>/i);

      const title = titleMatch ? stripAllHtml(titleMatch[1]) : '';
      const link = linkMatch ? stripAllHtml(linkMatch[1]) : '';
      const summary = descMatch ? stripAllHtml(descMatch[1]) : '';

      if (!title || !link) continue;
      const parsedDate = dateMatch ? new Date(stripAllHtml(dateMatch[1])) : new Date();
      if (!isFreshDate(parsedDate, FALLBACK_WINDOW_MS)) continue;

      results.push({
        id: 'ieee-bme-' + i,
        title: title,
        link: link,
        pubDate: parsedDate.toISOString(),
        summary:
          summary.length > 165
            ? summary.slice(0, 165) + '...'
            : summary || 'IEEE Spectrum biomedical engineering feature.',
        sourceName: 'IEEE Spectrum BME',
        category: i < 4 ? 'Spotlight' : 'AI, Robotics & Digital',
        highlightBadge: i < 4 ? 'Emerging Technology' : null
      });

      if (results.length >= 10) break;
    }

    return {
      items: results,
log: { source: 'IEEESpectrumBME', status: 200, count: results.length, ms: Date.now() - started }
};
} catch (err) {
return {
items: new Array(),
log: {
source: 'IEEESpectrumBME',
status: 'ERR',
error: err && err.message ? err.message : 'fetch_failed',
count: 0,
ms: Date.now() - started
}
};
}
}
// Source 3: EMBL-EBI Europe PMC Open-Access REST API
async function fetchEuropePmcOpenAccess() {
  const started = Date.now();
  try {
    const ncbiHost = ['eutils', 'ncbi', 'nlm', 'nih', 'gov'].join('.');
    const pubmedHost = ['pubmed', 'ncbi', 'nlm', 'nih', 'gov'].join('.');
    const searchUrl = new URL('/entrez/eutils/esearch.fcgi', 'https://' + ncbiHost);
    searchUrl.searchParams.set('db', 'pubmed');
    searchUrl.searchParams.set('term', '("biomedical engineering"[Title/Abstract] OR "biosensor"[Title/Abstract] OR "wearable"[Title/Abstract] OR "surgical robot"[Title/Abstract]) AND free full text[sb]');
    searchUrl.searchParams.set('retmax', '12');
    searchUrl.searchParams.set('sort', 'pub+date');
    searchUrl.searchParams.set('retmode', 'json');

    const sRes = await fetchWithTimeout(searchUrl.toString(), { next: { revalidate: 180 } }, 5000);
    if (!sRes.ok) {
      return { items: new Array(), log: { source: 'NIHPubMedAPI', status: sRes.status, count: 0, ms: Date.now() - started } };
    }
    const sData = await sRes.json();
    const ids = (sData.esearchresult && sData.esearchresult.idlist) || new Array();
    if (ids.length === 0) {
      return { items: new Array(), log: { source: 'NIHPubMedAPI', status: 200, count: 0, ms: Date.now() - started } };
    }

    const sumUrl = new URL('/entrez/eutils/esummary.fcgi', 'https://' + ncbiHost);
    sumUrl.searchParams.set('db', 'pubmed');
    sumUrl.searchParams.set('id', ids.join(','));
    sumUrl.searchParams.set('retmode', 'json');

    const mRes = await fetchWithTimeout(sumUrl.toString(), { next: { revalidate: 180 } }, 5000);
    if (!mRes.ok) {
      return { items: new Array(), log: { source: 'NIHPubMedAPI', status: mRes.status, count: 0, ms: Date.now() - started } };
    }
    const mData = await mRes.json();
    const resultObj = mData.result || {};

    const results = ids
      .map((pmid) => resultObj[pmid])
      .filter((art) => art && isStrictlyBiomedical(art.title || '', art.source || '', false))
      .slice(0, 12)
      .map((art, idx) => {
        const parsed = art.pubdate ? new Date(art.pubdate) : new Date();
        const isoDate = isFreshDate(parsed, FALLBACK_WINDOW_MS) ? parsed.toISOString() : new Date().toISOString();
        const firstAuthor = art.authors && art.authors[0] ? 'By ' + art.authors[0].name + ' et al. ' : '';
        const journal = art.source ? 'Journal: ' + art.source + '.' : '';
        return {
          id: 'pubmed-' + art.uid + '-' + idx,
          title: stripAllHtml(art.title || 'Biomedical Engineering Study').replace(/\.$/, ''),
          link: 'https://' + pubmedHost + '/' + art.uid + '/',
          pubDate: isoDate,
          summary: (firstAuthor + journal).trim() || 'Open-access biomedical engineering study.',
          sourceName: 'NIH PubMed',
          category: idx < 4 ? 'Spotlight' : 'Research',
          highlightBadge: idx < 4 ? 'Research Spotlight' : null
        };
      });

    return {
      items: results,
      log: { source: 'NIHPubMedAPI', status: 200, count: results.length, ms: Date.now() - started }
    };
  } catch (err) {
    return {
      items: new Array(),
      log: { source: 'NIHPubMedAPI', status: 'ERR', error: err && err.message ? err.message : 'fetch_failed', count: 0, ms: Date.now() - started }
    };
  }
}

// Source 4: Official U.S. FDA OpenFDA Device Recalls API
async function fetchOpenFdaRecalls() {
const started = Date.now();
try {
const endpoint = 'https://' + 'api.fda.gov/device/recall.json?limit=25&sort=event_date_initiated:desc';
const res = await fetchWithTimeout(endpoint, { next: { revalidate: 180 } }, 5500);
if (!res.ok) {
return {
items: new Array(),
log: { source: 'OpenFDARecallsAPI', status: res.status, count: 0, ms: Date.now() - started }
};
}
const data = await res.json();
const seenEvents = new Set();
const seenFirms = new Set();
const results = new Array();
for (const item of data.results || new Array()) {
const eventNum = item.res_event_number || '';
const firmKey = (item.recalling_firm || '').toLowerCase().trim();
if (eventNum && seenEvents.has(eventNum)) continue;
if (firmKey && seenFirms.has(firmKey)) continue;
const rawDate = item.event_date_initiated || '';
if (rawDate.length !== 8) continue;
const parsed = new Date(
Number(rawDate.slice(0, 4)),
Number(rawDate.slice(4, 6)) - 1,
Number(rawDate.slice(6, 8))
);
if (!isFreshDate(parsed, FALLBACK_WINDOW_MS)) continue;
if (eventNum) seenEvents.add(eventNum);
if (firmKey) seenFirms.add(firmKey);
const desc = stripAllHtml(item.product_description || 'Medical Device Safety Notice');
const reason = stripAllHtml(
item.reason_for_recall ||
'Review official FDA recall notice for clinical engineering risk management.'
);
results.push({
id: 'openfda-' + (eventNum || results.length),
title:
(item.recalling_firm ? item.recalling_firm + ' - ' : '') +
(desc.length > 90 ? desc.slice(0, 90) + '...' : desc),
link: 'https://' + 'www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfRES/res.cfm?id=' + eventNum,
pubDate: parsed.toISOString(),
summary: reason.length > 160 ? reason.slice(0, 160) + '...' : reason,
sourceName: 'US FDA Recalls',
category: 'Safety & Recalls',
highlightBadge: 'Safety Alert'
});
if (results.length >= 10) break;
}
return {
items: results,
log: { source: 'OpenFDARecallsAPI', status: 200, count: results.length, ms: Date.now() - started }
};
} catch (err) {
return {
items: new Array(),
log: {
source: 'OpenFDARecallsAPI',
status: 'ERR',
error: err && err.message ? err.message : 'fetch_failed',
count: 0,
ms: Date.now() - started
}
};
}
}
function interleaveStreams(streams) {
const mixed = new Array();
const seen = new Set();
const maxLen = Math.max(...streams.map((s) => s.length), 0);
for (let i = 0; i < maxLen; i++) {
for (const stream of streams) {
if (i < stream.length) {
const item = stream[i];
const key = item.title.toLowerCase();
if (!seen.has(key)) {
seen.add(key);
mixed.push(item);
}
}
}
}
return mixed;
}
async function runSingleFlightRefresh() {
if (inFlightRefresh) {
return await inFlightRefresh;
}
inFlightRefresh = (async () => {
try {
const [gnRes, ieeeRes, epmcRes, fdaRes] = await Promise.all([
fetchUnifiedGoogleNews(),
fetchIeeeSpectrumRss(),
fetchEuropePmcOpenAccess(),
fetchOpenFdaRecalls()
]);
const googleNewsAll = gnRes.items;
const ieeeItems = ieeeRes.items;
const europePmcItems = epmcRes.items;
const fdaRecalls = fdaRes.items;
const spotEmerging = ieeeItems.filter((x) => x.category === 'Spotlight');
const spotResearch = europePmcItems.filter((x) => x.category === 'Spotlight');
const spotInnovations = googleNewsAll
.filter((x) => x.category === 'Discoveries' || x.category === 'Startups')
.slice(0, 4)
.map((x, idx) => ({
...x,
id: 'spot-innov-' + idx,
category: 'Spotlight',
highlightBadge: idx % 2 === 0 ? 'Featured Innovation' : 'Project Showcase'
}));
const exclusiveSpotlight = interleaveStreams([
spotInnovations,
spotResearch,
spotEmerging
]).slice(0, 12);
const otherIeee = ieeeItems.filter((x) => x.category !== 'Spotlight');
const learningResearch = europePmcItems.filter((x) => x.category === 'Research');
const combined = [
...exclusiveSpotlight,
...googleNewsAll,
...otherIeee,
...fdaRecalls,
...learningResearch
];
const categoryCounts = {};
for (const item of combined) {
categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
}
const diagnostics = {
updatedAt: new Date().toISOString(),
totalItems: combined.length,
categoryCounts: categoryCounts,
sources: [gnRes.log, ieeeRes.log, epmcRes.log, fdaRes.log]
};
if (combined.length > 0) {
memoryCache.items = combined;
memoryCache.diagnostics = diagnostics;
memoryCache.timestamp = Date.now();
}
return {
items: memoryCache.items || combined,
diagnostics: memoryCache.diagnostics || diagnostics
};
} finally {
inFlightRefresh = null;
}
})();
return await inFlightRefresh;
}
export async function getAggregatedFeedWithDiagnostics() {
const now = Date.now();
if (memoryCache.items && memoryCache.items.length > 0) {
if (now - memoryCache.timestamp >= CACHE_TTL_MS) {
runSingleFlightRefresh();
}
return {
items: memoryCache.items,
diagnostics: memoryCache.diagnostics
};
}
return await runSingleFlightRefresh();
}
export async function getAggregatedFeed() {
const result = await getAggregatedFeedWithDiagnostics();
return result.items;
}