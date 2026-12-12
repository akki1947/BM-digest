'use client';
import React from 'react';
import {
Globe,
ShieldCheck,
FileCheck2,
Award,
AlertTriangle,
ArrowLeft
} from 'lucide-react';
const h = React.createElement;
const POLICY_SECTIONS = [
{
id: 'aggregation-policy',
title: '1. Content Discovery & Aggregation Policy',
icon: Globe,
accent: 'text-[#1E98B0]',
bg: 'bg-[#E8F4F7]',
body: 'Biomedical Intel operates strictly as an independent global content discovery, indexing, and aggregation platform. We collect publicly accessible metadata, headlines, and concise editorial summaries from verified regulatory agencies, open-access scientific repositories, and professional engineering societies, routing every reader directly to the original primary source.'
},
{
id: 'copyright-declaration',
title: '2. Copyright & Intellectual Property Declaration',
icon: FileCheck2,
accent: 'text-[#4B56D2]',
bg: 'bg-indigo-50',
body: 'We respect global copyright laws and publisher ownership. Full-text copyrighted articles, proprietary ISO/IEC standards, OEM service manuals, and restricted clinical documents are never hosted, mirrored, or reproduced on Biomedical Intel. All trademarks, institutional names, and publications remain the sole property of their respective authors and organizations.'
},
{
id: 'editorial-independence',
title: '3. Editorial Independence & Zero-Cost Access',
icon: Award,
accent: 'text-[#1E98B0]',
bg: 'bg-[#E8F4F7]',
body: 'Biomedical Intel is built as a zero-cost public knowledge resource dedicated exclusively to Biomedical Engineers, Clinical Engineers, Healthcare Technology Management (HTM) specialists, Medical Device R&D engineers, and Researchers. Resource inclusion is governed solely by engineering relevance, technical credibility, and open accessibility—never paid placement.'
},
{
id: 'technical-disclaimer',
title: '4. Clinical & Engineering Reference Disclaimer',
icon: AlertTriangle,
accent: 'text-amber-600',
bg: 'bg-amber-50',
body: 'All regulatory notices, recall alerts, troubleshooting references, and technical directories indexed on this platform are provided for informational and educational discovery only. Clinical and biomedical engineers must always consult official OEM service documentation, hospital standard operating procedures (SOPs), and applicable national medical device regulations before performing equipment maintenance or clinical interventions.'
}
];
export default function PolicyView({ onBackHome }) {
return h(
'div',
{ className: 'flex-1 flex flex-col bg-[#F4F8FA]' },
h(
'section',
{ className: 'bg-white border-b border-slate-200/90 py-8 sm:py-10' },
h(
'div',
{ className: 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8' },
h(
'div',
{
className:
'inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47] text-xs font-bold uppercase tracking-wider mb-3'
},
h(ShieldCheck, { className: 'h-4 w-4 text-[#1E98B0]' }),
h('span', null, 'Governance & Transparency')
),
h(
'h1',
{ className: 'text-2xl sm:text-4xl font-extrabold text-[#0B1E45] tracking-tight' },
'Editorial Policy & Copyright Declaration'
),
h(
'p',
{ className: 'text-sm sm:text-base text-slate-600 mt-2.5 max-w-3xl leading-relaxed' },
'Our formal commitment to intellectual property compliance, open-access discovery, and independent service to the international biomedical engineering profession.'
)
)
),
h(
'div',
{ className: 'max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-9' },
h(
'div',
{ className: 'grid grid-cols-1 md:grid-cols-2 gap-6' },
...POLICY_SECTIONS.map((sec) => {
const SecIcon = sec.icon;
return h(
'section',
{
key: sec.id,
className:
'bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 shadow-2xs flex flex-col justify-between'
},
h(
'div',
null,
h(
'div',
{
className:
'h-11 w-11 rounded-xl ' + sec.bg + ' flex items-center justify-center mb-4'
},
h(SecIcon, { className: 'h-5 w-5 ' + sec.accent })
),
h(
'h2',
{ className: 'text-base sm:text-lg font-bold text-[#0B1E45] mb-2.5' },
sec.title
),
h('p', { className: 'text-sm text-slate-600 leading-relaxed' }, sec.body)
)
);
})
),
h(
'div',
{
className:
'mt-8 bg-[#0B1E45] text-white rounded-2xl p-6 sm:p-8 border border-[#1E98B0]/30 shadow-lg'
},
h(
'div',
{ className: 'flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4' },
h(
'div',
{ className: 'flex items-center gap-2.5' },
h(ShieldCheck, { className: 'h-5 w-5 text-[#4FD1E8] shrink-0' }),
h(
'h3',
{ className: 'text-base sm:text-lg font-extrabold tracking-tight' },
'Official Platform Declaration'
)
),
h(
'span',
{
className:
'inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#1E98B0]/20 text-[#5CE1E6] border border-[#1E98B0]/40 self-start sm:self-auto'
},
'Effective 2026 • Global Edition'
)
),
h(
'p',
{ className: 'text-xs sm:text-sm text-slate-200 leading-relaxed' },
'Biomedical Intel declares that it operates solely as a non-commercial, open-access information index for healthcare technology professionals worldwide. If any publisher, standards body, or rights holder requests modification or removal of a specific indexed reference or metadata link, it will be honored promptly upon verification.'
)
),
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