'use client';

import React, { useState, useMemo } from 'react';
import Fuse from 'fuse.js';
import {
  Search,
  ShieldAlert,
  BookOpen,
  Cpu,
  X,
  Newspaper,
  Database,
  Globe,
  ArrowUpRight,
  Plus,
  Leaf,
  Menu
} from 'lucide-react';

const h = React.createElement;

const DOMAIN_LABELS = {
  'Biomedical Engineering News': 'News',
  'Medical Equipment Directory': 'Equipment',
  'Engineering Knowledge': 'Knowledge',
  'Healthcare Technology Management': 'HTM',
  'Regulations & Standards': 'Standards',
  'Education & Research': 'Research',
  'Career Opportunities': 'Careers',
  'Professional Community': 'Community'
};

const ROLE_LABELS = {
  'Clinical/HTM': 'Clinical / HTM',
  'R&D': 'Device R&D',
  'Regulatory': 'Regulatory',
  'Academic': 'Research'
};

export default function PortalWorkspace({ initialNews, directoryItems }) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedRole, setSelectedRole] = useState('All');
  const [activeTab, setActiveTab] = useState('feed');
  const [activeNav, setActiveNav] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentDataset = activeTab === 'feed' ? initialNews : directoryItems;

  // Compute only relevant domains & roles that actually exist in the current tab
  const availableDomains = useMemo(() => {
    const counts = {};
    currentDataset.forEach((item) => {
      if (item.category) {
        counts[item.category] = (counts[item.category] || 0) + 1;
      }
    });
    const list = [{ id: 'All', label: 'All', count: currentDataset.length }];
    Object.keys(DOMAIN_LABELS).forEach((catKey) => {
      if (counts[catKey] > 0) {
        list.push({ id: catKey, label: DOMAIN_LABELS[catKey], count: counts[catKey] });
      }
    });
    return list;
  }, [currentDataset]);

  const availableRoles = useMemo(() => {
    const counts = {};
    currentDataset.forEach((item) => {
      if (item.role) {
        counts[item.role] = (counts[item.role] || 0) + 1;
      }
    });
    const list = [{ id: 'All', label: 'All Roles', count: currentDataset.length }];
    Object.keys(ROLE_LABELS).forEach((roleKey) => {
      if (counts[roleKey] > 0) {
        list.push({ id: roleKey, label: ROLE_LABELS[roleKey], count: counts[roleKey] });
      }
    });
    return list;
  }, [currentDataset]);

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

  const switchTab = (tabName) => {
    setActiveTab(tabName);
    setActiveNav(tabName);
    setSelectedCategory('All');
    setSelectedRole('All');
  };

  const handleNavSelect = (navKey) => {
    setActiveNav(navKey);
    setMobileMenuOpen(false);

    if (navKey === 'home') {
      resetFilters();
      setActiveTab('feed');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (navKey === 'feed' || navKey === 'directory') {
      switchTab(navKey);
      const el = document.getElementById('workspace');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (navKey === 'policy') {
      const footerEl = document.getElementById('methodology');
      if (footerEl) footerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'feed', label: 'Feed' },
    { id: 'directory', label: 'Directory' },
    { id: 'policy', label: 'Policy' }
  ];

  const activeDomainLabel = DOMAIN_LABELS[selectedCategory] || 'All';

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
                const input = document.getElementById('global-search-input');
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

    // Kliniko Teal-Ocean Hero & Refined Floating Search Bar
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
// Airy, High-Standard Search & Filter Console
h(
'div',
{
id: 'workspace',
className:
'scroll-mt-24 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-2xl shadow-[#0B1E45]/20 text-[#0B1E45]'
},
// Row 1: Search Input + Mode Switcher
h(
'div',
{ className: 'flex flex-col md:flex-row items-stretch md:items-center gap-3' },
h(
'div',
{ className: 'relative flex-1 flex items-center' },
h(
'div',
{
className:
'absolute left-2 h-9 w-9 rounded-full bg-[#0C234B] flex items-center justify-center pointer-events-none'
},
h(Search, { className: 'h-4 w-4 text-[#1E98B0]' })
),
h('input', {
id: 'global-search-input',
type: 'text',
value: query,
onChange: (e) => setQuery(e.target.value),
placeholder: 'Search ISO 13485, FDA recalls, ventilators, MRI, CBET...',
className:
'w-full pl-13 pr-10 py-3 bg-[#F4F8FA] border border-slate-200/90 rounded-full text-sm text-[#0B1E45] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E98B0] focus:bg-white transition'
}),
query
? h(
'button',
{
type: 'button',
onClick: () => setQuery(''),
'aria-label': 'Clear search',
className: 'absolute right-3.5 p-1 text-slate-400 hover:text-[#0B1E45]'
},
h(X, { className: 'h-4 w-4' })
)
: null
),
h(
'div',
{
className:
'grid grid-cols-2 md:inline-flex rounded-full bg-[#F4F8FA] border border-slate-200/90 p-1 shrink-0'
},
h(
'button',
{
type: 'button',
onClick: () => switchTab('feed'),
className:
'flex items-center justify-center gap-1.5 px-5 py-2 text-xs font-bold rounded-full transition-all duration-200 cursor-pointer ' +
(activeTab === 'feed'
? 'bg-[#1E98B0] text-white shadow-sm'
: 'text-[#0B1E45] hover:text-[#1E98B0]')
},
h(Newspaper, { className: 'h-3.5 w-3.5 shrink-0' }),
h('span', null, 'Live Feed (' + initialNews.length + ')')
),
h(
'button',
{
type: 'button',
onClick: () => switchTab('directory'),
className:
'flex items-center justify-center gap-1.5 px-5 py-2 text-xs font-bold rounded-full transition-all duration-200 cursor-pointer ' +
(activeTab === 'directory'
? 'bg-[#1E98B0] text-white shadow-sm'
: 'text-[#0B1E45] hover:text-[#1E98B0]')
},
h(Database, { className: 'h-3.5 w-3.5 shrink-0' }),
h('span', null, 'Directory (' + directoryItems.length + ')')
)
)
),
// Row 2: Single-Line Relevant Topic & Role Chips (Zero Empty Chips / Zero Crowding)
h(
'div',
{
className:
'mt-4 pt-4 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3'
},
// Relevant Domain Chips
h(
'div',
{ className: 'flex flex-wrap items-center gap-1.5' },
h(
'span',
{
className:
'text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1.5'
},
'Topic'
),
...availableDomains.map((dom) => {
const isSelected = selectedCategory === dom.id;
return h(
'button',
{
key: dom.id,
type: 'button',
onClick: () => setSelectedCategory(dom.id),
className:
'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ' +
(isSelected
? 'bg-[#1E98B0] text-white shadow-2xs'
: 'bg-[#F4F8FA] text-[#0E3A47] hover:bg-[#E8F4F7]')
},
h('span', null, dom.label),
h(
'span',
{
className:
'text-[10px] font-medium ' +
(isSelected ? 'text-white/85' : 'text-slate-400')
},
dom.count
)
);
})
),
// Subtle Vertical Divider on Desktop
h('div', { className: 'hidden lg:block h-5 w-px bg-slate-200 shrink-0' }),
// Relevant Role Chips
h(
'div',
{ className: 'flex flex-wrap items-center gap-1.5' },
h(
'span',
{
className:
'text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1.5'
},
'Role'
),
...availableRoles.map((role) => {
const isSelected = selectedRole === role.id;
return h(
'button',
{
key: role.id,
type: 'button',
onClick: () => setSelectedRole(role.id),
className:
'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ' +
(isSelected
? 'bg-[#0B1E45] text-white shadow-2xs'
: 'bg-[#F4F8FA] text-[#0B1E45] hover:bg-slate-200/70')
},
role.label
);
})
)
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
h('span', { className: 'font-bold text-[#0B1E45]' }, filteredItems.length),
' verified ',
activeTab === 'feed' ? 'updates' : 'resources',
selectedCategory !== 'All' ? ' in ' + activeDomainLabel : ''
),
query || selectedCategory !== 'All' || selectedRole !== 'All'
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
// Empty State or Elevated Card Grid
filteredItems.length === 0
? h(
'div',
{ className: 'bg-white border border-slate-200 rounded-2xl p-12 text-center' },
h('p', { className: 'text-base font-bold text-[#0B1E45]' }, 'No matching items'),
h(
'p',
{ className: 'text-sm text-slate-500 mt-1 mb-5' },
'Try clearing your search terms or switching between Live Feed and Directory.'
),
h(
'button',
{
type: 'button',
onClick: resetFilters,
className:
'px-6 py-2 rounded-full bg-[#1E98B0] text-white text-xs font-semibold hover:bg-[#167E93] transition cursor-pointer'
},
'Reset Filters'
)
)
: h(
'div',
{ className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' },
...filteredItems.map((item, idx) => {
const shortDomain = DOMAIN_LABELS[item.category] || item.category;
return h(
'article',
{
key: item.id || idx,
className:
'group relative overflow-hidden bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col justify-between hover:border-[#1E98B0] hover:shadow-xl hover:shadow-[#0E3A47]/10 transition-all duration-300'
},
// Subtle Top Accent Line on Hover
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
'Verified'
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
)
)
);
}