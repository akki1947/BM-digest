'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  Wrench,
  ShieldAlert,
  CheckCircle2,
  ExternalLink,
  FileText,
  PlayCircle,
  BookOpen,
  Layers
} from 'lucide-react';
import { EQUIPMENT_LIBRARY } from '@/data/learningAcademyData';

const h = React.createElement;

export default function EquipmentKnowledgePanel() {
  const [selectedDept, setSelectedDept] = useState('All');
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState(EQUIPMENT_LIBRARY[0].id);

  const departments = useMemo(() => {
    const depts = Array.from(new Set(EQUIPMENT_LIBRARY.map((e) => e.department)));
    return ['All', ...depts];
  }, []);

  const filteredEquipment = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EQUIPMENT_LIBRARY.filter((eq) => {
      const deptOk = selectedDept === 'All' || eq.department === selectedDept;
      if (!deptOk) return false;
      if (!q) return true;
      return (
        eq.name.toLowerCase().includes(q) ||
        eq.department.toLowerCase().includes(q) ||
        eq.principle.toLowerCase().includes(q) ||
        eq.commonFaults.toLowerCase().includes(q)
      );
    });
  }, [selectedDept, query]);

  const activeEquip = useMemo(() => {
    return (
      filteredEquipment.find((e) => e.id === activeId) ||
      filteredEquipment[0] ||
      EQUIPMENT_LIBRARY[0]
    );
  }, [filteredEquipment, activeId]);

  const getResourceIcon = (type) => {
    const t = String(type || '').toLowerCase();
    if (t.includes('video') || t.includes('lecture')) return PlayCircle;
    if (t.includes('manual') || t.includes('note') || t.includes('guide')) return FileText;
    return BookOpen;
  };

  return h(
    'div',
    { className: 'space-y-6' },
    // Filter & Search Bar
    h(
      'div',
      {
        className:
          'bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4'
      },
      h(
        'div',
        { className: 'flex flex-wrap items-center gap-2' },
        ...departments.map((dept) => {
          const isSel = selectedDept === dept;
          return h(
            'button',
            {
              key: dept,
              type: 'button',
              onClick: () => setSelectedDept(dept),
              className:
                'px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ' +
                (isSel
                  ? 'bg-[#0B1E45] text-white border-[#0B1E45]'
                  : 'bg-[#F4F8FA] text-[#0E3A47] border-slate-200 hover:border-[#1E98B0]')
            },
            dept
          );
        })
      ),
      h(
        'div',
        { className: 'relative w-full lg:w-80 shrink-0' },
        h(Search, {
          className: 'h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none'
        }),
        h('input', {
          type: 'text',
          value: query,
          onChange: (e) => setQuery(e.target.value),
          placeholder: 'Search ventilator, ECG, ESU, ultrasound...',
          className:
            'w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-[#F4F8FA] text-xs sm:text-sm text-[#0B1E45] focus:outline-none focus:border-[#1E98B0] focus:bg-white'
        })
      )
    ),

    // Master-Detail Workbench
    filteredEquipment.length === 0
      ? h(
          'div',
          {
            className:
              'bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-600'
          },
          'No medical equipment matched your filter. Reset the search query or department filter.'
        )
      : h(
          'div',
          { className: 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start' },
          // Left Fleet Selector
          h(
            'div',
            { className: 'lg:col-span-4 space-y-2.5' },
            ...filteredEquipment.map((eq) => {
              const isCurrent = activeEquip && activeEquip.id === eq.id;
              return h(
                'button',
                {
                  key: eq.id,
                  type: 'button',
                  onClick: () => setActiveId(eq.id),
                  className:
                    'w-full text-left rounded-2xl p-4 border transition-all cursor-pointer ' +
                    (isCurrent
                      ? 'bg-[#0B1E45] text-white border-[#0B1E45] shadow-md'
                      : 'bg-white text-[#0B1E45] border-slate-200/90 hover:border-[#1E98B0]')
                },
                h(
                  'div',
                  { className: 'flex items-center justify-between gap-2 mb-1' },
                  h(
                    'span',
                    {
                      className:
                        'text-[11px] font-bold uppercase tracking-wider ' +
                        (isCurrent ? 'text-[#4FD1E8]' : 'text-[#1E98B0]')
                    },
                    eq.department
                  ),
                  h(
                    'span',
                    {
                      className:
                        'text-[10px] font-semibold px-2 py-0.5 rounded-full ' +
                        (isCurrent ? 'bg-white/10 text-slate-200' : 'bg-[#F4F8FA] text-slate-600')
                    },
                    eq.resources.length + ' Free Resources'
                  )
                ),
                h('div', { className: 'text-sm sm:text-base font-bold leading-snug' }, eq.name)
              );
            })
          ),

          // Right Technical & Free Training Dossier
          h(
            'div',
            {
              className:
                'lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 space-y-6 shadow-xs'
            },
            h(
              'div',
              { className: 'border-b border-slate-100 pb-4' },
              h(
                'div',
                { className: 'flex flex-wrap items-center gap-2 mb-2' },
                h(
                  'span',
                  {
                    className:
                      'text-xs font-bold px-3 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47]'
                  },
                  activeEquip.department
                ),
                h(
                  'span',
                  {
                    className:
                      'text-xs font-semibold px-3 py-1 rounded-full bg-[#F4F8FA] text-[#4B56D2] border border-slate-200/80'
                  },
                  activeEquip.riskClass
                )
              ),
              h(
                'h2',
                { className: 'text-xl sm:text-2xl font-extrabold text-[#0B1E45]' },
                activeEquip.name
              )
            ),

            // Working Principle
            h(
              'div',
              { className: 'space-y-1.5' },
              h(
                'div',
                { className: 'flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1E98B0]' },
                h(Layers, { className: 'h-4 w-4' }),
                h('span', null, 'Engineering Working Principle')
              ),
              h('p', { className: 'text-sm text-slate-700 leading-relaxed' }, activeEquip.principle)
            ),

            // Critical Calibration Parameters
            h(
              'div',
              { className: 'bg-[#F4F8FA] border border-slate-200/80 rounded-xl p-4 space-y-1' },
              h(
                'div',
                { className: 'flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0B1E45]' },
                h(Wrench, { className: 'h-4 w-4 text-[#1E98B0]' }),
                h('span', null, 'Key Calibration & Test Analyzer Parameters')
              ),
              h('p', { className: 'text-xs sm:text-sm text-slate-700 leading-relaxed' }, activeEquip.criticalParams)
            ),

            // Preventive Maintenance Checklist
            h(
              'div',
              { className: 'space-y-2.5' },
              h(
                'div',
                { className: 'flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0B1E45]' },
                h(CheckCircle2, { className: 'h-4 w-4 text-emerald-600' }),
                h('span', null, 'Preventive Maintenance & IEC 62353 Checklist')
              ),
              h(
                'ul',
                { className: 'space-y-2' },
                ...activeEquip.pmChecklist.map((step, idx) =>
                  h(
                    'li',
                    {
                      key: idx,
                      className: 'flex items-start gap-2.5 text-xs sm:text-sm text-slate-700'
                    },
                    h(
                      'span',
                      {
                        className:
                          'h-5 w-5 rounded-full bg-[#E8F4F7] text-[#0B1E45] font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5'
                      },
                      String(idx + 1)
                    ),
                    h('span', null, step)
                  )
                )
              )
            ),

            // Common Field Faults
            h(
              'div',
              { className: 'bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 space-y-1' },
              h(
                'div',
{ className: 'flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-900' },
h(ShieldAlert, { className: 'h-4 w-4 text-amber-600' }),
h('span', null, 'Common Hospital Field Faults')
),
h('p', { className: 'text-xs sm:text-sm text-amber-950/90 leading-relaxed' }, activeEquip.commonFaults)
),
// Free Video, PPT & Service Manual Resources
h(
'div',
{ className: 'pt-2 border-t border-slate-100 space-y-3' },
h(
'div',
{ className: 'text-xs font-extrabold uppercase tracking-wider text-[#0B1E45]' },
'Free Video Lectures, Slide Decks & Service Manuals'
),
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-3 gap-3' },
...activeEquip.resources.map((res, idx) => {
const ResIcon = getResourceIcon(res.type);
return h(
'a',
{
key: idx,
href: res.url,
target: '_blank',
rel: 'noopener noreferrer',
className:
'group border border-slate-200/90 rounded-xl p-3.5 bg-[#F4F8FA]/60 hover:bg-white hover:border-[#1E98B0] hover:shadow-md transition flex flex-col justify-between'
},
h(
'div',
null,
h(
'div',
{ className: 'flex items-center justify-between gap-1.5 mb-2' },
h(ResIcon, { className: 'h-4 w-4 text-[#1E98B0]' }),
h(
'span',
{
className:
'text-[10px] font-bold px-2 py-0.5 rounded bg-white text-[#4B56D2] border border-slate-200/70'
},
res.type
)
),
h(
'div',
{
className:
'text-xs font-bold text-[#0B1E45] group-hover:text-[#1E98B0] leading-snug mb-1'
},
res.title
),
h('div', { className: 'text-[11px] text-slate-500' }, res.provider)
),
h(
'div',
{
className:
'mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-end gap-1 text-[11px] font-bold text-[#1E98B0]'
},
h('span', null, 'Open Free Resource'),
h(ExternalLink, { className: 'h-3 w-3' })
)
);
})
)
)
)
)
);
}