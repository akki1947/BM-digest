'use client';

import React, { useState, useMemo } from 'react';
import Fuse from 'fuse.js';
import {
  Search,
  X,
  Globe2,
  MapPin,
  ExternalLink,
  Award,
  ArrowLeft,
  Building2
} from 'lucide-react';

const h = React.createElement;

const REGIONS = [
  'All Regions',
  'Conferences & Events',
  'Global',
'Middle East & Africa',
'India',
'China',
'Americas',
'Europe',
'Asia-Pacific'
];

export default function GlobalSocietiesView({ societies = [], onBackHome }) {
  const [query, setQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All Regions');

  const regionCounts = useMemo(() => {
    const counts = { 'All Regions': societies.length };
    societies.forEach((s) => {
      if (s.region) {
        counts[s.region] = (counts[s.region] || 0) + 1;
      }
    });
    return counts;
  }, [societies]);

  const fuse = useMemo(() => {
    return new Fuse(societies, {
      keys: ['name', 'acronym', 'region', 'country', 'focus', 'description', 'tags'],
      threshold: 0.35,
      ignoreLocation: true
    });
  }, [societies]);

  const filteredSocieties = useMemo(() => {
    let results = query.trim()
      ? fuse.search(query).map((r) => r.item)
      : societies;

    if (selectedRegion !== 'All Regions') {
      results = results.filter((s) => s.region === selectedRegion);
    }

    return results;
  }, [query, selectedRegion, societies, fuse]);

  const resetFilters = () => {
    setQuery('');
    setSelectedRegion('All Regions');
  };

  return h(
    'div',
    { className: 'flex-1 flex flex-col bg-[#F4F8FA]' },

    // Clinical White Header Banner with Regional Pills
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
              h(Globe2, { className: 'h-3.5 w-3.5' }),
              h('span', null, 'International & Regional Networks')
            ),
            h(
              'h1',
              {
                className:
                  'text-2xl sm:text-3xl font-extrabold text-[#0B1E45] tracking-tight'
              },
              'Global Biomedical Societies & Conferences'
            ),
            h(
              'p',
              { className: 'text-xs sm:text-sm text-slate-600 mt-1' },
              'Connect with accredited national clinical engineering bodies, certification councils, and regional BME federations worldwide.'
            )
          ),

          // Search Box
          h(
            'div',
            { className: 'relative w-full lg:w-96 flex items-center shrink-0' },
            h(Search, {
              className: 'absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none'
            }),
            h('input', {
              id: 'societies-search-input',
              type: 'text',
              value: query,
              onChange: (e) => setQuery(e.target.value),
              placeholder: 'Search IFMBE, IEEE EMBS, UAE, AAMI, IPEM...',
              className:
                'w-full pl-10 pr-9 py-2.5 bg-[#F4F8FA] border border-slate-200 rounded-xl text-sm text-[#0B1E45] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E98B0] focus:bg-white transition'
            }),
            query
              ? h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => setQuery(''),
                    'aria-label': 'Clear societies search',
                    className: 'absolute right-3 p-1 text-slate-400 hover:text-[#0B1E45] cursor-pointer'
                  },
                  h(X, { className: 'h-4 w-4' })
                )
              : null
          )
        ),

        // Region Filter Strip
        h(
          'div',
          { className: 'flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100' },
          ...REGIONS.map((reg) => {
            const isSelected = selectedRegion === reg;
            const count = regionCounts[reg] || 0;
            return h(
              'button',
              {
                key: reg,
                type: 'button',
                onClick: () => setSelectedRegion(reg),
                className:
                  'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition-all duration-200 cursor-pointer ' +
                  (isSelected
                    ? 'bg-[#0B1E45] text-white border-[#0B1E45] shadow-xs'
                    : 'bg-[#F4F8FA] text-[#0E3A47] border-slate-200/80 hover:border-[#1E98B0] hover:bg-white')
              },
              h('span', null, reg),
              h(
                'span',
                {
                  className:
                    'px-2 py-0.5 rounded-full text-[10px] font-bold ' +
                    (isSelected ? 'bg-[#1E98B0] text-white' : 'bg-[#E8F4F7] text-[#0E3A47]')
                },
                count
              )
            );
          })
        )
      )
    ),

    // Societies Cards Grid
    h(
      'div',
      { className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8' },

      // Status Bar
      h(
        'div',
        { className: 'flex items-center justify-between mb-6' },
        h(
          'p',
          { className: 'text-xs sm:text-sm text-slate-600' },
          'Showing ',
          h('span', { className: 'font-bold text-[#0B1E45]' }, filteredSocieties.length),
          ' verified societies',
          selectedRegion !== 'All Regions' ? ' in ' + selectedRegion : ''
        ),
        query || selectedRegion !== 'All Regions'
          ? h(
              'button',
              {
                type: 'button',
                onClick: resetFilters,
                className: 'text-xs font-semibold text-[#1E98B0] hover:underline cursor-pointer'
              },
              'Reset filters'
            )
          : null
      ),

      filteredSocieties.length === 0
        ? h(
            'div',
            { className: 'bg-white border border-slate-200 rounded-2xl p-12 text-center' },
            h('p', { className: 'text-base font-bold text-[#0B1E45]' }, 'No matching societies'),
            h(
              'p',
              { className: 'text-sm text-slate-500 mt-1 mb-5' },
              'Try clearing your search term or selecting All Regions.'
            ),
            h(
              'button',
              {
                type: 'button',
                onClick: resetFilters,
                className:
                  'px-5 py-2 rounded-full bg-[#1E98B0] text-white text-xs font-semibold hover:bg-[#167E93] transition cursor-pointer'
              },
              'Show All Societies'
            )
          )
        : h(
            'div',
            { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch' },
            ...filteredSocieties.map((soc, idx) =>
              h(
                'article',
                {
                  key: soc.id || idx,
                  className:
                    'group relative overflow-hidden h-full bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between hover:border-[#1E98B0] hover:shadow-xl hover:shadow-[#0E3A47]/10 transition-all duration-300'
                },

                h('div', {
                  className:
                    'absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#1E98B0] to-[#4B56D2] opacity-0 group-hover:opacity-100 transition-opacity duration-300'
                }),

                h(
                  'div',
                  null,
                  // Top Row: Acronym Badge + Region Pill
                  h(
                    'div',
                    { className: 'flex items-center justify-between gap-2 mb-4' },
                    h(
                      'span',
                      {
                        className:
                          'inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-lg bg-[#0B1E45] text-white'
                      },
                      h(Building2, { className: 'h-3.5 w-3.5 text-[#4FD1E8]' }),
                      soc.acronym
                    ),
                    h(
                      'span',
                      {
                        className:
                          'inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47]'
                      },
                      h(MapPin, { className: 'h-3 w-3 text-[#1E98B0]' }),
                      soc.country
                    )
                  ),

                  // Society Name
                  h(
                    'h2',
                    {
                      className:
                        'text-base sm:text-lg font-bold text-[#0B1E45] leading-snug mb-2 group-hover:text-[#1E98B0] transition-colors'
                    },
                    h(
                      'a',
                      {
                        href: soc.url,
target: '_blank',
rel: 'noopener noreferrer'
},
soc.name
)
),
// Focus Badge
h(
'div',
{
className:
'inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B56D2] mb-2.5'
},
h(Award, { className: 'h-3.5 w-3.5 shrink-0' }),
h('span', null, soc.focus)
),
// Description
h(
'p',
{ className: 'text-sm text-slate-600 leading-relaxed mb-4' },
soc.description
),
// Tags
soc.tags && soc.tags.length > 0
? h(
'div',
{ className: 'flex flex-wrap gap-1.5 mb-4' },
...soc.tags.map((tag) =>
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
// Footer Link
h(
'div',
{
className:
'pt-4 border-t border-slate-100 flex items-center justify-between gap-2'
},
h(
'span',
{ className: 'text-xs font-semibold text-slate-500' },
soc.region
),
h(
'a',
{
href: soc.url,
target: '_blank',
rel: 'noopener noreferrer',
className:
'inline-flex items-center gap-1.5 text-xs font-bold text-[#1E98B0] group-hover:text-[#0B1E45] transition-colors'
},
'Official Website',
h(ExternalLink, { className: 'h-3.5 w-3.5' })
)
)
)
)
),
// Back to Home Chip at Bottom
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