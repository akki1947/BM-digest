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
  Plus,
  Leaf,
  Menu,
  Wrench,
  Scale,
  GraduationCap,
  Briefcase,
  Users,
  Activity,
  Stethoscope,
  Layers,
  FolderOpen,
  ExternalLink,
  ShieldCheck,
  FileCheck2,
  Award,
  AlertTriangle,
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

const DIRECTORY_CATEGORIES = [
  { id: 'All', label: 'All Directory Resources', icon: Layers },
  { id: 'Medical Equipment Directory', label: 'Medical Equipment', icon: Cpu },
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

const POLICY_SECTIONS = [
  {
    id: 'aggregation-policy',
    title: '1. Content Discovery & Aggregation Policy',
    icon: Globe,
    accent: 'text-[#1E98B0]',
    bg: 'bg-[#E8F4F7]',
    body: 'Biomedical Intel operates strictly as an independent global content discovery, indexing, and aggregation platform. We collect publicly accessible metadata, headlines, and concise editorial summaries from verified regulatory agencies, open-access scientific repositories, and professional engineering societies, routing every reader directly to the original primary source.'
  },
  {
    id: 'copyright-declaration',
    title: '2. Copyright & Intellectual Property Declaration',
    icon: FileCheck2,
    accent: 'text-[#4B56D2]',
    bg: 'bg-indigo-50',
    body: 'We respect global copyright laws and publisher ownership. Full-text copyrighted articles, proprietary ISO/IEC standards, OEM service manuals, and restricted clinical documents are never hosted, mirrored, or reproduced on Biomedical Intel. All trademarks, institutional names, and publications remain the sole property of their respective authors and organizations.'
  },
  {
    id: 'editorial-independence',
    title: '3. Editorial Independence & Zero-Cost Access',
    icon: Award,
    accent: 'text-[#1E98B0]',
    bg: 'bg-[#E8F4F7]',
    body: 'Biomedical Intel is built as a zero-cost public knowledge resource dedicated exclusively to Biomedical Engineers, Clinical Engineers, Healthcare Technology Management (HTM) specialists, Medical Device R&D engineers, and Researchers. Resource inclusion is governed solely by engineering relevance, technical credibility, and open accessibility—never paid placement.'
  },
  {
    id: 'technical-disclaimer',
    title: '4. Clinical & Engineering Reference Disclaimer',
    icon: AlertTriangle,
    accent: 'text-amber-600',
    bg: 'bg-amber-50',
    body: 'All regulatory notices, recall alerts, troubleshooting references, and technical directories indexed on this platform are provided for informational and educational discovery only. Clinical and biomedical engineers must always consult official OEM service documentation, hospital standard operating procedures (SOPs), and applicable national medical device regulations before performing equipment maintenance or clinical interventions.'
  }
];

export default function PortalWorkspace({ initialNews, directoryItems }) {
  // Home Page State (Unchanged)
  const [query, setQuery] = useState('');
  const [activeChipId, setActiveChipId] = useState(null);

  // Navigation State ('home' | 'directory' | 'policy')
  const [activeNav, setActiveNav] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dedicated Directory Page State
  const [dirQuery, setDirQuery] = useState('');
  const [dirCategory, setDirCategory] = useState('All');
  const [dirRole, setDirRole] = useState('All');

  const isDirectoryView = activeNav === 'directory';
  const isPolicyView = activeNav === 'policy';

  // Home Dataset (Unchanged)
  const homeDataset = useMemo(
    () => [...initialNews, ...directoryItems],
    [initialNews, directoryItems]
  );

  const homeFuse = useMemo(() => {
    return new Fuse(homeDataset, {
      keys: ['title', 'summary', 'sourceName', 'category', 'tags', 'equipmentType'],
      threshold: 0.35,
      ignoreLocation: true
    });
  }, [homeDataset]);

  const activeChip = useMemo(
    () => HOME_CHIPS.find((c) => c.id === activeChipId) || null,
    [activeChipId]
  );

  const homeFilteredItems = useMemo(() => {
    let results = query.trim()
      ? homeFuse.search(query).map((r) => r.item)
      : homeDataset;

    if (activeChip) {
      if (activeChip.type === 'category') {
        results = results.filter((item) => item.category === activeChip.value);
      } else if (activeChip.type === 'role') {
        results = results.filter((item) => item.role === activeChip.value);
      }
    }

    return results;
  }, [query, activeChip, homeDataset, homeFuse]);

  // Directory Dataset & Category Counts (Unchanged)
  const dirCategoryCounts = useMemo(() => {
    const counts = { All: directoryItems.length };
    directoryItems.forEach((item) => {
      if (item.category) {
        counts[item.category] = (counts[item.category] || 0) + 1;
      }
    });
    return counts;
  }, [directoryItems]);

  const dirFuse = useMemo(() => {
    return new Fuse(directoryItems, {
      keys: ['title', 'summary', 'sourceName', 'category', 'tags', 'equipmentType'],
      threshold: 0.35,
      ignoreLocation: true
    });
  }, [directoryItems]);

  const dirFilteredItems = useMemo(() => {
    let results = dirQuery.trim()
      ? dirFuse.search(dirQuery).map((r) => r.item)
      : directoryItems;

    if (dirCategory !== 'All') {
      results = results.filter((item) => item.category === dirCategory);
    }

    if (dirRole !== 'All') {
      results = results.filter((item) => item.role === dirRole);
    }

    return results;
  }, [dirQuery, dirCategory, dirRole, directoryItems, dirFuse]);

  const resetHomeFilters = () => {
    setQuery('');
    setActiveChipId(null);
  };

  const resetDirectoryFilters = () => {
    setDirQuery('');
    setDirCategory('All');
    setDirRole('All');
  };

  const handleChipClick = (chipId) => {
    setActiveChipId((prev) => (prev === chipId ? null : chipId));
  };

  const handleNavSelect = (navKey) => {
    setMobileMenuOpen(false);

    if (navKey === 'policy') {
      setActiveNav('policy');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (navKey === 'directory') {
      resetDirectoryFilters();
      setActiveNav('directory');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    resetHomeFilters();
    setActiveNav('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderBackToHomeChip = () =>
    h(
      'div',
      { className: 'mt-10 pt-6 border-t border-slate-200/80 flex justify-center' },
      h(
        'button',
        {
          type: 'button',
          onClick: () => handleNavSelect('home'),
          className:
            'inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-slate-200/90 text-xs sm:text-sm font-semibold text-[#0B1E45] hover:bg-[#0B1E45] hover:text-white hover:border-[#0B1E45] shadow-2xs transition-all duration-200 cursor-pointer'
        },
        h(ArrowLeft, { className: 'h-4 w-4 text-[#1E98B0]' }),
        h('span', null, 'Back to Home')
      )
    );

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'directory', label: 'Directory' },
    { id: 'policy', label: 'Policy' }
  ];

  const activeDirCatLabel =
    (DIRECTORY_CATEGORIES.find((c) => c.id === dirCategory) || { label: 'All Directory Resources' })
      .label;

  return h(
    'div',
{ className: 'flex-1 flex flex-col' },
// Kliniko Sticky Header
h(
'header',
{
className: 'sticky top-0 z-30 kliniko-gradient text-white shadow-md border-b border-white/10'
},
h(
'div',
{
className:
'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4'
},
// Brand Mark
h(
'button',
{
type: 'button',
onClick: () => handleNavSelect('home'),
className: 'flex items-center gap-3 min-w-0 text-left cursor-pointer'
},
h(
'div',
{ className: 'relative h-10 w-10 flex items-center justify-center shrink-0' },
h(Plus, { className: 'h-9 w-9 text-[#1E98B0] stroke-[3]' }),
h(Leaf, {
className:
'h-4 w-4 text-[#4B56D2] fill-[#4B56D2] absolute bottom-0.5 right-0.5'
})
),
h(
'div',
{ className: 'truncate' },
h(
'div',
{ className: 'text-xl sm:text-2xl font-extrabold tracking-tight leading-none' },
h('span', { className: 'text-white' }, 'Biomedical '),
h('span', { className: 'text-[#1E98B0]' }, 'In'),
h('span', { className: 'text-white' }, 'tel')
),
h(
'p',
{ className: 'hidden sm:block text-[11px] text-slate-200 mt-1 truncate' },
'One Platform. Global Knowledge.'
)
)
),
// Desktop Navigation
h(
'nav',
{ className: 'hidden md:flex items-stretch h-full text-sm font-semibold' },
...navItems.map((nav) => {
const isActive = activeNav === nav.id;
return h(
'button',
{
key: nav.id,
type: 'button',
onClick: () => handleNavSelect(nav.id),
className:
'relative px-6 flex items-center transition-all duration-300 ease-out cursor-pointer ' +
(isActive
? 'bg-[#0B1E45] text-white'
: 'text-white/85 hover:text-white hover:bg-white/10')
},
h('span', null, nav.label),
h('span', {
className:
'absolute bottom-0 left-0 right-0 h-1 bg-[#4FD1E8] transition-all duration-300 ' +
(isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0')
})
);
})
),
// Right Action Cluster
h(
'div',
{ className: 'flex items-center gap-2.5 shrink-0' },
h(
'button',
{
type: 'button',
onClick: () => {
if (isPolicyView) {
handleNavSelect('home');
return;
}
const inputId = isDirectoryView ? 'directory-search-input' : 'global-search-input';
const input = document.getElementById(inputId);
if (input) {
input.scrollIntoView({ behavior: 'smooth', block: 'center' });
input.focus();
}
},
'aria-label': 'Focus search',
className:
'h-10 w-10 rounded-full bg-[#0C234B] hover:bg-[#1E98B0] hover:text-white flex items-center justify-center text-[#1E98B0] transition-colors duration-200 cursor-pointer'
},
h(Search, { className: 'h-4 w-4' })
),
h(
'button',
{
type: 'button',
onClick: () => setMobileMenuOpen(!mobileMenuOpen),
'aria-label': 'Toggle menu',
className:
'md:hidden h-10 w-10 rounded-full bg-[#0C234B] hover:bg-[#0B1E45] flex items-center justify-center text-white transition-colors duration-200'
},
mobileMenuOpen ? h(X, { className: 'h-5 w-5' }) : h(Menu, { className: 'h-5 w-5' })
)
)
),
// Mobile Navigation Drawer
mobileMenuOpen
? h(
'div',
{
className:
'md:hidden bg-[#0B1E45] border-t border-white/10 px-4 py-3 space-y-1 text-sm font-semibold'
},
...navItems.map((nav) => {
const isActive = activeNav === nav.id;
return h(
'button',
{
key: nav.id,
type: 'button',
onClick: () => handleNavSelect(nav.id),
className:
'block w-full text-left py-2.5 px-3.5 rounded-xl transition-colors duration-200 ' +
(isActive
? 'bg-[#1E98B0] text-white'
: 'text-slate-200 hover:bg-white/10 hover:text-white')
},
nav.label
);
})
)
: null
),
// =========================================================================
// VIEW 1: DEDICATED EDITORIAL POLICY & DECLARATION PAGE
// =========================================================================
isPolicyView
? h(
'div',
{ className: 'flex-1 flex flex-col bg-[#F4F8FA]' },
// Clean Policy Page Banner
h(
'section',
{ className: 'bg-white border-b border-slate-200/90 py-8 sm:py-10' },
h(
'div',
{ className: 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8' },
h(
'div',
{
className:
'inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47] text-xs font-bold uppercase tracking-wider mb-3'
},
h(ShieldCheck, { className: 'h-4 w-4 text-[#1E98B0]' }),
h('span', null, 'Governance & Transparency')
),
h(
'h1',
{
className:
'text-2xl sm:text-4xl font-extrabold text-[#0B1E45] tracking-tight'
},
'Editorial Policy & Copyright Declaration'
),
h(
'p',
{ className: 'text-sm sm:text-base text-slate-600 mt-2.5 max-w-3xl leading-relaxed' },
'Our formal commitment to intellectual property compliance, open-access discovery, and independent service to the international biomedical engineering profession.'
)
)
),
// Structured Policy Cards & Official Declaration Statement
h(
'div',
{ className: 'max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-9' },
h(
'div',
{ className: 'grid grid-cols-1 md:grid-cols-2 gap-6' },
...POLICY_SECTIONS.map((sec) => {
const SecIcon = sec.icon;
return h(
'section',
{
key: sec.id,
className:
'bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 shadow-2xs flex flex-col justify-between'
},
h(
'div',
null,
h(
'div',
{
className:
'h-11 w-11 rounded-xl ' +
sec.bg +
' flex items-center justify-center mb-4'
},
h(SecIcon, { className: 'h-5 w-5 ' + sec.accent })
),
h(
'h2',
{ className: 'text-base sm:text-lg font-bold text-[#0B1E45] mb-2.5' },
sec.title
),
h(
'p',
{ className: 'text-sm text-slate-600 leading-relaxed' },
sec.body
)
)
);
})
),
// Formal Platform Declaration Box
h(
'div',
{
className:
'mt-8 bg-[#0B1E45] text-white rounded-2xl p-6 sm:p-8 border border-[#1E98B0]/30 shadow-lg'
},
h(
'div',
{ className: 'flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4' },
h(
'div',
{ className: 'flex items-center gap-2.5' },
h(ShieldCheck, { className: 'h-5 w-5 text-[#4FD1E8] shrink-0' }),
h(
'h3',
{ className: 'text-base sm:text-lg font-extrabold tracking-tight' },
'Official Platform Declaration'
)
),
h(
'span',
{
className:
'inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#1E98B0]/20 text-[#5CE1E6] border border-[#1E98B0]/40 self-start sm:self-auto'
},
'Effective 2026 • Global Edition'
)
),
h(
'p',
{ className: 'text-xs sm:text-sm text-slate-200 leading-relaxed' },
'Biomedical Intel declares that it operates solely as a non-commercial, open-access information index for healthcare technology professionals worldwide. If any publisher, standards body, or rights holder requests modification or removal of a specific indexed reference or metadata link, it will be honored promptly upon verification.'
)
),
// Back to Home Chip
renderBackToHomeChip()
)
)
: // =========================================================================
// VIEW 2: DEDICATED DIRECTORY PAGE (Unchanged + Back to Home Chip)
// =========================================================================
isDirectoryView
? h(
'div',
{ className: 'flex-1 flex flex-col bg-[#F4F8FA]' },
// Clean Clinical White Sub-Header Banner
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
h('span', null, 'Curated Knowledge & Equipment Index')
),
h(
'h1',
{
className:
'text-2xl sm:text-3xl font-extrabold text-[#0B1E45] tracking-tight'
},
'Biomedical Technical Directory'
)
),
// Compact Right-Aligned Directory Filter Box
h(
'div',
{ className: 'relative w-full lg:w-96 flex items-center' },
h(Search, {
className: 'absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none'
}),
h('input', {
id: 'directory-search-input',
type: 'text',
value: dirQuery,
onChange: (e) => setDirQuery(e.target.value),
placeholder: 'Filter standards, manuals, DICOM, societies...',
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
// Two-Column Directory Workspace
h(
'div',
{ className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8' },
h(
'div',
{ className: 'grid grid-cols-1 lg:grid-cols-12 gap-7 items-start' },
// Left Sidebar
h(
'aside',
{ className: 'lg:col-span-3 space-y-5' },
h(
'div',
{
className:
'bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs'
},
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
'h-4 w-4 shrink-0 ' +
(isSelected ? 'text-[#4FD1E8]' : 'text-[#1E98B0]')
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
{
className:
'bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs'
},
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
// Right Content Area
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
h('span', { className: 'font-bold text-[#1E98B0]' }, dirFilteredItems.length),
' verified entries'
),
dirQuery || dirCategory !== 'All' || dirRole !== 'All'
? h(
'button',
{
type: 'button',
onClick: resetDirectoryFilters,
className:
'text-xs font-semibold text-[#1E98B0] hover:underline cursor-pointer'
},
'Reset filters'
)
: null
),
dirFilteredItems.length === 0
? h(
'div',
{
className:
'bg-white border border-slate-200 rounded-2xl p-12 text-center'
},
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
onClick: resetDirectoryFilters,
className:
'px-5 py-2 rounded-xl bg-[#0B1E45] text-white text-xs font-semibold hover:bg-[#1E98B0] transition cursor-pointer'
},
'Reset Directory'
)
)
: h(
'div',
{ className: 'space-y-4' },
...dirFilteredItems.map((item, idx) => {
const meta = DOMAIN_META[item.category];
const RowIcon = meta ? meta.icon : BookOpen;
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
href: item.externalUrl,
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
href: item.externalUrl,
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
// Back to Home Chip at Bottom of Directory Page
renderBackToHomeChip()
)
)
: // =========================================================================
// VIEW 3: HOME PAGE (100% UNCHANGED DESIGN + Back to Home Chip at Bottom)
// =========================================================================
h(
'div',
{ className: 'flex-1 flex flex-col' },
// Kliniko Hero & Clean Search + 6-Pill Category Strip
h(
'section',
{
className:
'kliniko-hero-gradient text-white pt-8 pb-10 sm:pt-11 sm:pb-14 border-b border-[#1E98B0]/30'
},
h(
'div',
{ className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8' },
// Single-Line Hero Heading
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
// Clean Search Box + 6-Chip Category Strip
h(
'div',
{
id: 'workspace',
className:
'scroll-mt-24 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-2xl shadow-[#0B1E45]/20 text-[#0B1E45]'
},
// Search Input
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
// Single-Row 6-Pill Category Bar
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
onClick: () => handleChipClick(chip.id),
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
// Results Grid Section
h(
'div',
{ className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-9' },
// Compact Status Bar
h(
'div',
{ className: 'flex items-center justify-between mb-6' },
h(
'p',
{ className: 'text-xs sm:text-sm text-slate-600' },
'Showing ',
h('span', { className: 'font-bold text-[#0B1E45]' }, homeFilteredItems.length),
' verified items',
activeChip ? ' in ' + activeChip.label : ''
),
query || activeChipId
? h(
'button',
{
type: 'button',
onClick: resetHomeFilters,
className: 'text-xs font-semibold text-[#1E98B0] hover:underline cursor-pointer'
},
'Clear filter'
)
: null
),
// Empty State or Card Grid
homeFilteredItems.length === 0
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
onClick: resetHomeFilters,
className:
'px-6 py-2 rounded-full bg-[#1E98B0] text-white text-xs font-semibold hover:bg-[#167E93] transition cursor-pointer'
},
'Show All'
)
)
: h(
'div',
{ className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch' },
...homeFilteredItems.map((item, idx) => {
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
// Back to Home Chip at Bottom of Home Page
renderBackToHomeChip()
)
)
);
}