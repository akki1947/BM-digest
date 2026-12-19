'use client';

import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  Briefcase,
  Compass,
  Award,
  Globe2,
  ExternalLink,
  CheckCircle2,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import CAREER_TRACKS from '@/data/careerRoadmaps.json';

const h = React.createElement;

export default function CareerRoadmapsPanel() {
  const [stage, setStage] = useState('student');
  const [activeTrackId, setActiveTrackId] = useState(CAREER_TRACKS[0]?.id || 'track-htm');

  const selectedTrack = useMemo(
    () => CAREER_TRACKS.find((t) => t.id === activeTrackId) || CAREER_TRACKS[0] || null,
    [activeTrackId]
  );

  const activeStageData = useMemo(() => {
    if (!selectedTrack) return null;
    return stage === 'student' ? selectedTrack.studentPath : selectedTrack.midLevelPath;
  }, [selectedTrack, stage]);

  return h(
    'div',
    { className: 'space-y-6' },

    // Header & Career Stage Toggle
    h(
      'div',
      { className: 'bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-4' },
      h(
        'div',
        { className: 'flex flex-col lg:flex-row lg:items-center justify-between gap-4' },
        h(
          'div',
          null,
          h(
            'h2',
            { className: 'text-lg sm:text-xl font-extrabold text-[#0B1E45]' },
            'Biomedical Engineering Career Prospects & Progression Roadmaps'
          ),
          h(
            'p',
            { className: 'text-xs sm:text-sm text-slate-600 mt-0.5' },
            'Actionable 5-track career pathways, target certifications, and UAE / GCC, India & global market outlook.'
          )
        ),

        // Persona Switcher: Final-Year Student vs. Mid-Level Professional
        h(
          'div',
          { className: 'inline-flex p-1 rounded-xl bg-[#F4F8FA] border border-slate-200 self-start shrink-0' },
          h(
            'button',
            {
              type: 'button',
              onClick: () => setStage('student'),
              className:
                'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ' +
                (stage === 'student'
                  ? 'bg-[#0B1E45] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#0B1E45]')
            },
            h(GraduationCap, { className: 'h-4 w-4 text-[#1E98B0]' }),
            h('span', null, 'Final-Year BME Student')
          ),
          h(
            'button',
            {
              type: 'button',
              onClick: () => setStage('midLevel'),
              className:
                'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ' +
                (stage === 'midLevel'
                  ? 'bg-[#0B1E45] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#0B1E45]')
            },
            h(Briefcase, { className: 'h-4 w-4 text-[#1E98B0]' }),
            h('span', null, 'Mid-Level Professional')
          )
        )
      )
    ),

    // Master-Detail Layout: 5 Career Trajectories + Detailed Action Plan
    h(
      'div',
      { className: 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start' },

      // Left Track Selector (4 cols)
      h(
        'div',
        { className: 'lg:col-span-4 space-y-2.5' },
        ...CAREER_TRACKS.map((track, idx) => {
          const isSel = selectedTrack && selectedTrack.id === track.id;
          return h(
            'button',
            {
              key: track.id,
              type: 'button',
              onClick: () => setActiveTrackId(track.id),
              className:
                'w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ' +
                (isSel
                  ? 'bg-[#0B1E45] text-white border-[#0B1E45] shadow-md'
                  : 'bg-white text-[#0B1E45] border-slate-200/90 hover:border-[#1E98B0]')
            },
            h(
              'div',
              { className: 'flex items-center justify-between gap-2 mb-1.5' },
              h(
                'span',
                {
                  className:
                    'text-[11px] font-extrabold uppercase tracking-wider ' +
                    (isSel ? 'text-[#4FD1E8]' : 'text-[#1E98B0]')
                },
                'Pathway 0' + (idx + 1)
              ),
              h(ArrowRight, {
                className:
                  'h-4 w-4 transition-transform ' +
                  (isSel ? 'text-[#4FD1E8] translate-x-0.5' : 'text-slate-300')
              })
            ),
            h(
              'div',
              { className: 'text-sm sm:text-base font-bold leading-snug mb-1.5' },
              track.title
            ),
            h(
              'div',
              {
                className:
                  'text-[11px] font-medium ' + (isSel ? 'text-slate-300' : 'text-slate-500')
              },
              track.demandBadge
            )
          );
        })
      ),

      // Right Career Roadmap Workbench (8 cols)
      selectedTrack && activeStageData
        ? h(
            'article',
            { className: 'lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 space-y-6' },

            // Track Overview
            h(
              'div',
              { className: 'border-b border-slate-100 pb-5' },
              h(
                'div',
                { className: 'inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47] mb-2.5' },
                h(TrendingUp, { className: 'h-3.5 w-3.5 text-[#1E98B0]' }),
                h('span', null, selectedTrack.demandBadge)
              ),
              h(
                'h3',
                { className: 'text-xl sm:text-2xl font-extrabold text-[#0B1E45]' },
                selectedTrack.title
              ),
              h(
                'p',
                { className: 'text-sm text-slate-600 leading-relaxed mt-2' },
                selectedTrack.summary
              )
            ),

            // Stage-Specific Action Plan Box
            h(
              'div',
              { className: 'bg-[#F4F8FA] border border-slate-200/80 rounded-2xl p-5 space-y-4' },
              h(
                'div',
                { className: 'flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200/80' },
                h(
                  'div',
                  { className: 'flex items-center gap-2' },
                  h(Compass, { className: 'h-4 w-4 text-[#1E98B0]' }),
                  h(
                    'span',
                    { className: 'text-xs font-extrabold uppercase tracking-wider text-[#0B1E45]' },
                    stage === 'student'
                      ? 'Final-Year Student Launch Plan'
                      : 'Mid-Level Advancement & Pivot Plan'
                  )
                ),
                h(
                  'span',
                  { className: 'text-xs font-bold px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-[#0E3A47]' },
                  activeStageData.timeline
                )
              ),
              h(
                'div',
                { className: 'text-xs sm:text-sm font-semibold text-[#0B1E45]' },
                'Target Roles: ',
                h('span', { className: 'font-normal text-slate-700' }, activeStageData.targetRoles)
              ),
              h(
                'ul',
                { className: 'space-y-2.5' },
                ...(activeStageData.steps || []).map((step, sIdx) =>
                  h(
                    'li',
                    { key: sIdx, className: 'flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed' },
                    h(CheckCircle2, { className: 'h-4 w-4 text-[#1E98B0] shrink-0 mt-0.5' }),
                    h('span', null, step)
                  )
                )
              )
            ),

            // Regional Market Demand (UAE/GCC, India, Global)
            h(
              'div',
              null,
              h(
                'div',
                { className: 'flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0B1E45] mb-3' },
                h(Globe2, { className: 'h-4 w-4 text-[#1E98B0]' }),
                h('span', null, 'Regional Demand & Hiring Landscape')
              ),
              h(
                'div',
                { className: 'grid grid-cols-1 md:grid-cols-3 gap-3.5' },
                h(
                  'div',
{ className: 'rounded-xl border border-slate-200/90 p-4' },
h('div', { className: 'text-xs font-extrabold text-[#0B1E45] mb-1' }, 'UAE & GCC Market'),
h('p', { className: 'text-xs text-slate-600 leading-relaxed' }, selectedTrack.regionalOutlook?.uaeGcc)
),
h(
'div',
{ className: 'rounded-xl border border-slate-200/90 p-4' },
h('div', { className: 'text-xs font-extrabold text-[#0B1E45] mb-1' }, 'India Market'),
h('p', { className: 'text-xs text-slate-600 leading-relaxed' }, selectedTrack.regionalOutlook?.india)
),
h(
'div',
{ className: 'rounded-xl border border-slate-200/90 p-4' },
h('div', { className: 'text-xs font-extrabold text-[#0B1E45] mb-1' }, 'Global (US / EU / APAC)'),
h('p', { className: 'text-xs text-slate-600 leading-relaxed' }, selectedTrack.regionalOutlook?.global)
)
)
),
// Target Certifications & Professional Credentials
h(
'div',
{ className: 'pt-4 border-t border-slate-100' },
h(
'div',
{ className: 'flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0B1E45] mb-3' },
h(Award, { className: 'h-4 w-4 text-[#1E98B0]' }),
h('span', null, 'High-Value Certifications & Reference Standards')
),
h(
'div',
{ className: 'flex flex-wrap gap-3' },
...(selectedTrack.certifications || []).map((cert, cIdx) =>
h(
'a',
{
key: cIdx,
href: cert.url,
target: '_blank',
rel: 'noopener noreferrer',
className:
'inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F4F8FA] border border-slate-200 text-xs font-bold text-[#0B1E45] hover:border-[#1E98B0] hover:text-[#1E98B0] transition'
},
h('span', null, cert.name),
h(ExternalLink, { className: 'h-3.5 w-3.5' })
)
)
)
)
)
: null
)
);
}