'use client';

import React, { useState, useMemo } from 'react';
import Fuse from 'fuse.js';
import {
  Search,
  X,
  Activity,
  Scan,
  Box,
  Cpu,
  BarChart3,
  Code2,
  BrainCircuit,
  Eye,
  Layers,
  ExternalLink,
  ArrowLeft,
  Terminal,
  CheckCircle2
} from 'lucide-react';

const h = React.createElement;

const SOFTWARE_CATEGORIES = [
  { id: 'All', label: 'All Tools', icon: Layers },
  { id: 'Biomedical signal processing', label: 'Signal Processing', icon: Activity },
  { id: 'Medical image processing', label: 'Image Processing', icon: Scan },
  { id: 'CAD and 3D modelling', label: 'CAD & 3D Modelling', icon: Box },
  { id: 'Circuit simulation', label: 'Circuit Simulation', icon: Cpu },
  { id: 'Statistical analysis', label: 'Statistical Analysis', icon: BarChart3 },
  { id: 'Scientific programming', label: 'Scientific Programming', icon: Code2 },
  { id: 'AI and machine learning', label: 'AI & Machine Learning', icon: BrainCircuit },
  { id: 'Medical imaging visualization', label: 'Imaging Visualization', icon: Eye }
];

export default function SoftwareView({ items = [], onBackHome }) {
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');

  const categoryCounts = useMemo(() => {
    const counts = { All: items.length };
    items.forEach((item) => {
      if (item.category) {
        counts[item.category] = (counts[item.category] || 0) + 1;
      }
    });
    return counts;
  }, [items]);

  const fuse = useMemo(() => {
    return new Fuse(items, {
      keys: ['name', 'category', 'license', 'platform', 'summary', 'tags'],
      threshold: 0.35,
      ignoreLocation: true
    });
  }, [items]);

  const filteredItems = useMemo(() => {
    let results = query.trim() ? fuse.search(query).map((r) => r.item) : items;
    if (selectedCat !== 'All') {
      results = results.filter((item) => item.category === selectedCat);
    }
    return results;
  }, [query, selectedCat, items, fuse]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCat('All');
  };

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
              h(Terminal, { className: 'h-3.5 w-3.5' }),
              h('span', null, 'Open-Source & Freeware Engineering Stack')
            ),
            h(
              'h1',
              { className: 'text-2xl sm:text-3xl font-extrabold text-[#0B1E45] tracking-tight' },
              'Free Engineering Software & Tools'
            ),
            h(
              'p',
              { className: 'text-xs sm:text-sm text-slate-600 mt-1 lg:whitespace-nowrap' },
              'Verified zero-cost software across biosignal analysis, medical imaging, 3D CAD, SPICE simulation, biostatistics, and clinical AI.'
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
              id: 'software-search-input',
              type: 'text',
              value: query,
              onChange: (e) => setQuery(e.target.value),
              placeholder: 'Search 3D Slicer, KiCad, MONAI, MNE, R, LTspice...',
              className:
                'w-full pl-10 pr-9 py-2.5 bg-[#F4F8FA] border border-slate-200 rounded-xl text-sm text-[#0B1E45] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E98B0] focus:bg-white transition'
            }),
            query
              ? h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => setQuery(''),
                    'aria-label': 'Clear software search',
                    className: 'absolute right-3 p-1 text-slate-400 hover:text-[#0B1E45] cursor-pointer'
                  },
                  h(X, { className: 'h-4 w-4' })
                )
              : null
          )
        ),

        // 8-Track Category Filter Chips
        h(
          'div',
          { className: 'flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100' },
          ...SOFTWARE_CATEGORIES.map((cat) => {
            const isSelected = selectedCat === cat.id;
            const IconComp = cat.icon;
            const count = categoryCounts[cat.id] || 0;
            return h(
              'button',
              {
                key: cat.id,
                type: 'button',
                onClick: () => setSelectedCat(cat.id),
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
              h('span', null, cat.label),
              h(
                'span',
                {
                  className:
                    'px-1.5 py-0.2 rounded-full text-[10px] font-bold ' +
                    (isSelected ? 'bg-[#1E98B0] text-white' : 'bg-[#E8F4F7] text-[#0E3A47]')
                },
                count
              )
            );
          })
        )
      )
    ),

    // Results Grid
    h(
      'div',
      { className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8' },

      h(
        'div',
        { className: 'flex items-center justify-between mb-6' },
        h(
          'p',
          { className: 'text-xs sm:text-sm text-slate-600' },
          'Showing ',
          h('span', { className: 'font-bold text-[#0B1E45]' }, filteredItems.length),
          ' free engineering tools',
          selectedCat !== 'All' ? ' in ' + selectedCat : ''
        ),
        query || selectedCat !== 'All'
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

      filteredItems.length === 0
        ? h(
            'div',
            { className: 'bg-white border border-slate-200 rounded-2xl p-12 text-center' },
            h('p', { className: 'text-base font-bold text-[#0B1E45]' }, 'No matching tools'),
            h(
              'p',
              { className: 'text-sm text-slate-500 mt-1 mb-5' },
              'Try clearing your search term or selecting All Tools.'
            ),
            h(
              'button',
              {
                type: 'button',
                onClick: resetFilters,
                className:
                  'px-5 py-2 rounded-full bg-[#1E98B0] text-white text-xs font-semibold hover:bg-[#167E93] transition cursor-pointer'
              },
              'Show All Tools'
            )
          )
        : h(
            'div',
            { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch' },
            ...filteredItems.map((tool, idx) => {
              const catObj = SOFTWARE_CATEGORIES.find((c) => c.id === tool.category);
              const ToolIcon = catObj ? catObj.icon : Terminal;
              const hrefUrl = tool.url && tool.url.startsWith('http') ? tool.url : 'https://' + tool.url;

              return h(
                'article',
                {
                  key: tool.id || idx,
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
                  h(
                    'div',
                    { className: 'flex items-center justify-between gap-2 mb-3.5' },
                    h(
                      'span',
                      {
                        className:
                          'inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47]'
                      },
                      h(ToolIcon, { className: 'h-3.5 w-3.5 text-[#1E98B0]' }),
catObj ? catObj.label : tool.category
),
h(
'span',
{
className:
'inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full'
},
h(CheckCircle2, { className: 'h-3 w-3' }),
'Free'
)
),
h(
'h2',
{
className:
'text-base sm:text-lg font-bold text-[#0B1E45] leading-snug mb-1.5 group-hover:text-[#1E98B0] transition-colors'
},
h(
'a',
{
href: hrefUrl,
target: '_blank',
rel: 'noopener noreferrer'
},
tool.name
)
),
h(
'p',
{ className: 'text-[11px] font-semibold text-[#4B56D2] mb-2.5' },
tool.license + ' • ' + tool.platform
),
h(
'p',
{ className: 'text-sm text-slate-600 leading-relaxed mb-4' },
tool.summary
),
tool.tags && tool.tags.length > 0
? h(
'div',
{ className: 'flex flex-wrap gap-1.5 mb-4' },
...tool.tags.map((tag) =>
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
{ className: 'text-xs font-medium text-slate-400 truncate' },
tool.category
),
h(
'a',
{
href: hrefUrl,
target: '_blank',
rel: 'noopener noreferrer',
className:
'inline-flex items-center gap-1.5 text-xs font-bold text-[#1E98B0] group-hover:text-[#0B1E45] transition-colors shrink-0'
},
'Download / Docs',
h(ExternalLink, { className: 'h-3.5 w-3.5' })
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