// Multi-Source Dynamic Biomedical News, Startups & New Discovery Aggregator
// Home Feed: MedTech Dive, Medical Device Network, Fierce MedTech, MassDevice, IEEE Spectrum, ScienceDaily
// Learning -> Research Paper: NIH PubMed Open-Access Biomedical Engineering Studies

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
  'startup',
  'fda clears',
  '510(k)',
  'pma',
  'ce mark',
  'neurotech',
  'bionic'
];

const STARTUP_KEYWORDS = [
  'startup',
  'seed',
  'series a',
  'series b',
  'series c',
  'funding',
  'raises $',
  'raised $',
  'venture',
  'spinout',
  'spin-off',
  'incubator',
  'accelerator',
  'biotech startup',
  'medtech startup'
];

const DISCOVERY_KEYWORDS = [
  'breakthrough',
  'discovery',
  'first-in-human',
  'novel',
  'prototype',
  'next-gen',
  'next-generation',
  'ai-powered',
  'new sensor',
  'new device',
  'innovation',
  'engineered',
  'develops',
  'unveils',
  'fda clears',
  'de novo'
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
  'intravaginal'
];

function classifyHomeFeedCategory(title, summary) {
  const blob = (title + ' ' + summary).toLowerCase();
  for (const kw of STARTUP_KEYWORDS) {
    if (blob.includes(kw)) return 'Startups';
  }
  for (const kw of DISCOVERY_KEYWORDS) {
    if (blob.includes(kw)) return 'New Discoveries';
  }
  return 'Biomedical News';
}

function isStrictlyBiomedical(title, summary = '', trustedBmeFeed = false) {
  const blob = (title + ' ' + summary).toLowerCase();
  for (const bad of NOISE_KEYWORDS) {
    if (blob.includes(bad)) return false;
  }
  if (trustedBmeFeed) return true;
  for (const good of BME_INCLUDE_KEYWORDS) {
    if (blob.includes(good)) return true;
  }
  return false;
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

function parseRssItems(xmlText, sourceName, trustedBmeFeed, idPrefix) {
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
    if (!isStrictlyBiomedical(title, summary, trustedBmeFeed)) continue;

    const parsedDate = dateMatch ? new Date(dateMatch[1].trim()) : new Date();
    const isoDate = isValidPastOrCurrentDate(parsedDate)
      ? parsedDate.toISOString()
      : new Date().toISOString();

    const category = classifyHomeFeedCategory(title, summary);

    results.push({
      id: idPrefix + '-' + i,
      title: title,
      link: link,
      pubDate: isoDate,
      summary:
        summary.length > 165
          ? summary.slice(0, 165) + '...'
          : summary || 'Latest MedTech & biomedical engineering coverage from ' + sourceName + '.',
      sourceName: sourceName,
      category: category,
      role: 'R&D'
    });

    if (results.length >= 8) break;
  }

  return results;
}

async function fetchRssSource(rssUrl, sourceName, trustedBmeFeed, idPrefix) {
  try {
    const res = await fetchWithTimeout(
      rssUrl,
      {
        headers: {
          'User-Agent': 'BiomedicalIntel/1.0 (+https://vercel.app)'
        },
        next: { revalidate: 21600 }
      },
      3200
    );
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssItems(xml, sourceName, trustedBmeFeed, idPrefix);
  } catch {
    return [];
  }
}

async function fetchPubMedForLearning() {
  try {
    const searchUrl =
      'https://' +
      'eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=(%22biomedical+engineering%22[Title/Abstract]+OR+%22medical+device%22[Title/Abstract]+OR+%22clinical+engineering%22[Title/Abstract]+OR+%22biosensor%22[Title/Abstract])+AND+free+full+text[sb]+NOT+%22case+report%22[Title]&retmax=12&sort=pub+date&retmode=json';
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
      .slice(0, 8)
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
          title: (art.title || 'PubMed Biomedical Research').replace(/\.$/, ''),
          link: 'https://' + 'pubmed.ncbi.nlm.nih.gov/' + art.uid + '/',
          pubDate: isoDate,
          summary: (firstAuthor + source).trim() || 'Open-access biomedical engineering research.',
          sourceName: 'NIH PubMed',
          category: 'Research',
          role: 'Academic'
        };
      });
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
      medtechDive,
      medDeviceNet,
      fierceMedTech,
      massDevice,
      ieeeBio,
      scienceDailyBio,
      pubmedResearch
    ] = await Promise.all([
      fetchRssSource('https://' + 'https://medtechdive.com', 'MedTech Dive', true, 'mtd'),
      fetchRssSource('https://' + 'https://medicaldevice-network.com', 'Medical Device Network', true, 'mdn'),
      fetchRssSource('https://' + 'https://fiercebiotech.com', 'Fierce MedTech', true, 'fmt'),
      fetchRssSource('https://' + 'https://massdevice.com', 'MassDevice', true, 'msd'),
      fetchRssSource('https://' + 'spectrum.ieee.org/feeds/topic/biomedical.rss', 'IEEE Spectrum', true, 'iee'),
      fetchRssSource('https://' + 'https://sciencedaily.com', 'ScienceDaily BME', true, 'sdb'),
      fetchPubMedForLearning()
    ]);

    const newsStreams = interleaveStreams([
      medtechDive,
      fierceMedTech,
      medDeviceNet,
massDevice,
ieeeBio,
scienceDailyBio
]);
const combined = [...newsStreams, ...pubmedResearch];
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