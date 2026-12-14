'use client';

import React, { useState, useMemo } from 'react';
import Fuse from 'fuse.js';
import EchoTelemetryCard from './EchoTelemetryCard';
import StartupHubView from './StartupHubView';
import { PersonaQuickBar, InteractiveRightRail } from './EngagementHub';
import {
  Flame,
  Activity,
  Rocket,
  Sparkles,
  ShieldAlert,
  Bot,
  Globe,
  ArrowUpRight,
  ArrowLeft,
  Newspaper
} from 'lucide-react';

const h = React.createElement;

const STREAM_META = {
  'Spotlight': {
    label: 'Global Spotlight',
    icon: Flame,
    badgeBg: 'bg-orange-50 text-orange-700 border border-orange-200/80'
  },
  'MedTech & Devices': {
    label: 'Biomedical News',
    icon: Activity,
    badgeBg: 'bg-[#E8F4F7] text-[#0E3A47]'
  },
  'Safety & Recalls': {
    label: 'Safety & Recalls',
    icon: ShieldAlert,
    badgeBg: 'bg-amber-50 text-amber-800 border border-amber-200/80'
  },
  'Startups': { label: 'Startup', icon: Rocket, badgeBg: 'bg-purple-50 text-purple-700' },
  'Discoveries': { label: 'Invention', icon: Sparkles, badgeBg: 'bg-sky-50 text-sky-700' },
  'AI, Robotics & Digital': {
    label: 'AI & Robotics',
    icon: Bot,
    badgeBg: 'bg-indigo-50 text-[#4B56D2]'
  },
  'Global Health Tech': {
    label: 'Global Health Tech',
    icon: Globe,
    badgeBg: 'bg-emerald-50 text-emerald-800'
  }
};

const FEED_CHIPS = [
  { id: 'spotlight', label: 'Spotlight', type: 'category', value: 'Spotlight', icon: Flame },
  { id: 'news', label: 'News', type: 'category', value: 'MedTech & Devices', icon: Activity },
  { id: 'startups', label: 'Startups', type: 'category', value: 'Startups', icon: Rocket },
  { id: 'discoveries', label: 'Inventions', type: 'highlight', value: 'Invention', icon: Sparkles },
  { id: 'ai', label: 'AI & Robotics', type: 'category', value: 'AI, Robotics & Digital', icon: Bot }
];

export default function HomeView({ items = [], headerQuery = '', onClearHeaderQuery, onBackHome, onSelectNav }) {
  const [activeChipId, setActiveChipId] = useState('spotlight');

  const homeNewsItems = useMemo(
    () => items.filter((item) => item.category !== 'Research'),
    [items]
  );

  const fuse = useMemo(() => {
    return new Fuse(homeNewsItems, {
      keys: ['title', 'summary', 'sourceName', 'category', 'highlightBadge'],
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
      if (activeChip.type === 'highlight') {
        results = results.filter((item) => item.highlightBadge === activeChip.value);
      } else {
        results = results.filter((item) => item.category === activeChip.value);
      }
    }
    return results;
  }, [headerQuery, activeChip, homeNewsItems, fuse]);

  const resetFilters = () => {
    setActiveChipId('spotlight');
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
                'text-3xl sm:text-4xl lg:text-[42px] xl:text-[46px] font-extrabold text-white tracking-tight leading-[1.12]'
            },
            'Biomedical Engineering ',
            h('span', { className: 'text-[#4FD1E8]' }, 'Intelligence')
          ),
          h(
            'div',
            { className: 'mt-5 flex items-center gap-2 overflow-x-auto pb-1.5 sm:pb-0 sm:flex-wrap no-scrollbar' },
            ...FEED_CHIPS.map((chip) => {
              const isSelected = activeChipId === chip.id;
              const IconComp = chip.icon;
              return h(
                'button',
                {
                  key: chip.id,
                  type: 'button',
                  onClick: () => setActiveChipId((prev) => (prev === chip.id ? 'spotlight' : chip.id)),
                  className:
                    'inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ' +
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

    // Main Content Area
    h(
      'div',
      { className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8' },

      h(PersonaQuickBar, { onSelectNav: onSelectNav, onSelectChip: setActiveChipId }),

      // Status Bar
      h(
        'div',
        { className: 'flex items-center justify-between mb-5' },
        h(
          'p',
          { className: 'text-xs sm:text-sm text-slate-600' },
          'Showing ',
          h('span', { className: 'font-bold text-[#0B1E45]' }, filteredItems.length),
          ' live biomedical updates',
          activeChip ? ' in ' + activeChip.label : '',
          headerQuery.trim() ? ' matching "' + headerQuery.trim() + '"' : ''
        ),
        headerQuery.trim() || activeChipId !== 'spotlight'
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

      activeChipId === 'startups'
        ? h(StartupHubView, { items: filteredItems })
        : filteredItems.length === 0
        ? h(
            'div',
            { className: 'bg-white border border-slate-200 rounded-2xl p-12 text-center' },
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
            { className: 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-start' },

            // Left Column: Spacious 2-Tier Editorial Cards (Full Un-truncated Headlines)
            h(
              'div',
              { className: 'lg:col-span-8 space-y-4' },
              ...filteredItems.map((item, idx) => {
                const meta = STREAM_META[item.category] || {
                  label: 'Biomedical News',
                  icon: Newspaper,
                  badgeBg: 'bg-[#E8F4F7] text-[#0E3A47]'
                };
                const CardIcon = meta.icon;
                const showCategoryPill =
                  item.highlightBadge !== meta.label &&
                  !(item.category === 'Spotlight' && item.highlightBadge);

                return h(
                  'article',
                  {
                    key: item.id || idx,
                    className:
                      'group relative bg-white border border-slate-200/85 rounded-2xl p-5 sm:p-6 hover:border-[#1E98B0] hover:shadow-md hover:shadow-[#0E3A47]/5 transition-all duration-200'
                  },
                  h('div', {
                    className:
                      'absolute left-0 top-4 bottom-4 w-1 rounded-r-full bg-gradient-to-b from-[#1E98B0] to-[#4B56D2] opacity-0 group-hover:opacity-100 transition-opacity duration-200'
                  }),

                  // Top Row: Source + Date on Left, Clean Single Badge + Action on Right
                  h(
                    'div',
                    { className: 'flex flex-wrap items-center justify-between gap-2 mb-3' },
                    h(
                      'div',
{ className: 'flex items-center gap-2.5 min-w-0' },
h(
'span',
{
className:
'inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-[#E8F4F7] text-[#0E3A47]'
},
h(CardIcon, { className: 'h-3.5 w-3.5 shrink-0 text-[#1E98B0]' }),
h('span', null, item.sourceName)
),
item.pubDate
? h(
'time',
{ className: 'text-xs font-medium text-slate-400' },
new Date(item.pubDate).toLocaleDateString('en-GB', {
day: '2-digit',
month: 'short',
year: 'numeric'
})
)
: null
),
h(
'div',
{ className: 'flex items-center gap-2' },
item.highlightBadge
? h(
'span',
{
className:
'inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-md ' +
(item.highlightBadge === 'Startup'
? 'bg-purple-50 text-purple-700 border border-purple-200/70'
: item.highlightBadge === 'Research Spotlight'
? 'bg-emerald-50 text-emerald-800 border border-emerald-200/70'
: item.highlightBadge === 'Project Showcase'
? 'bg-indigo-50 text-[#4B56D2] border border-indigo-200/70'
: item.highlightBadge === 'Emerging Technology'
? 'bg-cyan-50 text-[#0E3A47] border border-cyan-200/70'
: 'bg-sky-50 text-sky-700 border border-sky-200/70')
},
item.highlightBadge === 'Startup'
? h(Rocket, { className: 'h-3 w-3' })
: h(Sparkles, { className: 'h-3 w-3' }),
item.highlightBadge
)
: null,
showCategoryPill
? h(
'span',
{
className:
'text-[11px] font-semibold px-2.5 py-0.5 rounded-md ' + meta.badgeBg
},
meta.label
)
: null
)
),
// Middle Row: Full Multi-Line Headline & Readable Summary
h(
'h2',
{
className:
'text-[15px] sm:text-base font-extrabold text-[#0B1E45] group-hover:text-[#1E98B0] transition-colors leading-snug'
},
h(
'a',
{
href: item.link,
target: '_blank',
rel: 'noopener noreferrer'
},
item.title
)
),
h(
'div',
{ className: 'mt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-3' },
h(
'p',
{ className: 'text-xs sm:text-[13px] text-slate-600 line-clamp-2 leading-relaxed flex-1' },
item.summary
),
h(
'a',
{
href: item.link,
target: '_blank',
rel: 'noopener noreferrer',
className:
'inline-flex items-center gap-1 text-xs font-bold text-[#1E98B0] group-hover:text-[#0B1E45] transition-colors shrink-0 self-start sm:self-end'
},
'Read Source',
h(ArrowUpRight, { className: 'h-4 w-4' })
)
)
);
})
),
// Right Column: Sticky Interactive Biosignal Lab & Daily CBET Quiz
h(
'div',
{ className: 'lg:col-span-4 lg:sticky lg:top-24' },
h(InteractiveRightRail, {
onOpenTools: () => onSelectNav && onSelectNav('tools')
})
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