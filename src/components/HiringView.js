'use client';

import React, { useState } from 'react';
import {
  Briefcase,
  Search,
  X,
  Stethoscope,
  Cpu,
  Scale,
  GraduationCap,
  Globe,
  Layers,
  Clock,
  ArrowLeft
} from 'lucide-react';

const h = React.createElement;

const HIRING_TRACKS = [
  { id: 'All', label: 'All Roles', icon: Layers },
  { id: 'Clinical / HTM', label: 'Clinical / HTM', icon: Stethoscope },
  { id: 'MedTech R&D', label: 'MedTech R&D', icon: Cpu },
  { id: 'Regulatory & QA', label: 'Regulatory & QA', icon: Scale },
  { id: 'Academic & Fellowships', label: 'Academic & Fellowships', icon: GraduationCap },
  { id: 'MENA & Global', label: 'MENA & Global', icon: Globe }
];

export default function HiringView({ onBackHome }) {
  const [query, setQuery] = useState('');
  const [selectedTrack, setSelectedTrack] = useState('All');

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
              h(Briefcase, { className: 'h-3.5 w-3.5' }),
              h('span', null, 'Global Biomedical & Clinical Engineering Careers')
            ),
            h(
              'h1',
              { className: 'text-2xl sm:text-3xl font-extrabold text-[#0B1E45] tracking-tight' },
              'Biomedical Engineering Hiring'
            ),
            h(
              'p',
              { className: 'text-xs sm:text-sm text-slate-600 mt-1' },
              'Curated clinical engineering, medical device R&D, regulatory affairs, and academic opportunities worldwide.'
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
              id: 'hiring-search-input',
              type: 'text',
              value: query,
              onChange: (e) => setQuery(e.target.value),
              placeholder: 'Search BMET, Clinical Engineer, R&D...',
              className:
                'w-full pl-10 pr-9 py-2.5 bg-[#F4F8FA] border border-slate-200 rounded-xl text-sm text-[#0B1E45] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E98B0] focus:bg-white transition'
            }),
            query
              ? h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => setQuery(''),
                    'aria-label': 'Clear hiring search',
                    className: 'absolute right-3 p-1 text-slate-400 hover:text-[#0B1E45] cursor-pointer'
                  },
                  h(X, { className: 'h-4 w-4' })
                )
              : null
          )
        ),

        // Domain Track Chips
        h(
          'div',
          { className: 'flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100' },
          ...HIRING_TRACKS.map((track) => {
            const isSelected = selectedTrack === track.id;
            const IconComp = track.icon;
            return h(
              'button',
              {
                key: track.id,
                type: 'button',
                onClick: () => setSelectedTrack(track.id),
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
              h('span', null, track.label)
            );
          })
        )
      )
    ),

    // Feed Container (Placeholder Ready for Feed Integration)
    h(
      'div',
      { className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 flex-1 flex flex-col' },

      h(
        'div',
        {
          className:
            'bg-white border border-slate-200/90 rounded-2xl p-10 sm:p-14 text-center max-w-2xl mx-auto my-auto shadow-2xs'
        },
        h(
          'div',
          {
            className:
              'h-12 w-12 rounded-2xl bg-[#E8F4F7] text-[#1E98B0] flex items-center justify-center mx-auto mb-4'
          },
          h(Clock, { className: 'h-6 w-6' })
        ),
        h(
          'h2',
          { className: 'text-lg sm:text-xl font-extrabold text-[#0B1E45]' },
          'Hiring Feed Ready for Configuration'
        ),
        h(
          'p',
          { className: 'text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed' },
          'This dedicated workspace is prepared for live biomedical engineering vacancies, clinical engineering openings, fellowships, and regional career feeds.'
        ),
        selectedTrack !== 'All' || query
          ? h(
              'button',
              {
                type: 'button',
                onClick: () => {
                  setQuery('');
                  setSelectedTrack('All');
                },
                className:
                  'mt-5 px-5 py-2 rounded-full bg-[#F4F8FA] border border-slate-200 text-xs font-semibold text-[#0B1E45] hover:border-[#1E98B0] transition cursor-pointer'
              },
              'Reset Selection'
            )
          : null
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