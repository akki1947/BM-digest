'use client';

import React, { useState } from 'react';
import { Wrench, Calculator, ClipboardCheck, BookOpen, ArrowLeft } from 'lucide-react';
import CalculatorsPanel from '@/components/tools/CalculatorsPanel';
import { TemplatesPanel, ReferenceTablesPanel } from '@/components/tools/TemplatesAndRefsPanel';

const h = React.createElement;

const TABS = [
  { id: 'calculators', label: '9 BME & HTM Calculators', icon: Calculator },
  { id: 'templates', label: '4 Clinical Templates', icon: ClipboardCheck },
  { id: 'reference', label: '7 Quick Reference Tables', icon: BookOpen }
];

export default function ToolsView({ onBackHome }) {
  const [activeTab, setActiveTab] = useState('calculators');

  return h(
    'div',
    { className: 'flex-1 flex flex-col bg-[#F4F8FA]' },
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
              'inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1E98B0] mb-1.5'
          },
          h(Wrench, { className: 'h-3.5 w-3.5' }),
          h('span', null, 'Clinical & R&D Engineering Workbench')
        ),
        h(
          'h1',
          { className: 'text-2xl sm:text-3xl font-extrabold text-[#0B1E45] tracking-tight' },
          'Biomedical Tools & Utilities'
        ),
        h(
          'p',
          { className: 'text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl' },
'Client-side IEC 60601 electrical safety checkers, medical gas & battery estimators, ultrasound/biosignal designers, and standardized HTM protocols.'
),
h(
'div',
{ className: 'flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-slate-100' },
...TABS.map((t) => {
const isSel = activeTab === t.id;
const TabIcon = t.icon;
return h(
'button',
{
key: t.id,
type: 'button',
onClick: () => setActiveTab(t.id),
className:
'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition cursor-pointer ' +
(isSel
? 'bg-[#0B1E45] text-white border-[#0B1E45] shadow-xs'
: 'bg-[#F4F8FA] text-[#0E3A47] border-slate-200 hover:border-[#1E98B0] hover:bg-white')
},
h(TabIcon, { className: 'h-4 w-4 ' + (isSel ? 'text-[#4FD1E8]' : 'text-[#1E98B0]') }),
h('span', null, t.label)
);
})
)
)
),
h(
'div',
{ className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8' },
activeTab === 'calculators'
? h(CalculatorsPanel)
: activeTab === 'templates'
? h(TemplatesPanel)
: h(ReferenceTablesPanel),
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