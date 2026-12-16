'use client';

import React, { useState, useMemo } from 'react';
import Fuse from 'fuse.js';
import {
  Search,
  X,
  Layers,
  Scan,
  Activity,
  Bone,
  BrainCircuit,
  Cpu,
  Network,
  ClipboardCheck,
  ShieldCheck,
  ExternalLink,
  ArrowLeft,
  LayoutGrid,
  Table2,
  Terminal
} from 'lucide-react';

const h = React.createElement;

const SOFTWARE_DOMAINS = [
  { id: 'All', label: 'All', icon: Layers },
  { id: 'Medical Imaging & DICOM', label: 'Imaging & DICOM', icon: Scan },
  { id: 'Biosignal & Electrophysiology', label: 'Biosignals', icon: Activity },
  { id: 'Biomechanics & Simulation', label: 'Biomechanics', icon: Bone },
  { id: 'Clinical AI & Radiomics', label: 'Clinical AI', icon: BrainCircuit },
  { id: 'Medical Hardware & CAD', label: 'Hardware & CAD', icon: Cpu },
  { id: 'Hospital IT & Interoperability', label: 'HL7 / FHIR', icon: Network },
  { id: 'Clinical QA & CMMS', label: 'QA & Dose', icon: ClipboardCheck },
  { id: 'Regulatory & QMS', label: 'Regulatory', icon: ShieldCheck }
];

const TIER_OPTIONS = [
  'All Environments',
  'Hospital PACS',
  'Hospital HTM',
  'R&D & Academic',
  'Clinical Research',
  'Enterprise & R&D',
  'Device Prototyping',
  'Regulatory QA/RA'
];

const STACK_NODES = [
  { id: 'Medical Hardware & CAD', code: 'LAYER 1', name: 'Hardware & CAD', cx: 66, cy: 62 },
  { id: 'Biosignal & Electrophysiology', code: 'LAYER 2A', name: 'ECG / EEG', cx: 204, cy: 33 },
  { id: 'Medical Imaging & DICOM', code: 'LAYER 2B', name: 'DICOM / PACS', cx: 204, cy: 91 },
  { id: 'Clinical AI & Radiomics', code: 'LAYER 3', name: 'AI & FEA', cx: 342, cy: 62 },
  { id: 'Hospital IT & Interoperability', code: 'LAYER 4', name: 'HL7 / FHIR', cx: 474, cy: 62 }
];

function getDomainIcon(domainName) {
  const match = SOFTWARE_DOMAINS.find((d) => d.id === domainName);
  return match ? match.icon : Terminal;
}

function SoftwareStackGraphic({ totalCount, openSourceCount, selectedDomain, onSelectDomain }) {
  return h(
    'div',
    {
      className:
        'w-full lg:w-[540px] shrink-0 rounded-2xl bg-[#071633]/95 border border-[#4FD1E8]/40 p-4 sm:p-5 shadow-lg shadow-black/25'
    },
    h(
      'div',
      { className: 'flex items-center justify-between mb-3' },
      h(
        'div',
        { className: 'flex items-center gap-2' },
        h('span', { className: 'h-2.5 w-2.5 rounded-full bg-[#4FD1E8] animate-pulse' }),
        h(
          'span',
          { className: 'text-xs font-mono font-bold uppercase tracking-wider text-[#4FD1E8]' },
          'BME Stack Topology'
        )
      ),
      h(
        'span',
        { className: 'text-xs font-mono text-slate-200' },
        totalCount + ' tools · ' + openSourceCount + ' open source'
      )
    ),

    h(
      'svg',
      {
        viewBox: '0 0 540 124',
        className: 'w-full h-32 sm:h-36 rounded-xl bg-[#040E22] border border-white/10',
        role: 'img',
        'aria-label': 'Biomedical software pipeline from hardware to HL7 FHIR interoperability'
      },
      h(
        'defs',
        null,
        h(
          'marker',
          { id: 'bme-arrow', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto-start-reverse' },
          h('path', { d: 'M 0 1 L 10 5 L 0 9 z', fill: '#4FD1E8' })
        )
      ),
      h('line', { x1: '116', y1: '54', x2: '152', y2: '36', stroke: 'rgba(79,209,232,0.75)', strokeWidth: '2', markerEnd: 'url(#bme-arrow)' }),
      h('line', { x1: '116', y1: '70', x2: '152', y2: '88', stroke: 'rgba(79,209,232,0.75)', strokeWidth: '2', markerEnd: 'url(#bme-arrow)' }),
      h('line', { x1: '254', y1: '36', x2: '290', y2: '54', stroke: 'rgba(92,225,230,0.8)', strokeWidth: '2', markerEnd: 'url(#bme-arrow)' }),
      h('line', { x1: '254', y1: '88', x2: '290', y2: '70', stroke: 'rgba(92,225,230,0.8)', strokeWidth: '2', markerEnd: 'url(#bme-arrow)' }),
      h('line', { x1: '392', y1: '62', x2: '422', y2: '62', stroke: 'rgba(52,211,153,0.9)', strokeWidth: '2.2', markerEnd: 'url(#bme-arrow)' }),
      ...STACK_NODES.map((node) => {
        const isActive = selectedDomain === node.id;
        return h(
          'g',
          {
            key: node.id,
            className: 'cursor-pointer',
            onClick: () => onSelectDomain(isActive ? 'All' : node.id)
          },
          h('rect', {
            x: String(node.cx - 50),
            y: String(node.cy - 22),
            width: '100',
            height: '44',
            rx: '10',
            fill: isActive ? '#4FD1E8' : '#0B224C',
            stroke: isActive ? '#FFFFFF' : 'rgba(79,209,232,0.65)',
            strokeWidth: isActive ? '2' : '1.4'
          }),
          h(
            'text',
            {
              x: String(node.cx),
              y: String(node.cy - 5),
              textAnchor: 'middle',
              fontSize: '9.5',
              fontFamily: 'monospace',
              fontWeight: '700',
              fill: isActive ? '#0B1E45' : '#4FD1E8'
            },
            node.code
          ),
          h(
            'text',
            {
              x: String(node.cx),
              y: String(node.cy + 12),
              textAnchor: 'middle',
              fontSize: '11',
              fontWeight: '700',
              fill: isActive ? '#0B1E45' : '#F8FAFC'
            },
            node.name
          )
        );
      })
    ),

    h(
      'div',
      { className: 'mt-2.5 flex items-center justify-between text-xs font-mono text-slate-300' },
      h('span', null, 'Select any node to filter tools'),
      h('span', { className: 'text-emerald-300 font-semibold' }, '8 Domains Active')
    )
  );
}

export default function SoftwareView({ items = [], onBackHome }) {
  const [query, setQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('All');
  const [selectedTier, setSelectedTier] = useState('All Environments');
  const [viewMode, setViewMode] = useState('cards');

  const normalized = useMemo(() => {
    return (items || []).map((it, idx) => ({
      id: it.id || 'sw-' + idx,
      name: it.name || it.title || 'Biomedical Tool',
      domain: it.domain || it.category || 'Medical Imaging & DICOM',
      license: it.license || 'Open Source',
      platforms: Array.isArray(it.platforms) ? it.platforms : ['Cross-Platform'],
      tier: it.tier || 'R&D & Academic',
      workflow: it.workflow || it.summary || 'Biomedical engineering workflow utility',
      summary: it.summary || it.description || '',
      url: it.url || it.link || '',
      repoLabel: it.repoLabel || 'Documentation'
    }));
  }, [items]);

  const fuse = useMemo(() => {
    return new Fuse(normalized, {
      keys: [
        { name: 'name', weight: 0.4 },
        { name: 'domain', weight: 0.2 },
        { name: 'workflow', weight: 0.2 },
        { name: 'summary', weight: 0.1 },
        { name: 'platforms', weight: 0.05 },
        { name: 'license', weight: 0.05 }
      ],
      threshold: 0.34,
      ignoreLocation: true
    });
  }, [normalized]);

  const domainCounts = useMemo(() => {
    const map = { All: normalized.length };
    for (const tool of normalized) {
      map[tool.domain] = (map[tool.domain] || 0) + 1;
    }
    return map;
  }, [normalized]);

  const openSourceCount = useMemo(
    () => normalized.filter((t) => t.license.toLowerCase().includes('open')).length,
    [normalized]
  );

  const filtered = useMemo(() => {
    let list = query.trim() ? fuse.search(query.trim()).map((r) => r.item) : normalized;
    if (selectedDomain !== 'All') {
      list = list.filter((t) => t.domain === selectedDomain);
    }
    if (selectedTier !== 'All Environments') {
      list = list.filter((t) => t.tier === selectedTier);
    }
    return list;
  }, [normalized, query, selectedDomain, selectedTier, fuse]);

  const resetFilters = () => {
    setQuery('');
    setSelectedDomain('All');
    setSelectedTier('All Environments');
  };

  return h(
    'div',
    { className: 'flex-1 flex flex-col bg-[#F4F8FA]' },

    // Hero Section: Single-line Heading + Interactive Stack Topology Graphic
    h(
      'section',
      { className: 'kliniko-hero-gradient text-white border-b border-[#1E98B0]/30 py-7 sm:py-9' },
      h(
        'div',
        {
          className:
            'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6'
        },
        h(
          'div',
          { className: 'flex-1 min-w-0' },
          h(
            'div',
            {
              className:
                'inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B1E45]/80 border border-[#4FD1E8]/35 text-[#4FD1E8] text-[11px] font-bold uppercase tracking-wider mb-3'
            },
            h(Terminal, { className: 'h-3.5 w-3.5' }),
            h('span', null, 'Validated Open-Source & Clinical Stack')
          ),
          h(
            'h1',
            {
              className:
                'text-xl sm:text-2xl lg:text-[27px] xl:text-[31px] font-extrabold tracking-tight text-white lg:whitespace-nowrap'
            },
            'Biomedical Software & Engineering Stack'
          ),
        ),
        h(SoftwareStackGraphic, {
          totalCount: normalized.length,
          openSourceCount: openSourceCount,
          selectedDomain: selectedDomain,
          onSelectDomain: setSelectedDomain
        })
      )
    ),

    // Single-Rail Segmented Category Bar + Search Controls
    h(
      'section',
      { className: 'bg-white border-b border-slate-200/90' },
      h(
        'div',
        { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4' },
        h(
          'div',
          { className: 'flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3.5' },
          h(
            'div',
            { className: 'relative flex-1 max-w-md flex items-center' },
            h(Search, { className: 'absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none' }),
            h('input', {
id: 'software-search-input',
type: 'text',
value: query,
onChange: (e) => setQuery(e.target.value),
placeholder: 'Filter by tool, DICOM, EEG, FEA, HL7, Python...',
className:
'w-full pl-10 pr-9 py-2 bg-[#F4F8FA] border border-slate-200 rounded-xl text-sm text-[#0B1E45] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E98B0] focus:bg-white transition'
}),
query
? h(
'button',
{
type: 'button',
onClick: () => setQuery(''),
'aria-label': 'Clear software search',
className: 'absolute right-3 p-1 text-slate-400 hover:text-[#0B1E45] cursor-pointer'
},
h(X, { className: 'h-4 w-4' })
)
: null
),
h(
'div',
{ className: 'flex flex-wrap items-center gap-2' },
h(
'select',
{
'aria-label': 'Filter by target environment',
value: selectedTier,
onChange: (e) => setSelectedTier(e.target.value),
className:
'rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-semibold text-[#0B1E45] focus:outline-none focus:ring-2 focus:ring-[#1E98B0]'
},
...TIER_OPTIONS.map((t) => h('option', { key: t, value: t }, t))
),
h(
'div',
{ className: 'inline-flex rounded-xl border border-slate-200 bg-[#F4F8FA] p-0.5' },
h(
'button',
{
type: 'button',
onClick: () => setViewMode('cards'),
className:
'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ' +
(viewMode === 'cards' ? 'bg-[#0B1E45] text-white' : 'text-slate-600 hover:text-[#0B1E45]')
},
h(LayoutGrid, { className: 'h-3.5 w-3.5' }),
h('span', null, 'Cards')
),
h(
'button',
{
type: 'button',
onClick: () => setViewMode('matrix'),
className:
'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ' +
(viewMode === 'matrix' ? 'bg-[#0B1E45] text-white' : 'text-slate-600 hover:text-[#0B1E45]')
},
h(Table2, { className: 'h-3.5 w-3.5' }),
h('span', null, 'Matrix')
)
)
)
),
// Single-Row Underline Segment Bar for Domains
h(
'nav',
{
'aria-label': 'Software domains',
className: 'flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-slate-100 pt-1'
},
...SOFTWARE_DOMAINS.map((dom) => {
const active = selectedDomain === dom.id;
const IconComp = dom.icon;
const cnt = domainCounts[dom.id] || 0;
return h(
'button',
{
key: dom.id,
type: 'button',
onClick: () => setSelectedDomain(dom.id),
className:
'relative inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ' +
(active
? 'border-[#1E98B0] text-[#0B1E45] bg-[#F4F8FA]/70 rounded-t-lg'
: 'border-transparent text-slate-500 hover:text-[#0B1E45] hover:bg-slate-50 rounded-t-lg')
},
h(IconComp, {
className: 'h-3.5 w-3.5 shrink-0 ' + (active ? 'text-[#1E98B0]' : 'text-slate-400')
}),
h('span', null, dom.label),
h(
'span',
{
className:
'font-mono text-[10px] font-bold px-1.5 py-0.2 rounded ' +
(active ? 'bg-[#0B1E45] text-[#4FD1E8]' : 'bg-slate-100 text-slate-500')
},
cnt
)
);
})
)
)
),
// Main Content Area
h(
'div',
{ className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1' },
h(
'div',
{ className: 'flex items-center justify-between mb-5' },
h(
'p',
{ className: 'text-xs sm:text-sm text-slate-600' },
'Showing ',
h('span', { className: 'font-extrabold text-[#0B1E45]' }, filtered.length),
' engineering packages'
),
query || selectedDomain !== 'All' || selectedTier !== 'All Environments'
? h(
'button',
{
type: 'button',
onClick: resetFilters,
className: 'text-xs font-semibold text-[#1E98B0] hover:underline cursor-pointer'
},
'Reset filters'
)
: null
),
filtered.length === 0
? h(
'div',
{ className: 'bg-white border border-slate-200 rounded-2xl p-12 text-center max-w-lg mx-auto' },
h('p', { className: 'text-base font-bold text-[#0B1E45]' }, 'No matching tools'),
h('p', { className: 'text-xs text-slate-500 mt-1 mb-5' }, 'Adjust your domain, environment, or search term.'),
h(
'button',
{
type: 'button',
onClick: resetFilters,
className: 'px-5 py-2 rounded-full bg-[#0B1E45] text-white text-xs font-semibold cursor-pointer'
},
'Show All Software'
)
)
: viewMode === 'matrix'
? h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs' },
h(
'div',
{ className: 'overflow-x-auto' },
h(
'table',
{ className: 'w-full text-left border-collapse text-xs' },
h(
'thead',
{ className: 'bg-[#0B1E45] text-white uppercase tracking-wider text-[10px]' },
h(
'tr',
null,
h('th', { className: 'px-4 py-3.5 font-bold' }, 'Tool'),
h('th', { className: 'px-4 py-3.5 font-bold' }, 'Domain'),
h('th', { className: 'px-4 py-3.5 font-bold' }, 'Primary Workflow'),
h('th', { className: 'px-4 py-3.5 font-bold' }, 'License'),
h('th', { className: 'px-4 py-3.5 font-bold' }, 'Runtime'),
h('th', { className: 'px-4 py-3.5 font-bold text-right' }, 'Docs')
)
),
h(
'tbody',
{ className: 'divide-y divide-slate-100' },
...filtered.map((tool) =>
h(
'tr',
{ key: tool.id, className: 'hover:bg-[#F4F8FA] transition-colors' },
h('td', { className: 'px-4 py-3.5 font-extrabold text-[#0B1E45] whitespace-nowrap' }, tool.name),
h('td', { className: 'px-4 py-3.5 text-slate-600 whitespace-nowrap' }, tool.domain),
h('td', { className: 'px-4 py-3.5 text-slate-600 max-w-xs' }, tool.workflow),
h(
'td',
{ className: 'px-4 py-3.5 whitespace-nowrap' },
h(
'span',
{
className:
'text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200/70'
},
tool.license
)
),
h('td', { className: 'px-4 py-3.5 text-slate-500 whitespace-nowrap font-mono text-[11px]' }, tool.platforms.join(' / ')),
h(
'td',
{ className: 'px-4 py-3.5 text-right whitespace-nowrap' },
h(
'a',
{
href: tool.url,
target: '_blank',
rel: 'noopener noreferrer',
className: 'inline-flex items-center gap-1 font-bold text-[#1E98B0] hover:text-[#0B1E45]'
},
tool.repoLabel,
h(ExternalLink, { className: 'h-3.5 w-3.5' })
)
)
)
)
)
)
)
)
: h(
'div',
{ className: 'grid grid-cols-1 md:grid-cols-2 gap-5' },
...filtered.map((tool) => {
const DomainIcon = getDomainIcon(tool.domain);
return h(
'article',
{
key: tool.id,
className:
'group bg-white border border-slate-200/85 hover:border-[#1E98B0] rounded-2xl p-6 flex flex-col justify-between shadow-2xs hover:shadow-md hover:shadow-[#0E3A47]/5 transition-all duration-200'
},
h(
'div',
{ className: 'space-y-3' },
h(
'div',
{ className: 'flex flex-wrap items-center justify-between gap-2' },
h(
'span',
{
className:
'inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#E8F4F7] text-[#0E3A47]'
},
h(DomainIcon, { className: 'h-3.5 w-3.5 text-[#1E98B0]' }),
tool.domain
),
h(
'span',
{
className:
'text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70'
},
tool.license
)
),
h(
'div',
null,
h(
'h2',
{ className: 'text-base sm:text-lg font-extrabold text-[#0B1E45] group-hover:text-[#1E98B0] transition-colors' },
tool.name
),
h(
'p',
{ className: 'text-[11px] font-semibold text-[#4B56D2] mt-0.5' },
tool.tier + '  •  ' + tool.workflow
)
),
h(
'p',
{ className: 'text-xs sm:text-[13px] text-slate-600 leading-relaxed' },
tool.summary
)
),
h(
'div',
{ className: 'mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3' },
h(
'div',
{ className: 'flex flex-wrap items-center gap-1.5' },
...tool.platforms.map((plat) =>
h(
'span',
{
key: plat,
className:
'font-mono text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F4F8FA] text-slate-600 border border-slate-200/70'
},
plat
)
)
),
h(
'a',
{
href: tool.url,
target: '_blank',
rel: 'noopener noreferrer',
className:
'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F8FA] group-hover:bg-[#0B1E45] text-xs font-bold text-[#0B1E45] group-hover:text-white transition-colors shrink-0'
},
tool.repoLabel,
h(ExternalLink, { className: 'h-3.5 w-3.5' })
)
)
);
})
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