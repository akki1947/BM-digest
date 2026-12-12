'use client';

import React, { useState, useMemo } from 'react';
import Fuse from 'fuse.js';
import {
  Search,
  ShieldAlert,
  BookOpen,
  Cpu,
  X,
  Globe,
  ArrowUpRight,
  Wrench,
  Scale,
  GraduationCap,
  Briefcase,
  Users,
  Activity,
  Stethoscope,
  ArrowLeft
} from 'lucide-react';

const h = React.createElement;

const DOMAIN_META = {
  'Biomedical Engineering News': { label: 'News', icon: Activity },
  'Medical Equipment Directory': { label: 'Equipment', icon: Cpu },
  'Engineering Knowledge': { label: 'Knowledge', icon: Wrench },
  'Healthcare Technology Management': { label: 'HTM', icon: ShieldAlert },
  'Regulations & Standards': { label: 'Standards', icon: Scale },
  'Education & Research': { label: 'Research', icon: GraduationCap },
  'Career Opportunities': { label: 'Career', icon: Briefcase },
  'Professional Community': { label: 'Community', icon: Users }
};

const HOME_CHIPS = [
  { id: 'news', label: 'News', type: 'category', value: 'Biomedical Engineering News', icon: Activity },
  { id: 'standards', label: 'Standards', type: 'category', value: 'Regulations & Standards', icon: Scale },
  { id: 'research', label: 'Research', type: 'category', value: 'Education & Research', icon: GraduationCap },
  { id: 'htm', label: 'Clinical / HTM', type: 'role', value: 'Clinical/HTM', icon: Stethoscope },
  { id: 'rnd', label: 'Device R&D', type: 'role', value: 'R&D', icon: Cpu },
  { id: 'career', label: 'Career', type: 'category', value: 'Career Opportunities', icon: Briefcase }
];

export default function HomeView({ items = [], onBackHome }) {
  const [query, setQuery] = useState('');
  const [activeChipId, setActiveChipId] = useState(null);

  const fuse = useMemo(() => {
    return new Fuse(items, {
      keys: ['title', 'summary', 'sourceName', 'category', 'tags', 'equipmentType'],
      threshold: 0.35,
      ignoreLocation: true
    });
  }, [items]);

  const activeChip = useMemo(
    () => HOME_CHIPS.find((c) => c.id === activeChipId) || null,
    [activeChipId]
  );

  const filteredItems = useMemo(() => {
    let results = query.trim() ? fuse.search(query).map((r) => r.item) : items;
    if (activeChip) {
      if (activeChip.type === 'category') {
        results = results.filter((item) => item.category === activeChip.value);
      } else if (activeChip.type === 'role') {
        results = results.filter((item) => item.role === activeChip.value);
      }
    }
    return results;
  }, [query, activeChip, items, fuse]);

  const resetFilters = () => {
    setQuery('');
    setActiveChipId(null);
  };

  return h(
    'div',
    { className: 'flex-1 flex flex-col' },

    h(
      'section',
      {
        className:
          'kliniko-hero-gradient text-white pt-8 pb-10 sm:pt-11 sm:pb-14 border-b border-[#1E98B0]/30'
      },
      h(
        'div',
        { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8' },

        h(
          'div',
          { className: 'mb-6 sm:mb-8' },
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
                'text-xl sm:text-3xl lg:text-[34px] xl:text-[38px] lg:whitespace-nowrap font-extrabold text-white tracking-tight leading-tight'
            },
            'Biomedical Engineering ',
            h('span', { className: 'text-[#4FD1E8]' }, 'Intelligence'),
            ' & Directory'
          )
        ),

        h(
          'div',
          {
            id: 'workspace',
            className:
              'scroll-mt-24 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-2xl shadow-[#0B1E45]/20 text-[#0B1E45]'
          },

          h(
            'div',
            { className: 'relative flex items-center' },
            h(
              'div',
              {
                className:
                  'absolute left-2.5 h-9 w-9 rounded-full bg-[#0C234B] flex items-center justify-center pointer-events-none'
              },
              h(Search, { className: 'h-4 w-4 text-[#1E98B0]' })
            ),
            h('input', {
              id: 'global-search-input',
              type: 'text',
              value: query,
              onChange: (e) => setQuery(e.target.value),
              placeholder: 'Search ISO 13485, FDA recalls, ventilators, MRI, CBET, research...',
              className:
                'w-full pl-14 pr-10 py-3 bg-[#F4F8FA] border border-slate-200/90 rounded-full text-sm sm:text-base text-[#0B1E45] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E98B0] focus:bg-white transition'
            }),
            query
              ? h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => setQuery(''),
                    'aria-label': 'Clear search',
                    className: 'absolute right-4 p-1 text-slate-400 hover:text-[#0B1E45] cursor-pointer'
                  },
                  h(X, { className: 'h-4 w-4' })
                )
              : null
          ),

          h(
            'div',
            {
              className:
                'mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-start gap-2.5'
            },
            ...HOME_CHIPS.map((chip) => {
              const isSelected = activeChipId === chip.id;
              const IconComp = chip.icon;
              return h(
                'button',
                {
                  key: chip.id,
                  type: 'button',
                  onClick: () => setActiveChipId((prev) => (prev === chip.id ? null : chip.id)),
                  className:
                    'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all duration-200 cursor-pointer ' +
                    (isSelected
                      ? 'bg-[#1E98B0] text-white border-[#1E98B0] shadow-sm'
                      : 'bg-[#F4F8FA] text-[#0B1E45] border-slate-200/80 hover:border-[#1E98B0] hover:bg-white')
                },
                h(IconComp, {
                  className:
                    'h-4 w-4 shrink-0 ' + (isSelected ? 'text-white' : 'text-[#1E98B0]')
                }),
                h('span', null, chip.label)
              );
            })
          )
        )
      )
    ),

    h(
      'div',
      { className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-9' },

      h(
        'div',
        { className: 'flex items-center justify-between mb-6' },
        h(
          'p',
          { className: 'text-xs sm:text-sm text-slate-600' },
          'Showing ',
          h('span', { className: 'font-bold text-[#0B1E45]' }, filteredItems.length),
          ' verified items',
          activeChip ? ' in ' + activeChip.label : ''
        ),
        query || activeChipId
          ? h(
              'button',
              {
                type: 'button',
                onClick: resetFilters,
                className: 'text-xs font-semibold text-[#1E98B0] hover:underline cursor-pointer'
              },
              'Clear filter'
            )
          : null
      ),

      filteredItems.length === 0
        ? h(
            'div',
            { className: 'bg-white border border-slate-200 rounded-2xl p-12 text-center' },
            h('p', { className: 'text-base font-bold text-[#0B1E45]' }, 'No matching items'),
            h(
              'p',
              { className: 'text-sm text-slate-500 mt-1 mb-5' },
              'Try clearing your search terms or selecting another category.'
            ),
            h(
              'button',
              {
                type: 'button',
                onClick: resetFilters,
                className:
                  'px-6 py-2 rounded-full bg-[#1E98B0] text-white text-xs font-semibold hover:bg-[#167E93] transition cursor-pointer'
              },
              'Show All'
            )
          )
        : h(
            'div',
            { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch' },
            ...filteredItems.map((item, idx) => {
              const meta = DOMAIN_META[item.category];
              const shortDomain = meta ? meta.label : item.category;
              const CardIcon = meta ? meta.icon : BookOpen;
              const isDirCard = Boolean(item.externalUrl);

              return h(
                'article',
                {
                  key: item.id || idx,
                  className:
                    'group relative overflow-hidden h-full bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col justify-between hover:border-[#1E98B0] hover:shadow-xl hover:shadow-[#0E3A47]/10 transition-all duration-300'
                },

                h('div', {
                  className:
                    'absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#1E98B0] to-[#4B56D2] opacity-0 group-hover:opacity-100 transition-opacity duration-300'
                }),

                h(
                  'div',
                  null,
                  h(
'div',
{ className: 'flex items-center justify-between gap-2 mb-4' },
h(
'span',
{
title: item.sourceName,
className:
'inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47] truncate max-w-[68%]'
},
h(CardIcon, {
className:
'h-3.5 w-3.5 shrink-0 ' +
(item.category === 'Regulations & Standards'
? 'text-[#4B56D2]'
: 'text-[#1E98B0]')
}),
h('span', { className: 'truncate' }, item.sourceName)
),
item.pubDate
? h(
'time',
{ className: 'text-xs font-medium text-slate-400 shrink-0' },
new Date(item.pubDate).toLocaleDateString('en-GB', {
day: '2-digit',
month: 'short',
year: 'numeric'
})
)
: h(
'span',
{
className:
'text-xs font-semibold text-[#1E98B0] bg-[#E8F4F7] px-2.5 py-0.5 rounded-full shrink-0'
},
isDirCard ? 'Directory' : 'Verified'
)
),
h(
'h2',
{
className:
'text-base sm:text-lg font-bold text-[#0B1E45] leading-snug mb-2.5 group-hover:text-[#1E98B0] transition-colors'
},
h(
'a',
{
href: item.link || item.externalUrl,
target: '_blank',
rel: 'noopener noreferrer'
},
item.title
)
),
h(
'p',
{ className: 'text-sm text-slate-600 leading-relaxed mb-4' },
item.summary
),
item.tags && item.tags.length > 0
? h(
'div',
{ className: 'flex flex-wrap gap-1.5 mb-4' },
...item.tags.slice(0, 3).map((tag) =>
h(
'span',
{
key: tag,
className:
'text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F4F8FA] text-[#0E3A47]'
},
'#' + tag
)
)
)
: null
),
h(
'div',
{
className:
'pt-4 border-t border-slate-100 flex items-center justify-between gap-2'
},
h(
'span',
{ className: 'text-xs font-semibold text-slate-500 truncate' },
shortDomain
),
h(
'a',
{
href: item.link || item.externalUrl,
target: '_blank',
rel: 'noopener noreferrer',
className:
'inline-flex items-center gap-1 text-xs font-bold text-[#1E98B0] group-hover:text-[#0B1E45] transition-colors shrink-0'
},
'Source',
h(ArrowUpRight, { className: 'h-4 w-4' })
)
)
);
})
),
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