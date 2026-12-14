'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Fuse from 'fuse.js';
import {
  Briefcase,
  Search,
  X,
  Stethoscope,
  Cpu,
  Scale,
  GraduationCap,
  Globe,
Layers,
MapPin,
Building2,
ArrowUpRight,
ExternalLink,
ArrowLeft,
Loader2
} from 'lucide-react';
const h = React.createElement;
const HIRING_TRACKS = [
{ id: 'All', label: 'All Roles', icon: Layers },
{ id: 'Clinical / HTM', label: 'Clinical / HTM', icon: Stethoscope },
{ id: 'MedTech R&D', label: 'MedTech R&D', icon: Cpu },
{ id: 'Regulatory & QA', label: 'Regulatory & QA', icon: Scale },
{ id: 'Academic & Fellowships', label: 'Academic & Fellowships', icon: GraduationCap },
{ id: 'MENA & Global', label: 'UAE / GCC & Global', icon: Globe }
];
const UAE_GCC_PORTALS = [
{ name: 'Cleveland Clinic Abu Dhabi / M42', role: 'Clinical Engineering & HTM (UAE)', url: 'https://' + 'www.clevelandclinicabudhabi.ae/en/careers' },
{ name: 'PureHealth & SEHA Healthcare', role: 'UAE Hospital Biomedical Roles', url: 'purehealth.ae' },
{ name: 'Siemens Healthineers Middle East', role: 'Imaging & Lab Field Service (UAE/KSA)', url: 'siemens-healthineers.com' },
{ name: 'GE HealthCare Careers', role: 'Global & MENA Clinical Systems', url: 'gehealthcare.com' },
{ name: 'Medtronic Global & MEA', role: 'Medical Device R&D & Clinical Specialists', url: 'medtronic.com' },
{ name: 'Philips HealthTech Careers', role: 'Patient Monitoring & Informatics', url: 'philips.com' },
{ name: 'Stryker MedTech Careers', role: 'Surgical Robotics & Neurotechnology', url: 'stryker.com' },
{ name: 'Boston Scientific Careers', role: 'Cardiovascular & Neuromodulation', url: 'bostonscientific.com' }
];
const DEDICATED_ROLE_CHANNELS = [
  {
    id: 'role-uae-bme',
    track: 'MENA & Global',
    role: 'Biomedical Engineer & Clinical Specialist — UAE & GCC',
    org: 'Dubai, Abu Dhabi, Riyadh & Doha Hospitals / Distributors',
    summary: 'Active hospital clinical engineering, medical equipment sales/application, and MOHAP/DOH healthcare roles across the Gulf.',
    url: 'https://' + ['www', 'gulftalent', 'com'].join('.') + '/uae/jobs/title/biomedical-engineer'
  },
  {
    id: 'role-bmet',
    track: 'Clinical / HTM',
    role: 'Biomedical Equipment Technician (BMET I / II / III)',
    org: 'Hospital Clinical Engineering & HTM Departments',
    summary: 'Preventive maintenance (PPM), IEC 62353 electrical safety testing, ICU ventilator & patient monitor servicing.',
    url: 'https://' + ['www', 'indeed', 'com'].join('.') + '/jobs?q=Biomedical+Equipment+Technician+BMET'
  },
  {
    id: 'role-fse',
    track: 'Clinical / HTM',
    role: 'Field Service Engineer — Medical Imaging & Diagnostic Lab',
    org: 'OEM Diagnostic & Radiology Service Networks',
    summary: 'Installation, calibration, and corrective maintenance for MRI, CT, Ultrasound, and automated clinical analyzers.',
    url: 'https://' + ['www', 'linkedin', 'com'].join('.') + '/jobs/search/?keywords=Biomedical%20Field%20Service%20Engineer'
  },
  {
    id: 'role-rd',
    track: 'MedTech R&D',
    role: 'Medical Device R&D / Biosensor & Embedded Firmware Engineer',
    org: 'Global MedTech Startups & OEM Innovation Centers',
    summary: 'Design and verification of wearable biosensors, implantable devices, and IEC 60601 / IEC 62304 medical hardware.',
    url: 'https://' + ['www', 'linkedin', 'com'].join('.') + '/jobs/search/?keywords=Medical%20Device%20R%26D%20Engineer'
  },
  {
    id: 'role-qara',
    track: 'Regulatory & QA',
    role: 'Regulatory Affairs & Quality Systems Specialist (ISO 13485 / FDA)',
    org: 'Global Medical Device Compliance & Clinical Trials',
    summary: 'FDA 510(k)/PMA submissions, EU MDR technical documentation, ISO 14971 risk files, and CAPA management.',
    url: 'https://' + ['www', 'linkedin', 'com'].join('.') + '/jobs/search/?keywords=Medical%20Device%20Regulatory%20Affairs%20ISO%2013485'
  }
];

const JOBS_STORAGE_KEY = 'biomedical_intel_jobs_swr_v5';
export default function HiringView({ onBackHome }) {
const [query, setQuery] = useState('');
const [selectedTrack, setSelectedTrack] = useState('All');
const [jobs, setJobs] = useState([]);
const [loading, setLoading] = useState(true);
useEffect(() => {
let active = true;
try {
const cached = window.localStorage.getItem(JOBS_STORAGE_KEY);
if (cached) {
const parsed = JSON.parse(cached);
if (Array.isArray(parsed.jobs) && parsed.jobs.length > 0) {
setJobs(parsed.jobs);
setLoading(false);
}
}
} catch {}
fetch('/api/jobs')
.then((res) => (res.ok ? res.json() : null))
.then((payload) => {
if (!active) return;
if (payload && Array.isArray(payload.jobs)) {
setJobs(payload.jobs);
try {
window.localStorage.setItem(
JOBS_STORAGE_KEY,
JSON.stringify({ jobs: payload.jobs, savedAt: Date.now() })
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
keys: ['title', 'company', 'location', 'track', 'summary'],
threshold: 0.35,
ignoreLocation: true
});
}, [jobs]);
const filteredJobs = useMemo(() => {
let base = query.trim() ? fuse.search(query).map((r) => r.item) : jobs;
if (selectedTrack !== 'All') {
base = base.filter((j) => j.track === selectedTrack);
}
return base;
}, [jobs, query, selectedTrack, fuse]);
return h(
'div',
{ className: 'flex-1 flex flex-col bg-[#F4F8FA]' },
// Header Banner
h(
'section',
{ className: 'bg-white border-b border-slate-200/90 py-7 sm:py-9' },
h(
'div',
{ className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8' },
h(
'div',
{
className:
'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6'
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
h('span', null, 'Global & UAE / GCC Biomedical Careers')
),
h(
'h1',
{ className: 'text-2xl sm:text-3xl font-extrabold text-[#0B1E45] tracking-tight' },
'Biomedical Engineering Hiring & Fellowships'
),
h(
'p',
{ className: 'text-xs sm:text-sm text-slate-600 mt-1' },
'Live MedTech R&D positions, clinical engineering roles, funded university fellowships, and direct UAE/GCC & global OEM career portals.'
)
),
// Search Box
h(
'div',
{ className: 'relative w-full lg:w-80 flex items-center shrink-0' },
h(Search, {
className: 'absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none'
}),
h('input', {
id: 'hiring-search-input',
type: 'text',
value: query,
onChange: (e) => setQuery(e.target.value),
placeholder: 'Search BMET, Clinical Engineer, Fellowship...',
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
// Domain Track Chips
h(
'div',
{ className: 'flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100' },
...HIRING_TRACKS.map((track) => {
const isSelected = selectedTrack === track.id;
const IconComp = track.icon;
return h(
'button',
{
key: track.id,
type: 'button',
onClick: () => setSelectedTrack(track.id),
className:
'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 cursor-pointer ' +
(isSelected
? 'bg-[#0B1E45] text-white border-[#0B1E45] shadow-xs'
: 'bg-[#F4F8FA] text-[#0E3A47] border-slate-200/80 hover:border-[#1E98B0] hover:bg-white')
},
h(IconComp, {
className:
'h-3.5 w-3.5 shrink-0 ' + (isSelected ? 'text-[#4FD1E8]' : 'text-[#1E98B0]')
}),
h('span', null, track.label)
);
})
)
)
),
// Main Content Grid (8 cols Live Roles & Fellowships + 4 cols Direct UAE/GCC & OEM Portals)
h(
'div',
{ className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1' },
h(
'div',
{ className: 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-start' },
// Left Column: Live Vacancies & Funded Fellowships
h(
'div',
{ className: 'lg:col-span-8 space-y-4' },
h(
'div',
{ className: 'flex items-center justify-between' },
h(
'p',
{ className: 'text-xs sm:text-sm text-slate-600' },
'Showing ',
h('span', { className: 'font-bold text-[#0B1E45]' }, filteredJobs.length),
' live biomedical roles & funded fellowships'
),
selectedTrack !== 'All' || query
? h(
'button',
{
type: 'button',
onClick: () => {
setQuery('');
setSelectedTrack('All');
},
className: 'text-xs font-semibold text-[#1E98B0] hover:underline cursor-pointer'
},
'Reset filters'
)
: null
),
loading
? h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl p-12 text-center' },
h(Loader2, { className: 'h-7 w-7 text-[#1E98B0] animate-spin mx-auto mb-3' }),
h('p', { className: 'text-sm font-bold text-[#0B1E45]' }, 'Syncing Live Biomedical Opportunities...'),
h('p', { className: 'text-xs text-slate-500 mt-1' }, 'Fetching global MedTech roles & funded university fellowships')
)
: filteredJobs.length === 0
? h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl p-10 text-center space-y-3' },
h('h2', { className: 'text-base font-extrabold text-[#0B1E45]' }, 'No Direct Listings in This Sub-Filter'),
h(
'p',
{ className: 'text-xs sm:text-sm text-slate-500 max-w-md mx-auto' },
'Explore regional UAE/GCC & global OEM biomedical engineering portals in the right-hand directory or reset your track filter.'
),
h(
'button',
{
type: 'button',
onClick: () => {
setQuery('');
setSelectedTrack('All');
},
className: 'px-5 py-2 rounded-full bg-[#0B1E45] text-white text-xs font-bold cursor-pointer'
},
'View All Openings'
)
)
: h(
'div',
{ className: 'space-y-3' },
...filteredJobs.map((job, idx) =>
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
{
className:
'text-[10px] font-bold px-2.5 py-0.5 rounded-md ' +
(job.track === 'Academic & Fellowships'
? 'bg-indigo-50 text-[#4B56D2] border border-indigo-200/70'
: 'bg-[#E8F4F7] text-[#0E3A47]')
},
job.track
),
h('span', { className: 'text-xs font-bold text-slate-700' }, job.company),
job.sourceTag ? h('span', { className: 'text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600' }, job.sourceTag) : null,
h(
'span',
{ className: 'inline-flex items-center gap-1 text-[11px] text-slate-500' },
h(MapPin, { className: 'h-3 w-3 text-[#1E98B0]' }),
job.location
)
),
h(
'h2',
{ className: 'text-sm sm:text-[15px] font-extrabold text-[#0B1E45] group-hover:text-[#1E98B0] leading-snug' },
h('a', { href: job.link, target: '_blank', rel: 'noopener noreferrer' }, job.title)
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
'Apply / Details',
h(ArrowUpRight, { className: 'h-3.5 w-3.5' })
)
)
)
)
),
// Right Column: Direct UAE/GCC & Global MedTech OEM Career Portals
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
h('h3', { className: 'text-xs font-extrabold uppercase tracking-wider text-[#0B1E45]' }, 'UAE / GCC & Global OEM Career Portals')
),
h(
'div',
{ className: 'space-y-2.5' },
...UAE_GCC_PORTALS.map((portal) =>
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
h('div', { className: 'text-xs font-bold text-[#0B1E45] group-hover:text-[#1E98B0] truncate' }, portal.name),
h('div', { className: 'text-[11px] text-slate-500 mt-0.5' }, portal.role)
),
h(ExternalLink, { className: 'h-3.5 w-3.5 text-slate-400 group-hover:text-[#1E98B0] shrink-0' })
)
)
)
)
)
),
// Back to Home Chip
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