'use client';

import React, { useState, useMemo } from 'react';
import {
  FileText,
  BookOpen,
  ShieldCheck,
  Wrench,
  PlayCircle,
  Stethoscope,
  Microscope,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  GraduationCap,
  ChevronRight,
  ClipboardCheck,
  Compass
} from 'lucide-react';
import {
  LEARNING_TRACKS,
  classifyLearningItem,
  resolveCuratedTrack
} from '@/lib/feeds/learningFeeds';
import LearningFeedPanel from '@/components/LearningFeedPanel';
import EquipmentLabPanel from '@/components/learning/EquipmentLabPanel';
import InterviewPrepPanel from '@/components/learning/InterviewPrepPanel';
import CareerRoadmapsPanel from '@/components/learning/CareerRoadmapsPanel';

const h = React.createElement;

const WORKBENCH_MODES = [
  { id: 'curriculum', label: '7-Track Curriculum', icon: BookOpen },
  { id: 'equipment', label: 'Medical Equipment Lab', icon: Wrench },
  { id: 'interview', label: 'Interview Prep Studio', icon: ClipboardCheck },
  { id: 'career', label: 'Career Roadmaps', icon: Compass }
];

const TRACK_ICONS = {
  'foundations': BookOpen,
  'clinical-htm': Stethoscope,
  'imaging-signals': Wrench,
  'standards-qms': ShieldCheck,
  'lab-diagnostics': Microscope,
  'research-methods': FileText,
  'career-certs': PlayCircle
};

export default function LearningView({ items = [], liveResearch = [], onBackHome }) {
  const [activeMode, setActiveMode] = useState('curriculum');
  const [activeTrackId, setActiveTrackId] = useState(null);
  const [subTagFilter, setSubTagFilter] = useState('All');

  const allLearningItems = useMemo(() => {
    const curated = [];
    for (const item of Array.isArray(items) ? items : []) {
      const trackId = resolveCuratedTrack(item);
      if (!trackId) continue;
      curated.push({
        id: item.id || item.url,
        trackId: trackId,
        title: item.title,
        source: item.source || 'Curated Reference',
        summary: item.summary || '',
        url: item.url || '',
        tag: item.tag || 'Curated Guide'
      });
    }

    const mappedLive = [];
    for (const r of Array.isArray(liveResearch) ? liveResearch : []) {
      const candidate = {
        title: r.title,
        summary: r.summary,
        url: r.link || r.url
      };
      const trackId = classifyLearningItem(candidate);
      if (!trackId) continue;
      mappedLive.push({
        id: r.id || candidate.url,
        trackId: trackId,
        title: r.title,
        source: r.sourceName || 'Verified Feed',
        summary: r.summary || '',
        url: candidate.url || '',
        tag: 'Live Feed'
      });
    }

    const seen = new Set();
    const combined = [];
    for (const entry of [...curated, ...mappedLive]) {
      const key = String(entry.url || entry.id).trim();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      combined.push(entry);
    }
    return combined;
  }, [items, liveResearch]);

  const selectedMeta = useMemo(
    () => LEARNING_TRACKS.find((t) => t.id === activeTrackId) || null,
    [activeTrackId]
  );

  const childItems = useMemo(() => {
    if (!activeTrackId) return [];
    const base = allLearningItems.filter((i) => i.trackId === activeTrackId);
    if (subTagFilter === 'All') return base;
    return base.filter((i) => i.tag === subTagFilter);
  }, [activeTrackId, subTagFilter, allLearningItems]);

  const childTags = useMemo(() => {
    if (!activeTrackId) return [];
    const base = allLearningItems.filter((i) => i.trackId === activeTrackId);
    const unique = Array.from(new Set(base.map((i) => i.tag).filter(Boolean)));
    return unique.length > 1 ? ['All', ...unique] : [];
  }, [activeTrackId, allLearningItems]);

  const renderFooterChip = () =>
    h(
      'div',
      { className: 'mt-10 pt-6 border-t border-slate-200/80 flex flex-wrap justify-center gap-3' },
      activeMode === 'curriculum' && activeTrackId
        ? h(
            'button',
            {
              type: 'button',
              onClick: () => {
                setActiveTrackId(null);
                setSubTagFilter('All');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              },
              className:
                'inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B1E45] text-white text-xs sm:text-sm font-semibold hover:bg-[#1E98B0] transition cursor-pointer'
            },
            h(ArrowLeft, { className: 'h-4 w-4 text-[#4FD1E8]' }),
            h('span', null, 'Back to Learning')
          )
        : null,
      h(
        'button',
        {
          type: 'button',
          onClick: () => {
            setActiveTrackId(null);
            setSubTagFilter('All');
            if (onBackHome) onBackHome();
          },
          className:
            'inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-slate-200/90 text-xs sm:text-sm font-semibold text-[#0B1E45] hover:bg-[#0B1E45] hover:text-white transition cursor-pointer'
        },
        h(ArrowLeft, { className: 'h-4 w-4 text-[#1E98B0]' }),
        h('span', null, 'Back to Home')
      )
    );

  const renderModeBar = () =>
    h(
      'div',
      { className: 'flex items-center gap-1 sm:gap-2 overflow-x-auto border-t border-slate-100 mt-6 pt-1 -mb-px' },
      ...WORKBENCH_MODES.map((mode) => {
        const ModeIcon = mode.icon;
        const isActive = activeMode === mode.id;
        return h(
          'button',
          {
            key: mode.id,
            type: 'button',
            onClick: () => {
              setActiveMode(mode.id);
              if (mode.id !== 'curriculum') {
                setActiveTrackId(null);
                setSubTagFilter('All');
              }
            },
            className:
              'inline-flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition cursor-pointer ' +
              (isActive
                ? 'border-[#1E98B0] text-[#0B1E45]'
                : 'border-transparent text-slate-500 hover:text-[#0B1E45] hover:border-slate-300')
          },
          h(ModeIcon, {
            className: 'h-4 w-4 ' + (isActive ? 'text-[#1E98B0]' : 'text-slate-400')
          }),
          h('span', null, mode.label)
        );
      })
    );

  if (activeMode === 'curriculum' && selectedMeta) {
    const ChildIcon = TRACK_ICONS[selectedMeta.id] || BookOpen;
    return h(
      'div',
      { className: 'flex-1 flex flex-col bg-[#F4F8FA]' },
      h(
        'section',
        { className: 'bg-white border-b border-slate-200/90 pt-7 sm:pt-9' },
        h(
          'div',
          { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8' },
          h(
            'div',
            { className: 'flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-3' },
            h(
              'button',
              {
                type: 'button',
                onClick: () => {
setActiveTrackId(null);
setSubTagFilter('All');
},
className: 'text-[#1E98B0] hover:underline cursor-pointer'
},
'Learning'
),
h(ChevronRight, { className: 'h-3.5 w-3.5' }),
h('span', { className: 'text-[#0B1E45]' }, selectedMeta.label)
),
h(
'div',
{ className: 'flex items-center gap-3' },
h(
'div',
{ className: 'h-11 w-11 rounded-xl bg-[#E8F4F7] flex items-center justify-center shrink-0' },
h(ChildIcon, { className: 'h-5 w-5 text-[#1E98B0]' })
),
h(
'div',
null,
h(
'h1',
{ className: 'text-2xl sm:text-3xl font-extrabold text-[#0B1E45] whitespace-nowrap' },
selectedMeta.label
),
h('p', { className: 'text-xs sm:text-sm text-slate-600 mt-0.5' }, selectedMeta.desc)
)
),
childTags.length > 0
? h(
'div',
{ className: 'flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-slate-100' },
...childTags.map((t) => {
const isSel = subTagFilter === t;
return h(
'button',
{
key: t,
type: 'button',
onClick: () => setSubTagFilter(t),
className:
'px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ' +
(isSel
? 'bg-[#0B1E45] text-white border-[#0B1E45]'
: 'bg-[#F4F8FA] text-[#0E3A47] border-slate-200 hover:border-[#1E98B0]')
},
t
);
})
)
: null,
renderModeBar()
)
),
h(
'div',
{ className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8' },
h(
'div',
{ className: 'grid grid-cols-1 md:grid-cols-2 gap-6' },
...childItems.map((item) => {
const hrefUrl =
item.url && item.url.startsWith('https://')
? item.url
: 'https://' + String(item.url || '').replace(new RegExp('^https?:\\\\/\\\\/', 'i'), '');
return h(
'article',
{
key: item.id,
className:
'bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between hover:border-[#1E98B0] hover:shadow-lg transition'
},
h(
'div',
null,
h(
'div',
{ className: 'flex items-center justify-between gap-2 mb-3' },
h(
'span',
{
className:
'text-xs font-bold px-3 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47]'
},
item.source
),
h(
'span',
{
className:
'text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#F4F8FA] text-[#4B56D2]'
},
item.tag
)
),
h(
'h2',
{ className: 'text-lg font-bold text-[#0B1E45] leading-snug mb-2' },
item.title
),
h('p', { className: 'text-sm text-slate-600 leading-relaxed mb-4' }, item.summary)
),
h(
'div',
{ className: 'pt-3 border-t border-slate-100 flex justify-end' },
h(
'a',
{
href: hrefUrl,
target: '_blank',
rel: 'noopener noreferrer',
className:
'inline-flex items-center gap-1.5 text-xs font-bold text-[#1E98B0] hover:text-[#0B1E45]'
},
'Open Resource',
h(ExternalLink, { className: 'h-3.5 w-3.5' })
)
)
);
})
),
renderFooterChip()
)
);
}
return h(
'div',
{ className: 'flex-1 flex flex-col bg-[#F4F8FA]' },
h(
'section',
{ className: 'bg-white border-b border-slate-200/90 pt-8 sm:pt-10' },
h(
'div',
{ className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8' },
h(
'div',
{
className:
'inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47] text-xs font-bold uppercase tracking-wider mb-3'
},
h(GraduationCap, { className: 'h-4 w-4 text-[#1E98B0]' }),
h('span', null, 'Biomedical Academy & Career Workbench')
),
h(
'h1',
{ className: 'text-2xl sm:text-4xl font-extrabold text-[#0B1E45] tracking-tight whitespace-nowrap' },
'Learning, Equipment & Career Hub'
),
h(
'p',
{ className: 'text-sm sm:text-base text-slate-600 mt-2 max-w-3xl' },
'University-grade curriculum tracks, free hospital medical equipment video/PPT/manual labs, tiered BME interview preparation, and career progression roadmaps.'
),
renderModeBar()
)
),
h(
'div',
{ className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-9 space-y-10' },
activeMode === 'equipment'
? h(EquipmentLabPanel)
: activeMode === 'interview'
? h(InterviewPrepPanel)
: activeMode === 'career'
? h(CareerRoadmapsPanel)
: h(
React.Fragment,
null,
h(
'div',
{ className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' },
...LEARNING_TRACKS.map((sub) => {
const SubIcon = TRACK_ICONS[sub.id] || BookOpen;
const count = allLearningItems.filter((i) => i.trackId === sub.id).length;
return h(
'button',
{
key: sub.id,
type: 'button',
onClick: () => {
setActiveTrackId(sub.id);
setSubTagFilter('All');
window.scrollTo({ top: 0, behavior: 'smooth' });
},
className:
'group text-left bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 hover:border-[#1E98B0] hover:shadow-xl transition-all duration-200 flex flex-col justify-between cursor-pointer'
},
h(
'div',
null,
h(
'div',
{ className: 'flex items-center justify-between mb-4' },
h(
'div',
{
className:
'h-12 w-12 rounded-xl bg-[#E8F4F7] group-hover:bg-[#1E98B0] flex items-center justify-center transition-colors'
},
h(SubIcon, {
className: 'h-6 w-6 text-[#1E98B0] group-hover:text-white transition-colors'
})
),
h(
'span',
{
className:
'text-xs font-extrabold px-3 py-1 rounded-full bg-[#F4F8FA] text-[#0B1E45]'
},
sub.num + ' · ' + count + ' Items'
)
),
h(
'h2',
{
className:
'text-lg sm:text-xl font-bold text-[#0B1E45] group-hover:text-[#1E98B0] transition-colors mb-2'
},
sub.label
),
h('p', { className: 'text-sm text-slate-600 leading-relaxed mb-5' }, sub.desc)
),
h(
'div',
{
className:
'pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#1E98B0]'
},
h('span', null, 'Explore ' + sub.label),
h(ArrowRight, {
className: 'h-4 w-4 group-hover:translate-x-1 transition-transform'
})
)
);
})
),
h(LearningFeedPanel)
),
renderFooterChip()
)
);
}