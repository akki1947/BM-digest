import { stripAllHtml, fetchWithTimeout } from './helpers';

let jobsCache = {
  items: null,
  timestamp: 0
};

let inFlightJobs = null;
const JOBS_TTL_MS = 10 * 60 * 1000;

const EXCLUSIVE_BME_ROLES = [
  'biomedical engineer',
  'biomedical technician',
  'biomedical equipment',
  'bmet',
  'clinical engineer',
  'medical device engineer',
  'medtech',
  'biosensor',
  'ultrasound engineer',
  'mri engineer',
  'imaging engineer',
  'prosthetic',
  'implant',
  'pacemaker',
  'surgical robot',
  'regulatory affairs',
  'iso 13485',
  'iec 60601',
  'biomaterial',
  'tissue engineer',
  'bioinformatic',
  'biostatistic',
  'clinical research',
  'clinical trial',
  'biotech',
  'field service engineer',
  'medical equipment',
  'validation engineer',
  'quality engineer',
  'fellowship'
];

const ROLE_NOUNS = [
  'engineer',
  'technician',
  'specialist',
  'scientist',
  'analyst',
  'manager',
  'director',
  'coordinator',
  'architect',
  'developer',
  'fellowship',
  'intern',
  'lead',
  'officer'
];

const BLOCKED_NEWS_SOURCES = [
  'medical device network',
  'business news',
  'reuters',
  'bloomberg',
  'forbes',
  'techcrunch',
  'stat news',
  'fierce',
  'medtech dive',
  'massdevice',
  'nature',
  'science'
];

function isGenuineBiomedicalJob(title, company = '', source = '') {
  const t = title.toLowerCase();
  const c = company.toLowerCase();
  const s = source.toLowerCase();

  for (const news of BLOCKED_NEWS_SOURCES) {
    if (c.includes(news) || s.includes(news)) return false;
  }

  let hasRoleNoun = false;
  for (const noun of ROLE_NOUNS) {
    if (t.includes(noun)) {
      hasRoleNoun = true;
      break;
    }
  }
  if (!hasRoleNoun) return false;

  for (const role of EXCLUSIVE_BME_ROLES) {
    if (t.includes(role)) return true;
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
    blob.includes('quality') ||
    blob.includes('iso 13485') ||
    blob.includes('iec 60601') ||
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

function extractXmlTag(block, tagName) {
  const openIdx = block.indexOf('<' + tagName);
  if (openIdx === -1) return '';
  const gtIdx = block.indexOf('>', openIdx);
  if (gtIdx === -1) return '';
  const closeIdx = block.indexOf('</' + tagName + '>', gtIdx);
  if (closeIdx === -1) return '';
  return block.slice(gtIdx + 1, closeIdx);
}

// Source 1: ATS & LinkedIn / GulfTalent / Bayt Job Board Search (Strictly Job Portals Only)
async function fetchAtsAndRegionalJobBoards() {
  try {
    const gnHost = ['news', 'google', 'com'].join('.');
    const query =
      '("Biomedical Engineer" OR "Biomedical Technician" OR "BMET" OR "Clinical Engineer" OR "Medical Equipment Technician" OR "Medical Device Engineer") (site:https://linkedin.com OR site:gulftalent.com OR site:bayt.com OR site:naukrigulf.com OR site:indeed.com OR site:greenhouse.io OR site:lever.co) when:30d';

    const gnUrl = new URL('/rss/search', 'https://' + gnHost);
    gnUrl.searchParams.set('q', query);
    gnUrl.searchParams.set('hl', 'en-US');
    gnUrl.searchParams.set('gl', 'AE');
    gnUrl.searchParams.set('ceid', 'AE:en');

    const res = await fetchWithTimeout(
      gnUrl.toString(),
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          Accept: 'application/rss+xml, application/xml, text/xml'
        },
        next: { revalidate: 600 }
      },
      5500
    );
    if (!res.ok) return new Array();
    const xml = await res.text();
    const blocks = xml.split('<item');
    const results = new Array();

    for (let i = 1; i < blocks.length; i++) {
      const b = blocks.at(i) || '';
      let rawTitle = stripAllHtml(extractXmlTag(b, 'title'));
      const link = stripAllHtml(extractXmlTag(b, 'link'));
      let boardName = stripAllHtml(extractXmlTag(b, 'source')) || 'Job Board';
      const rawDate = stripAllHtml(extractXmlTag(b, 'pubDate'));

      const dashIdx = rawTitle.lastIndexOf(' - ');
      if (dashIdx > 10) {
        if (!boardName) boardName = rawTitle.slice(dashIdx + 3).trim();
        rawTitle = rawTitle.slice(0, dashIdx).trim();
      }
      if (!rawTitle || !link || !isGenuineBiomedicalJob(rawTitle, boardName, boardName)) continue;

      const dt = rawDate ? new Date(rawDate) : new Date();
      const isMena = (rawTitle + ' ' + boardName).toLowerCase().match(/uae|dubai|abu dhabi|saudi|riyadh|qatar|gulf|bayt/);

      results.push({
        id: 'ats-bme-' + i,
        title: rawTitle,
        company: boardName,
        location: isMena ? 'UAE / GCC Region' : 'Global / Hybrid',
        track: isMena ? 'MENA & Global' : classifyJobTrack(rawTitle, '', boardName),
        sourceTag: boardName,
        pubDate: isNaN(dt.getTime()) ? new Date().toISOString() : dt.toISOString(),
        link: link,
        summary: 'Active biomedical & clinical engineering job listing posted on ' + boardName + '.'
      });
      if (results.length >= 12) break;
    }
    return results;
  } catch {
    return new Array();
  }
}

// Source 2: Jobicy Global MedTech & Clinical Engineering API
async function fetchJobicyBiomedicalRoles() {
  try {
    const jobicyHost = ['jobicy', 'com'].join('.');
    const url = new URL('/api/v2/remote-jobs', 'https://' + jobicyHost);
    url.searchParams.set('count', '30');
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
      if (!title || !j.url || !isGenuineBiomedicalJob(title, company, 'Jobicy')) continue;

      results.push({
        id: 'jobicy-bme-' + (j.id || i),
        title: title,
        company: company,
        location: loc,
        track: classifyJobTrack(title, loc, rawDesc),
        sourceTag: 'Jobicy MedTech',
        pubDate: j.pubDate || new Date().toISOString(),
        link: j.url,
        summary: rawDesc.length > 155 ? rawDesc.slice(0, 155) + '...' : rawDesc || 'Verified biomedical & MedTech engineering position.'
      });
      if (results.length >= 8) break;
    }
    return results;
  } catch {
    return new Array();
  }
}

// Source 3: RemoteOK HealthTech & Biotech Engineering Board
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
      if (!j.url || !isGenuineBiomedicalJob(title, company, 'RemoteOK')) continue;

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
      if (results.length >= 8) break;
    }
    return results;
  } catch {
    return new Array();
  }
}

// Source 4: Arbeitnow European & Global Biomedical / Clinical Tech Board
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
if (!title || !j.url || !isGenuineBiomedicalJob(title, company, 'Arbeitnow')) continue;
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
if (results.length >= 8) break;
}
return results;
} catch {
return new Array();
}
}
// Source 5: NIH RePORTER Biomedical Engineering Fellowships (F31 / F32 / T32 / K99)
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
limit: 6,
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
const [atsJobs, jobicyJobs, remoteOkJobs, arbeitnowJobs, fellowships] = await Promise.all([
fetchAtsAndRegionalJobBoards(),
fetchJobicyBiomedicalRoles(),
fetchRemoteOkBiomedicalRoles(),
fetchArbeitnowBiomedicalRoles(),
fetchNihBmeFellowships()
]);
const streams = new Array(atsJobs, jobicyJobs, remoteOkJobs, arbeitnowJobs, fellowships);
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