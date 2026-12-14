export const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
export const FALLBACK_WINDOW_MS = 180 * 24 * 60 * 60 * 1000;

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
  'bioprinting'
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
  'sports',
  'racket',
  'athlete',
  'tennis',
  'soccer',
  'football'
];

export function stripAllHtml(raw) {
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

export function isStrictlyBiomedical(title, summary = '', trustedSource = false) {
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

export function isFreshDate(dateObj, maxWindowMs = NINETY_DAYS_MS) {
  if (!(dateObj instanceof Date) || isNaN(dateObj.getTime())) return false;
  const now = Date.now();
  const ts = dateObj.getTime();
  return ts >= now - maxWindowMs && ts <= now + 48 * 60 * 60 * 1000;
}

export function classifyNewsCategory(title, summary) {
  const blob = (title + ' ' + summary).toLowerCase();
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
    blob.includes('implantable')
  ) {
    return { category: 'Discoveries', badge: 'Invention' };
  }
  return { category: 'MedTech & Devices', badge: null };
}

export async function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

export function interleaveStreams(streams) {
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