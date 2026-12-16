'use client';

import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import {
  CLINICAL_TEMPLATES,
  IEC_SYMBOLS,
  GAS_COLORS,
  BIOSIGNAL_SPECS,
  HOSPITAL_POWER_ZONES,
  ULTRASOUND_PROBES,
  BIOHAZARD_WASTE_SPECS,
  IEC_ALARMS
} from '@/components/tools/toolsData';

const h = React.createElement;

function renderTableCard(title, headers, rows, renderCells) {
  return h(
    'div',
    { className: 'bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs' },
    h(
      'div',
      { className: 'px-6 py-4 border-b border-slate-100' },
      h('h2', { className: 'text-base sm:text-lg font-bold text-[#0B1E45]' }, title)
    ),
    h(
      'div',
      { className: 'overflow-x-auto' },
      h(
        'table',
        { className: 'w-full text-left border-collapse text-xs sm:text-sm' },
        h(
          'thead',
          { className: 'bg-[#F4F8FA] text-[#0B1E45] font-bold border-b border-slate-200' },
          h('tr', null, ...headers.map((hd) => h('th', { key: hd, className: 'py-3 px-4' }, hd)))
        ),
        h(
          'tbody',
          { className: 'divide-y divide-slate-100' },
          ...rows.map((row, idx) => h('tr', { key: idx, className: 'hover:bg-slate-50/80' }, ...renderCells(row)))
        )
      )
    )
  );
}

export function TemplatesPanel() {
  const [copiedId, setCopiedId] = useState(null);

  const copyTemplate = (id, text) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return h(
    'div',
    { className: 'space-y-6' },
    ...CLINICAL_TEMPLATES.map((tpl) => {
      const isCopied = copiedId === tpl.id;
      return h(
        'div',
        { key: tpl.id, className: 'bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs' },
        h(
          'div',
          { className: 'flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4' },
          h(
            'div',
            null,
            h('span', { className: 'text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-[#E8F4F7] text-[#0E3A47]' }, tpl.tag),
            h('h2', { className: 'text-lg font-bold text-[#0B1E45] mt-1.5' }, tpl.title)
          ),
          h(
            'button',
            {
              type: 'button',
              onClick: () => copyTemplate(tpl.id, tpl.content),
              className:
                'inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition cursor-pointer shrink-0 ' +
                (isCopied
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-[#0B1E45] text-white border-[#0B1E45] hover:bg-[#1E98B0] hover:border-[#1E98B0]')
            },
            isCopied ? h(Check, { className: 'h-3.5 w-3.5' }) : h(Copy, { className: 'h-3.5 w-3.5' }),
            h('span', null, isCopied ? 'Copied to Clipboard' : 'Copy Template')
          )
        ),
        h(
          'pre',
          {
            className:
              'bg-[#F4F8FA] border border-slate-200/80 rounded-xl p-4 text-xs text-slate-700 font-mono whitespace-pre-wrap leading-relaxed'
          },
          tpl.content
        )
      );
    })
  );
}

export function ReferenceTablesPanel() {
  return h(
    'div',
    { className: 'space-y-8' },
    renderTableCard(
      '1. IEC 60601-1 Applied Part Classifications & Leakage Limits',
      ['Applied Part', 'Isolation Type', 'Max AC Patient Leakage', 'Typical Clinical Equipment'],
      IEC_SYMBOLS,
      (row) => [
        h('td', { key: 's', className: 'py-3 px-4 font-extrabold text-[#1E98B0]' }, row.symbol),
        h('td', { key: 'i', className: 'py-3 px-4 font-semibold text-[#0B1E45]' }, row.isolation),
        h('td', { key: 'm', className: 'py-3 px-4 font-mono text-xs' }, row.maxPatientAc),
        h('td', { key: 'e', className: 'py-3 px-4 text-slate-600' }, row.examples)
      ]
    ),
    renderTableCard(
      '2. Medical Gas Cylinder Color Codes (ISO 32 International/UAE vs. US CGA) & Pin Index',
      ['Medical Gas', 'ISO 32 (UAE / UK / EU)', 'US CGA Standard', 'CGA Pin-Index'],
      GAS_COLORS,
      (row) => [
        h('td', { key: 'g', className: 'py-3 px-4 font-bold text-[#0B1E45]' }, row.gas),
        h('td', { key: 'iso', className: 'py-3 px-4 font-semibold text-[#1E98B0]' }, row.isoColor),
        h('td', { key: 'us', className: 'py-3 px-4 text-slate-700' }, row.usColor),
        h('td', { key: 'p', className: 'py-3 px-4 font-mono text-xs' }, row.pinIndex)
      ]
    ),
    renderTableCard(
      '3. Physiological Biosignal Bandwidths, Amplitudes & Sampling Rates',
      ['Biosignal', 'Diagnostic Bandwidth', 'Typical Amplitude', 'Recommended ADC Rate'],
      BIOSIGNAL_SPECS,
      (row) => [
        h('td', { key: 'sig', className: 'py-3 px-4 font-bold text-[#0B1E45]' }, row.signal),
        h('td', { key: 'bw', className: 'py-3 px-4 font-mono text-xs' }, row.bandwidth),
        h('td', { key: 'amp', className: 'py-3 px-4 text-slate-700' }, row.amplitude),
        h('td', { key: 'sr', className: 'py-3 px-4 font-semibold text-[#4B56D2]' }, row.minSampleRate)
      ]
    ),
    renderTableCard(
      '4. IEC 60364-7-710 Hospital Medical Location Power & Isolation Groups (UAE / International)',
      ['Medical Location Group', 'Power Supply Architecture', 'Max Switchover Time', 'Clinical Areas'],
      HOSPITAL_POWER_ZONES,
      (row) => [
        h('td', { key: 'gr', className: 'py-3 px-4 font-bold text-[#0B1E45]' }, row.group),
        h('td', { key: 'pw', className: 'py-3 px-4 font-semibold text-[#1E98B0]' }, row.power),
        h('td', { key: 'sw', className: 'py-3 px-4 font-mono text-xs' }, row.switchover),
        h('td', { key: 'ar', className: 'py-3 px-4 text-slate-600' }, row.areas)
      ]
    ),
    renderTableCard(
      '5. Diagnostic Ultrasound Probe Frequencies, Depth & Clinical Applications',
      ['Transducer Type', 'Frequency Range', 'Penetration Depth', 'Primary Clinical Applications'],
      ULTRASOUND_PROBES,
      (row) => [
        h('td', { key: 'pr', className: 'py-3 px-4 font-bold text-[#0B1E45]' }, row.probe),
        h('td', { key: 'fr', className: 'py-3 px-4 font-mono text-xs text-[#1E98B0] font-bold' }, row.freq),
        h('td', { key: 'dp', className: 'py-3 px-4 text-slate-700' }, row.depth),
        h('td', { key: 'ap', className: 'py-3 px-4 text-slate-600' }, row.apps)
      ]
    ),
    renderTableCard(
      '6. IEC 60601-1-8 Medical Equipment Alarm Priorities & Visual/Audible Signals',
      ['Priority Level', 'Visual Indicator', 'Audible Burst Pattern', 'Clinical Response'],
      IEC_ALARMS,
      (row) => [
        h('td', { key: 'lv', className: 'py-3 px-4 font-bold text-[#0B1E45]' }, row.priority),
        h('td', { key: 'vs', className: 'py-3 px-4 font-semibold text-[#1E98B0]' }, row.color),
        h('td', { key: 'au', className: 'py-3 px-4 font-mono text-xs' }, row.audio),
        h('td', { key: 'ac', className: 'py-3 px-4 text-slate-600' }, row.action)
      ]
    ),
    renderTableCard(
      '7. Biohazard & Medical Waste Segregation Color Codes (UAE / WHO / OSHA) & Biosafety Levels',
      ['Waste / Biosafety Stream', 'Color Code & Symbol', 'Containment Requirement', 'Treatment & Disposal Standard'],
      BIOHAZARD_WASTE_SPECS,
      (row) => [
        h('td', { key: 'st', className: 'py-3 px-4 font-bold text-[#0B1E45]' }, row.stream),
        h('td', { key: 'cc', className: 'py-3 px-4 font-semibold text-amber-700' }, row.colorCode),
        h('td', { key: 'cn', className: 'py-3 px-4 text-slate-700' }, row.container),
        h('td', { key: 'dp', className: 'py-3 px-4 text-slate-600' }, row.disposal)
      ]
    )
  );
}