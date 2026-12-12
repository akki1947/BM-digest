'use client';

import React, { useState, useMemo } from 'react';
import Fuse from 'fuse.js';
import {
  Search,
  ShieldAlert,
  BookOpen,
  Cpu,
  X,
  Wrench,
  Scale,
  GraduationCap,
  Briefcase,
  Users,
  Layers,
  FolderOpen,
  ExternalLink,
  ArrowLeft,
  Building2,
  Terminal,
  CheckCircle2,
  Info
} from 'lucide-react';

const h = React.createElement;

const DIRECTORY_CATEGORIES = [
  { id: 'All', label: 'All Directory Resources', icon: Layers },
  { id: 'Open-Source Software & Modeling', label: 'Open-Source Software', icon: Terminal },
  { id: 'Medical Equipment Directory', label: 'Medical Equipment', icon: Cpu },
  { id: 'Manufacturer Portals', label: 'Manufacturer Portals', icon: Building2 },
  { id: 'Engineering Knowledge', label: 'Engineering Knowledge', icon: Wrench },
  { id: 'Healthcare Technology Management', label: 'HTM & Clinical Safety', icon: ShieldAlert },
  { id: 'Regulations & Standards', label: 'Standards & Regulatory', icon: Scale },
  { id: 'Education & Research', label: 'Education & Research', icon: GraduationCap },
  { id: 'Career Opportunities', label: 'Careers & Credentials', icon: Briefcase },
  { id: 'Professional Community', label: 'Global Societies', icon: Users }
];

const DIRECTORY_ROLES = [
  { id: 'All', label: 'All Roles' },
  { id: 'Clinical/HTM', label: 'Clinical / HTM' },
  { id: 'R&D', label: 'Device R&D' },
  { id: 'Regulatory', label: 'Regulatory & QA' },
  { id: 'Academic', label: 'Academic & Students' }
];

export default function DirectoryView({ directoryItems = [], onBackHome }) {
  const [dirQuery, setDirQuery] = useState('');
  const [dirCategory, setDirCategory] = useState('All');
  const [dirRole, setDirRole] = useState('All');

  const dirCategoryCounts = useMemo(() => {
    const counts = { All: directoryItems.length };
    directoryItems.forEach((item) => {
      if (item.category) {
        counts[item.category] = (counts[item.category] || 0) + 1;
      }
    });
    return counts;
  }, [directoryItems]);

  const fuse = useMemo(() => {
    return new Fuse(directoryItems, {
      keys: ['title', 'summary', 'sourceName', 'category', 'tags', 'equipmentType', 'accessType'],
      threshold: 0.35,
      ignoreLocation: true
    });
  }, [directoryItems]);

  const filteredItems = useMemo(() => {
    let results = dirQuery.trim()
      ? fuse.search(dirQuery).map((r) => r.item)
      : directoryItems;

    if (dirCategory !== 'All') {
      results = results.filter((item) => item.category === dirCategory);
    }

    if (dirRole !== 'All') {
      results = results.filter((item) => item.role === dirRole);
    }

    return results;
  }, [dirQuery, dirCategory, dirRole, directoryItems, fuse]);

  const resetFilters = () => {
    setDirQuery('');
    setDirCategory('All');
    setDirRole('All');
  };

  const activeDirCatLabel =
    (DIRECTORY_CATEGORIES.find((c) => c.id === dirCategory) || { label: 'All Directory Resources' })
      .label;

  return h(
    'div',
    { className: 'flex-1 flex flex-col bg-[#F4F8FA]' },

    h(
      'section',
      { className: 'bg-white border-b border-slate-200/90 py-6 sm:py-8' },
      h(
        'div',
        {
          className:
            'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4'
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
            h(FolderOpen, { className: 'h-3.5 w-3.5' }),
            h('span', null, 'Curated Open-Access & Verified Index')
          ),
          h(
            'h1',
            { className: 'text-2xl sm:text-3xl font-extrabold text-[#0B1E45] tracking-tight' },
            'Biomedical Technical Directory'
          ),
          h(
            'p',
            { className: 'text-xs sm:text-sm text-slate-600 mt-1' },
            'Every resource is labeled with its actual access condition—open-source, free library, controlled-access, or optional certificate.'
          )
        ),

        h(
          'div',
          { className: 'relative w-full lg:w-96 flex items-center shrink-0' },
          h(Search, {
            className: 'absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none'
          }),
          h('input', {
            id: 'directory-search-input',
            type: 'text',
            value: dirQuery,
            onChange: (e) => setDirQuery(e.target.value),
            placeholder: 'Filter 3D Slicer, PhysioNet, EWH, manuals, OEM...',
            className:
              'w-full pl-10 pr-9 py-2.5 bg-[#F4F8FA] border border-slate-200 rounded-xl text-sm text-[#0B1E45] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E98B0] focus:bg-white transition'
          }),
          dirQuery
            ? h(
                'button',
                {
                  type: 'button',
                  onClick: () => setDirQuery(''),
                  'aria-label': 'Clear directory search',
                  className: 'absolute right-3 p-1 text-slate-400 hover:text-[#0B1E45] cursor-pointer'
                },
                h(X, { className: 'h-4 w-4' })
              )
            : null
        )
      )
    ),

    h(
      'div',
      { className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8' },
      h(
        'div',
        { className: 'grid grid-cols-1 lg:grid-cols-12 gap-7 items-start' },

        h(
          'aside',
          { className: 'lg:col-span-3 space-y-5' },
          h(
            'div',
            { className: 'bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs' },
            h(
              'h2',
              {
                className:
                  'text-xs font-extrabold uppercase tracking-wider text-slate-400 px-2.5 mb-2.5'
              },
              'Directory Categories'
            ),
            h(
              'div',
              { className: 'space-y-1' },
              ...DIRECTORY_CATEGORIES.map((cat) => {
                const isSelected = dirCategory === cat.id;
                const IconComp = cat.icon;
                const count = dirCategoryCounts[cat.id] || 0;
                return h(
                  'button',
                  {
                    key: cat.id,
                    type: 'button',
                    onClick: () => setDirCategory(cat.id),
                    className:
                      'w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ' +
                      (isSelected
                        ? 'bg-[#0B1E45] text-white shadow-xs'
                        : 'text-[#0E3A47] hover:bg-[#F4F8FA]')
                  },
                  h(
                    'span',
                    { className: 'flex items-center gap-2.5 truncate' },
                    h(IconComp, {
                      className:
                        'h-4 w-4 shrink-0 ' + (isSelected ? 'text-[#4FD1E8]' : 'text-[#1E98B0]')
                    }),
                    h('span', { className: 'truncate' }, cat.label)
                  ),
                  h(
                    'span',
                    {
                      className:
                        'px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ' +
                        (isSelected
                          ? 'bg-[#1E98B0] text-white'
                          : 'bg-[#E8F4F7] text-[#0E3A47]')
                    },
                    count
                  )
                );
              })
            )
          ),

          h(
            'div',
            { className: 'bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs' },
            h(
              'h2',
              {
                className:
                  'text-xs font-extrabold uppercase tracking-wider text-slate-400 px-2.5 mb-2.5'
              },
              'Target Audience'
            ),
            h(
              'div',
              { className: 'flex flex-wrap gap-1.5 px-1' },
              ...DIRECTORY_ROLES.map((role) => {
                const isSelected = dirRole === role.id;
                return h(
                  'button',
                  {
                    key: role.id,
                    type: 'button',
                    onClick: () => setDirRole(role.id),
                    className:
                      'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ' +
                      (isSelected
                        ? 'bg-[#1E98B0] text-white border-[#1E98B0]'
                        : 'bg-[#F4F8FA] text-[#0B1E45] border-slate-200/80 hover:border-[#1E98B0]')
                  },
                  role.label
                );
              })
            )
          )
        ),

        h(
          'div',
          { className: 'lg:col-span-9' },
          h(
            'div',
            {
              className:
                'bg-white border border-slate-200/90 rounded-xl px-4 py-3 mb-5 flex flex-wrap items-center justify-between gap-2'
            },
            h(
              'div',
              { className: 'text-xs sm:text-sm text-slate-600' },
              h('span', { className: 'font-bold text-[#0B1E45]' }, activeDirCatLabel),
' • Showing ',
h('span', { className: 'font-bold text-[#1E98B0]' }, filteredItems.length),
' verified entries'
),
dirQuery || dirCategory !== 'All' || dirRole !== 'All'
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
h(
'p',
{ className: 'text-base font-bold text-[#0B1E45]' },
'No matching directory entries'
),
h(
'p',
{ className: 'text-sm text-slate-500 mt-1 mb-5' },
'Try clearing your search term or selecting All Directory Resources.'
),
h(
'button',
{
type: 'button',
onClick: resetFilters,
className:
'px-5 py-2 rounded-xl bg-[#0B1E45] text-white text-xs font-semibold hover:bg-[#1E98B0] transition cursor-pointer'
},
'Reset Directory'
)
)
: h(
'div',
{ className: 'space-y-4' },
...filteredItems.map((item, idx) => {
const catObj = DIRECTORY_CATEGORIES.find((c) => c.id === item.category);
const RowIcon = catObj ? catObj.icon : BookOpen;
const accessLabel = item.accessType || 'Free public portal';
const isMixedAccess =
accessLabel.toLowerCase().includes('controlled') ||
accessLabel.toLowerCase().includes('cost') ||
accessLabel.toLowerCase().includes('registered');
const hrefUrl =
item.externalUrl && item.externalUrl.startsWith('http')
? item.externalUrl
: 'https://' + item.externalUrl;
return h(
'article',
{
key: item.id || idx,
className:
'group bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 hover:border-[#1E98B0] hover:shadow-lg hover:shadow-[#0E3A47]/5 transition-all duration-200 flex flex-col sm:flex-row sm:items-start justify-between gap-4'
},
h(
'div',
{ className: 'space-y-2 flex-1 min-w-0' },
h(
'div',
{ className: 'flex flex-wrap items-center gap-2' },
h(
'span',
{
className:
'inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-[#E8F4F7] text-[#0E3A47]'
},
h(RowIcon, { className: 'h-3.5 w-3.5 text-[#1E98B0]' }),
item.sourceName
),
h(
'span',
{
className:
'inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg border ' +
(isMixedAccess
? 'bg-amber-50 text-amber-800 border-amber-200'
: 'bg-emerald-50 text-emerald-800 border-emerald-200')
},
isMixedAccess
? h(Info, { className: 'h-3 w-3 shrink-0' })
: h(CheckCircle2, { className: 'h-3 w-3 shrink-0' }),
accessLabel
),
item.equipmentType
? h(
'span',
{
className:
'text-xs font-medium text-slate-500 bg-[#F4F8FA] px-2.5 py-1 rounded-lg border border-slate-200/70'
},
item.equipmentType
)
: null
),
h(
'h3',
{
className:
'text-base sm:text-lg font-bold text-[#0B1E45] group-hover:text-[#1E98B0] transition-colors'
},
h(
'a',
{
href: hrefUrl,
target: '_blank',
rel: 'noopener noreferrer'
},
item.title
)
),
h(
'p',
{ className: 'text-sm text-slate-600 leading-relaxed' },
item.summary
),
item.tags && item.tags.length > 0
? h(
'div',
{ className: 'flex flex-wrap gap-1.5 pt-1' },
...item.tags.map((tag) =>
h(
'span',
{
key: tag,
className:
'text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-[#F4F8FA] text-[#0E3A47]'
},
'#' + tag
)
)
)
: null
),
h(
'div',
{ className: 'shrink-0 self-start sm:self-center' },
h(
'a',
{
href: hrefUrl,
target: '_blank',
rel: 'noopener noreferrer',
className:
'inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F4F8FA] group-hover:bg-[#1E98B0] text-[#0B1E45] group-hover:text-white text-xs font-bold border border-slate-200/90 group-hover:border-[#1E98B0] transition-colors'
},
'Visit Portal',
h(ExternalLink, { className: 'h-3.5 w-3.5' })
)
)
);
})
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