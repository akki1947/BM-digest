'use client';
import React, { useState, useEffect, useMemo } from 'react';
import Fuse from 'fuse.js';
import {
Briefcase,
Search,
X,
Layers,
GraduationCap,
Wrench,
Stethoscope,
Radio,
Cpu,
Scale,
Users,
Crown,
MapPin,
Building2,
ArrowUpRight,
ExternalLink,
ArrowLeft,
ArrowUpDown,
Loader2
} from 'lucide-react';
const h = React.createElement;
const MAX_AGE_MS = 60 * 24 * 60 * 60 * 1000;
const ROLE_CHIPS = [
{ id: 'All Roles', label: 'All Roles', icon: Layers, rank: 0 },
{ id: 'Intern / Graduate', label: 'Intern / Graduate', icon: GraduationCap, rank: 1 },
{ id: 'Technician / BMET', label: 'Technician / BMET', icon: Wrench, rank: 2 },
{ id: 'Biomedical / Clinical Eng', label: 'Biomedical / Clinical Eng', icon: Stethoscope, rank: 3 },
{ id: 'Field Service & Apps', label: 'Field Service & Apps', icon: Radio, rank: 4 },
{ id: 'R&D & Product Eng', label: 'R&D & Product Eng', icon: Cpu, rank: 5 },
{ id: 'QA / RA & Clinical', label: 'QA / RA & Clinical', icon: Scale, rank: 6 },
{ id: 'Manager / Lead', label: 'Manager / Lead', icon: Users, rank: 7 },
{ id: 'Director / Executive', label: 'Director / Executive', icon: Crown, rank: 8 }
];
const ROLE_RANK = {
'Intern / Graduate': 1,
'Technician / BMET': 2,
'Biomedical / Clinical Eng': 3,
'Field Service & Apps': 4,
'R&D & Product Eng': 5,
'QA / RA & Clinical': 6,
'Manager / Lead': 7,
'Director / Executive': 8
};
const ORG_TYPE_FILTERS = [
'All Organizations',
'Hospital / Health System',
'Enterprise MedTech OEM',
'Startup / Industry',
'University / Research Org'
];
const EMPLOYER_CAREER_PORTALS = [
  {
    name: 'Apollo Hospitals Careers (India)',
    role: 'Biomedical & Clinical Engineering (Pan-India)',
    url: 'https://' + ['www', 'apollohospitals', 'com'].join('.') + '/careers/'
  },
  {
    name: 'Manipal Hospitals Careers (India)',
    role: 'Hospital HTM & Medical Equipment Teams',
    url: 'https://' + ['www', 'manipalhospitals', 'com'].join('.') + '/careers/'
  },
  {
    name: 'Fortis Healthcare Careers (India)',
    role: 'Clinical Engineering & Diagnostics (India)',
    url: 'https://' + ['www', 'fortishealthcare', 'com'].join('.') + '/careers'
  },
  {
    name: 'KFSHRC Careers (Riyadh, KSA)',
    role: 'Tertiary Clinical Engineering & Imaging',
    url: 'https://' + ['www', 'kfshrc', 'edu', 'sa'].join('.') + '/en/careers'
  },
  {
    name: 'Hamad Medical Corp (Doha, Qatar)',
    role: 'Hospital Biomedical Engineering (Qatar)',
    url: 'https://' + ['www', 'hamad', 'qa'].join('.') + '/EN/Join-Us/Pages/default.aspx'
  },
{
name: 'Cleveland Clinic Abu Dhabi / M42',
role: 'Hospital Clinical Engineering (UAE)',
url: 'https://' + ['www', 'clevelandclinicabudhabi', 'ae'].join('.') + '/en/careers'
},
{
name: 'PureHealth & SEHA Healthcare',
role: 'UAE Hospital & HTM Network',
url: 'https://' + ['purehealth', 'ae'].join('.') + '/careers/'
},
{
name: 'Siemens Healthineers Careers',
role: 'Imaging, Diagnostics & Field Service',
url: 'https://' + ['jobs', 'siemens-healthineers', 'com'].join('.') + '/careers'
},
{
name: 'GE HealthCare Careers',
role: 'Global & MENA MedTech Systems',
url: 'https://' + ['careers', 'gehealthcare', 'com'].join('.') + '/global/en'
},
{
name: 'Medtronic Careers',
role: 'Implants, Robotics & Clinical R&D',
url: 'https://' + ['medtronic', 'eightfold', 'ai'].join('.') + '/careers'
},
{
name: 'Philips HealthTech Careers',
role: 'Monitoring, Ultrasound & Informatics',
url: 'https://' + ['www', 'careers', 'philips', 'com'].join('.') + '/global/en'
},
{
name: 'Stryker Careers',
role: 'Surgical Tech, Ortho & Neuro',
url: 'https://' + ['careers', 'stryker', 'com'].join('.') + '/jobs/'
},
{
name: 'Boston Scientific Careers',
role: 'Interventional & Neuromodulation',
url: 'https://' + ['jobs', 'bostonscientific', 'com'].join('.') + '/go/Engineering/4228200/'
}
];
const JOBS_STORAGE_KEY = 'biomedical_intel_jobs_swr_v9';
function filterFreshJobs(list) {
if (!Array.isArray(list)) return [];
const now = Date.now();
return list.filter((item) => {
if (!item || !item.pubDate) return false;
const ms = new Date(item.pubDate).getTime();
const age = now - ms; return !Number.isNaN(ms) && age >= -86400000 && age <= MAX_AGE_MS;
});
}
function regionWeight(loc = '') {
  const s = String(loc).toLowerCase();
  if (/(abu dhabi|dubai|\buae\b|united arab emirates)/.test(s)) return 0;
  if (/(\bgcc\b|saudi|riyadh|jeddah|qatar|doha|oman|kuwait|bahrain|mena)/.test(s)) return 1;
  if (/(india|bengaluru|bangalore|hyderabad|mumbai|delhi|chennai|pune|kolkata|nabh)/.test(s)) return 2;
  return 3;
}
export default function HiringView({ onBackHome }) {
const [query, setQuery] = useState('');
const [selectedRole, setSelectedRole] = useState('All Roles');
const [selectedOrgType, setSelectedOrgType] = useState('All Organizations');
const [sortBy, setSortBy] = useState('relevance');
const [jobs, setJobs] = useState([]);
const [loading, setLoading] = useState(true);
useEffect(() => {
let active = true;
try {
const cached = window.localStorage.getItem(JOBS_STORAGE_KEY);
if (cached) {
const parsed = JSON.parse(cached);
const freshCached = filterFreshJobs(parsed.jobs);
if (freshCached.length > 0) {
setJobs(freshCached);
setLoading(false);
}
}
} catch {}
fetch('/api/jobs')
.then((res) => (res.ok ? res.json() : null))
.then((payload) => {
if (!active) return;
if (payload && Array.isArray(payload.jobs)) {
const fresh = filterFreshJobs(payload.jobs);
setJobs(fresh);
try {
window.localStorage.setItem(
JOBS_STORAGE_KEY,
JSON.stringify({ jobs: fresh, savedAt: Date.now() })
);
} catch {}
}
setLoading(false);
})
.catch(() => {
if (active) setLoading(false);
});
return () => {
active = false;
};
}, []);
const fuse = useMemo(() => {
return new Fuse(jobs, {
keys: [
{ name: 'title', weight: 0.45 },
{ name: 'roleChip', weight: 0.2 },
{ name: 'company', weight: 0.15 },
{ name: 'orgType', weight: 0.1 },
{ name: 'location', weight: 0.05 },
{ name: 'summary', weight: 0.05 }
],
threshold: 0.35,
includeScore: true,
ignoreLocation: true
});
}, [jobs]);
const roleCounts = useMemo(() => {
const map = { 'All Roles': jobs.length };
for (const j of jobs) {
const k = j.roleChip || 'R&D & Product Eng';
map[k] = (map[k] || 0) + 1;
}
return map;
}, [jobs]);
const filteredAndSortedJobs = useMemo(() => {
const trimmed = query.trim();
let list;
if (trimmed) {
list = fuse.search(trimmed).map((r) => ({ ...r.item, _score: r.score ?? 1 }));
} else {
list = jobs.map((j) => ({ ...j, _score: 0 }));
}
if (selectedRole !== 'All Roles') {
list = list.filter((j) => j.roleChip === selectedRole);
}
if (selectedOrgType !== 'All Organizations') {
list = list.filter((j) => j.orgType === selectedOrgType);
}
const sorted = [...list];
if (sortBy === 'newest') {
sorted.sort((a, b) => new Date(b.pubDate || 0).getTime() - new Date(a.pubDate || 0).getTime());
} else if (sortBy === 'junior_to_exec') {
sorted.sort((a, b) => (regionWeight(a.location) - regionWeight(b.location)) || ((ROLE_RANK[a.roleChip] || 5) - (ROLE_RANK[b.roleChip] || 5)));
} else if (sortBy === 'exec_to_junior') {
sorted.sort((a, b) => (ROLE_RANK[b.roleChip] || 5) - (ROLE_RANK[a.roleChip] || 5));
} else if (trimmed) {
sorted.sort((a, b) => (a._score ?? 1) - (b._score ?? 1));
} else {
sorted.sort((a, b) => (regionWeight(a.location) - regionWeight(b.location)) || ((ROLE_RANK[a.roleChip] || 5) - (ROLE_RANK[b.roleChip] || 5)));
}
return sorted;
}, [jobs, query, selectedRole, selectedOrgType, sortBy, fuse]);
const resetAll = () => {
setQuery('');
setSelectedRole('All Roles');
setSelectedOrgType('All Organizations');
setSortBy('relevance');
};
return h(
'div',
{ className: 'flex-1 flex flex-col bg-[#F4F8FA]' },
h(
'section',
{ className: 'bg-white border-b border-slate-200/90 py-7 sm:py-9' },
h(
'div',
{ className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8' },
h(
'div',
{
className: 'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5'
},
h(
'div',
null,
h(
'div',
{
className:
'inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1E98B0] mb-1.5'
},
h(Briefcase, { className: 'h-3.5 w-3.5' }),
h('span', null, 'Startups • Hospitals • OEMs • Research Bodies')
),
h(
'h1',
{ className: 'text-2xl sm:text-3xl font-extrabold text-[#0B1E45] tracking-tight' },
'Biomedical Industry & Corporate Hiring'
),
h(
'p',
{ className: 'text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl' },
'Verified biomedical engineering, BMET, clinical, R&D, QA/RA, management, and executive openings posted within the last 60 days.'
)
),
h(
'div',
{ className: 'relative w-full lg:w-88 flex items-center shrink-0' },
h(Search, {
className: 'absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none'
}),
h('input', {
id: 'hiring-search-input',
type: 'text',
value: query,
onChange: (e) => setQuery(e.target.value),
placeholder: 'Search roles, companies, locations...',
className:
'w-full pl-10 pr-9 py-2.5 bg-[#F4F8FA] border border-slate-200 rounded-xl text-sm text-[#0B1E45] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E98B0] focus:bg-white transition'
}),
query
? h(
'button',
{
type: 'button',
onClick: () => setQuery(''),
'aria-label': 'Clear hiring search',
className: 'absolute right-3 p-1 text-slate-400 hover:text-[#0B1E45] cursor-pointer'
},
h(X, { className: 'h-4 w-4' })
)
: null
)
),
h(
'div',
{ className: 'flex flex-wrap items-center gap-2 pt-4 border-t border-slate-100' },
...ROLE_CHIPS.map((chip) => {
const isSelected = selectedRole === chip.id;
const IconComp = chip.icon;
const cnt = roleCounts[chip.id] || 0;
return h(
'button',
{
key: chip.id,
type: 'button',
onClick: () => setSelectedRole(chip.id),
className:
'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 cursor-pointer ' +
(isSelected
? 'bg-[#0B1E45] text-white border-[#0B1E45] shadow-xs'
: 'bg-[#F4F8FA] text-[#0E3A47] border-slate-200/85 hover:border-[#1E98B0] hover:bg-white')
},
h(IconComp, {
className:
'h-3.5 w-3.5 shrink-0 ' + (isSelected ? 'text-[#4FD1E8]' : 'text-[#1E98B0]')
}),
h('span', null, chip.label),
h(
'span',
{
className:
'text-[10px] font-bold px-1.5 py-0.2 rounded-full ' +
(isSelected ? 'bg-white/15 text-[#4FD1E8]' : 'bg-white text-slate-500')
},
cnt
)
);
})
)
)
),
h(
'div',
{ className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1' },
h(
'div',
{ className: 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-start' },
h(
'div',
{ className: 'lg:col-span-8 space-y-4' },
h(
'div',
{
className:
'bg-white border border-slate-200/85 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs'
},
h(
'div',
{ className: 'flex items-center gap-2 text-xs text-slate-600' },
h('span', null, 'Showing'),
h('span', { className: 'font-extrabold text-[#0B1E45]' }, filteredAndSortedJobs.length),
h('span', null, 'roles (last 60 days)')
),
h(
'div',
{ className: 'flex flex-wrap items-center gap-2' },
h(
'select',
{
'aria-label': 'Filter by organization type',
value: selectedOrgType,
onChange: (e) => setSelectedOrgType(e.target.value),
className:
'rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-1.5 text-xs font-semibold text-[#0B1E45] focus:outline-none focus:ring-2 focus:ring-[#1E98B0]'
},
...ORG_TYPE_FILTERS.map((org) => h('option', { key: org, value: org }, org))
),
h(
'div',
{ className: 'inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F4F8FA] px-2.5 py-1.5' },
h(ArrowUpDown, { className: 'h-3.5 w-3.5 text-[#1E98B0]' }),
h(
'select',
{
'aria-label': 'Sort jobs',
value: sortBy,
onChange: (e) => setSortBy(e.target.value),
className: 'bg-transparent text-xs font-semibold text-[#0B1E45] focus:outline-none'
},
h('option', { value: 'relevance' }, 'Sort: Keyword Relevance'),
h('option', { value: 'junior_to_exec' }, 'Sort: Junior → Executive'),
h('option', { value: 'exec_to_junior' }, 'Sort: Executive → Junior'),
h('option', { value: 'newest' }, 'Sort: Most Recent')
)
)
)
),
loading
? h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl p-12 text-center' },
h(Loader2, { className: 'h-7 w-7 text-[#1E98B0] animate-spin mx-auto mb-3' }),
h('p', { className: 'text-sm font-bold text-[#0B1E45]' }, 'Syncing Vetted Biomedical Roles...'),
h('p', { className: 'text-xs text-slate-500 mt-1' }, 'Filtering startups, hospitals, OEMs, and research bodies')
)
: filteredAndSortedJobs.length === 0
? h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl p-10 text-center space-y-3' },
h('h2', { className: 'text-base font-extrabold text-[#0B1E45]' }, 'No matching roles for this filter combination'),
h(
'p',
{ className: 'text-xs sm:text-sm text-slate-500 max-w-md mx-auto' },
'Reset your role chip, organization type, or search query to view all active openings.'
),
h(
'button',
{
type: 'button',
onClick: resetAll,
className: 'px-5 py-2 rounded-full bg-[#0B1E45] text-white text-xs font-bold cursor-pointer'
},
'Show All Roles'
)
)
: h(
'div',
{ className: 'space-y-3' },
...filteredAndSortedJobs.map((job, idx) =>
h(
'article',
{
key: job.id || idx,
className:
'group bg-white border border-slate-200/85 hover:border-[#1E98B0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs hover:shadow-md transition-all duration-200'
},
h(
'div',
{ className: 'min-w-0 flex-1 space-y-1.5' },
h(
'div',
{ className: 'flex flex-wrap items-center gap-2' },
h(
'span',
{ className: 'text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-[#0B1E45] text-[#4FD1E8]' },
job.roleChip
),
h(
'span',
{ className: 'text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#E8F4F7] text-[#0E3A47]' },
job.orgType || 'Industry'
),
job.sourceTag
? h(
'span',
{ className: 'text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600' },
job.sourceTag
)
: null
),
h(
'h2',
{ className: 'text-sm sm:text-[15px] font-extrabold text-[#0B1E45] group-hover:text-[#1E98B0] leading-snug' },
h('a', { href: job.link, target: '_blank', rel: 'noopener noreferrer' }, job.title)
),
h(
'div',
{ className: 'flex flex-wrap items-center gap-3 text-xs text-slate-600' },
h('span', { className: 'font-bold' }, job.company),
h(
'span',
{ className: 'inline-flex items-center gap-1 text-[11px] text-slate-500' },
h(MapPin, { className: 'h-3 w-3 text-[#1E98B0]' }),
job.location
)
),
h('p', { className: 'text-xs text-slate-500 line-clamp-2 leading-relaxed' }, job.summary)
),
h(
'a',
{
href: job.link,
target: '_blank',
rel: 'noopener noreferrer',
className:
'inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F4F8FA] group-hover:bg-[#0B1E45] text-xs font-bold text-[#0B1E45] group-hover:text-white transition-colors shrink-0 self-start sm:self-center'
},
'Apply / View',
h(ArrowUpRight, { className: 'h-3.5 w-3.5' })
)
)
)
)
),
h(
'aside',
{ className: 'lg:col-span-4 space-y-6' },
h(
'div',
{ className: 'bg-white border border-slate-200/85 rounded-2xl p-6 shadow-2xs' },
h(
'div',
{ className: 'flex items-center gap-2 pb-4 mb-4 border-b border-slate-100' },
h(Building2, { className: 'h-4 w-4 text-[#1E98B0]' }),
h(
'h3',
{ className: 'text-xs font-extrabold uppercase tracking-wider text-[#0B1E45]' },
'Hospitals & Global OEM Portals'
)
),
h(
'div',
{ className: 'space-y-2.5' },
...EMPLOYER_CAREER_PORTALS.map((portal) =>
h(
'a',
{
key: portal.name,
href: portal.url,
target: '_blank',
rel: 'noopener noreferrer',
className:
'group flex items-center justify-between p-3 rounded-xl bg-[#F4F8FA]/80 hover:bg-[#E8F4F7] border border-slate-200/70 transition-all'
},
h(
'div',
{ className: 'min-w-0 pr-2' },
h(
'div',
{ className: 'text-xs font-bold text-[#0B1E45] group-hover:text-[#1E98B0]' },
portal.name
),
h('div', { className: 'text-[11px] text-slate-500 mt-0.5' }, portal.role)
),
h(ExternalLink, {
className: 'h-3.5 w-3.5 text-slate-400 group-hover:text-[#1E98B0] shrink-0'
})
)
)
)
)
)
),
h(
'div',
{ className: 'mt-10 pt-6 border-t border-slate-200/80 flex justify-center' },
h(
'button',
{
type: 'button',
onClick: onBackHome,
className:
'inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-slate-200/90 text-xs sm:text-sm font-semibold text-[#0B1E45] hover:bg-[#0B1E45] hover:text-white hover:border-[#0B1E45] shadow-2xs transition-all duration-200 cursor-pointer'
},
h(ArrowLeft, { className: 'h-4 w-4 text-[#1E98B0]' }),
h('span', null, 'Back to Home')
)
)
)
);
}