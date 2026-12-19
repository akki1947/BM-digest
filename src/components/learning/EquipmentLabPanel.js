'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  X,
  PlayCircle,
  Presentation,
  FileText,
  ExternalLink,
  ShieldCheck,
  Gauge,
  CheckCircle2,
  Cpu
} from 'lucide-react';
import EQUIPMENT_FLEET from '@/data/equipmentLab.json';

const h = React.createElement;

function getResourceBadge(type) {
  if (type === 'Video') {
    return {
      icon: PlayCircle,
      chip: 'bg-rose-50 text-rose-700 border-rose-200',
      btn: 'bg-[#0B1E45] text-white hover:bg-[#1E98B0]'
    };
  }
  if (type === 'PPT / Slides') {
    return {
      icon: Presentation,
      chip: 'bg-indigo-50 text-[#4B56D2] border-indigo-200',
      btn: 'bg-[#E8F4F7] text-[#0B1E45] hover:bg-[#1E98B0] hover:text-white'
    };
  }
  return {
    icon: FileText,
    chip: 'bg-teal-50 text-[#0E3A47] border-teal-200',
    btn: 'bg-[#F4F8FA] text-[#0B1E45] border border-slate-200 hover:border-[#1E98B0]'
  };
}

export default function EquipmentLabPanel() {
  const [selectedDept, setSelectedDept] = useState('All');
  const [query, setQuery] = useState('');
  const [activeEquipId, setActiveEquipId] = useState(EQUIPMENT_FLEET[0]?.id || 'eq-defib');

  const departments = useMemo(() => {
    const unique = Array.from(new Set(EQUIPMENT_FLEET.map((item) => item.department)));
    return ['All', ...unique];
  }, []);

  const filteredEquipment = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EQUIPMENT_FLEET.filter((item) => {
      if (selectedDept !== 'All' && item.department !== selectedDept) return false;
      if (!q) return true;
      const blob = [
        item.name,
        item.department,
        item.standard,
        item.analyzer,
        item.principle,
        ...(item.pmChecks || [])
      ]
        .join(' ')
        .toLowerCase();
      return blob.includes(q);
    });
  }, [selectedDept, query]);

  const activeDevice = useMemo(() => {
    const found = filteredEquipment.find((d) => d.id === activeEquipId);
    return found || filteredEquipment[0] || null;
  }, [filteredEquipment, activeEquipId]);

  return h(
    'div',
    { className: 'space-y-6' },

    // Filter & Search Control Bar
    h(
      'div',
      { className: 'bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4' },
      h(
        'div',
        { className: 'flex flex-col md:flex-row md:items-center justify-between gap-3' },
        h(
          'div',
          null,
          h(
            'h2',
            { className: 'text-lg sm:text-xl font-extrabold text-[#0B1E45]' },
            'Hospital Medical Equipment Training Lab'
          ),
          h(
            'p',
            { className: 'text-xs sm:text-sm text-slate-600 mt-0.5' },
            'Core clinical fleet principles, IEC 60601 / 62353 preventive maintenance checks, and free video, PPT slide & service manual libraries.'
          )
        ),
        h(
          'div',
          { className: 'relative w-full md:w-80 shrink-0' },
          h(Search, {
            className: 'absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none'
          }),
          h('input', {
            type: 'text',
            value: query,
            onChange: (e) => setQuery(e.target.value),
            placeholder: 'Search ventilator, IEC 60601, Fluke...',
            className:
              'w-full pl-9 pr-9 py-2 bg-[#F4F8FA] border border-slate-200 rounded-xl text-xs sm:text-sm text-[#0B1E45] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E98B0]'
          }),
          query
            ? h(
                'button',
                {
                  type: 'button',
                  onClick: () => setQuery(''),
                  'aria-label': 'Clear equipment search',
                  className: 'absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1E45] cursor-pointer'
                },
                h(X, { className: 'h-4 w-4' })
              )
            : null
        )
      ),
      h(
        'div',
        { className: 'flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100' },
        ...departments.map((dept) => {
          const isSelected = selectedDept === dept;
          return h(
            'button',
            {
              key: dept,
              type: 'button',
              onClick: () => setSelectedDept(dept),
              className:
                'px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ' +
                (isSelected
                  ? 'bg-[#0B1E45] text-white border-[#0B1E45]'
                  : 'bg-[#F4F8FA] text-[#0E3A47] border-slate-200 hover:border-[#1E98B0]')
            },
            dept
          );
        })
      )
    ),

    // Master-Detail Grid: Left Device Selector + Right Engineering & Training Workbench
    filteredEquipment.length === 0
      ? h(
          'div',
          { className: 'bg-white border border-slate-200/90 rounded-2xl p-8 text-center text-sm text-slate-600' },
          'No medical equipment matched your filter. Try clearing the search query or selecting All departments.'
        )
      : h(
          'div',
          { className: 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start' },

          // Left Selector Column (4 cols)
          h(
            'div',
            { className: 'lg:col-span-4 space-y-2.5' },
            ...filteredEquipment.map((device) => {
              const isSelected = activeDevice && activeDevice.id === device.id;
              return h(
                'button',
                {
                  key: device.id,
                  type: 'button',
                  onClick: () => setActiveEquipId(device.id),
                  className:
                    'w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ' +
                    (isSelected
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
                        (isSelected ? 'text-[#4FD1E8]' : 'text-[#1E98B0]')
                    },
                    device.department
                  ),
                  h(
                    'span',
                    {
                      className:
                        'text-[11px] font-mono px-2 py-0.5 rounded ' +
                        (isSelected ? 'bg-white/10 text-slate-200' : 'bg-[#F4F8FA] text-slate-600')
                    },
                    device.standard.split('/')[0].trim()
                  )
                ),
                h(
                  'div',
                  { className: 'text-sm sm:text-base font-bold leading-snug' },
                  device.name
                )
              );
            })
          ),

          // Right Workbench Column (8 cols)
          activeDevice
            ? h(
                'article',
                { className: 'lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 space-y-6' },

                // Header Badges & Title
                h(
                  'div',
                  { className: 'border-b border-slate-100 pb-5' },
                  h(
                    'div',
                    { className: 'flex flex-wrap items-center gap-2 mb-2.5' },
                    h(
                      'span',
                      { className: 'inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47]' },
                      h(ShieldCheck, { className: 'h-3.5 w-3.5 text-[#1E98B0]' }),
                      activeDevice.standard
                    ),
                    h(
                      'span',
                      { className: 'text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80' },
                      activeDevice.riskClass
                    )
                  ),
                  h(
                    'h3',
                    { className: 'text-xl sm:text-2xl font-extrabold text-[#0B1E45]' },
                    activeDevice.name
                  ),
                  h(
                    'div',
{ className: 'mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600' },
h(Gauge, { className: 'h-4 w-4 text-[#1E98B0] shrink-0' }),
h('span', null, 'Required QA / Calibration Analyzer: ' + activeDevice.analyzer)
)
),
// Engineering Working Principle
h(
'div',
{ className: 'bg-[#F4F8FA] border border-slate-200/80 rounded-xl p-4' },
h(
'div',
{ className: 'flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0B1E45] mb-1.5' },
h(Cpu, { className: 'h-4 w-4 text-[#1E98B0]' }),
h('span', null, 'Biomedical Engineering Principle')
),
h(
'p',
{ className: 'text-sm text-slate-700 leading-relaxed' },
activeDevice.principle
)
),
// Preventive Maintenance & Electrical Safety Checklist
h(
'div',
null,
h(
'h4',
{ className: 'text-xs font-extrabold uppercase tracking-wider text-[#0B1E45] mb-3' },
'Preventive Maintenance & Calibration Protocol'
),
h(
'ul',
{ className: 'space-y-2.5' },
...(activeDevice.pmChecks || []).map((check, idx) =>
h(
'li',
{ key: idx, className: 'flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed' },
h(CheckCircle2, { className: 'h-4 w-4 text-[#1E98B0] shrink-0 mt-0.5' }),
h('span', null, check)
)
)
)
),
// Free Video, PPT / Slides & Service Manual Resources
h(
'div',
{ className: 'pt-5 border-t border-slate-100' },
h(
'h4',
{ className: 'text-xs font-extrabold uppercase tracking-wider text-[#0B1E45] mb-3' },
'Free Training Resources (Video, Lecture Slides & Service Manuals)'
),
h(
'div',
{ className: 'grid grid-cols-1 md:grid-cols-3 gap-3.5' },
...(activeDevice.resources || []).map((res, rIdx) => {
const style = getResourceBadge(res.type);
const ResIcon = style.icon;
return h(
'a',
{
key: rIdx,
href: res.url,
target: '_blank',
rel: 'noopener noreferrer',
className:
'group rounded-xl border border-slate-200/90 p-4 flex flex-col justify-between hover:border-[#1E98B0] hover:shadow-md transition'
},
h(
'div',
null,
h(
'span',
{
className:
'inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-md border mb-2.5 ' +
style.chip
},
h(ResIcon, { className: 'h-3.5 w-3.5' }),
res.type
),
h(
'div',
{ className: 'text-xs sm:text-sm font-bold text-[#0B1E45] group-hover:text-[#1E98B0] leading-snug mb-3' },
res.title
)
),
h(
'div',
{ className: 'inline-flex items-center gap-1 text-xs font-bold text-[#1E98B0]' },
h('span', null, 'Open Free Resource'),
h(ExternalLink, { className: 'h-3.5 w-3.5' })
)
);
})
)
)
)
: null
)
);
}