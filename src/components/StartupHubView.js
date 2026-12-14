'use client';

import React, { useState, useMemo } from 'react';
import {
  Rocket,
  Flame,
  Building2,
  ArrowUpRight,
  ExternalLink,
  TrendingUp,
  Layers
} from 'lucide-react';

const h = React.createElement;

const GLOBAL_HUB_RANKINGS = [
  { rank: '01', region: 'Boston & Cambridge', country: 'USA', count: '2,400+', sub: '18 Unicorns', pct: '92%' },
  { rank: '02', region: 'San Francisco Bay Area', country: 'USA', count: '2,150+', sub: '22 Unicorns', pct: '86%' },
  { rank: '03', region: 'Zurich & Basel Valley', country: 'Switzerland', count: '1,100+', sub: '9 Unicorns', pct: '68%' },
  { rank: '04', region: 'London, Oxford & Cambridge', country: 'UK', count: '980+', sub: '7 Unicorns', pct: '62%' },
  { rank: '05', region: 'Singapore Biopolis', country: 'APAC', count: '640+', sub: '5 Unicorns', pct: '50%' },
  { rank: '06', region: 'Abu Dhabi & Dubai', country: 'UAE / MENA', count: '420+', sub: 'Hub71 HealthTech', pct: '42%' }
];

const MEDTECH_VC_PORTALS = [
  { name: 'MedTech Innovator', role: 'Global Flagship MedTech Accelerator', url: 'https://medtechinnovator.org' },
  { name: 'NIH SEED / SBIR', role: 'Non-Dilutive Biomedical Venture Grants', url: 'https://seed.nih.gov' },
  { name: 'Y Combinator Bio', role: 'Seed & Early-Stage HealthTech', url: 'https://ycombinator.com' },
  { name: 'SOSV IndieBio', role: 'DeepTech Life Sciences & Devices', url: 'https://indiebio.co' },
  { name: 'Hub71 Abu Dhabi', role: 'MENA Global Tech & HealthTech Hub', url: 'https://www.hub71.com' },
  { name: 'EIT Health Catapult', role: 'European MedTech Venture Network', url: 'https://eithealth.eu' }
];

const STAGE_BADGES = {
  seed: { label: 'Seed / SBIR', cls: 'bg-[#E8F4F7] text-[#0E3A47] border border-[#1E98B0]/25' },
  growth: { label: 'Phase II / Growth', cls: 'bg-indigo-50 text-[#4B56D2] border border-indigo-200/70' },
  ma: { label: 'M&A / FDA Milestone', cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200/70' },
  vc: { label: 'Venture Program', cls: 'bg-purple-50 text-purple-700 border border-purple-200/70' }
};

function classifyStartupTrack(item) {
  const blob = ((item.title || '') + ' ' + (item.summary || '')).toLowerCase();
  if (
    blob.includes('r44') ||
    blob.includes('r42') ||
    blob.includes('phase ii') ||
    blob.includes('series a') ||
    blob.includes('series b') ||
    blob.includes('series c') ||
    blob.includes('growth')
  ) {
    return 'growth';
  }
  if (
    blob.includes('acquisition') ||
    blob.includes('merger') ||
    blob.includes('m&a') ||
    blob.includes('unicorn') ||
    blob.includes('ipo') ||
    blob.includes('fda') ||
    blob.includes('510(k)') ||
    blob.includes('clearance')
  ) {
    return 'ma';
  }
  if (
    blob.includes('vc') ||
    blob.includes('venture') ||
    blob.includes('fund') ||
    blob.includes('accelerator') ||
    blob.includes('investor')
  ) {
    return 'vc';
  }
  return 'seed';
}

export default function StartupHubView({ items = [] }) {
  const [subTrack, setSubTrack] = useState('all');

  const taggedItems = useMemo(() => {
    return items.map((item) => ({
      ...item,
      _track: classifyStartupTrack(item)
    }));
  }, [items]);

  const counts = useMemo(() => {
    const c = { all: taggedItems.length, seed: 0, growth: 0, ma: 0, vc: 0 };
    for (const it of taggedItems) {
      if (c[it._track] !== undefined) c[it._track] += 1;
    }
    return c;
  }, [taggedItems]);

  const filtered = useMemo(() => {
    if (subTrack === 'all') return taggedItems;
    return taggedItems.filter((it) => it._track === subTrack);
  }, [taggedItems, subTrack]);

  const featuredVentures = filtered.slice(0, 4);
  const dealStream = filtered.slice(4);

  const subChips = [
    { id: 'all', label: 'All Ventures', count: counts.all },
    { id: 'seed', label: 'Seed & SBIR Grants', count: counts.seed },
    { id: 'growth', label: 'Phase II & Series A/B', count: counts.growth },
    { id: 'ma', label: 'M&A, Unicorns & FDA', count: counts.ma },
    { id: 'vc', label: 'VC & Accelerators', count: counts.vc }
  ];

  return h(
    'div',
    { className: 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-start' },

    // Main Editorial Column (8 Columns)
    h(
      'div',
      { className: 'lg:col-span-8 space-y-8' },

      // Top 3 Executive KPI Cards
      h(
        'div',
        { className: 'grid grid-cols-1 sm:grid-cols-3 gap-5' },
        h(
          'div',
          { className: 'bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs' },
          h(
            'div',
            { className: 'flex items-center justify-between text-xs font-semibold text-slate-400' },
            h('span', null, 'Global Ecosystem'),
            h('span', { className: 'h-2 w-2 rounded-full bg-[#1E98B0]' })
          ),
          h('div', { className: 'text-2xl sm:text-[26px] font-extrabold text-[#0B1E45] tracking-tight mt-2' }, '14,500+'),
          h('div', { className: 'text-xs text-slate-500 mt-1' }, 'Active MedTech & Bio Ventures')
        ),
        h(
          'div',
          { className: 'bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs' },
          h(
            'div',
            { className: 'flex items-center justify-between text-xs font-semibold text-slate-400' },
            h('span', null, 'Sector Unicorns'),
            h('span', { className: 'h-2 w-2 rounded-full bg-[#4B56D2]' })
          ),
          h('div', { className: 'text-2xl sm:text-[26px] font-extrabold text-[#0B1E45] tracking-tight mt-2' }, '85+'),
          h('div', { className: 'text-xs text-slate-500 mt-1' }, '$180B+ Combined Valuation')
        ),
        h(
          'div',
          { className: 'bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs' },
          h(
            'div',
            { className: 'flex items-center justify-between text-xs font-semibold text-slate-400' },
            h('span', null, 'Live Deal Flow'),
            h('span', { className: 'h-2 w-2 rounded-full bg-emerald-500' })
          ),
          h('div', { className: 'text-2xl sm:text-[26px] font-extrabold text-[#0B1E45] tracking-tight mt-2' }, counts.all + ' Active'),
          h('div', { className: 'text-xs text-slate-500 mt-1' }, counts.seed + ' Early Stage · ' + counts.growth + ' Growth')
        )
      ),

      // Filter Header & Pill Bar
      h(
        'div',
        { className: 'space-y-4' },
        h(
          'div',
          { className: 'flex flex-col sm:flex-row sm:items-center justify-between gap-2' },
          h(
            'div',
            null,
            h('h2', { className: 'text-lg sm:text-xl font-extrabold text-[#0B1E45] tracking-tight' }, 'Global Biomedical Venture Flow'),
            h('p', { className: 'text-xs text-slate-500 mt-0.5' }, 'Curated medical device spinouts, commercial SBIR/STTR grants, and growth funding')
          ),
          h(
            'span',
            { className: 'self-start sm:self-auto text-xs font-bold px-3 py-1 rounded-full bg-white border border-slate-200/90 text-[#0B1E45]' },
            filtered.length + ' Ventures'
          )
        ),

        h(
          'div',
          { className: 'flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap no-scrollbar' },
          ...subChips.map((chip) => {
            const active = subTrack === chip.id;
            return h(
              'button',
              {
                key: chip.id,
                type: 'button',
                onClick: () => setSubTrack(chip.id),
                className:
                  'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ' +
                  (active
                    ? 'bg-[#0B1E45] text-white border-[#0B1E45] shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200/90 hover:border-[#1E98B0] hover:text-[#0B1E45]')
              },
              h('span', null, chip.label),
              h(
                'span',
                {
                  className:
                    'text-[11px] font-bold px-1.5 py-0.2 rounded-full ' +
                    (active ? 'bg-white/15 text-[#4FD1E8]' : 'bg-slate-100 text-slate-500')
                },
                chip.count
              )
            );
          })
        )
      ),

      // Featured Surging Ventures (Spacious 2x2 Grid)
      featuredVentures.length > 0
        ? h(
            'div',
            { className: 'space-y-4' },
            h(
              'div',
              { className: 'flex items-center justify-between' },
              h(
                'div',
                { className: 'flex items-center gap-2' },
                h(Flame, { className: 'h-4 w-4 text-[#1E98B0]' }),
                h('h3', { className: 'text-xs font-bold uppercase tracking-wider text-slate-500' }, 'Highlighted MedTech Ventures')
              ),
              h('span', { className: 'text-xs text-slate-400' }, 'Top ' + featuredVentures.length + ' featured')
            ),

            h(
              'div',
              { className: 'grid grid-cols-1 md:grid-cols-2 gap-5' },
              ...featuredVentures.map((item, i) => {
                const badge = STAGE_BADGES[item._track] || STAGE_BADGES.seed;
                return h(
                  'a',
                  {
                    key: item.id || i,
                    href: item.link,
target: '_blank',
rel: 'noopener noreferrer',
className:
'group flex flex-col justify-between bg-white border border-slate-200/85 hover:border-[#1E98B0] rounded-2xl p-6 shadow-2xs hover:shadow-md hover:shadow-[#0E3A47]/5 transition-all duration-200'
},
h(
'div',
null,
h(
'div',
{ className: 'flex items-center justify-between gap-2 mb-3.5' },
h('span', { className: 'text-[11px] font-bold px-2.5 py-0.5 rounded-md ' + badge.cls }, badge.label),
h(
'span',
{ className: 'text-[11px] font-medium text-slate-400' },
item.pubDate
? new Date(item.pubDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
: 'Recent'
)
),
h(
'h4',
{ className: 'text-[15px] font-bold text-[#0B1E45] group-hover:text-[#1E98B0] leading-snug line-clamp-2 transition-colors' },
item.title
),
h(
'p',
{ className: 'text-xs text-slate-500 mt-2.5 line-clamp-2 leading-relaxed' },
item.summary
)
),
h(
'div',
{ className: 'flex items-center justify-between pt-4 mt-5 border-t border-slate-100' },
h('span', { className: 'text-xs font-semibold text-slate-600 truncate max-w-[200px]' }, item.sourceName),
h(
'span',
{ className: 'inline-flex items-center gap-1 text-xs font-bold text-[#1E98B0] group-hover:text-[#0B1E45]' },
'Explore',
h(ArrowUpRight, { className: 'h-3.5 w-3.5' })
)
)
);
})
)
)
: null,
// Clean Deal Flow Feed List
dealStream.length > 0
? h(
'div',
{ className: 'space-y-3' },
h(
'div',
{ className: 'flex items-center gap-2 pb-1' },
h(TrendingUp, { className: 'h-4 w-4 text-[#1E98B0]' }),
h('h3', { className: 'text-xs font-bold uppercase tracking-wider text-slate-500' }, 'Recent Venture & Grant Filings')
),
...dealStream.map((item, idx) => {
const badge = STAGE_BADGES[item._track] || STAGE_BADGES.seed;
return h(
'article',
{
key: item.id || idx,
className:
'group bg-white border border-slate-200/85 hover:border-[#1E98B0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-200'
},
h(
'div',
{ className: 'min-w-0 flex-1 space-y-1.5' },
h(
'div',
{ className: 'flex flex-wrap items-center gap-2' },
h('span', { className: 'text-[10px] font-bold px-2 py-0.5 rounded-md ' + badge.cls }, badge.label),
h('span', { className: 'text-xs font-semibold text-slate-600' }, item.sourceName),
item.pubDate
? h(
'time',
{ className: 'text-[11px] text-slate-400' },
'· ' + new Date(item.pubDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
)
: null
),
h(
'h4',
{ className: 'text-sm sm:text-[15px] font-bold text-[#0B1E45] group-hover:text-[#1E98B0] leading-snug' },
h('a', { href: item.link, target: '_blank', rel: 'noopener noreferrer' }, item.title)
),
h('p', { className: 'text-xs text-slate-500 leading-relaxed' }, item.summary)
),
h(
'a',
{
href: item.link,
target: '_blank',
rel: 'noopener noreferrer',
className:
'inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F4F8FA] group-hover:bg-[#0B1E45] text-xs font-bold text-[#0B1E45] group-hover:text-white transition-colors shrink-0 self-start sm:self-center'
},
'Details',
h(ArrowUpRight, { className: 'h-3.5 w-3.5' })
)
);
})
)
: null
),
// Right-Rail Sidebar (4 Columns)
h(
'aside',
{ className: 'lg:col-span-4 space-y-6' },
// Global MedTech Hub Rankings
h(
'div',
{ className: 'bg-white border border-slate-200/85 rounded-2xl p-6 shadow-2xs' },
h(
'div',
{ className: 'flex items-center justify-between pb-4 mb-5 border-b border-slate-100' },
h(
'div',
{ className: 'flex items-center gap-2' },
h(Building2, { className: 'h-4 w-4 text-[#1E98B0]' }),
h('h3', { className: 'text-xs font-extrabold uppercase tracking-wider text-[#0B1E45]' }, 'Global MedTech Hubs')
),
h('span', { className: 'text-[11px] font-bold text-[#1E98B0]' }, '2026 Index')
),
h(
'div',
{ className: 'space-y-4' },
...GLOBAL_HUB_RANKINGS.map((hub) =>
h(
'div',
{ key: hub.rank, className: 'space-y-1.5' },
h(
'div',
{ className: 'flex items-baseline justify-between gap-2' },
h(
'div',
{ className: 'flex items-baseline gap-2 min-w-0' },
h('span', { className: 'font-mono text-[11px] font-bold text-slate-400' }, hub.rank),
h('span', { className: 'text-xs font-bold text-[#0B1E45] truncate' }, hub.region)
),
h('span', { className: 'text-xs font-extrabold text-[#1E98B0] shrink-0' }, hub.count)
),
h(
'div',
{ className: 'flex items-center justify-between gap-3' },
h(
'div',
{ className: 'h-1.5 flex-1 rounded-full bg-slate-100 overflow-hidden' },
h('div', { className: 'h-full bg-gradient-to-r from-[#1E98B0] to-[#4B56D2] rounded-full', style: { width: hub.pct } })
),
h('span', { className: 'text-[11px] text-slate-400 shrink-0' }, hub.sub)
)
)
)
)
),
// Global MedTech VC & Accelerators
h(
'div',
{ className: 'bg-white border border-slate-200/85 rounded-2xl p-6 shadow-2xs' },
h(
'div',
{ className: 'flex items-center gap-2 pb-4 mb-4 border-b border-slate-100' },
h(Rocket, { className: 'h-4 w-4 text-[#4B56D2]' }),
h('h3', { className: 'text-xs font-extrabold uppercase tracking-wider text-[#0B1E45]' }, 'VC & Accelerators')
),
h(
'div',
{ className: 'space-y-2.5' },
...MEDTECH_VC_PORTALS.map((portal) =>
h(
'a',
{
key: portal.name,
href: portal.url,
target: '_blank',
rel: 'noopener noreferrer',
className:
'group flex items-center justify-between p-3 rounded-xl bg-[#F4F8FA]/70 hover:bg-[#E8F4F7]/80 border border-slate-200/60 hover:border-[#1E98B0]/50 transition-all'
},
h(
'div',
{ className: 'min-w-0 pr-3' },
h('div', { className: 'text-xs font-bold text-[#0B1E45] group-hover:text-[#1E98B0] transition-colors' }, portal.name),
h('div', { className: 'text-[11px] text-slate-500 mt-0.5' }, portal.role)
),
h(ExternalLink, { className: 'h-3.5 w-3.5 text-slate-400 group-hover:text-[#1E98B0] shrink-0 transition-colors' })
)
)
)
)
)
);
}