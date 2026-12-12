// Expert Zero-Cost Biomedical Intelligence Aggregator
// Includes 100% Dynamic Global 'Spotlight' Trending Stream (Nature BME + MIT Tech Review + HN Trending Tech)

let memoryCache = {
  items: null,
  timestamp: 0,
  refreshing: false
};

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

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
  'vulnerability',
  'recall',
  'safety alert',
  'health technology',
  'neurotech',
  'bionic',
  'brain-computer',
  'bci'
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
  'recipe',
  'crypto',
  'nft',
  'celebrity'
];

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

function detectHighlightBadge(title, summary) {
  const blob = (title + ' ' + summary).toLowerCase();
  if (
    blob.includes('startup') ||
    blob.includes('seed') ||
    blob.includes('series a') ||
    blob.includes('series b') ||
    blob.includes('funding') ||
    blob.includes('raises $') ||
    blob.includes('spinout')
  ) {
    return 'Startup';
  }
  if (
    blob.includes('breakthrough') ||
    blob.includes('first-in-human') ||
    blob.includes('prototype') ||
    blob.includes('fda clears') ||
    blob.includes('de novo') ||
    blob.includes('novel')
  ) {
    return 'New Discovery';
  }
  return null;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 3000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

function isValidPastOrCurrentDate(dateObj) {
  if (!(dateObj instanceof Date) || isNaN(dateObj.getTime())) return false;
  const year = dateObj.getFullYear();
  const maxAllowed = Date.now() + 7 * 24 * 60 * 60 * 1000;
  return year >= 2020 && dateObj.getTime() <= maxAllowed;
}

function decodeXmlEntities(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]*>?/gm, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#8211;/g, '-')
    .replace(/&#8212;/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseRssItems(xmlText, sourceName, category, trustedSource, idPrefix, limit = 6) {
  const results = [];
  const itemMatches = xmlText.match(/<item\b[\s\S]*?<\/item>/gi) || [];

  for (let i = 0; i < itemMatches.length; i++) {
    const block = itemMatches[i];
    const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i);
    const descMatch = block.match(/<description\b[^>]*>([\s\S]*?)<\/description>/i);
    const dateMatch = block.match(/<pubDate\b[^>]*>([\s\S]*?)<\/pubDate>/i);

    const title = titleMatch ? decodeXmlEntities(titleMatch[1]) : '';
    const link = linkMatch ? decodeXmlEntities(linkMatch[1]) : '';
    const summary = descMatch ? decodeXmlEntities(descMatch[1]) : '';

    if (!title || !link || !link.startsWith('http')) continue;
    if (!isStrictlyBiomedical(title, summary, trustedSource)) continue;

    const parsedDate = dateMatch ? new Date(dateMatch[1].trim()) : new Date();
    const isoDate = isValidPastOrCurrentDate(parsedDate)
      ? parsedDate.toISOString()
      : new Date().toISOString();

    results.push({
      id: idPrefix + '-' + i,
      title: title,
      link: link,
      pubDate: isoDate,
      summary:
        summary.length > 165
          ? summary.slice(0, 165) + '...'
          : summary || 'Verified update from ' + sourceName + '.',
      sourceName: sourceName,
      category: category,
      highlightBadge: category === 'Spotlight' ? 'Spotlight' : detectHighlightBadge(title, summary)
    });

    if (results.length >= limit) break;
  }

  return results;
}

async function fetchRssSource(rssUrl, sourceName, category, trustedSource, idPrefix, limit = 6) {
  try {
    const res = await fetchWithTimeout(
      rssUrl,
      {
        headers: { 'User-Agent': 'BiomedicalIntel/1.0 (+https://vercel.app)' },
        next: { revalidate: 21600 }
      },
      3200
    );
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssItems(xml, sourceName, category, trustedSource, idPrefix, limit);
  } catch {
    return [];
  }
}

async function fetchTrendingTechSpotlight() {
  try {
    const endpoint =
      'https://' +
      'https://algolia.com>35&hitsPerPage=15';
    const res = await fetchWithTimeout(endpoint, { next: { revalidate: 21600 } }, 2800);
    if (!res.ok) return [];
    const data = await res.json();
    const hits = data.hits || [];

    return hits
      .filter((h) => h.title && h.url && isStrictlyBiomedical(h.title, '', false))
      .slice(0, 5)
      .map((h, idx) => ({
        id: 'hn-spot-' + (h.objectID || idx),
        title: h.title.trim(),
        link: h.url,
        pubDate: h.created_at ? new Date(h.created_at).toISOString() : new Date().toISOString(),
        summary:
          'Global trending MedTech & engineering discussion (' +
          (h.points || 50) +
          ' upvotes, ' +
          (h.num_comments || 10) +
          ' comments).',
        sourceName: 'Global Tech Trending',
        category: 'Spotlight',
        highlightBadge: 'Spotlight'
      }));
  } catch {
    return [];
  }
}

async function fetchOpenFdaRecalls() {
  try {
    const endpoint =
      'https://' + 'api.fda.gov/device/recall.json?limit=20&sort=event_date_initiated:desc';
    const res = await fetchWithTimeout(endpoint, { next: { revalidate: 21600 } }, 2800);
    if (!res.ok) return [];
    const data = await res.json();

    const seenEvents = new Set();
    const seenFirms = new Set();
    const results = [];

    for (const item of data.results || []) {
      const eventNum = item.res_event_number || '';
      const firmKey = (item.recalling_firm || '').toLowerCase().trim();
      if (eventNum && seenEvents.has(eventNum)) continue;
      if (firmKey && seenFirms.has(firmKey)) continue;

      if (eventNum) seenEvents.add(eventNum);
      if (firmKey) seenFirms.add(firmKey);

      const rawDate = item.event_date_initiated || '';
      const parsed =
        rawDate.length === 8
          ? new Date(
              Number(rawDate.slice(0, 4)),
              Number(rawDate.slice(4, 6)) - 1,
              Number(rawDate.slice(6, 8))
            )
          : new Date();
      const isoDate = isValidPastOrCurrentDate(parsed)
        ? parsed.toISOString()
        : new Date().toISOString();

      const desc = (item.product_description || 'Medical Device Safety Notice')
        .replace(/\s+/g, ' ')
        .trim();
      const reason = (
        item.reason_for_recall ||
        'Review official FDA recall notice for clinical engineering risk management.'
      )
        .replace(/\s+/g, ' ')
        .trim();

      results.push({
        id: 'openfda-' + (eventNum || results.length),
        title:
          (item.recalling_firm ? item.recalling_firm + ' - ' : '') +
          (desc.length > 90 ? desc.slice(0, 90) + '...' : desc),
        link:
          'https://' +
          'www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfRES/res.cfm?id=' +
          eventNum,
        pubDate: isoDate,
        summary: reason.length > 160 ? reason.slice(0, 160) + '...' : reason,
        sourceName: 'US FDA Recalls',
        category: 'Safety & Recalls',
        highlightBadge: 'Safety Alert'
      });

      if (results.length >= 6) break;
    }

    return results;
  } catch {
    return [];
  }
}

async function fetchTargetedPubMedForLearning() {
  try {
    const query =
      '(%22biomedical+engineering%22[Title/Abstract]+OR+%22medical+instrumentation%22[Title/Abstract]+OR+%22biosensors%22[Title/Abstract]+OR+%22medical+robotics%22[Title/Abstract]+OR+%22wearable+medical+devices%22[Title/Abstract])+AND+free+full+text[sb]+NOT+%22case+report%22[Title]';
    const searchUrl =
      'https://' +
      'eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=' +
      query +
      '&retmax=16&sort=pub+date&retmode=json';
const sRes = await fetchWithTimeout(searchUrl, { next: { revalidate: 21600 } }, 2800);
if (!sRes.ok) return [];
const sData = await sRes.json();
const ids = (sData.esearchresult && sData.esearchresult.idlist) || [];
if (ids.length === 0) return [];
const sumUrl =
'https://' +
'eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=' +
ids.join(',') +
'&retmode=json';
const mRes = await fetchWithTimeout(sumUrl, { next: { revalidate: 21600 } }, 2800);
if (!mRes.ok) return [];
const mData = await mRes.json();
const resultObj = mData.result || {};
return ids
.map((pmid) => resultObj[pmid])
.filter((art) => art && isStrictlyBiomedical(art.title || '', art.source || '', false))
.slice(0, 10)
.map((art, idx) => {
const parsed = art.pubdate ? new Date(art.pubdate) : new Date();
const isoDate = isValidPastOrCurrentDate(parsed)
? parsed.toISOString()
: new Date().toISOString();
const firstAuthor =
art.authors && art.authors[0] ? 'By ' + art.authors[0].name + ' et al. ' : '';
const source = art.source ? 'Published in ' + art.source + '.' : '';
return {
id: 'pubmed-learn-' + art.uid + '-' + idx,
title: (art.title || 'PubMed Biomedical Research').replace(/.$/, ''),
link: 'https://' + 'pubmed.ncbi.nlm.nih.gov/' + art.uid + '/',
pubDate: isoDate,
summary: (firstAuthor + source).trim() || 'Open-access biomedical engineering research.',
sourceName: 'NIH PubMed',
category: 'Research'
};
});
} catch {
return [];
}
}
async function fetchEuropePmcForLearning() {
try {
const endpoint =
'https://' +
'www.ebi.ac.uk/europepmc/webservices/rest/search?query=(TITLE:%22biomedical+engineering%22+OR+TITLE:%22medical+device%22+OR+TITLE:%22biosensor%22+OR+TITLE:%22surgical+robot%22)+AND+OPEN_ACCESS:y&resultType=core&pageSize=10&sort=P_PDATE_D+desc&format=json';
const res = await fetchWithTimeout(endpoint, { next: { revalidate: 21600 } }, 2800);
if (!res.ok) return [];
const data = await res.json();
const list = (data.resultList && data.resultList.result) || [];
return list
.filter((r) => r.title && isStrictlyBiomedical(r.title, r.journalTitle || '', false))
.slice(0, 8)
.map((r, idx) => ({
id: 'epmc-learn-' + (r.id || idx),
title: r.title.replace(/.$/, ''),
link: r.doi
? 'https://' + 'doi.org/' + r.doi
: 'https://' + 'europepmc.org/article/MED/' + (r.pmid || ''),
pubDate: r.firstPublicationDate
? new Date(r.firstPublicationDate).toISOString()
: new Date().toISOString(),
summary:
(r.authorString ? 'By ' + r.authorString + '. ' : '') +
(r.journalTitle ? 'Journal: ' + r.journalTitle + '.' : ''),
sourceName: 'Europe PMC',
category: 'Research'
}));
} catch {
return [];
}
}
function interleaveStreams(streams) {
const mixed = [];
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
async function refreshCache() {
if (memoryCache.refreshing) return memoryCache.items || [];
memoryCache.refreshing = true;
try {
const [
natureBme,
mitTechBio,
hnSpotlight,
medtechDive,
medDeviceNet,
massDevice,
fdaRecalls,
healthCanadaRecalls,
cisaMedical,
ieeeBio,
healthcareIt,
whoNews,
nihNews,
pubmedResearch,
europePmcResearch
] = await Promise.all([
fetchRssSource('https://' + 'nature.com', 'Nature Biomedical Eng.', 'Spotlight', true, 'nbme', 5),
fetchRssSource('https://' + 'technologyreview.com', 'MIT Tech Review', 'Spotlight', false, 'mittr', 5),
fetchTrendingTechSpotlight(),
fetchRssSource('https://' + 'medtechdive.com', 'MedTech Dive', 'MedTech & Devices', true, 'mtd', 5),
fetchRssSource('https://' + 'medicaldevice-network.com', 'Medical Device Network', 'MedTech & Devices', true, 'mdn', 5),
fetchRssSource('https://' + 'massdevice.com', 'MassDevice', 'MedTech & Devices', true, 'msd', 5),
fetchOpenFdaRecalls(),
fetchRssSource('https://' + 'recalls-rappels.canada.ca/en/feed/medical-devices', 'Health Canada Recalls', 'Safety & Recalls', true, 'hcrec', 4),
fetchRssSource('https://' + 'www.cisa.gov/cybersecurity-advisories/ics-medical-advisories.xml', 'CISA Medical Cyber', 'Safety & Recalls', true, 'cisa', 4),
fetchRssSource('https://' + 'spectrum.ieee.org/feeds/topic/biomedical.rss', 'IEEE Spectrum BME', 'AI, Robotics & Digital', true, 'iee', 5),
fetchRssSource('https://' + 'healthcareitnews.com', 'Healthcare IT News', 'AI, Robotics & Digital', false, 'hitn', 5),
fetchRssSource('https://' + 'www.who.int/rss-feeds/news-english.xml', 'WHO Global Health', 'Global Health Tech', false, 'who', 4),
fetchRssSource('https://' + 'www.nih.gov/news-events/news-releases/feed.xml', 'NIH Biomedical News', 'Global Health Tech', false, 'nih', 4),
fetchTargetedPubMedForLearning(),
fetchEuropePmcForLearning()
]);
const spotlightStream = interleaveStreams([natureBme, hnSpotlight, mitTechBio]);
const homeStreams = interleaveStreams([
spotlightStream,
medtechDive,
fdaRecalls,
ieeeBio,
whoNews,
medDeviceNet,
healthCanadaRecalls,
healthcareIt,
nihNews,
massDevice,
cisaMedical
]);
const learningResearch = interleaveStreams([pubmedResearch, europePmcResearch]);
const combined = [...homeStreams, ...learningResearch];
if (combined.length > 0) {
memoryCache.items = combined;
memoryCache.timestamp = Date.now();
}
return combined;
} finally {
memoryCache.refreshing = false;
}
}
export async function getAggregatedFeed() {
const now = Date.now();
if (memoryCache.items && memoryCache.items.length > 0) {
if (now - memoryCache.timestamp >= CACHE_TTL_MS) {
refreshCache();
}
return memoryCache.items;
}
return await refreshCache();
}