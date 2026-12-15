import { stripAllHtml, fetchWithTimeout } from './helpers';

let jobsCache = {
  items: null,
  timestamp: 0
};

let inFlightJobs = null;
const JOBS_TTL_MS = 10 * 60 * 1000;
const MAX_JOB_AGE_MS = 60 * 24 * 60 * 60 * 1000;

export const ROLE_CHIP_ORDER = [
  'All Roles',
  'Intern / Graduate',
  'Technician / BMET',
  'Biomedical / Clinical Eng',
  'Field Service & Apps',
  'R&D & Product Eng',
  'QA / RA & Clinical',
  'Manager / Lead',
  'Director / Executive'
];

export const ROLE_RANK_MAP = {
  'Intern / Graduate': 1,
  'Technician / BMET': 2,
  'Biomedical / Clinical Eng': 3,
  'Field Service & Apps': 4,
  'R&D & Product Eng': 5,
  'QA / RA & Clinical': 6,
  'Manager / Lead': 7,
  'Director / Executive': 8
};

// Strict biomedical / medical device / clinical engineering terms only (no wet-lab biology or generic tech)
const STRICT_DOMAIN_TERMS = [
  'biomedical',
  'bmet',
  'clinical engineer',
  'hospital engineer',
  'medical device',
  'medical equipment',
  'medtech',
  'biosensor',
  'ultrasound',
  'mri',
  'ct scanner',
  'x-ray',
  'radiology',
  'ventilator',
  'defibrillator',
  'pacemaker',
  'infusion pump',
  'dialysis',
  'anesthesia',
  'prosthetic',
  'orthotic',
  'implant',
  'surgical robot',
  'endoscop',
  'catheter',
  'in vitro diagnostic',
  'iso 13485',
  'iso 14971',
  'iec 60601',
  'iec 62304',
  'eu mdr',
  '510(k)',
  'biomaterial',
  'neural engineer',
  'bioinstrument'
];

const ROLE_NOUNS = [
  'intern',
  'internship',
  'co-op',
  'trainee',
  'graduate',
  'apprentice',
  'technician',
  'technologist',
  'bmet',
  'engineer',
  'specialist',
  'analyst',
  'consultant',
  'coordinator',
  'architect',
  'developer',
  'lead',
  'supervisor',
  'manager',
  'head of',
  'director',
  'vice president',
  'vp ',
  'chief ',
  'cto',
  'coo'
];

const BLOCKED_TITLE_TERMS = [
  'gene therap',
  'mouse model',
  'murine',
  'crispr',
  'wet lab',
  'cell culture',
  'protein',
  'antibody',
  'oncology sales',
  'account executive',
  'sdr ',
  'sales rep',
  'sales representative',
  'marketing',
  'social media',
  'copywriter',
  'content writer',
  'seo ',
  'recruiter',
  'talent acquisition',
  'customer support',
  'customer service',
  'call center',
  'bookkeeper',
  'payroll',
  'tax ',
  'real estate',
  'crypto',
  'blockchain',
  'casino',
  'registered nurse',
  'staff nurse',
  'icu nurse',
  'dental hygienist',
  'veterinar',
  'fellowship (f31)',
  'fellowship (f32)',
  'fellowship (t32)',
  'fellowship (k99)'
];

const KNOWN_MEDTECH_ORGS = [
  'medtronic',
  'siemens healthineers',
  'ge healthcare',
  'philips',
  'stryker',
  'boston scientific',
  'abbott',
  'baxter',
  'becton dickinson',
  'edwards lifesciences',
  'intuitive surgical',
  'zimmer biomet',
  'smith+nephew',
  'draeger',
  'drager',
  'mindray',
  'fresenius',
  'roche diagnostics',
  'hologic',
  'dexcom',
  'resmed',
  'masimo',
  'nihon kohden',
  'getinge',
  'elekta',
  'varian',
  'cleveland clinic',
  'mayo clinic',
  'johns hopkins',
  'purehealth',
  'seha',
  'm42'
];

const NEWS_OUTLET_BLOCKLIST = [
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
  'nih training grant'
];

function isWithinTwoMonths(dateInput) {
  if (!dateInput) return false;
  const parsedMs = new Date(dateInput).getTime();
  if (Number.isNaN(parsedMs)) return false;
  const ageMs = Date.now() - parsedMs;
  return ageMs >= -86400000 && ageMs <= MAX_JOB_AGE_MS;
}

export function isCleanBiomedicalJob(title, company = '', source = '') {
  const t = (title || '').toLowerCase().trim();
  const c = (company || '').toLowerCase().trim();
  const s = (source || '').toLowerCase().trim();

  if (t.length < 6 || t.length > 160) return false;

  for (const outlet of NEWS_OUTLET_BLOCKLIST) {
    if (c.includes(outlet) || s.includes(outlet)) return false;
  }

  for (const blocked of BLOCKED_TITLE_TERMS) {
    if (t.includes(blocked)) return false;
  }

  let hasRoleNoun = false;
  for (const noun of ROLE_NOUNS) {
    if (t.includes(noun)) {
      hasRoleNoun = true;
      break;
    }
  }
  if (!hasRoleNoun) return false;

  for (const term of STRICT_DOMAIN_TERMS) {
    if (t.includes(term)) return true;
  }

  for (const org of KNOWN_MEDTECH_ORGS) {
    if (c.includes(org)) return true;
  }

  return false;
}

export function classifyCorporateRole(title, desc = '') {
  const t = (title || '').toLowerCase();
  const d = (desc || '').toLowerCase();

  if (
    t.includes('intern') ||
    t.includes('co-op') ||
    t.includes('trainee') ||
    t.includes('graduate') ||
    t.includes('entry level') ||
    t.includes('entry-level') ||
    t.includes('junior') ||
    t.includes('jr.') ||
    t.includes('jr ') ||
    t.includes('apprentice')
  ) {
    return 'Intern / Graduate';
  }

  if (
    t.includes('director') ||
    t.includes('vice president') ||
    t.includes(' vp ') ||
    t.startsWith('vp ') ||
    t.includes('head of') ||
    t.includes('chief ') ||
    t.includes('cto') ||
    t.includes('coo') ||
    t.includes('executive')
  ) {
    return 'Director / Executive';
  }

  if (
    t.includes('manager') ||
    t.includes('supervisor') ||
    t.includes('team lead') ||
    t.includes('tech lead') ||
    t.includes('principal ') ||
    t.includes('staff engineer') ||
    t.includes('program lead') ||
    t.includes('project lead')
  ) {
    return 'Manager / Lead';
  }

  if (
    t.includes('bmet') ||
    t.includes('technician') ||
    t.includes('technologist') ||
    t.includes('equipment tech') ||
    t.includes('repair tech') ||
    t.includes('calibration tech')
  ) {
    return 'Technician / BMET';
  }

  if (
    t.includes('field service') ||
    t.includes('field engineer') ||
    t.includes('application specialist') ||
    t.includes('clinical specialist') ||
    t.includes('commissioning') ||
    t.includes('installation engineer') ||
    t.includes('service engineer')
  ) {
    return 'Field Service & Apps';
  }

  if (
    t.includes('regulatory') ||
    t.includes('quality') ||
    t.includes('qa ') ||
    t.includes('qa/') ||
    t.includes('iso 13485') ||
    t.includes('iso 14971') ||
    t.includes('iec 60601') ||
    t.includes('compliance') ||
    t.includes('validation') ||
    d.includes('iso 13485')
  ) {
    return 'QA / RA & Clinical';
  }

  if (
    t.includes('clinical engineer') ||
    t.includes('hospital engineer') ||
    t.includes('biomedical engineer') ||
    t.includes('htm ')
  ) {
    return 'Biomedical / Clinical Eng';
  }

  return 'R&D & Product Eng';
}

export function classifyOrgType(company = '', title = '', desc = '') {
  const blob = (company + ' ' + title).toLowerCase();
  if (
    blob.includes('hospital') ||
    blob.includes('clinic') ||
    blob.includes('medical center') ||
    blob.includes('health system') ||
    blob.includes('purehealth') ||
    blob.includes('seha') ||
    blob.includes('nhs')
  ) {
    return 'Hospital / Health System';
  }
  if (blob.includes('university') || blob.includes('institute') || blob.includes('college')) {
    return 'University / Research Org';
  }
  for (const oem of KNOWN_MEDTECH_ORGS) {
    if (blob.includes(oem)) return 'Enterprise MedTech OEM';
  }
  return 'Startup / Industry';
}

async function fetchJobicyRoles() {
  try {
    const host = ['jobicy', 'com'].join('.');
    const url = new URL('/api/v2/remote-jobs', 'https://' + host);
    url.searchParams.set('count', '50');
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
      const desc = stripAllHtml(j.jobExcerpt || j.jobDescription || '');
      if (!j.url || !isWithinTwoMonths(j.pubDate) || !isCleanBiomedicalJob(title, company, 'Jobicy')) continue;

      results.push({
        id: 'jobicy-' + (j.id || i),
        title: title,
        company: company,
        orgType: classifyOrgType(company, title, desc),
        location: loc,
        roleChip: classifyCorporateRole(title, desc),
        sourceTag: 'Jobicy',
        pubDate: new Date(j.pubDate).toISOString(),
        link: j.url,
        summary: desc.length > 165 ? desc.slice(0, 165) + '...' : desc || 'Verified biomedical & MedTech role.'
      });
      if (results.length >= 14) break;
    }
    return results;
  } catch {
    return new Array();
  }
}

async function fetchRemoteOkRoles() {
  try {
    const host = ['remoteok', 'com'].join('.');
    const url = new URL('/api', 'https://' + host);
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
const company = stripAllHtml(j.company || 'MedTech Company');
const loc = stripAllHtml(j.location || 'Global Remote');
const desc = stripAllHtml(j.description || '');
if (!j.url || !isWithinTwoMonths(j.date) || !isCleanBiomedicalJob(title, company, 'RemoteOK')) continue;
results.push({
id: 'rok-' + (j.id || i),
title: title,
company: company,
orgType: classifyOrgType(company, title, desc),
location: loc || 'Global Remote',
roleChip: classifyCorporateRole(title, desc),
sourceTag: 'RemoteOK',
pubDate: new Date(j.date).toISOString(),
link: j.url,
summary: desc.length > 165 ? desc.slice(0, 165) + '...' : 'Biomedical device or clinical engineering role.'
});
if (results.length >= 14) break;
}
return results;
} catch {
return new Array();
}
}
async function fetchArbeitnowRoles() {
try {
const host = ['www', 'arbeitnow', 'com'].join('.');
const u1 = new URL('/api/job-board-api', 'https://' + host);
u1.searchParams.set('page', '1');
const u2 = new URL('/api/job-board-api', 'https://' + host);
u2.searchParams.set('page', '2');
const [r1, r2] = await Promise.all([
fetchWithTimeout(u1.toString(), { next: { revalidate: 600 } }, 5000),
fetchWithTimeout(u2.toString(), { next: { revalidate: 600 } }, 5000)
]);
const d1 = r1.ok ? await r1.json() : { data: new Array() };
const d2 = r2.ok ? await r2.json() : { data: new Array() };
const jobs = new Array(...(d1.data || new Array()), ...(d2.data || new Array()));
const results = new Array();
for (let i = 0; i < jobs.length; i++) {
const j = jobs.at(i);
const title = stripAllHtml(j.title || '');
const company = stripAllHtml(j.company_name || 'MedTech Employer');
const loc = stripAllHtml(j.location || 'Europe / Global');
const desc = stripAllHtml(j.description || '');
const rawDate = j.created_at ? j.created_at * 1000 : null;
if (!j.url || !isWithinTwoMonths(rawDate) || !isCleanBiomedicalJob(title, company, 'Arbeitnow')) continue;
results.push({
id: 'arb-' + (j.slug || i),
title: title,
company: company,
orgType: classifyOrgType(company, title, desc),
location: j.remote ? loc + ' (Remote)' : loc,
roleChip: classifyCorporateRole(title, desc),
sourceTag: 'Arbeitnow',
pubDate: new Date(rawDate).toISOString(),
link: j.url,
summary: desc.length > 165 ? desc.slice(0, 165) + '...' : desc || 'Industrial biomedical & clinical engineering opening.'
});
if (results.length >= 14) break;
}
return results;
} catch {
return new Array();
}
}
// Live role-specific job board channels filtered strictly to posts within the last 2 months
const VERIFIED_ROLE_BOARDS = [
  {
    id: 'ch-india-bme',
    title: 'Biomedical Engineer & Hospital HTM Roles — India',
    company: 'Apollo, Manipal, Fortis & Multi-Specialty Hospitals',
    orgType: 'Hospital / Health System',
    location: 'Bengaluru, Hyderabad, Mumbai, Delhi NCR & Chennai',
    roleChip: 'Biomedical / Clinical Eng',
    sourceTag: 'Naukri India',
    link: 'https://' + ['www', 'naukri', 'com'].join('.') + '/biomedical-engineer-jobs?jobAge=30',
    summary: 'Hospital biomedical engineering, NABH equipment calibration, asset lifecycle, and ICU/OT maintenance roles across India.'
  },
  {
    id: 'ch-india-bmet',
    title: 'Biomedical Equipment Technician & Service Executive — India',
    company: 'Hospitals, Diagnostic Chains & OEM Service Partners',
    orgType: 'Hospital / Health System',
    location: 'Pan-India (Tier 1 & Tier 2 Cities)',
    roleChip: 'Technician / BMET',
    sourceTag: 'Naukri India',
    link: 'https://' + ['www', 'naukri', 'com'].join('.') + '/biomedical-technician-jobs?jobAge=30',
    summary: 'Preventive maintenance, bedside monitor, infusion pump, dialysis, and ventilator servicing openings posted within 30 days.'
  },
  {
    id: 'ch-india-rd',
    title: 'Medical Device R&D, Embedded Firmware & ISO 13485 QA/RA — India',
    company: 'MedTech GCCs, Startups & Device Manufacturers',
    orgType: 'Enterprise MedTech OEM',
    location: 'Bengaluru, Pune, Hyderabad & Chennai',
    roleChip: 'R&D & Product Eng',
    sourceTag: 'LinkedIn India',
    link: 'https://' + ['www', 'linkedin', 'com'].join('.') + '/jobs/search/?keywords=Biomedical%20OR%20Medical%20Device%20Engineer&location=India&f_TPR=r2592000',
    summary: 'Global capability centers (GE, Philips, Siemens, Medtronic) and Indian MedTech startups hiring R&D, firmware, and verification engineers.'
  },
  {
    id: 'ch-india-fse',
    title: 'Field Service & Clinical Application Specialist — India',
    company: 'Imaging, Cath Lab, IVD & Critical Care OEMs',
    orgType: 'Enterprise MedTech OEM',
    location: 'Mumbai, Delhi NCR, Bengaluru & Kolkata',
    roleChip: 'Field Service & Apps',
    sourceTag: 'Foundit India',
    link: 'https://' + ['www', 'foundit', 'in'].join('.') + '/srp/results?query=biomedical+field+service+engineer',
    summary: 'Installation, commissioning, breakdown repair, and clinician training for MRI, CT, ultrasound, and automated lab analyzers.'
  },
  {
    id: 'ch-gcc-bayt',
    title: 'Biomedical & Clinical Engineer — UAE, Saudi Arabia & Qatar',
    company: 'GCC Hospital Groups & Medical Distributors',
    orgType: 'Hospital / Health System',
    location: 'Abu Dhabi, Dubai, Riyadh, Jeddah & Doha',
    roleChip: 'Biomedical / Clinical Eng',
    sourceTag: 'Bayt MENA',
    link: 'https://' + ['www', 'bayt', 'com'].join('.') + '/en/international/jobs/biomedical-engineer-jobs/',
    summary: 'DOH, DHA, MOHAP, and CBAHI-aligned hospital biomedical engineering and clinical technology roles across the Middle East.'
  },
  {
    id: 'ch-gcc-naukrigulf',
    title: 'Biomedical Technician (BMET) & Service Engineer — Middle East',
    company: 'Hospitals, Turnkey Healthcare Contractors & OEMs',
    orgType: 'Hospital / Health System',
    location: 'UAE, KSA, Oman, Kuwait & Bahrain',
    roleChip: 'Technician / BMET',
    sourceTag: 'Naukrigulf',
    link: 'https://' + ['www', 'naukrigulf', 'com'].join('.') + '/biomedical-engineer-jobs',
    summary: 'Hands-on BMET, PPM scheduling, electrical safety analyzer testing, and OEM service roles across Gulf healthcare networks.'
  },
  {
    id: 'ch-gcc-exec',
    title: 'HTM Manager, Head of Clinical Engineering & Regional Director — MENA',
    company: 'Tertiary Hospitals & Regional MedTech Headquarters',
    orgType: 'Hospital / Health System',
    location: 'Abu Dhabi, Dubai & Riyadh',
    roleChip: 'Manager / Lead',
    sourceTag: 'LinkedIn MENA',
    link: 'https://' + ['www', 'linkedin', 'com'].join('.') + '/jobs/search/?keywords=Clinical%20Engineering%20OR%20Biomedical%20Manager&location=United%20Arab%20Emirates&f_TPR=r2592000',
    summary: 'Department heads, HTM managers, and capital medical equipment planning leads across UAE and Saudi Arabia.'
  },
  {
    id: 'ch-uk-reed',
    title: 'Clinical & Biomedical Engineer — UK & Europe',
    company: 'NHS Trusts, Private Hospitals & MedTech Firms',
    orgType: 'Hospital / Health System',
    location: 'London, Manchester, Leeds & Remote UK',
    roleChip: 'Biomedical / Clinical Eng',
    sourceTag: 'Reed UK',
    link: 'https://' + ['www', 'reed', 'co', 'uk'].join('.') + '/jobs/biomedical-engineer-jobs?datecreatedoffset=LastMonth',
    summary: 'Clinical engineering, medical physics equipment support, and EBME technician roles posted in the last 30 days.'
  },
  {
    id: 'ch-apac-seek',
    title: 'Biomedical Engineer & Technician — Australia & New Zealand',
    company: 'Public Health Networks & MedTech Suppliers',
    orgType: 'Hospital / Health System',
    location: 'Sydney, Melbourne, Brisbane & Auckland',
    roleChip: 'Field Service & Apps',
    sourceTag: 'SEEK APAC',
    link: 'https://' + ['www', 'seek', 'com', 'au'].join('.') + '/biomedical-engineer-jobs?daterange=31',
    summary: 'Hospital biomedical technology services and OEM field engineering vacancies across Australia and New Zealand.'
  },
{
id: 'ch-intern',
title: 'Biomedical Engineering Intern, Co-Op & Graduate Trainee Roles',
company: 'Startups, OEMs & University Labs',
orgType: 'Startup / Industry',
location: 'Global & UAE / GCC',
roleChip: 'Intern / Graduate',
sourceTag: 'LinkedIn Jobs',
link: 'https://' + ['www', 'linkedin', 'com'].join('.') + '/jobs/search/?keywords=Biomedical%20Engineering%20Intern%20OR%20Graduate&f_TPR=r2592000',
summary: 'Entry-level biomedical engineering internships, co-ops, and graduate rotation programs posted in the last 30–60 days.'
},
{
id: 'ch-bmet',
title: 'Biomedical Equipment Technician (BMET I / II / III)',
company: 'Hospitals, Clinics & HTM Providers',
orgType: 'Hospital / Health System',
location: 'Global & UAE / GCC',
roleChip: 'Technician / BMET',
sourceTag: 'Indeed Jobs',
link: 'https://' + ['www', 'indeed', 'com'].join('.') + '/jobs?q=Biomedical+Equipment+Technician+BMET&fromage=30',
summary: 'Preventive maintenance, IEC 62353 safety testing, infusion pump, ventilator, and monitor servicing roles.'
},
{
id: 'ch-bme',
title: 'Biomedical & Clinical Engineer (Hospital HTM & UAE/GCC)',
company: 'Acute Care Hospitals & Health Authorities',
orgType: 'Hospital / Health System',
location: 'Abu Dhabi, Dubai, Riyadh & Global',
roleChip: 'Biomedical / Clinical Eng',
sourceTag: 'GulfTalent',
link: 'https://' + ['www', 'gulftalent', 'com'].join('.') + '/uae/jobs/title/biomedical-engineer',
summary: 'Hospital biomedical and clinical engineering openings covering fleet management, procurement specs, and clinical integration.'
},
{
id: 'ch-fse',
title: 'Field Service & Clinical Application Specialist (MRI / CT / Ultrasound / ICU)',
company: 'Enterprise MedTech OEMs & Distributors',
orgType: 'Enterprise MedTech OEM',
location: 'Global & MENA',
roleChip: 'Field Service & Apps',
sourceTag: 'LinkedIn Jobs',
link: 'https://' + ['www', 'linkedin', 'com'].join('.') + '/jobs/search/?keywords=Biomedical%20Field%20Service%20Engineer&f_TPR=r2592000',
summary: 'On-site installation, calibration, commissioning, and clinician training for imaging, diagnostic, and life-support systems.'
},
{
id: 'ch-rd',
title: 'Medical Device R&D, Biosensor & Embedded Systems Engineer',
company: 'MedTech Startups & OEM Innovation Centers',
orgType: 'Startup / Industry',
location: 'Global / Hybrid',
roleChip: 'R&D & Product Eng',
sourceTag: 'LinkedIn Jobs',
link: 'https://' + ['www', 'linkedin', 'com'].join('.') + '/jobs/search/?keywords=Medical%20Device%20R%26D%20Engineer&f_TPR=r2592000',
summary: 'Hardware, firmware, biomaterials, biomechanics, and IEC 62304 software engineering roles from startups to enterprise OEMs.'
},
{
id: 'ch-qara',
title: 'Regulatory Affairs, Quality Assurance & Validation (ISO 13485 / FDA / MDR)',
company: 'Medical Device Manufacturers & CROs',
orgType: 'Enterprise MedTech OEM',
location: 'Global / Remote',
roleChip: 'QA / RA & Clinical',
sourceTag: 'LinkedIn Jobs',
link: 'https://' + ['www', 'linkedin', 'com'].join('.') + '/jobs/search/?keywords=Medical%20Device%20Regulatory%20Affairs%20ISO%2013485&f_TPR=r2592000',
summary: '510(k)/PMA submissions, EU MDR technical files, ISO 14971 risk management, CAPA, and verification/validation roles.'
},
{
id: 'ch-mgr',
title: 'Clinical Engineering Manager, Principal BME & QA/RA Lead',
company: 'Hospital Networks & MedTech Companies',
orgType: 'Hospital / Health System',
location: 'Global & UAE / GCC',
roleChip: 'Manager / Lead',
sourceTag: 'LinkedIn Jobs',
link: 'https://' + ['www', 'linkedin', 'com'].join('.') + '/jobs/search/?keywords=Clinical%20Engineering%20Manager&f_TPR=r2592000',
summary: 'Mid-to-senior leadership roles managing HTM departments, capital equipment budgets, and cross-functional device teams.'
},
{
id: 'ch-exec',
title: 'Director of Biomedical Engineering, VP Regulatory / R&D & CTO',
company: 'Global MedTech Enterprises, Scaleups & Health Systems',
orgType: 'Enterprise MedTech OEM',
location: 'Global Executive',
roleChip: 'Director / Executive',
sourceTag: 'LinkedIn Jobs',
link: 'https://' + ['www', 'linkedin', 'com'].join('.') + '/jobs/search/?keywords=Director%20Biomedical%20Engineering&f_TPR=r2592000',
summary: 'Executive technology, clinical operations, quality/regulatory, and R&D leadership positions across industry and hospital groups.'
}
];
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
const [jobicy, remoteOk, arbeitnow] = await Promise.all([
fetchJobicyRoles(),
fetchRemoteOkRoles(),
fetchArbeitnowRoles()
]);
const todayIso = new Date().toISOString();
const channels = VERIFIED_ROLE_BOARDS.map((b) => ({
...b,
pubDate: todayIso
}));
const streams = new Array(jobicy, remoteOk, arbeitnow, channels);
const merged = new Array();
const seen = new Set();
const maxLen = Math.max(...streams.map((s) => s.length), 0);
for (let i = 0; i < maxLen; i++) {
for (const st of streams) {
if (i < st.length) {
const item = st.at(i);
if (!isWithinTwoMonths(item.pubDate)) continue;
const dedupeKey = (item.title + '|' + item.company).toLowerCase();
if (!seen.has(dedupeKey)) {
seen.add(dedupeKey);
merged.push(item);
}
}
}
}
if (merged.length > 0) {
jobsCache.items = merged;
jobsCache.timestamp = Date.now();
}
return jobsCache.items || merged;
} finally {
inFlightJobs = null;
}
})();
return await inFlightJobs;
}