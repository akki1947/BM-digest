'use client';
import React, { useState, useMemo } from 'react';
import Fuse from 'fuse.js';
import EchoTelemetryCard from './EchoTelemetryCard';
import {
Activity,
Rocket,
Sparkles,
Globe,
ArrowUpRight,
ArrowLeft,
Newspaper
} from 'lucide-react';
const h = React.createElement;
const CATEGORY_META = {
'Biomedical News': { label: 'MedTech News', icon: Activity, badgeBg: 'bg-[#E8F4F7] text-[#0E3A47]' },
'Startups': { label: 'Startup', icon: Rocket, badgeBg: 'bg-indigo-50 text-[#4B56D2]' },
'New Discoveries': { label: 'New Discovery', icon: Sparkles, badgeBg: 'bg-emerald-50 text-emerald-800' }
};
const FEED_CHIPS = [
{ id: 'news', label: 'Biomedical News', value: 'Biomedical News', icon: Activity },
{ id: 'startups', label: 'Startups', value: 'Startups', icon: Rocket },
{ id: 'discoveries', label: 'New Discoveries', value: 'New Discoveries', icon: Sparkles }
];
export default function HomeView({ items = [], headerQuery = '', onClearHeaderQuery, onBackHome }) {
const [activeChipId, setActiveChipId] = useState(null);
// Exclude Research items (moved to Learning -> Research Paper)
const homeNewsItems = useMemo(
() => items.filter((item) => item.category !== 'Research'),
[items]
);
const fuse = useMemo(() => {
return new Fuse(homeNewsItems, {
keys: ['title', 'summary', 'sourceName', 'category'],
threshold: 0.35,
ignoreLocation: true
});
}, [homeNewsItems]);
const activeChip = useMemo(
() => FEED_CHIPS.find((c) => c.id === activeChipId) || null,
[activeChipId]
);
const filteredItems = useMemo(() => {
let results = headerQuery.trim() ? fuse.search(headerQuery).map((r) => r.item) : homeNewsItems;
if (activeChip) {
results = results.filter((item) => item.category === activeChip.value);
}
return results;
}, [headerQuery, activeChip, homeNewsItems, fuse]);
const resetFilters = () => {
setActiveChipId(null);
if (onClearHeaderQuery) onClearHeaderQuery();
};
return h(
'div',
{ className: 'flex-1 flex flex-col' },
// Hero Section
h(
'section',
{
className:
'kliniko-hero-gradient text-white pt-7 pb-8 sm:pt-9 sm:pb-10 border-b border-[#1E98B0]/30'
},
h(
'div',
{
className:
'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6'
},
h(
'div',
{ className: 'flex-1 min-w-0' },
h(
'div',
{
className:
'inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0B1E45]/80 border border-[#1E98B0]/50 text-[#5CE1E6] text-[11px] font-bold tracking-wider uppercase mb-3'
},
h(Globe, { className: 'h-3.5 w-3.5 text-[#1E98B0]' }),
h('span', null, 'Global Biomedical Ecosystem')
),
h(
'h1',
{
className:
'text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight'
},
'Biomedical Engineering ',
h('span', { className: 'text-[#4FD1E8]' }, 'Intelligence')
),
h(
'div',
{ className: 'mt-5 flex flex-wrap items-center gap-2.5' },
...FEED_CHIPS.map((chip) => {
const isSelected = activeChipId === chip.id;
const IconComp = chip.icon;
return h(
'button',
{
key: chip.id,
type: 'button',
onClick: () => setActiveChipId((prev) => (prev === chip.id ? null : chip.id)),
className:
'inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-all duration-200 cursor-pointer ' +
(isSelected
? 'bg-[#4FD1E8] text-[#0B1E45] border-[#4FD1E8] shadow-sm'
: 'bg-[#0B1E45]/75 text-white border-white/20 hover:border-[#4FD1E8] hover:bg-[#0B1E45]')
},
h(IconComp, {
className:
'h-3.5 w-3.5 shrink-0 ' + (isSelected ? 'text-[#0B1E45]' : 'text-[#4FD1E8]')
}),
h('span', null, chip.label)
);
})
)
),
h(EchoTelemetryCard)
)
),
// Single-Line Full-Width Rectangle Feed
h(
'div',
{ className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8' },
h(
'div',
{ className: 'flex items-center justify-between mb-5' },
h(
'p',
{ className: 'text-xs sm:text-sm text-slate-600' },
'Showing ',
h('span', { className: 'font-bold text-[#0B1E45]' }, filteredItems.length),
' live MedTech news, startup & discovery updates',
activeChip ? ' in ' + activeChip.label : '',
headerQuery.trim() ? ' matching "' + headerQuery.trim() + '"' : ''
),
headerQuery.trim() || activeChipId
? h(
'button',
{
type: 'button',
onClick: resetFilters,
className: 'text-xs font-semibold text-[#1E98B0] hover:underline cursor-pointer'
},
'Reset filter'
)
: null
),
filteredItems.length === 0
? h(
'div',
{ className: 'bg-white border border-slate-200 rounded-xl p-12 text-center' },
h('p', { className: 'text-base font-bold text-[#0B1E45]' }, 'No matching updates'),
h(
'p',
{ className: 'text-sm text-slate-500 mt-1 mb-5' },
'Try clearing your search term or selecting another category.'
),
h(
'button',
{
type: 'button',
onClick: resetFilters,
className:
'px-6 py-2 rounded-full bg-[#1E98B0] text-white text-xs font-semibold hover:bg-[#167E93] transition cursor-pointer'
},
'Show All Updates'
)
)
: h(
'div',
{ className: 'flex flex-col gap-3' },
...filteredItems.map((item, idx) => {
const meta = CATEGORY_META[item.category] || {
label: 'MedTech News',
icon: Newspaper,
badgeBg: 'bg-[#E8F4F7] text-[#0E3A47]'
};
const CardIcon = meta.icon;
return h(
'article',
{
key: item.id || idx,
className:
'group relative w-full bg-white border border-slate-200/85 rounded-xl px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:border-[#1E98B0] hover:shadow-md hover:shadow-[#0E3A47]/5 transition-all duration-200'
},
h('div', {
className:
'absolute left-0 top-0 bottom-0 w-1 rounded-l-xl bg-gradient-to-b from-[#1E98B0] to-[#4B56D2] opacity-0 group-hover:opacity-100 transition-opacity duration-200'
}),
// Source + Date
h(
'div',
{ className: 'flex items-center gap-2.5 shrink-0 lg:w-64' },
h(
'span',
{
title: item.sourceName,
className:
'inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#E8F4F7] text-[#0E3A47] truncate max-w-[165px]'
},
h(CardIcon, { className: 'h-3.5 w-3.5 shrink-0 text-[#1E98B0]' }),
h('span', { className: 'truncate' }, item.sourceName)
),
item.pubDate
? h(
'time',
{ className: 'text-[11px] font-medium text-slate-400 shrink-0' },
new Date(item.pubDate).toLocaleDateString('en-GB', {
day: '2-digit',
month: 'short',
year: 'numeric'
})
)
: null
),
// Single-Line Title + Summary
h(
'div',
{ className: 'flex-1 min-w-0' },
h(
'h2',
{
className:
'text-sm sm:text-[15px] font-bold text-[#0B1E45] group-hover:text-[#1E98B0] transition-colors lg:truncate'
},
h(
'a',
{
href: item.link,
target: '_blank',
rel: 'noopener noreferrer',
title: item.title
},
item.title
)
),
h(
'p',
{ className: 'text-xs text-slate-500 mt-0.5 lg:truncate' },
item.summary
)
),
// Category Badge + Source Link
h(
'div',
{
className:
'flex items-center justify-between lg:justify-end gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100'
},
h(
'span',
{
className:
'text-[11px] font-semibold px-2.5 py-0.5 rounded-md ' + meta.badgeBg
},
meta.label
),
h(
'a',
{
href: item.link,
target: '_blank',
rel: 'noopener noreferrer',
className:
'inline-flex items-center gap-1 text-xs font-bold text-[#1E98B0] group-hover:text-[#0B1E45] transition-colors'
},
'Source',
h(ArrowUpRight, { className: 'h-4 w-4' })
)
)
);
})
),
// Back to Home Chip
h(
'div',
{ className: 'mt-10 pt-6 border-t border-slate-200/80 flex justify-center' },
h(
'button',
{
type: 'button',
onClick: () => {
resetFilters();
if (onBackHome) onBackHome();
},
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