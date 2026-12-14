import { stripAllHtml, fetchWithTimeout } from './helpers';

let jobsCache = {
  items: null,
  timestamp: 0
};

let inFlightJobs = null;
const JOBS_TTL_MS = 10 * 60 * 1000;

// Every live job title MUST contain at least one strict biomedical/clinical/MedTech term
const STRICT_BIOMEDICAL_TITLE_TERMS = [
  'biomedical',
  'clinical engineer',
  'bmet',
  'medical device',
  'medtech',
  'biosensor',
  'ultrasound',
  'mri',
  'radiology',
  'prosthetic',
  'implant',
  'pacemaker',
  'defibrillator',
  'ventilator',
  'surgical robot',
  'regulatory affairs',
  'iso 13485',
  'iec 60601',
  'biomaterial',
  'tissue engineer',
  'bioinformatic',
  'biostatistic',
  'clinical trial',
  'clinical research',
  'biotech',
  'medical equipment',
  'healthcare technology',
  'health tech',
  'healthtech',
  'hospital engineer'
];

const NON_BME_TITLE_BLOCKLIST = [
  'sales',
  'account executive',
  'marketing',
  'recruiter',
  'customer support',
  'customer success',
  'copywriter',
  'seo',
  'accountant',
  'bookkeeper',
  'registered nurse',
  'staff nurse',
  'pharmacist',
  'dentist',
  'therapist',
  'social worker'
];

function isVerifiedBiomedicalJob(title, company = '') {
  const t = title.toLowerCase();
  const c = company.toLowerCase();

  for (const bad of NON_BME_TITLE_BLOCKLIST) {
    if (t.includes(bad)) return false;
  }

  for (const term of STRICT_BIOMEDICAL_TITLE_TERMS) {
    if (t.includes(term)) return true;
  }

  const pureMedTechFirms = [
    'medtronic',
    'siemens healthineers',
    'ge healthcare',
    'philips',
    'stryker',
    'boston scientific',
    'abbott',
    'baxter',
    'edwards lifesciences',
    'intuitive surgical',
    'zimmer biomet',
    'draeger',
    'mindray',
    'roche diagnostics',
    'illumina'
  ];
  for (const firm of pureMedTechFirms) {
    if (c.includes(firm) && (t.includes('engineer') || t.includes('technician') || t.includes('scientist') || t.includes('specialist'))) {
      return true;
    }
  }

  return false;
}

function classifyJobTrack(title, location = '', desc = '') {
  const blob = (title + ' ' + location + ' ' + desc).toLowerCase();
  if (
    blob.includes('uae') ||
    blob.includes('dubai') ||
    blob.includes('abu dhabi') ||
    blob.includes('saudi') ||
    blob.includes('riyadh') ||
    blob.includes('qatar') ||
    blob.includes('mena') ||
    blob.includes('middle east')
  ) {
    return 'MENA & Global';
  }
  if (
    blob.includes('fellowship') ||
    blob.includes('phd') ||
    blob.includes('postdoc') ||
    blob.includes('intern') ||
    blob.includes('f31') ||
    blob.includes('f32') ||
    blob.includes('t32') ||
    blob.includes('k99')
  ) {
    return 'Academic & Fellowships';
  }
  if (
    blob.includes('regulatory') ||
    blob.includes('iso 13485') ||
    blob.includes('iec 60601') ||
    blob.includes('quality') ||
    blob.includes('compliance') ||
    blob.includes('validation')
  ) {
    return 'Regulatory & QA';
  }
  if (
    blob.includes('technician') ||
    blob.includes('bmet') ||
    blob.includes('clinical engineer') ||
    blob.includes('hospital') ||
    blob.includes('field service') ||
    blob.includes('medical equipment') ||
    blob.includes('maintenance')
  ) {
    return 'Clinical / HTM';
  }
  return 'MedTech R&D';
}

// Source 1: Jobicy Global MedTech & Healthcare Engineering API (Strict Title Gate)
async function fetchJobicyBiomedicalRoles() {
  try {
    const jobicyHost = ['jobicy', 'com'].join('.');
    const url = new URL('/api/v2/remote-jobs', 'https://' + jobicyHost);
    url.searchParams.set('count', '40');
    url.searchParams.set('tag', 'medical');

    const res = await fetchWithTimeout(url.toString(), { next: { revalidate: 600 } }, 5500);
    if (!res.ok) return new Array();
    const data = await res.json();
    const jobs = data.jobs || new Array();
    const results = new Array();

    for (let i = 0; i < jobs.length; i++) {
      const j = jobs.at(i);
      const title = stripAllHtml(j.jobTitle || '');
      const company = stripAllHtml(j.companyName || 'MedTech Organization');
      const loc = stripAllHtml(j.jobGeo || 'Global Remote');
      const rawDesc = stripAllHtml(j.jobExcerpt || j.jobDescription || '');
      if (!title || !j.url || !isVerifiedBiomedicalJob(title, company)) continue;

      results.push({
        id: 'jobicy-bme-' + (j.id || i),
        title: title,
        company: company,
        location: loc,
        track: classifyJobTrack(title, loc, rawDesc),
        sourceTag: 'Jobicy MedTech',
        pubDate: j.pubDate || new Date().toISOString(),
        link: j.url,
        summary: rawDesc.length > 155 ? rawDesc.slice(0, 155) + '...' : rawDesc || 'Verified biomedical & MedTech engineering role.'
      });
      if (results.length >= 10) break;
    }
    return results;
  } catch {
    return new Array();
  }
}

// Source 2: RemoteOK HealthTech & Biotech Board (Strict Title Gate)
async function fetchRemoteOkBiomedicalRoles() {
  try {
    const rokHost = ['remoteok', 'com'].join('.');
    const url = new URL('/api', 'https://' + rokHost);
    const res = await fetchWithTimeout(
      url.toString(),
      { headers: { 'User-Agent': 'BiomedicalIntel/1.0' }, next: { revalidate: 600 } },
      5500
    );
    if (!res.ok) return new Array();
    const data = await res.json();
    const list = Array.isArray(data) ? data.slice(1) : new Array();
    const results = new Array();

    for (let i = 0; i < list.length; i++) {
      const j = list.at(i);
      if (!j || !j.position) continue;
      const title = stripAllHtml(j.position);
      const company = stripAllHtml(j.company || 'HealthTech Employer');
      const loc = stripAllHtml(j.location || 'Global Remote');
      const rawDesc = stripAllHtml(j.description || '');
      if (!j.url || !isVerifiedBiomedicalJob(title, company)) continue;

      results.push({
        id: 'rok-bme-' + (j.id || i),
        title: title,
        company: company,
        location: loc || 'Global Remote',
        track: classifyJobTrack(title, loc, rawDesc),
        sourceTag: 'RemoteOK HealthTech',
        pubDate: j.date || new Date().toISOString(),
        link: j.url,
        summary: rawDesc.length > 155 ? rawDesc.slice(0, 155) + '...' : 'Biomedical device, biotech & clinical software engineering role.'
      });
      if (results.length >= 10) break;
    }
    return results;
  } catch {
    return new Array();
  }
}

// Source 3: Arbeitnow Global Engineering Board (Strict Title Gate)
async function fetchArbeitnowBiomedicalRoles() {
  try {
    const arbHost = ['www', 'arbeitnow', 'com'].join('.');
    const url = new URL('/api/job-board-api', 'https://' + arbHost);
    const res = await fetchWithTimeout(url.toString(), { next: { revalidate: 600 } }, 5500);
    if (!res.ok) return new Array();
    const data = await res.json();
    const jobs = data.data || new Array();
    const results = new Array();

    for (let i = 0; i < jobs.length; i++) {
      const j = jobs.at(i);
      const title = stripAllHtml(j.title || '');
      const company = stripAllHtml(j.company_name || 'MedTech Employer');
      const loc = stripAllHtml(j.location || 'Europe / Global');
      const rawDesc = stripAllHtml(j.description || '');
      if (!title || !j.url || !isVerifiedBiomedicalJob(title, company)) continue;

      const createdTs = j.created_at ? new Date(j.created_at * 1000).toISOString() : new Date().toISOString();
      results.push({
        id: 'arb-bme-' + (j.slug || i),
        title: title,
        company: company,
        location: j.remote ? loc + ' (Remote)' : loc,
        track: classifyJobTrack(title, loc, rawDesc),
        sourceTag: 'Arbeitnow MedTech',
        pubDate: createdTs,
        link: j.url,
        summary: rawDesc.length > 155 ? rawDesc.slice(0, 155) + '...' : rawDesc || 'Biomedical engineering & clinical device opportunity.'
      });
      if (results.length >= 10) break;
    }
    return results;
  } catch {
    return new Array();
  }
}

// Source 4: NIH RePORTER Funded Biomedical Engineering Fellowships (F31 / F32 / T32 / K99)
async function fetchNihBmeFellowships() {
  try {
    const nihRepHost = ['api', 'reporter', 'nih', 'gov'].join('.');
    const nihPortalHost = ['reporter', 'nih', 'gov'].join('.');
    const url = new URL('/v2/projects/search', 'https://' + nihRepHost);
    const currentYear = new Date().getFullYear();

    const body = {
      criteria: {
        fiscal_years: new Array(currentYear, currentYear - 1),
        activity_codes: new Array('F31', 'F32', 'T32', 'K99'),
        advanced_text_search: {
          operator: 'or',
          search_field: 'projecttitle',
          search_text: 'biomedical engineering biosensor neural imaging surgical robotics biomaterials'
        }
      },
      offset: 0,
      limit: 8,
      sort_field: 'project_start_date',
      sort_order: 'desc'
    };

    const res = await fetchWithTimeout(
      url.toString(),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'User-Agent': 'BiomedicalIntel/1.0' },
        body: JSON.stringify(body),
        next: { revalidate: 600 }
      },
      5500
    );
    if (!res.ok) return new Array();
    const data = await res.json();
    const projects = data.results || new Array();
    const results = new Array();

    for (let i = 0; i < projects.length; i++) {
      const p = projects.at(i);
const title = stripAllHtml(p.project_title || '');
const org = p.organization && p.organization.org_name ? stripAllHtml(p.organization.org_name) : 'Research University';
const city = p.organization && p.organization.org_city ? p.organization.org_city : 'USA / Global';
const code = p.activity_code || 'Fellowship';
if (!title) continue;
results.push({
id: 'nih-fellow-' + (p.appl_id || i),
title: 'BME Fellowship (' + code + '): ' + title,
company: org,
location: city,
track: 'Academic & Fellowships',
sourceTag: 'NIH Training Grant',
pubDate: p.project_start_date ? new Date(p.project_start_date).toISOString() : new Date().toISOString(),
link: 'https://' + nihPortalHost + '/project-details/' + (p.appl_id || ''),
summary: 'Funded biomedical engineering predoctoral/postdoctoral fellowship at ' + org + '.'
});
if (results.length >= 6) break;
}
return results;
} catch {
return new Array();
}
}
export async function getAggregatedJobs() {
const now = Date.now();
if (jobsCache.items && jobsCache.items.length > 0 && now - jobsCache.timestamp < JOBS_TTL_MS) {
return jobsCache.items;
}
if (inFlightJobs) {
return await inFlightJobs;
}
inFlightJobs = (async () => {
try {
const [jobicyJobs, remoteOkJobs, arbeitnowJobs, fellowships] = await Promise.all([
fetchJobicyBiomedicalRoles(),
fetchRemoteOkBiomedicalRoles(),
fetchArbeitnowBiomedicalRoles(),
fetchNihBmeFellowships()
]);
const streams = new Array(jobicyJobs, remoteOkJobs, arbeitnowJobs, fellowships);
const mixed = new Array();
const seen = new Set();
const maxLen = Math.max(...streams.map((s) => s.length), 0);
for (let i = 0; i < maxLen; i++) {
for (const st of streams) {
if (i < st.length) {
const item = st.at(i);
const key = item.title.toLowerCase();
if (!seen.has(key)) {
seen.add(key);
mixed.push(item);
}
}
}
}
if (mixed.length > 0) {
jobsCache.items = mixed;
jobsCache.timestamp = Date.now();
}
return jobsCache.items || mixed;
} finally {
inFlightJobs = null;
}
})();
return await inFlightJobs;
}