'use client';

import React, { useState } from 'react';
import {
  Activity,
  BrainCircuit,
  GraduationCap,
  Stethoscope,
  Cpu,
  Globe,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Sparkles
} from 'lucide-react';

const h = React.createElement;

const ECG_MODES = {
  sinus: {
    label: 'Normal Sinus (72 BPM)',
    bpm: '72 BPM',
    status: 'Clean Diagnostic Trace (0.05–150 Hz)',
    badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    path: 'M0 40 H35 L42 33 L49 40 H62 L68 10 L75 68 L82 28 L88 40 H110 L120 31 L130 40 H175 L182 33 L189 40 H202 L208 10 L215 68 L222 28 L228 40 H250 L260 31 L270 40 H320'
  },
  noise: {
    label: '50/60 Hz Mains Hum',
    bpm: 'Artifact',
    status: 'Unfiltered Powerline Interference — Enable Notch Filter',
    badgeCls: 'bg-amber-50 text-amber-800 border-amber-200',
    path: 'M0 40 L6 34 L12 46 L18 34 L24 46 L30 34 L36 46 L42 28 L48 46 L54 34 L60 46 L68 8 L75 70 L82 26 L88 46 L94 34 L100 46 L106 34 L112 46 L120 29 L126 46 L132 34 L138 46 L144 34 L150 46 L156 34 L162 46 L168 34 L174 46 L182 28 L188 46 L194 34 L200 46 L208 8 L215 70 L222 26 L228 46 L234 34 L240 46 L246 34 L252 46 L260 29 L266 46 L272 34 L278 46 L284 34 L290 46 L296 34 L302 46 L308 34 L314 46 L320 40'
  },
  vtach: {
    label: 'Ventricular Tachycardia',
    bpm: '185 BPM',
    status: 'CRITICAL HIGH-PRIORITY ALARM (IEC 60601-1-8)',
    badgeCls: 'bg-rose-50 text-rose-700 border-rose-200',
    path: 'M0 45 L14 12 L28 68 L42 12 L56 68 L70 12 L84 68 L98 12 L112 68 L126 12 L140 68 L154 12 L168 68 L182 12 L196 68 L210 12 L224 68 L238 12 L252 68 L266 12 L280 68 L294 12 L308 68 L320 40'
  }
};

const BME_CHALLENGES = [
  {
    tag: 'IEC 60601-1 Safety',
    question: 'What is the maximum allowable AC patient leakage current under Normal Condition (NC) for a Type CF (cardiac floating) applied part?',
    options: ['10 µA', '100 µA', '500 µA', '1,000 µA'],
    answerIdx: 0,
    rationale: 'Type CF applied parts make direct conductive contact with the heart; IEC 60601-1 restricts NC patient leakage to 10 µA (and 50 µA under Single Fault Condition) to prevent microshock-induced ventricular fibrillation.'
  },
  {
    tag: 'Biosignal Instrumentation',
    question: 'To record a diagnostic surface EMG signal with spectral content up to 500 Hz without aliasing, what is the minimum Nyquist sampling frequency?',
    options: ['250 Hz', '500 Hz', '1,000 Hz', '60 Hz'],
    answerIdx: 2,
    rationale: 'By the Nyquist-Shannon sampling theorem (fs > 2 * fmax), a 500 Hz EMG bandwidth requires at least 1,000 Hz sampling (and practically 1,500–2,000 Hz with an anti-aliasing low-pass filter).'
  },
  {
    tag: 'Medical Imaging Physics',
    question: 'In diagnostic B-mode ultrasound (soft tissue speed c = 1540 m/s), switching from a 3.5 MHz convex probe to a 10 MHz linear probe causes what effect?',
    options: [
      'Deeper penetration & lower axial resolution',
      'Higher axial resolution & shallower penetration',
      'No change in acoustic wavelength',
      'Eliminates acoustic impedance mismatch'
    ],
    answerIdx: 1,
    rationale: 'Higher frequency (10 MHz) shortens acoustic wavelength (0.154 mm), improving axial spatial resolution while increasing tissue attenuation—ideal for shallow vascular or thyroid imaging.'
  },
  {
    tag: 'Medical Gas & HTM',
    question: 'Under international ISO 32 medical gas standards (used in UAE, UK & Europe), what cylinder body color identifies pure Medical Oxygen (O2)?',
    options: ['Green', 'White', 'Blue', 'Grey'],
    answerIdx: 1,
    rationale: 'ISO 32 designates White for Medical Oxygen (whereas US CGA uses Green). Clinical engineers in international hospitals must verify both color coding and Pin-Index (2-5) before manifold connection.'
  }
];

export function PersonaQuickBar({ onSelectNav, onSelectChip }) {
  const personas = [
    {
      id: 'student',
      role: 'BME Student / Researcher',
      desc: 'Open-access papers, free CAD/simulation tools & capstone builds',
      icon: GraduationCap,
      accent: 'from-[#1E98B0] to-[#4FD1E8]',
      action: () => onSelectNav && onSelectNav('learning')
    },
    {
      id: 'clinical',
      role: 'Hospital Clinical / HTM Engineer',
      desc: 'IEC 60601/62353 leakage checkers, PPM schedules & medical gas tools',
      icon: Stethoscope,
      accent: 'from-[#0B1E45] to-[#1E98B0]',
      action: () => onSelectNav && onSelectNav('tools')
    },
    {
      id: 'startup',
      role: 'MedTech R&D & Startup Founder',
      desc: 'Global SBIR/venture deal flow, ISO 13485 & open datasets',
      icon: Cpu,
      accent: 'from-[#4B56D2] to-[#1E98B0]',
      action: () => onSelectChip && onSelectChip('startups')
    },
    {
      id: 'directory',
      role: 'OEM Portals & Global Societies',
      desc: 'Service manuals, manufacturer portals & IFMBE/IEEE chapters',
      icon: Globe,
      accent: 'from-[#0E3A47] to-[#4B56D2]',
      action: () => onSelectNav && onSelectNav('learning')
    }
  ];

  return h(
    'div',
    { className: 'mb-8' },
    h(
      'div',
      { className: 'flex items-center justify-between mb-3' },
      h(
        'div',
        { className: 'flex items-center gap-2' },
        h(Sparkles, { className: 'h-4 w-4 text-[#1E98B0]' }),
        h('span', { className: 'text-xs font-extrabold uppercase tracking-wider text-[#0B1E45]' }, 'Choose Your Engineering Track')
      ),
      h('span', { className: 'hidden sm:inline text-xs text-slate-400' }, 'Tailored pathways for students & professionals')
    ),
    h(
      'div',
      { className: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5' },
      ...personas.map((p) => {
        const IconComp = p.icon;
        return h(
          'button',
          {
            key: p.id,
            type: 'button',
            onClick: p.action,
            className:
              'group text-left bg-white border border-slate-200/85 hover:border-[#1E98B0] rounded-2xl p-4 shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between'
          },
          h(
            'div',
            null,
            h(
              'div',
              { className: 'flex items-center justify-between mb-2.5' },
              h(
                'div',
                { className: 'h-9 w-9 rounded-xl bg-gradient-to-br ' + p.accent + ' flex items-center justify-center text-white shadow-2xs' },
                h(IconComp, { className: 'h-4 w-4' })
              ),
              h(ArrowRight, { className: 'h-4 w-4 text-slate-300 group-hover:text-[#1E98B0] group-hover:translate-x-0.5 transition-all' })
            ),
            h('div', { className: 'text-xs sm:text-sm font-extrabold text-[#0B1E45] group-hover:text-[#1E98B0] transition-colors' }, p.role),
            h('p', { className: 'text-[11px] text-slate-500 mt-1 leading-relaxed' }, p.desc)
          )
        );
      })
    )
  );
}

export function InteractiveRightRail({ onOpenTools }) {
  const [ecgMode, setEcgMode] = useState('sinus');
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);

  const activeEcg = ECG_MODES[ecgMode];
  const currentQ = BME_CHALLENGES[qIdx];
  const answered = selectedOpt !== null;
  const isCorrect = selectedOpt === currentQ.answerIdx;

  const nextQuestion = () => {
    setSelectedOpt(null);
    setQIdx((prev) => (prev + 1) % BME_CHALLENGES.length);
  };

  return h(
    'aside',
    { className: 'space-y-6' },

    // Widget 1: Interactive Biosignal & ECG Oscilloscope Lab
    h(
      'div',
      { className: 'bg-white border border-slate-200/85 rounded-2xl p-5 shadow-2xs' },
      h(
        'div',
        { className: 'flex items-center justify-between mb-3' },
        h(
          'div',
          { className: 'flex items-center gap-2' },
          h(Activity, { className: 'h-4 w-4 text-[#1E98B0]' }),
          h('h3', { className: 'text-xs font-extrabold uppercase tracking-wider text-[#0B1E45]' }, 'Interactive Biosignal Lab')
        ),
        h('span', { className: 'font-mono text-xs font-extrabold text-[#1E98B0]' }, activeEcg.bpm)
      ),

      // Oscilloscope Screen
      h(
        'div',
        { className: 'rounded-xl bg-[#07132B] border border-[#1E98B0]/40 p-3 relative overflow-hidden' },
        h(
          'svg',
          { viewBox: '0 0 320 80', className: 'w-full h-20' },
          h('line', { x1: '0', y1: '20', x2: '320', y2: '20', stroke: 'rgba(79,209,232,0.12)', strokeWidth: '1' }),
          h('line', { x1: '0', y1: '40', x2: '320', y2: '40', stroke: 'rgba(79,209,232,0.18)', strokeWidth: '1' }),
          h('line', { x1: '0', y1: '60', x2: '320', y2: '60', stroke: 'rgba(79,209,232,0.12)', strokeWidth: '1' }),
          h('path', {
            d: activeEcg.path,
            fill: 'none',
            stroke: ecgMode === 'vtach' ? '#FB7185' : ecgMode === 'noise' ? '#FBBF24' : '#4FD1E8',
            strokeWidth: '2.4',
            strokeLinecap: 'round',
            strokeLinejoin: 'round'
          })
        ),
        h(
          'div',
          { className: 'mt-1.5 flex items-center justify-between text-[10px] font-mono text-slate-300' },
          h('span', null, '25 mm/s · 10 mm/mV'),
          h('span', { className: 'text-[#4FD1E8]' }, 'Lead II')
        )
      ),

      h(
        'div',
{ className: 'mt-2.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border ' + activeEcg.badgeCls },
activeEcg.status
),
// Mode Toggle Buttons
h(
'div',
{ className: 'grid grid-cols-3 gap-1.5 mt-3' },
...Object.keys(ECG_MODES).map((k) => {
const active = ecgMode === k;
return h(
'button',
{
key: k,
type: 'button',
onClick: () => setEcgMode(k),
className:
'py-1.5 px-2 rounded-lg text-[10px] font-bold border transition cursor-pointer truncate ' +
(active
? 'bg-[#0B1E45] text-white border-[#0B1E45]'
: 'bg-[#F4F8FA] text-slate-600 border-slate-200 hover:border-[#1E98B0]')
},
k === 'sinus' ? 'Normal ECG' : k === 'noise' ? '60Hz Noise' : 'V-Tach Alarm'
);
})
),
onOpenTools
? h(
'button',
{
type: 'button',
onClick: onOpenTools,
className:
'mt-3 w-full py-2 rounded-xl bg-[#E8F4F7] hover:bg-[#1E98B0] text-[#0E3A47] hover:text-white text-xs font-bold transition-colors cursor-pointer'
},
h('span', { className: 'inline-flex items-center justify-center gap-1.5' }, 'Open Full 9-Calculator Workbench', h(ArrowRight, { className: 'h-3.5 w-3.5' }))
)
: null
),
// Widget 2: Daily Biomedical Engineering & CBET Challenge
h(
'div',
{ className: 'bg-white border border-slate-200/85 rounded-2xl p-5 shadow-2xs' },
h(
'div',
{ className: 'flex items-center justify-between mb-3' },
h(
'div',
{ className: 'flex items-center gap-2' },
h(BrainCircuit, { className: 'h-4 w-4 text-[#4B56D2]' }),
h('h3', { className: 'text-xs font-extrabold uppercase tracking-wider text-[#0B1E45]' }, 'Daily BME & CBET Quiz')
),
h(
'span',
{ className: 'text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-[#4B56D2]' },
currentQ.tag
)
),
h('p', { className: 'text-xs sm:text-[13px] font-bold text-[#0B1E45] leading-snug mb-3.5' }, currentQ.question),
h(
'div',
{ className: 'space-y-2' },
...currentQ.options.map((opt, idx) => {
let btnCls = 'bg-[#F4F8FA] border-slate-200/80 text-slate-700 hover:border-[#1E98B0]';
if (answered) {
if (idx === currentQ.answerIdx) {
btnCls = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold';
} else if (idx === selectedOpt) {
btnCls = 'bg-rose-50 border-rose-300 text-rose-900';
} else {
btnCls = 'bg-slate-50 border-slate-200/60 text-slate-400';
}
}
return h(
'button',
{
key: idx,
type: 'button',
disabled: answered,
onClick: () => setSelectedOpt(idx),
className:
'w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition flex items-center justify-between gap-2 cursor-pointer ' +
btnCls
},
h('span', null, opt),
answered && idx === currentQ.answerIdx
? h(CheckCircle2, { className: 'h-4 w-4 text-emerald-600 shrink-0' })
: answered && idx === selectedOpt
? h(XCircle, { className: 'h-4 w-4 text-rose-500 shrink-0' })
: null
);
})
),
answered
? h(
'div',
{ className: 'mt-3.5 p-3 rounded-xl bg-[#F4F8FA] border border-slate-200/80 space-y-2.5' },
h(
'p',
{ className: 'text-[11px] text-slate-600 leading-relaxed' },
h('strong', { className: isCorrect ? 'text-emerald-700' : 'text-[#0B1E45]' }, isCorrect ? 'Correct! ' : 'Explanation: '),
currentQ.rationale
),
h(
'button',
{
type: 'button',
onClick: nextQuestion,
className:
'inline-flex items-center gap-1.5 text-xs font-bold text-[#1E98B0] hover:text-[#0B1E45] cursor-pointer'
},
h(RotateCcw, { className: 'h-3.5 w-3.5' }),
h('span', null, 'Next Engineering Question (' + ((qIdx + 1) % BME_CHALLENGES.length + 1) + '/' + BME_CHALLENGES.length + ')')
)
)
: null
)
);
}