'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  X,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Award,
  RotateCcw
} from 'lucide-react';
import INTERVIEW_BANK from '@/data/interviewPrep.json';

const h = React.createElement;
const STORAGE_KEY = 'biomedical_intel_mastered_iq_v1';

const LEVELS = [
  { id: 'All', label: 'All Experience Levels' },
  { id: 'Fresher', label: 'Fresher / Graduate BMET' },
  { id: 'Intermediate', label: 'Intermediate / Clinical & R&D' },
  { id: 'Senior', label: 'Senior / Lead & Regulatory' }
];

function getLevelBadge(level) {
  if (level === 'Fresher') {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (level === 'Intermediate') {
    return 'bg-[#E8F4F7] text-[#0E3A47] border-[#1E98B0]/30';
  }
  return 'bg-indigo-50 text-[#4B56D2] border-indigo-200';
}

export default function InterviewPrepPanel() {
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [selectedDomain, setSelectedDomain] = useState('All');
  const [query, setQuery] = useState('');
  const [revealedIds, setRevealedIds] = useState({});
  const [masteredIds, setMasteredIds] = useState({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') setMasteredIds(parsed);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const toggleMastered = (id) => {
    setMasteredIds((prev) => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
      } else {
        next[id] = true;
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  };

  const toggleReveal = (id) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const domains = useMemo(() => {
    const base =
      selectedLevel === 'All'
        ? INTERVIEW_BANK
        : INTERVIEW_BANK.filter((q) => q.level === selectedLevel);
    const unique = Array.from(new Set(base.map((q) => q.domain)));
    return ['All', ...unique];
  }, [selectedLevel]);

  const filteredQuestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INTERVIEW_BANK.filter((item) => {
      if (selectedLevel !== 'All' && item.level !== selectedLevel) return false;
      if (selectedDomain !== 'All' && item.domain !== selectedDomain) return false;
      if (!q) return true;
      const blob = [
        item.question,
        item.roleTarget,
        item.domain,
        item.modelAnswer,
        ...(item.keyPoints || [])
      ]
        .join(' ')
        .toLowerCase();
      return blob.includes(q);
    });
  }, [selectedLevel, selectedDomain, query]);

  const masteredCount = useMemo(
    () => INTERVIEW_BANK.filter((item) => Boolean(masteredIds[item.id])).length,
    [masteredIds]
  );

  const revealAllVisible = () => {
    const next = { ...revealedIds };
    const allOpen = filteredQuestions.every((q) => next[q.id]);
    for (const q of filteredQuestions) {
      next[q.id] = !allOpen;
    }
    setRevealedIds(next);
  };

  return h(
    'div',
    { className: 'space-y-6' },

    // Header & Filter Workbench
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
            'Biomedical Engineering Interview Prep Studio'
          ),
          h(
            'p',
            { className: 'text-xs sm:text-sm text-slate-600 mt-0.5' },
            'Tiered hospital, R&D, and regulatory technical scenarios for Fresher, Intermediate, and Senior engineers.'
          )
        ),
        h(
          'div',
          { className: 'flex flex-wrap items-center gap-2.5' },
          h(
            'div',
            {
              className:
                'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F4F7] text-[#0E3A47] text-xs font-bold'
            },
            h(Award, { className: 'h-4 w-4 text-[#1E98B0]' }),
            h('span', null, `Mastered: ${masteredCount} / ${INTERVIEW_BANK.length}`)
          ),
          masteredCount > 0
            ? h(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    setMasteredIds({});
                    try {
                      window.localStorage.removeItem(STORAGE_KEY);
                    } catch {
                      // Ignore
                    }
                  },
                  className:
                    'inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-600 hover:text-[#0B1E45] hover:border-slate-300 cursor-pointer'
                },
                h(RotateCcw, { className: 'h-3.5 w-3.5' }),
                h('span', null, 'Reset')
              )
            : null
        )
      ),

      // Seniority Level Tabs + Search Input
      h(
        'div',
        { className: 'flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-slate-100' },
        h(
          'div',
          { className: 'flex flex-wrap items-center gap-2' },
          ...LEVELS.map((lvl) => {
            const isSel = selectedLevel === lvl.id;
            return h(
              'button',
              {
                key: lvl.id,
                type: 'button',
                onClick: () => {
                  setSelectedLevel(lvl.id);
                  setSelectedDomain('All');
                },
                className:
                  'px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ' +
                  (isSel
                    ? 'bg-[#0B1E45] text-white border-[#0B1E45]'
                    : 'bg-[#F4F8FA] text-[#0E3A47] border-slate-200 hover:border-[#1E98B0]')
              },
              lvl.label
            );
          })
        ),
        h(
          'div',
          { className: 'relative w-full md:w-72 shrink-0' },
          h(Search, {
            className: 'absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none'
          }),
          h('input', {
            type: 'text',
            value: query,
            onChange: (e) => setQuery(e.target.value),
            placeholder: 'Search IEC 60601, CMRR, DICOM...',
            className:
              'w-full pl-9 pr-9 py-2 bg-[#F4F8FA] border border-slate-200 rounded-xl text-xs sm:text-sm text-[#0B1E45] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E98B0]'
          }),
          query
            ? h(
                'button',
                {
                  type: 'button',
                  onClick: () => setQuery(''),
                  'aria-label': 'Clear search',
                  className: 'absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1E45] cursor-pointer'
                },
                h(X, { className: 'h-4 w-4' })
              )
            : null
        )
      ),

      // Domain Sub-filters & Expand All Toggle
      h(
        'div',
        { className: 'flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100' },
        h(
          'div',
          { className: 'flex flex-wrap items-center gap-1.5' },
          ...domains.map((dom) => {
            const isSel = selectedDomain === dom;
            return h(
              'button',
              {
                key: dom,
                type: 'button',
                onClick: () => setSelectedDomain(dom),
                className:
                  'px-3 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ' +
                  (isSel
                    ? 'bg-[#1E98B0] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70')
              },
              dom
            );
          })
        ),
        filteredQuestions.length > 0
          ? h(
              'button',
              {
                type: 'button',
                onClick: revealAllVisible,
                className: 'text-xs font-bold text-[#1E98B0] hover:text-[#0B1E45] cursor-pointer'
              },
              filteredQuestions.every((q) => revealedIds[q.id])
                ? 'Collapse All Answers'
                : 'Expand All Model Answers'
            )
          : null
      )
    ),

    // Question Cards
    filteredQuestions.length === 0
      ? h(
          'div',
          { className: 'bg-white border border-slate-200/90 rounded-2xl p-8 text-center text-sm text-slate-600' },
          'No interview questions matched your current filter. Try clearing search or selecting All Experience Levels.'
        )
      : h(
          'div',
          { className: 'space-y-4' },
          ...filteredQuestions.map((item) => {
            const isOpen = Boolean(revealedIds[item.id]);
            const isMastered = Boolean(masteredIds[item.id]);

            return h(
              'article',
              {
                key: item.id,
                className:
                  'bg-white border rounded-2xl p-5 sm:p-6 transition ' +
                  (isMastered ? 'border-emerald-300/90' : 'border-slate-200/90 hover:border-[#1E98B0]')
              },

              // Meta Badges Row
              h(
                'div',
                { className: 'flex flex-wrap items-center justify-between gap-2 mb-3' },
h(
'div',
{ className: 'flex flex-wrap items-center gap-2' },
h(
'span',
{
className:
'text-xs font-bold px-3 py-0.5 rounded-full border ' + getLevelBadge(item.level)
},
item.level
),
h(
'span',
{ className: 'text-xs font-semibold text-slate-500' },
item.roleTarget
),
h(
'span',
{ className: 'text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#F4F8FA] text-[#0E3A47]' },
item.domain
)
),
h(
'button',
{
type: 'button',
onClick: () => toggleMastered(item.id),
className:
'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ' +
(isMastered
? 'bg-emerald-50 text-emerald-700 border-emerald-300'
: 'bg-white text-slate-500 border-slate-200 hover:border-[#1E98B0] hover:text-[#0B1E45]')
},
h(CheckCircle2, { className: 'h-3.5 w-3.5' }),
h('span', null, isMastered ? 'Mastered' : 'Mark Mastered')
)
),
// Question Prompt
h(
'h3',
{ className: 'text-base sm:text-lg font-bold text-[#0B1E45] leading-snug mb-4' },
item.question
),
// Toggle Answer Button
h(
'button',
{
type: 'button',
onClick: () => toggleReveal(item.id),
className:
'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ' +
(isOpen
? 'bg-[#0B1E45] text-white'
: 'bg-[#E8F4F7] text-[#0E3A47] hover:bg-[#1E98B0] hover:text-white')
},
isOpen ? h(EyeOff, { className: 'h-4 w-4' }) : h(Eye, { className: 'h-4 w-4' }),
h('span', null, isOpen ? 'Hide Engineering Breakdown' : 'Reveal Model Answer & Rubric')
),
// Expanded Model Answer + Rubric + Red Flags
isOpen
? h(
'div',
{ className: 'mt-5 pt-5 border-t border-slate-100 space-y-4' },
h(
'div',
{ className: 'bg-[#F4F8FA] border border-slate-200/80 rounded-xl p-4' },
h(
'div',
{ className: 'flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1E45] mb-1.5' },
h(Sparkles, { className: 'h-3.5 w-3.5 text-[#1E98B0]' }),
h('span', null, 'Model Engineering Answer')
),
h(
'p',
{ className: 'text-sm text-slate-700 leading-relaxed' },
item.modelAnswer
)
),
h(
'div',
{ className: 'grid grid-cols-1 md:grid-cols-2 gap-4' },
h(
'div',
{ className: 'rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4' },
h(
'div',
{ className: 'text-xs font-extrabold uppercase tracking-wider text-emerald-900 mb-2' },
'Interviewer Rubric Key Points'
),
h(
'ul',
{ className: 'space-y-2' },
...(item.keyPoints || []).map((pt, idx) =>
h(
'li',
{ key: idx, className: 'flex items-start gap-2 text-xs sm:text-sm text-slate-700' },
h(CheckCircle2, { className: 'h-4 w-4 text-emerald-600 shrink-0 mt-0.5' }),
h('span', null, pt)
)
)
)
),
h(
'div',
{ className: 'rounded-xl border border-rose-200/80 bg-rose-50/40 p-4' },
h(
'div',
{ className: 'text-xs font-extrabold uppercase tracking-wider text-rose-900 mb-2' },
'Common Red-Flag Mistakes'
),
h(
'ul',
{ className: 'space-y-2' },
...(item.redFlags || []).map((rf, idx) =>
h(
'li',
{ key: idx, className: 'flex items-start gap-2 text-xs sm:text-sm text-slate-700' },
h(AlertTriangle, { className: 'h-4 w-4 text-rose-600 shrink-0 mt-0.5' }),
h('span', null, rf)
)
)
)
)
)
)
: null
);
})
)
);
}