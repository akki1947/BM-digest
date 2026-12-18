export const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
export const FALLBACK_WINDOW_MS = 180 * 24 * 60 * 60 * 1000;

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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
    .replace(/'/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/’/g, "'")
    .replace(/‘/g, "'")
    .replace(/“/g, '"')
    .replace(/”/g, '"')
    .replace(/–/g, '-')
    .replace(/—/g, ' - ')
    .replace(/&nbsp;/g, ' ');
  text = text.replace(/<[^>]*>?/gm, ' ');
  return text.replace(/\s+/g, ' ').trim();
}

export function cleanSummary(raw, maxLen = 220) {
  const cleaned = stripAllHtml(raw);
  if (!cleaned || cleaned.length <= maxLen) return cleaned;
  const slice = cleaned.slice(0, maxLen);
  const lastSentence = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
  if (lastSentence >= Math.floor(maxLen * 0.55)) {
    return slice.slice(0, lastSentence + 1).trim();
  }
  const lastSpace = slice.lastIndexOf(' ');
  const bounded = lastSpace > 40 ? slice.slice(0, lastSpace) : slice;
  return bounded.replace(/[,;:\-]+$/, '').trim() + '...';
}

export function formatPortalDate(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return '';
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = MONTHS_SHORT[d.getUTCMonth()];
  const year = d.getUTCFullYear();
  return `${day} ${month} ${year}`;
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