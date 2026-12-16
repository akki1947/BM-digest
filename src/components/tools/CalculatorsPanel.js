'use client';

import React, { useState } from 'react';
import {
  Zap,
  Wind,
  Droplets,
  Activity,
  BatteryCharging,
  Radio,
  Waves,
  ShieldCheck,
  Biohazard,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { IEC_LIMITS, CYLINDER_FACTORS } from '@/components/tools/toolsData';

const h = React.createElement;

function cardShell(IconComp, title, subtitle, controls, footer, spanFull = false, amberIcon = false) {
  return h(
    'div',
    {
      className:
        'bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs' +
        (spanFull ? ' lg:col-span-2' : '')
    },
    h(
      'div',
      { className: 'flex items-center gap-2.5 mb-4' },
      h(
        'div',
        {
          className:
            'h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ' +
            (amberIcon ? 'bg-amber-50 border border-amber-200/80' : 'bg-[#E8F4F7]')
        },
        h(IconComp, { className: 'h-5 w-5 ' + (amberIcon ? 'text-amber-700' : 'text-[#1E98B0]') })
      ),
      h(
        'div',
        null,
        h('h2', { className: 'text-base sm:text-lg font-bold text-[#0B1E45]' }, title),
        h('p', { className: 'text-xs text-slate-500' }, subtitle)
      )
    ),
    controls,
    footer
  );
}

function fieldSelect(label, value, onChange, options) {
  return h(
    'label',
    { className: 'block text-xs font-semibold text-slate-700' },
    label,
    h(
      'select',
      {
        value: value,
        onChange: (e) => onChange(e.target.value),
        className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]'
      },
      ...options.map((o) => h('option', { key: o.value, value: o.value }, o.label))
    )
  );
}

function fieldInput(label, value, onChange, extra = {}) {
  return h(
    'label',
    { className: 'block text-xs font-semibold text-slate-700' },
    label,
    h('input', {
      type: 'number',
      value: value,
      onChange: (e) => onChange(e.target.value),
      className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]',
      ...extra
    })
  );
}

export default function CalculatorsPanel() {
  const [appliedType, setAppliedType] = useState('BF');
  const [testMode, setTestMode] = useState('patientNc');
  const [measuredUa, setMeasuredUa] = useState('42');

  const [cylSize, setCylSize] = useState('E');
  const [pressureUnit, setPressureUnit] = useState('PSI');
  const [gaugeValue, setGaugeValue] = useState('1600');
  const [flowLpm, setFlowLpm] = useState('4');

  const [infVolume, setInfVolume] = useState('500');
  const [infMinutes, setInfMinutes] = useState('120');
  const [dropFactor, setDropFactor] = useState('20');

  const [adcBits, setAdcBits] = useState('16');
  const [vRefMv, setVRefMv] = useState('3300');
  const [afeGain, setAfeGain] = useState('100');

  const [batVolts, setBatVolts] = useState('12');
  const [batAh, setBatAh] = useState('7.2');
  const [loadWatts, setLoadWatts] = useState('35');

  const [resistorKohm, setResistorKohm] = useState('10');
  const [capNf, setCapNf] = useState('100');

  const [usFreqMhz, setUsFreqMhz] = useState('5.0');
  const [pulseCycles, setPulseCycles] = useState('3');

  const [funcScore, setFuncScore] = useState('9');
  const [riskScore, setRiskScore] = useState('5');
  const [maintScore, setMaintScore] = useState('4');

  const [sterilTempC, setSterilTempC] = useState('121');
  const [sterilMins, setSterilMins] = useState('20');

  const limitObj = IEC_LIMITS[appliedType];
  const activeLimit = limitObj[testMode];
  const numericUa = parseFloat(measuredUa);
  const iecValid = !isNaN(numericUa) && numericUa >= 0;
  const iecPass = iecValid && numericUa <= activeLimit;

  const cylMeta = CYLINDER_FACTORS[cylSize];
  const rawPressure = parseFloat(gaugeValue) || 0;
  const psiValue = pressureUnit === 'BAR' ? rawPressure * 14.5038 : rawPressure;
  const totalMinutes = Math.round((Math.max(0, psiValue - 200) * cylMeta.factor) / Math.max(0.1, parseFloat(flowLpm) || 1));

  const volMl = Math.max(0, parseFloat(infVolume) || 0);
  const durMin = Math.max(1, parseFloat(infMinutes) || 1);
  const mlPerHour = ((volMl / durMin) * 60).toFixed(1);
  const dropsPerMin = Math.round((volMl * Math.max(1, parseFloat(dropFactor) || 20)) / durMin);

  const bitsNum = parseInt(adcBits, 10) || 16;
  const lsbUv = (((parseFloat(vRefMv) || 3300) * 1000) / (Math.pow(2, bitsNum) * Math.max(1, parseFloat(afeGain) || 1))).toFixed(3);
  const dynamicRangeDb = (6.02 * bitsNum + 1.76).toFixed(1);

  const usableWh = Math.max(1, parseFloat(batVolts) || 12) * Math.max(0.1, parseFloat(batAh) || 7.2) * 0.85 * 0.8;
  const batTotalMin = Math.round((usableWh / Math.max(1, parseFloat(loadWatts) || 35)) * 60);

  const fcHz = (1 / (2 * Math.PI * Math.max(0.01, parseFloat(resistorKohm) || 10) * 1000 * Math.max(0.001, parseFloat(capNf) || 100) * 1e-9)).toFixed(2);
  const nyquistHz = Math.ceil(parseFloat(fcHz) * 2.5);

  const wavelengthMm = ((1540 / (Math.max(0.5, parseFloat(usFreqMhz) || 5.0) * 1e6)) * 1000).toFixed(3);
  const axialResMm = ((parseFloat(wavelengthMm) * Math.max(1, parseInt(pulseCycles, 10) || 3)) / 2).toFixed(2);

  const emTotal = (parseInt(funcScore, 10) || 0) + (parseInt(riskScore, 10) || 0) + (parseInt(maintScore, 10) || 0);
  const ppmInterval =
    emTotal >= 15
      ? 'High Priority — Quarterly / Semi-Annual PPM'
      : emTotal >= 12
      ? 'Standard Priority — Semi-Annual / Annual PPM'
      : 'Low Risk — Annual Inspection / User Verification';

  const f0Value = (Math.max(1, parseFloat(sterilMins) || 20) * Math.pow(10, ((parseFloat(sterilTempC) || 121) - 121.1) / 10)).toFixed(1);
  const sterilPass = parseFloat(f0Value) >= 12;

  return h(
    'div',
    { className: 'grid grid-cols-1 lg:grid-cols-2 gap-6' },
    cardShell(
      Zap,
      '1. IEC 60601 / 62353 Leakage Checker',
      'Verify applied part patient & earth leakage limits (µA)',
      h(
        'div',
        { className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4' },
        fieldSelect('Applied Part', appliedType, setAppliedType, [
          { value: 'B', label: 'Type B' },
          { value: 'BF', label: 'Type BF' },
          { value: 'CF', label: 'Type CF' }
        ]),
        fieldSelect('Condition', testMode, setTestMode, [
          { value: 'patientNc', label: 'Patient (NC)' },
          { value: 'patientSfc', label: 'Patient (SFC)' },
          { value: 'earthNc', label: 'Earth (NC)' },
          { value: 'earthSfc', label: 'Earth (SFC)' }
        ]),
        fieldInput('Measured (µA)', measuredUa, setMeasuredUa, { min: '0', step: '0.1' })
      ),
      h(
        'div',
        {
          className:
            'rounded-xl p-4 flex items-center justify-between border ' +
            (iecPass ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900' : 'bg-rose-50/80 border-rose-200 text-rose-900')
        },
        h(
          'div',
          { className: 'flex items-center gap-2.5' },
          iecPass ? h(CheckCircle2, { className: 'h-5 w-5 text-emerald-600 shrink-0' }) : h(AlertTriangle, { className: 'h-5 w-5 text-rose-600 shrink-0' }),
          h(
            'div',
            null,
            h('div', { className: 'text-sm font-extrabold' }, iecPass ? 'PASS — Compliant' : 'FAIL — Exceeds Limit'),
            h('div', { className: 'text-xs opacity-85' }, 'Limit: ' + activeLimit + ' µA (' + limitObj.label + ')')
          )
        ),
        h('span', { className: 'font-mono text-sm font-extrabold' }, (iecValid ? numericUa : 0) + ' / ' + activeLimit + ' µA')
      )
    ),
    cardShell(
      Wind,
      '2. Medical Gas Cylinder Duration',
      'Remaining O2 runtime including 200 PSI safe refill reserve',
      h(
        'div',
        { className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4' },
        fieldSelect(
          'Cylinder Size',
          cylSize,
          setCylSize,
          Object.keys(CYLINDER_FACTORS).map((k) => ({ value: k, label: CYLINDER_FACTORS[k].name }))
        ),
        h(
          'label',
          { className: 'block text-xs font-semibold text-slate-700' },
          'Pressure (' + pressureUnit + ')',
          h(
            'div',
            { className: 'mt-1 flex gap-1.5' },
            h('input', {
              type: 'number',
              min: '0',
              value: gaugeValue,
              onChange: (e) => setGaugeValue(e.target.value),
              className: 'w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-2.5 py-2 text-xs font-bold text-[#0B1E45]'
            }),
            h(
              'button',
              {
                type: 'button',
                onClick: () => setPressureUnit((u) => (u === 'PSI' ? 'BAR' : 'PSI')),
                className: 'px-2.5 py-2 rounded-xl bg-[#0B1E45] text-white text-[11px] font-bold cursor-pointer'
              },
              pressureUnit
            )
          )
        ),
        fieldInput('Flow (L/min)', flowLpm, setFlowLpm, { min: '0.5', step: '0.5' })
      ),
      h(
        'div',
        { className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between' },
        h(
          'div',
          null,
          h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Safe Usable Runtime (above 200 PSI)'),
          h('div', { className: 'text-lg font-extrabold text-[#0B1E45]' }, Math.floor(totalMinutes / 60) + ' hr ' + (totalMinutes % 60) + ' min')
        ),
        h('span', { className: 'text-xs font-bold px-3 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47]' }, 'Factor: ' + cylMeta.factor)
)
),
cardShell(
Droplets,
'3. Infusion Flow & Drop-Rate Calculator',
'Volumetric pump rate (mL/hr) & gravity drip rate (gtt/min)',
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4' },
fieldInput('Volume (mL)', infVolume, setInfVolume, { min: '1' }),
fieldInput('Duration (min)', infMinutes, setInfMinutes, { min: '1' }),
fieldSelect('Set (gtt/mL)', dropFactor, setDropFactor, [
{ value: '10', label: '10 gtt/mL (Blood/Macro)' },
{ value: '15', label: '15 gtt/mL (Standard)' },
{ value: '20', label: '20 gtt/mL (Standard)' },
{ value: '60', label: '60 gtt/mL (Microdrip)' }
])
),
h(
'div',
{ className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between' },
h('div', null, h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Pump Flow Rate'), h('div', { className: 'text-lg font-extrabold text-[#0B1E45]' }, mlPerHour + ' mL/hr')),
h('div', { className: 'text-right' }, h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Gravity Drip Rate'), h('div', { className: 'text-lg font-extrabold text-[#1E98B0]' }, dropsPerMin + ' gtt/min'))
)
),
cardShell(
Activity,
'4. Biosignal ADC & AFE Sensitivity',
'Input-referred LSB resolution (µV) for ECG / EEG / EMG',
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4' },
fieldSelect('ADC Bits', adcBits, setAdcBits, [
{ value: '10', label: '10-bit' },
{ value: '12', label: '12-bit' },
{ value: '16', label: '16-bit' },
{ value: '24', label: '24-bit (ADS1299)' }
]),
fieldInput('Vref (mV)', vRefMv, setVRefMv, { min: '100' }),
fieldInput('AFE Gain', afeGain, setAfeGain, { min: '1' })
),
h(
'div',
{ className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between' },
h('div', null, h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Input-Referred LSB Step'), h('div', { className: 'text-lg font-extrabold text-[#0B1E45]' }, lsbUv + ' µV / bit')),
h('div', { className: 'text-right' }, h('div', { className: 'text-xs font-semibold text-slate-500' }, 'SNR Dynamic Range'), h('div', { className: 'text-lg font-extrabold text-[#4B56D2]' }, dynamicRangeDb + ' dB'))
)
),
cardShell(
BatteryCharging,
'5. Medical Battery Backup Runtime',
'Usable runtime at 80% end-of-life health & 85% converter efficiency',
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4' },
fieldSelect('Nominal Voltage (V)', batVolts, setBatVolts, [
{ value: '7.4', label: '7.4 V (Li-Ion 2S)' },
{ value: '11.1', label: '11.1 V (Li-Ion 3S)' },
{ value: '12', label: '12.0 V (SLA / LiFePO4)' },
{ value: '24', label: '24.0 V (2x12V Series)' }
]),
fieldInput('Capacity (Ah)', batAh, setBatAh, { min: '0.5', step: '0.1' }),
fieldInput('Device Load (W)', loadWatts, setLoadWatts, { min: '1' })
),
h(
'div',
{ className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between' },
h('div', null, h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Guaranteed Clinical Runtime'), h('div', { className: 'text-lg font-extrabold text-[#0B1E45]' }, Math.floor(batTotalMin / 60) + ' hr ' + (batTotalMin % 60) + ' min')),
h('span', { className: 'text-xs font-bold px-3 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47]' }, usableWh.toFixed(1) + ' Wh usable')
)
),
cardShell(
Radio,
'6. Biosignal RC Filter & Nyquist Designer',
'First-order -3dB cutoff frequency (fc) & anti-aliasing sample rate',
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4' },
fieldInput('Resistor R (kΩ)', resistorKohm, setResistorKohm, { min: '0.1', step: '0.1' }),
fieldInput('Capacitor C (nF)', capNf, setCapNf, { min: '0.1', step: '1' })
),
h(
'div',
{ className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between' },
h('div', null, h('div', { className: 'text-xs font-semibold text-slate-500' }, '-3dB Cutoff Frequency (fc)'), h('div', { className: 'text-lg font-extrabold text-[#0B1E45]' }, fcHz + ' Hz')),
h('div', { className: 'text-right' }, h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Min ADC Rate (2.5x)'), h('div', { className: 'text-lg font-extrabold text-[#1E98B0]' }, nyquistHz + ' Hz'))
)
),
cardShell(
Waves,
'7. Ultrasound Axial Resolution & Wavelength',
'Soft tissue acoustic propagation (c = 1540 m/s)',
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4' },
fieldInput('Transducer Freq (MHz)', usFreqMhz, setUsFreqMhz, { min: '1', max: '20', step: '0.5' }),
fieldSelect('Cycles per Pulse', pulseCycles, setPulseCycles, [
{ value: '2', label: '2 Cycles (Broadband Imaging)' },
{ value: '3', label: '3 Cycles (Standard B-Mode)' },
{ value: '5', label: '5 Cycles (Doppler Pulse)' }
])
),
h(
'div',
{ className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between' },
h('div', null, h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Acoustic Wavelength (λ)'), h('div', { className: 'text-lg font-extrabold text-[#0B1E45]' }, wavelengthMm + ' mm')),
h('div', { className: 'text-right' }, h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Axial Resolution (SPL/2)'), h('div', { className: 'text-lg font-extrabold text-[#4B56D2]' }, axialResMm + ' mm'))
)
),
cardShell(
ShieldCheck,
'8. HTM Equipment Risk & PPM Priority',
'Fennigkoh-Smith EM Score (Function + Risk + Maintenance)',
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4' },
fieldSelect('Function (2–10)', funcScore, setFuncScore, [
{ value: '10', label: '10 — Life Support' },
{ value: '9', label: '9 — Surgical / ICU Therapy' },
{ value: '7', label: '7 — Patient Monitoring' },
{ value: '5', label: '5 — Analytical Lab' },
{ value: '2', label: '2 — Miscellaneous' }
]),
fieldSelect('Physical Risk (1–5)', riskScore, setRiskScore, [
{ value: '5', label: '5 — Potential Patient Death' },
{ value: '4', label: '4 — Potential Injury' },
{ value: '3', label: '3 — Misdiagnosis / Delay' },
{ value: '1', label: '1 — No Significant Risk' }
]),
fieldSelect('Maintenance (1–5)', maintScore, setMaintScore, [
{ value: '5', label: '5 — Extensive (Mechanical/Fluid)' },
{ value: '4', label: '4 — Above Average' },
{ value: '3', label: '3 — Average Calibration' },
{ value: '1', label: '1 — Minimal Visual Check' }
])
),
h(
'div',
{ className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between gap-2' },
h('div', null, h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Recommended PPM Schedule'), h('div', { className: 'text-xs sm:text-sm font-extrabold text-[#0B1E45]' }, ppmInterval)),
h('span', { className: 'text-xs font-extrabold px-3 py-1 rounded-full bg-[#0B1E45] text-[#4FD1E8] shrink-0' }, 'EM: ' + emTotal + ' / 20')
)
),
cardShell(
Biohazard,
'9. Biohazard Autoclave Sterilization (F0 Lethality) Checker',
'Steam sterilization microbial kill equivalence at Tref = 121.1°C, z = 10°C (Minimum safe F0 >= 12 min)',
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4' },
fieldSelect('Chamber Temperature (°C)', sterilTempC, setSterilTempC, [
{ value: '121', label: '121.0°C (Standard Gravity Cycle)' },
{ value: '126', label: '126.0°C (Wrapped Instruments)' },
{ value: '132', label: '132.0°C (Pre-Vacuum Flash)' },
{ value: '134', label: '134.0°C (Prion / High-Risk Biohazard)' }
]),
fieldInput('Exposure Hold Time (min)', sterilMins, setSterilMins, { min: '1', max: '120' })
),
h(
'div',
{
className:
'rounded-xl p-4 flex items-center justify-between border ' +
(sterilPass ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900' : 'bg-amber-50/80 border-amber-200 text-amber-900')
},
h(
'div',
{ className: 'flex items-center gap-2.5' },
sterilPass ? h(CheckCircle2, { className: 'h-5 w-5 text-emerald-600 shrink-0' }) : h(AlertTriangle, { className: 'h-5 w-5 text-amber-600 shrink-0' }),
h(
'div',
null,
h('div', { className: 'text-sm font-extrabold' }, sterilPass ? 'VALIDATED — Biohazard Neutralized (F0 >= 12 min)' : 'INSUFFICIENT HOLD TIME — Increase Exposure'),
h('div', { className: 'text-xs opacity-85' }, 'Equivalent lethality at 121.1°C saturated steam')
)
),
h('span', { className: 'font-mono text-sm font-extrabold' }, 'F0 = ' + f0Value + ' min')
),
true,
true
)
);
}