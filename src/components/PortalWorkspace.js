'use client';

import React, { useState, useMemo } from 'react';
import Fuse from 'fuse.js';
import {
  Search,
  ShieldAlert,
  BookOpen,
  Cpu,
  Filter,
  Users,
  X,
  Newspaper,
  Database,
  CheckCircle2,
  Globe,
  ArrowUpRight
} from 'lucide-react';

const h = React.createElement;

const CATEGORIES = [
  'All',
  'Biomedical Engineering News',
  'Engineering Knowledge',
  'Regulations & Standards',
  'Healthcare Technology Management',
  'Education & Research',
  'Professional Community'
];

const ROLES = [
  { id: 'All', label: 'All Professionals' },
  { id: 'Clinical/HTM', label: 'Clinical / HTM' },
  { id: 'R&D', label: 'Device R&D' },
  { id: 'Regulatory', label: 'Regulatory & QA' },
  { id: 'Academic', label: 'Research & Students' }
];

export default function PortalWorkspace({ initialNews, directoryItems }) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedRole, setSelectedRole] = useState('All');
  const [activeTab, setActiveTab] = useState('feed');

  const currentDataset = activeTab === 'feed' ? initialNews : directoryItems;

  const fuse = useMemo(() => {
    return new Fuse(currentDataset, {
      keys: ['title', 'summary', 'sourceName', 'category', 'tags', 'equipmentType'],
      threshold: 0.35,
      ignoreLocation: true
    });
  }, [currentDataset]);

  const filteredItems = useMemo(() => {
    let results = query.trim()
      ? fuse.search(query).map((r) => r.item)
      : currentDataset;

    if (selectedCategory !== 'All') {
      results = results.filter((item) => item.category === selectedCategory);
    }

    if (selectedRole !== 'All') {
      results = results.filter((item) => item.role === selectedRole);
    }

    return results;
  }, [query, selectedCategory, selectedRole, currentDataset, fuse]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedRole('All');
  };

  return h(
    'div',
    null,

    // Kliniko Teal-Ocean Hero Section
    h(
      'section',
      {
        className: 'kliniko-hero-gradient text-white pt-8 pb-10 sm:pt-12 sm:pb-14 border-b border-[#1E98B0]/30'
      },
      h(
        'div',
        { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8' },
        h(
          'div',
          { className: 'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8' },
          h(
            'div',
            { className: 'max-w-3xl' },
            h(
              'div',
              {
                className:
                  'inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B1E45]/80 border border-[#1E98B0]/50 text-[#5CE1E6] text-xs font-semibold mb-4'
              },
              h(Globe, { className: 'h-3.5 w-3.5 text-[#1E98B0]' }),
              h('span', null, 'INDEPENDENT GLOBAL BIOMEDICAL ECOSYSTEM')
            ),
            h(
              'h1',
              {
                className:
                  'text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight'
              },
              'Global Biomedical Engineering ',
              h('span', { className: 'text-[#4FD1E8]' }, 'Intelligence'),
              ' & Resource Hub'
            ),
            h(
              'p',
              { className: 'text-sm sm:text-base text-slate-200 mt-3 leading-relaxed' },
              'Searchable medical device regulations, clinical engineering service guides, open-access research, and real-time MedTech updates—aggregated from verified primary authorities.'
            )
          ),

          // Kliniko Stat Cards
          h(
            'div',
            { className: 'grid grid-cols-2 sm:flex gap-3 shrink-0' },
            h(
              'div',
              {
                className:
                  'bg-[#0B1E45]/85 border border-[#1E98B0]/40 rounded-2xl px-5 py-4 min-w-[140px]'
              },
              h('div', { className: 'text-2xl font-extrabold text-[#4FD1E8]' }, initialNews.length),
              h(
                'div',
                { className: 'text-xs font-medium text-slate-300 mt-0.5' },
                'Live Feed Updates'
              )
            ),
            h(
              'div',
              {
                className:
                  'bg-[#0B1E45]/85 border border-[#4B56D2]/50 rounded-2xl px-5 py-4 min-w-[140px]'
              },
              h('div', { className: 'text-2xl font-extrabold text-white' }, directoryItems.length),
              h(
                'div',
                { className: 'text-xs font-medium text-slate-300 mt-0.5' },
                'Verified Directories'
              )
            )
          )
        ),

        // Kliniko Floating Search & Mode Console
        h(
          'div',
          {
            id: 'workspace',
            className:
              'bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xl shadow-[#0B1E45]/15 text-[#0B1E45]'
          },
          h(
            'div',
            { className: 'flex flex-col md:flex-row gap-3 mb-5' },

            // Search Input with Kliniko Navy Circular Search Badge
            h(
              'div',
              { className: 'relative flex-1 flex items-center' },
              h(
                'div',
                {
                  className:
                    'absolute left-2.5 h-9 w-9 rounded-full bg-[#0C234B] flex items-center justify-center pointer-events-none'
                },
                h(Search, { className: 'h-4 w-4 text-[#1E98B0]' })
              ),
              h('input', {
                type: 'text',
                value: query,
                onChange: (e) => setQuery(e.target.value),
                placeholder:
                  'Search ISO 13485, IEC 60601, FDA recalls, defibrillators, biosensors...',
                className:
                  'w-full pl-14 pr-10 py-3.5 bg-[#F4F8FA] border border-slate-200 rounded-full text-sm sm:text-base text-[#0B1E45] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E98B0] focus:bg-white transition'
              }),
              query
                ? h(
                    'button',
                    {
                      type: 'button',
                      onClick: () => setQuery(''),
                      'aria-label': 'Clear search',
                      className:
                        'absolute right-4 p-1 text-slate-400 hover:text-[#0B1E45]'
                    },
                    h(X, { className: 'h-4 w-4' })
                  )
                : null
            ),

            // Kliniko Pill Mode Switcher
            h(
              'div',
              {
                className:
                  'grid grid-cols-2 md:inline-flex rounded-full bg-[#F4F8FA] border border-slate-200 p-1.5 shrink-0'
              },
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => setActiveTab('feed'),
                  className:
                    'flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-full transition ' +
                    (activeTab === 'feed'
                      ? 'bg-[#1E98B0] text-white shadow-sm'
                      : 'text-[#0B1E45] hover:text-[#1E98B0]')
                },
                h(Newspaper, { className: 'h-4 w-4 shrink-0' }),
                h('span', null, 'Live Feed (' + initialNews.length + ')')
              ),
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => setActiveTab('directory'),
                  className:
                    'flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-full transition ' +
                    (activeTab === 'directory'
                      ? 'bg-[#1E98B0] text-white shadow-sm'
: 'text-[#0B1E45] hover:text-[#1E98B0]')
},
h(Database, { className: 'h-4 w-4 shrink-0' }),
h('span', null, 'Directory (' + directoryItems.length + ')')
)
)
),
// Role Audience Filter
h(
'div',
{
className:
'flex items-center gap-2 overflow-x-auto pb-3 mb-3 border-b border-slate-100'
},
h(
'span',
{
className:
'inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 shrink-0 mr-1'
},
h(Users, { className: 'h-3.5 w-3.5 text-[#1E98B0]' }),
'Role:'
),
...ROLES.map((role) =>
h(
'button',
{
key: role.id,
type: 'button',
onClick: () => setSelectedRole(role.id),
className:
'px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ' +
(selectedRole === role.id
? 'bg-[#0B1E45] text-white'
: 'bg-[#F4F8FA] text-[#0B1E45] border border-slate-200 hover:border-[#1E98B0]')
},
role.label
)
)
),
// Domain Category Filter Pills
h(
'div',
{ className: 'flex items-center gap-2 overflow-x-auto pt-0.5' },
h(
'span',
{
className:
'inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 shrink-0 mr-1'
},
h(Filter, { className: 'h-3.5 w-3.5 text-[#1E98B0]' }),
'Domain:'
),
...CATEGORIES.map((cat) =>
h(
'button',
{
key: cat,
type: 'button',
onClick: () => setSelectedCategory(cat),
className:
'px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ' +
(selectedCategory === cat
? 'bg-[#1E98B0] text-white shadow-2xs'
: 'bg-[#E8F4F7] text-[#0E3A47] hover:bg-[#D2ECF2]')
},
cat
)
)
)
)
)
),
// Main Results Section
h(
'div',
{ className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8' },
// Active Filter Status Bar
h(
'div',
{ className: 'flex items-center justify-between mb-6' },
h(
'div',
{ className: 'flex items-center gap-2 text-xs sm:text-sm text-slate-600' },
h(CheckCircle2, { className: 'h-4 w-4 text-[#1E98B0] shrink-0' }),
h(
'p',
null,
'Showing ',
h('span', { className: 'font-bold text-[#0B1E45]' }, filteredItems.length),
' verified ',
activeTab === 'feed' ? 'intelligence updates' : 'technical resources'
)
),
query || selectedCategory !== 'All' || selectedRole !== 'All'
? h(
'button',
{
type: 'button',
onClick: resetFilters,
className: 'text-xs font-semibold text-[#1E98B0] hover:underline'
},
'Reset all filters'
)
: null
),
// Empty State or Kliniko-Style Card Grid
filteredItems.length === 0
? h(
'div',
{ className: 'bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-2xs' },
h(
'p',
{ className: 'text-lg font-bold text-[#0B1E45]' },
'No matching resources found'
),
h(
'p',
{ className: 'text-sm text-slate-500 mt-1 mb-5' },
'Try clearing your search terms or switching between the Live Feed and Technical Directory.'
),
h(
'button',
{
type: 'button',
onClick: resetFilters,
className:
'px-6 py-2.5 rounded-full bg-[#1E98B0] text-white text-sm font-semibold hover:bg-[#167E93] transition'
},
'Clear Filters'
)
)
: h(
'div',
{ className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' },
...filteredItems.map((item, idx) =>
h(
'article',
{
key: item.id || idx,
className:
'group bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between hover:border-[#1E98B0] hover:shadow-xl hover:shadow-[#0E3A47]/10 transition duration-200'
},
h(
'div',
null,
h(
'div',
{ className: 'flex items-center justify-between gap-2 mb-4' },
h(
'span',
{
className:
'inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47] truncate max-w-[70%]'
},
item.category === 'Regulations & Standards'
? h(ShieldAlert, { className: 'h-3.5 w-3.5 text-[#4B56D2] shrink-0' })
: activeTab === 'directory'
? h(Cpu, { className: 'h-3.5 w-3.5 text-[#1E98B0] shrink-0' })
: h(BookOpen, { className: 'h-3.5 w-3.5 text-[#1E98B0] shrink-0' }),
h('span', { className: 'truncate' }, item.sourceName)
),
item.pubDate
? h(
'time',
{ className: 'text-xs text-slate-400 shrink-0' },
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
'Verified'
)
),
h(
'h2',
{
className:
'text-base sm:text-lg font-bold text-[#0B1E45] leading-snug mb-2.5 group-hover:text-[#1E98B0] transition'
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
...item.tags.slice(0, 4).map((tag) =>
h(
'span',
{
key: tag,
className:
'text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F4F8FA] border border-slate-200 text-[#0E3A47]'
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
item.category
),
h(
'a',
{
href: item.link || item.externalUrl,
target: '_blank',
rel: 'noopener noreferrer',
className:
'inline-flex items-center gap-1 text-xs font-bold text-[#1E98B0] hover:text-[#0B1E45] shrink-0'
},
'Read Source',
h(ArrowUpRight, { className: 'h-4 w-4' })
)
)
)
)
)
)
);
}