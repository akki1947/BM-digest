'use client';

import React, { useState, useMemo } from 'react';
import { Search, X, Plus, Leaf, Menu } from 'lucide-react';
import HomeView from './HomeView';
import DirectoryView from './DirectoryView';
import GlobalSocietiesView from './GlobalSocietiesView';
import PolicyView from './PolicyView';

const h = React.createElement;

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'directory', label: 'Directory' },
  { id: 'societies', label: 'Global Societies' },
  { id: 'policy', label: 'Policy' }
];

export default function PortalWorkspace({ initialNews = [], directoryItems = [], societies = [] }) {
  const [activeNav, setActiveNav] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const homeItems = useMemo(
    () => [...initialNews, ...directoryItems],
    [initialNews, directoryItems]
  );

  const handleNavSelect = (navKey) => {
    setMobileMenuOpen(false);
    setActiveNav(navKey);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchFocus = () => {
    if (activeNav === 'policy') {
      handleNavSelect('home');
      return;
    }
    const inputId =
      activeNav === 'societies'
        ? 'societies-search-input'
        : activeNav === 'directory'
        ? 'directory-search-input'
        : 'global-search-input';
    const input = document.getElementById(inputId);
    if (input) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input.focus();
    }
  };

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
            h(Plus, { className: 'h-9 w-9 text-[#1E98B0]', strokeWidth: 3 }),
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
          ...NAV_ITEMS.map((nav) => {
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
              onClick: handleSearchFocus,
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

    // Active Page View
    activeNav === 'directory'
      ? h(DirectoryView, {
          directoryItems: directoryItems,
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
          items: homeItems,
          onBackHome: () => handleNavSelect('home')
        })
  );
}