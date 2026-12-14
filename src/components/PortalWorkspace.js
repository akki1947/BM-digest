'use client';

import React, { useState } from 'react';
import { Search, X, Plus, Leaf, Menu } from 'lucide-react';
import HomeView from './HomeView';
import DirectoryView from './DirectoryView';
import SoftwareView from './SoftwareView';
import LearningView from './LearningView';
import ProjectsView from './ProjectsView';
import ToolsView from './ToolsView';
import HiringView from './HiringView';
import GlobalSocietiesView from './GlobalSocietiesView';
import PolicyView from './PolicyView';
import GlobalClock from './GlobalClock';
import PwaSwrBridge from './PwaSwrBridge';

const h = React.createElement;

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'directory', label: 'Directory' },
  { id: 'software', label: 'Software' },
  { id: 'learning', label: 'Learning' },
  { id: 'projects', label: 'Projects' },
  { id: 'tools', label: 'Tools' },
  { id: 'hiring', label: 'Hiring' },
  { id: 'societies', label: 'Societies' },
  { id: 'policy', label: 'Policy' }
];

export default function PortalWorkspace({
  initialNews = [],
  directoryItems = [],
  softwareItems = [],
  projectsItems = [],
  societies = [],
  learningItems = []
}) {
  const [activeNav, setActiveNav] = useState('home');
  const [liveNews, setLiveNews] = useState(initialNews);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerSearchOpen, setHeaderSearchOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');

  const handleNavSelect = (navKey) => {
    setMobileMenuOpen(false);
    setActiveNav(navKey);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchFocus = () => {
    if (activeNav === 'home') {
      setHeaderSearchOpen((prev) => !prev);
      setTimeout(() => {
        const el = document.getElementById('header-home-search');
        if (el) el.focus();
      }, 50);
      return;
    }

    if (activeNav === 'policy' || activeNav === 'learning') {
      handleNavSelect('home');
      setHeaderSearchOpen(true);
      return;
    }

    const inputId =
      activeNav === 'hiring'
        ? 'hiring-search-input'
        : activeNav === 'projects'
        ? 'projects-search-input'
        : activeNav === 'software'
        ? 'software-search-input'
        : activeNav === 'societies'
        ? 'societies-search-input'
        : 'directory-search-input';
    const input = document.getElementById(inputId);
    if (input) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input.focus();
    }
  };

  return h(
    'div',
    { className: 'flex-1 flex flex-col' },
    h(PwaSwrBridge, { initialItems: initialNews, onFeedUpdate: setLiveNews }),

    h(
      'header',
      {
        className: 'sticky top-0 z-30 kliniko-gradient text-white shadow-md border-b border-white/10'
      },
      h(
        'div',
        {
          className:
            'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2'
        },

        h(
          'button',
          {
            type: 'button',
            onClick: () => {
              setHeaderQuery('');
              setHeaderSearchOpen(false);
              handleNavSelect('home');
            },
            className: 'flex items-center gap-2 min-w-0 text-left cursor-pointer shrink-0'
          },
          h(
            'div',
            { className: 'relative h-9 w-9 flex items-center justify-center shrink-0' },
            h(Plus, { className: 'h-8 w-8 text-[#1E98B0]', strokeWidth: 3 }),
            h(Leaf, {
              className:
                'h-3.5 w-3.5 text-[#4B56D2] fill-[#4B56D2] absolute bottom-0.5 right-0.5'
            })
          ),
          h(
            'div',
            { className: 'truncate' },
            h(
              'div',
              { className: 'text-lg sm:text-xl font-extrabold tracking-tight leading-none' },
              h('span', { className: 'text-white' }, 'Biomedical '),
              h('span', { className: 'text-[#4FD1E8]' }, 'Intel')
            ),
            h(
              'p',
              { className: 'hidden sm:block text-[10px] text-slate-200 mt-1 truncate' },
              'One Platform. Global Knowledge.'
            )
          )
        ),

        h(
          'nav',
          { className: 'hidden lg:flex items-stretch h-full text-xs xl:text-sm font-semibold' },
          ...NAV_ITEMS.map((nav) => {
            const isActive = activeNav === nav.id;
            return h(
              'button',
              {
                key: nav.id,
                type: 'button',
                onClick: () => handleNavSelect(nav.id),
                className:
                  'relative px-2.5 xl:px-3 flex items-center whitespace-nowrap transition-all duration-300 ease-out cursor-pointer ' +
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

        h(
          'div',
          { className: 'flex items-center gap-2 shrink-0' },
          h(GlobalClock),
          h(
            'button',
            {
              type: 'button',
              onClick: handleSearchFocus,
              'aria-label': 'Search portal',
              className:
                'h-10 w-10 rounded-full bg-[#0C234B] hover:bg-[#1E98B0] hover:text-white flex items-center justify-center text-[#1E98B0] transition-colors duration-200 cursor-pointer'
            },
            headerSearchOpen && activeNav === 'home'
              ? h(X, { className: 'h-4 w-4' })
              : h(Search, { className: 'h-4 w-4' })
          ),
          h(
            'button',
            {
              type: 'button',
              onClick: () => setMobileMenuOpen(!mobileMenuOpen),
              'aria-label': 'Toggle menu',
              className:
                'lg:hidden h-10 w-10 rounded-full bg-[#0C234B] hover:bg-[#0B1E45] flex items-center justify-center text-white transition-colors duration-200'
            },
            mobileMenuOpen ? h(X, { className: 'h-5 w-5' }) : h(Menu, { className: 'h-5 w-5' })
          )
        )
      ),

      headerSearchOpen && activeNav === 'home'
        ? h(
            'div',
            { className: 'bg-[#0B1E45] border-t border-white/10 px-4 py-3' },
            h(
              'div',
              { className: 'max-w-3xl mx-auto relative flex items-center' },
              h(Search, {
                className: 'absolute left-3.5 h-4 w-4 text-[#4FD1E8] pointer-events-none'
              }),
              h('input', {
                id: 'header-home-search',
                type: 'text',
                value: headerQuery,
                onChange: (e) => setHeaderQuery(e.target.value),
                placeholder: 'Filter live Spotlight, MedTech news, startups, discoveries & recalls...',
                className:
                  'w-full pl-10 pr-10 py-2 bg-white/10 border border-white/20 rounded-full text-sm text-white placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-[#4FD1E8]'
              }),
              headerQuery
                ? h(
                    'button',
                    {
                      type: 'button',
                      onClick: () => setHeaderQuery(''),
                      'aria-label': 'Clear search',
                      className: 'absolute right-3.5 text-slate-300 hover:text-white cursor-pointer'
                    },
                    h(X, { className: 'h-4 w-4' })
                  )
                : null
            )
          )
        : null,

      mobileMenuOpen
        ? h(
            'div',
            {
              className:
                'lg:hidden bg-[#0B1E45] border-t border-white/10 px-4 py-3 space-y-1 text-sm font-semibold'
            },
            h(GlobalClock, { mobileMode: true }),
            ...NAV_ITEMS.map((nav) => {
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

    activeNav === 'directory'
      ? h(DirectoryView, {
          directoryItems: directoryItems,
          onBackHome: () => handleNavSelect('home')
        })
      : activeNav === 'software'
      ? h(SoftwareView, {
          items: softwareItems,
          onBackHome: () => handleNavSelect('home')
        })
      : activeNav === 'learning'
      ? h(LearningView, {
          items: learningItems,
          liveResearch: liveNews.filter((n) => n.category === 'Research'),
          onBackHome: () => handleNavSelect('home')
        })
      : activeNav === 'projects'
      ? h(ProjectsView, {
          items: projectsItems,
          onBackHome: () => handleNavSelect('home')
        })
      : activeNav === 'tools'
      ? h(ToolsView, {
          onBackHome: () => handleNavSelect('home')
        })
      : activeNav === 'hiring'
      ? h(HiringView, {
onBackHome: () => handleNavSelect('home')
})
: activeNav === 'societies'
? h(GlobalSocietiesView, {
societies: societies,
onBackHome: () => handleNavSelect('home')
})
: activeNav === 'policy'
? h(PolicyView, {
onBackHome: () => handleNavSelect('home')
})
: h(HomeView, {
          onSelectNav: handleNavSelect,
items: liveNews,
headerQuery: headerQuery,
onClearHeaderQuery: () => setHeaderQuery(''),
onBackHome: () => {
setHeaderQuery('');
handleNavSelect('home');
}
})
);
}