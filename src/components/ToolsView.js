'use client';

import React, { useState } from 'react';
import {
  Wrench,
  Calculator,
  ClipboardCheck,
  BookOpen,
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
  AlertTriangle,
  Copy,
  Check,
  ArrowLeft
} from 'lucide-react';

const h = React.createElement;

const TABS = [
  { id: 'calculators', label: '9 BME & HTM Calculators', icon: Calculator },
  { id: 'templates', label: '4 Clinical Templates', icon: ClipboardCheck },
  { id: 'reference', label: '7 Quick Reference Tables', icon: BookOpen }
];

const IEC_LIMITS = {
  B: { label: 'Type B (Body / Non-Cardiac)', earthNc: 500, earthSfc: 1000, patientNc: 100, patientSfc: 500 },
  BF: { label: 'Type BF (Body Floating)', earthNc: 500, earthSfc: 1000, patientNc: 100, patientSfc: 500 },
  CF: { label: 'Type CF (Cardiac Floating)', earthNc: 500, earthSfc: 1000, patientNc: 10, patientSfc: 50 }
};

const CYLINDER_FACTORS = {
  D: { name: 'D Cylinder (Portable)', factor: 0.16, fullPsi: 2000 },
  E: { name: 'E Cylinder (Transport / Crash Cart)', factor: 0.28, fullPsi: 2000 },
  M: { name: 'M Cylinder (Medium Ward)', factor: 1.56, fullPsi: 2200 },
  H: { name: 'H / K Cylinder (Bulk Manifold)', factor: 3.14, fullPsi: 2200 },
  JD: { name: 'JD Cylinder (MRI Non-Magnetic)', factor: 0.30, fullPsi: 2000 }
};

const CLINICAL_TEMPLATES = [
  {
    id: 'biohazard-decon',
    title: 'Pre-Service Biohazard Decontamination & Equipment Quarantine Certificate',
    tag: 'Biohazard & Infection Control',
    content: `BIOMEDICAL ENGINEERING - BIOHAZARD DECONTAMINATION CLEARANCE
1. Equipment & Clinical Origin:
   - Asset ID / Serial No.: [________________] | Department: [ICU / OR / Lab / Dialysis]
   - Potential Contamination: [ ] Blood / Body Fluids  [ ] Airborne / Isolation  [ ] Cytotoxic  [ ] None
2. Surface & Internal Decontamination Performed:
   - Disinfectant Used: [e.g., 0.5% Sodium Hypochlorite / 70% IPA / Hydrogen Peroxide Wipes]
   - Contact Time Verified: [>= 5 minutes] | Fluid Traps / Filters / Tubing Removed & Disposed
3. PPE & Containment Requirements for HTM Engineer:
   - Required PPE: [ ] Nitrile Gloves  [ ] Fluid-Resistant Gown  [ ] Face Shield / N95 Respirator
   - Status Tag: [GREEN = Cleared for Bench Service] / [YELLOW BIOHAZARD = Quarantine Only]
4. Clinical & Biomedical Sign-Off:
   - Decontaminated By (Clinical Nurse / Lab Tech): ______________ Date/Time: __________
   - Verified By (Biomedical Engineer): __________________________ Date/Time: __________`
  },
  {
    id: 'acceptance',
    title: 'Incoming Medical Equipment Acceptance Checklist (IEC 62353 / JCI / DOH)',
    tag: 'HTM Commissioning',
    content: `BIOMEDICAL ENGINEERING - INCOMING ACCEPTANCE PROTOCOL
1. Asset & Purchase Verification:
   - Verify Purchase Order, Model/Serial No., UDI Barcode, and Country of Origin.
   - Confirm local regulatory approval (FDA 510(k)/PMA, CE MDR, UAE MOHAP/DOH).
2. Physical & Accessory Inspection:
   - Inspect chassis, display, wheels/brakes, power cord (Hospital Grade), and probes/cables.
   - Confirm Operator Manual, Service Manual, and Preventive Maintenance (PPM) schedule received.
3. Electrical Safety Test (IEC 62353):
   - Protective Earth Resistance: < 0.2 Ohm (with detachable cord <= 0.3 Ohm).
   - Insulation Resistance: > 2 MOhm (Mains to Earth) / > 70 MOhm (Type CF Applied Part).
   - Equipment / Applied Part Leakage: PASS within Type B / BF / CF limits.
4. Functional & Alarm Verification:
   - Verify battery backup runtime, audible/visual high-priority alarms, and clinical parameter accuracy.
   - Affix Asset Tag & Next PPM Due Date sticker prior to clinical handover.`
  },
  {
    id: 'ppm',
    title: 'Preventive Maintenance (PPM) Field Protocol',
    tag: 'Scheduled Maintenance',
    content: `PREVENTIVE MAINTENANCE (PPM) STANDARD WORKFLOW
1. Pre-Service Lockout & Visual Inspection:
   - Inspect enclosure, strain reliefs, cooling vents/filters, and fluid ingress seals.
   - Clean internal dust/lint and replace air/bacteria filters per OEM interval.
2. Battery & Power Supply Health:
   - Measure open-circuit & load voltage; replace backup batteries > 24 months or < 80% capacity.
3. Quantitative Calibration & Simulator Test:
   - Patient Monitor: Test ECG (60/120 BPM), NIBP (120/80 mmHg), SpO2 (98%), and Temp (37.0 C).
   - Infusion Pump: Verify flow accuracy within +/- 5% and occlusion alarm threshold.
   - Defibrillator: Verify delivered energy (50J, 150J, 200J) into 50 Ohm analyzer & charge time < 7s.
4. Post-Service Electrical Safety & CMMS Logging:
   - Perform IEC 62353 leakage test, update CMMS work order, and affix green PPM pass label.`
  },
  {
    id: 'iso14971',
    title: 'ISO 14971 Clinical Risk Assessment Matrix',
    tag: 'Risk Management',
    content: `ISO 14971 MEDICAL DEVICE RISK EVALUATION TEMPLATE
- Hazard Identified: [e.g., Microshock via intracardiac catheter / Infusion over-delivery]
- Hazardous Situation: [e.g., Broken protective earth + fluid spill on patient monitor]
- Harm: [e.g., Ventricular fibrillation / Adverse drug event]
- Severity (S1-S5): S1 Negligible | S2 Minor | S3 Serious | S4 Critical | S5 Catastrophic
- Probability (P1-P5): P1 Improbable | P2 Remote | P3 Occasional | P4 Probable | P5 Frequent
- Risk Control Hierarchy (ISO 14971 Clause 7):
  1. Inherent safety by design (e.g., galvanic CF isolation barrier)
  2. Protective measures in device/manufacturing (e.g., dual-channel watchdog, drip sensor)
  3. Information for safety & user training (e.g., IFU warning & periodic PPM testing)
- Residual Risk Evaluation: Acceptable (ALARP verified) / Requires Design Mitigation.`
  }
];

const IEC_SYMBOLS = [
  { symbol: 'Type B', isolation: 'Earthed / Non-Isolated', maxPatientAc: '100 µA (NC) / 500 µA (SFC)', examples: 'Hospital beds, examination lamps, diagnostic ultrasound chassis' },
  { symbol: 'Type BF', isolation: 'Floating (F-Type)', maxPatientAc: '100 µA (NC) / 500 µA (SFC)', examples: 'ECG leads, NIBP cuffs, SpO2 sensors, fetal monitors, ventilators' },
  { symbol: 'Type CF', isolation: 'Cardiac Floating (Highest)', maxPatientAc: '10 µA (NC) / 50 µA (SFC)', examples: 'Direct cardiac catheters, pacemaker analyzers, invasive BP transducers' }
];

const GAS_COLORS = [
  { gas: 'Oxygen (O2)', isoColor: 'White', usColor: 'Green', pinIndex: '2 - 5' },
  { gas: 'Medical Air', isoColor: 'Black & White Quarters', usColor: 'Yellow', pinIndex: '1 - 5' },
  { gas: 'Nitrous Oxide (N2O)', isoColor: 'Blue', usColor: 'Blue', pinIndex: '3 - 5' },
  { gas: 'Carbon Dioxide (CO2)', isoColor: 'Grey', usColor: 'Grey', pinIndex: '1 - 6' },
  { gas: 'Nitrogen (N2)', isoColor: 'Black', usColor: 'Black', pinIndex: '1 - 4' }
];

const BIOSIGNAL_SPECS = [
  { signal: 'ECG (Diagnostic)', bandwidth: '0.05 – 150 Hz', amplitude: '0.5 – 5 mV', minSampleRate: '500 – 1000 Hz' },
  { signal: 'EEG (Scalp)', bandwidth: '0.5 – 100 Hz', amplitude: '10 – 100 µV', minSampleRate: '256 – 512 Hz' },
  { signal: 'EMG (Surface)', bandwidth: '10 – 500 Hz', amplitude: '0.1 – 5 mV', minSampleRate: '1000 – 2000 Hz' },
  { signal: 'PPG (Pulse Oximetry)', bandwidth: '0.5 – 10 Hz', amplitude: '1 – 10 mV (AC/DC)', minSampleRate: '50 – 100 Hz' },
  { signal: 'Invasive BP (IBP)', bandwidth: 'DC – 40 Hz', amplitude: '0 – 300 mmHg', minSampleRate: '100 – 250 Hz' }
];

const HOSPITAL_POWER_ZONES = [
  { group: 'Group 0 (General Ward)', power: 'Standard TN-S Mains (230V 50Hz UAE/EU)', switchover: 'N/A', areas: 'Consultation rooms, waiting areas, non-applied part clinics' },
  { group: 'Group 1 (Diagnostic & Ward)', power: 'Essential UPS / Generator + RCD (30 mA)', switchover: '< 15 sec (UPS < 0.5s)', areas: 'General wards, radiology, physiotherapy, endoscopy suites' },
  { group: 'Group 2 (Critical Care / OT)', power: 'Medical IT Isolated Power System (IPS) + IMD', switchover: '< 0.5 sec (Zero-break)', areas: 'ICU, CCU, Operating Theatres, Cath Labs, Neonatal ICU' }
];

const ULTRASOUND_PROBES = [
  { probe: 'Linear Array', freq: '7.5 – 15 MHz', depth: 'Shallow (1 – 6 cm)', apps: 'Vascular access, thyroid, breast, musculoskeletal, nerve blocks' },
  { probe: 'Curvilinear (Convex)', freq: '2.5 – 5 MHz', depth: 'Deep (10 – 25 cm)', apps: 'Abdominal, OB/GYN, FAST trauma exam, renal imaging' },
  { probe: 'Phased Array (Sector)', freq: '1.5 – 4 MHz', depth: 'Deep / Narrow Window', apps: 'Transthoracic echocardiography (TTE), transcranial Doppler' },
  { probe: 'Endocavitary', freq: '5 – 9 MHz', depth: 'Near-Field (2 – 8 cm)', apps: 'Transvaginal, transrectal, transesophageal (TEE) imaging' }
];

const BIOHAZARD_WASTE_SPECS = [
  { stream: 'Infectious / Biohazard Waste', colorCode: 'Yellow Bag / Biohazard Symbol', container: 'Leak-proof autoclavable biohazard bag', disposal: 'Autoclave sterilization or licensed incineration (UAE Tadweer / WHO)' },
  { stream: 'Sharps (Needles, Scalpels, Glass)', colorCode: 'Yellow / Red Rigid Box', container: 'Puncture-resistant sharps container (max 3/4 full)', disposal: 'High-temperature incineration; never recap needles' },
  { stream: 'Pathological & Anatomical Waste', colorCode: 'Red Bag / Biohazard Symbol', container: 'Double-lined rigid leak-proof container', disposal: 'Dedicated pathological incineration' },
  { stream: 'Cytotoxic / Chemotherapy Waste', colorCode: 'Purple Bag / Cytotoxic Symbol', container: 'Rigid sealed cytotoxic drum', disposal: 'High-temp (>1100 C) rotary kiln incineration' },
  { stream: 'BSL-1 / BSL-2 / BSL-3 Labs', colorCode: 'Amber / Red Biohazard Signage', container: 'BSC Class II cabinet + HEPA exhaust (BSL-3)', disposal: 'Validated steam sterilization (121 C, 30 min) prior to exit' }
];

const IEC_ALARMS = [
  { priority: 'High Priority', color: 'Flashing Red (1.4 – 2.8 Hz)', audio: '10-pulse burst (c-c-c-c-c)', action: 'Immediate operator response required (e.g., Asystole, Apnea, Occlusion)' },
  { priority: 'Medium Priority', color: 'Flashing Yellow (0.4 – 0.8 Hz)', audio: '3-pulse burst (c-c-c)', action: 'Prompt operator awareness (e.g., SpO2 low, HR limit, Battery low)' },
  { priority: 'Low Priority', color: 'Solid Cyan or Yellow', audio: '1 or 2 gentle tones', action: 'Operator awareness advisory (e.g., Lead off, Sensor check)' }
];

export default function ToolsView({ onBackHome }) {
  const [activeTab, setActiveTab] = useState('calculators');

  // 1. IEC 60601 / 62353 Leakage Calculator
  const [appliedType, setAppliedType] = useState('BF');
  const [testMode, setTestMode] = useState('patientNc');
  const [measuredUa, setMeasuredUa] = useState('42');

  // 2. Medical Gas Cylinder Duration
  const [cylSize, setCylSize] = useState('E');
  const [pressureUnit, setPressureUnit] = useState('PSI');
  const [gaugeValue, setGaugeValue] = useState('1600');
  const [flowLpm, setFlowLpm] = useState('4');

  // 3. Infusion Pump Flow / Drop-Rate
  const [infVolume, setInfVolume] = useState('500');
  const [infMinutes, setInfMinutes] = useState('120');
  const [dropFactor, setDropFactor] = useState('20');

  // 4. Biosignal ADC Sensitivity
  const [adcBits, setAdcBits] = useState('16');
  const [vRefMv, setVRefMv] = useState('3300');
  const [afeGain, setAfeGain] = useState('100');

  // 5. Battery Backup Runtime Estimator
  const [batVolts, setBatVolts] = useState('12');
  const [batAh, setBatAh] = useState('7.2');
  const [loadWatts, setLoadWatts] = useState('35');

  // 6. RC Biosignal Filter Cutoff Designer
  const [resistorKohm, setResistorKohm] = useState('10');
  const [capNf, setCapNf] = useState('100');

  // 7. Ultrasound Acoustic Wavelength & Axial Resolution
  const [usFreqMhz, setUsFreqMhz] = useState('5.0');
  const [pulseCycles, setPulseCycles] = useState('3');

// 8. HTM Equipment Management (EM) Priority Score
const [funcScore, setFuncScore] = useState('9');
const [riskScore, setRiskScore] = useState('5');
const [maintScore, setMaintScore] = useState('4');
  const [sterilTempC, setSterilTempC] = useState('121');
  const [sterilMins, setSterilMins] = useState('20');
const [copiedId, setCopiedId] = useState(null);
// Calculations
const limitObj = IEC_LIMITS[appliedType];
const activeLimit = limitObj[testMode];
const numericUa = parseFloat(measuredUa);
const iecValid = !isNaN(numericUa) && numericUa >= 0;
const iecPass = iecValid && numericUa <= activeLimit;
const cylMeta = CYLINDER_FACTORS[cylSize];
const rawPressure = parseFloat(gaugeValue) || 0;
const psiValue = pressureUnit === 'BAR' ? rawPressure * 14.5038 : rawPressure;
const safeUsablePsi = Math.max(0, psiValue - 200);
const rateLpm = Math.max(0.1, parseFloat(flowLpm) || 1);
const totalMinutes = Math.round((safeUsablePsi * cylMeta.factor) / rateLpm);
const gasHours = Math.floor(totalMinutes / 60);
const gasMins = totalMinutes % 60;
const volMl = Math.max(0, parseFloat(infVolume) || 0);
const durMin = Math.max(1, parseFloat(infMinutes) || 1);
const gttFactor = Math.max(1, parseFloat(dropFactor) || 20);
const mlPerHour = ((volMl / durMin) * 60).toFixed(1);
const dropsPerMin = Math.round((volMl * gttFactor) / durMin);
const bitsNum = parseInt(adcBits, 10) || 16;
const vrefNum = parseFloat(vRefMv) || 3300;
const gainNum = Math.max(1, parseFloat(afeGain) || 1);
const lsbUv = ((vrefNum * 1000) / (Math.pow(2, bitsNum) * gainNum)).toFixed(3);
const dynamicRangeDb = (6.02 * bitsNum + 1.76).toFixed(1);
const bV = Math.max(1, parseFloat(batVolts) || 12);
const bAh = Math.max(0.1, parseFloat(batAh) || 7.2);
const bW = Math.max(1, parseFloat(loadWatts) || 35);
const usableWh = bV * bAh * 0.85 * 0.8;
const batTotalMin = Math.round((usableWh / bW) * 60);
const batHrs = Math.floor(batTotalMin / 60);
const batMins = batTotalMin % 60;
const rOhms = Math.max(0.01, parseFloat(resistorKohm) || 10) * 1000;
const cFarads = Math.max(0.001, parseFloat(capNf) || 100) * 1e-9;
const fcHz = (1 / (2 * Math.PI * rOhms * cFarads)).toFixed(2);
const nyquistHz = Math.ceil(parseFloat(fcHz) * 2.5);
const freqHz = Math.max(0.5, parseFloat(usFreqMhz) || 5.0) * 1e6;
const cyclesNum = Math.max(1, parseInt(pulseCycles, 10) || 3);
const wavelengthMm = ((1540 / freqHz) * 1000).toFixed(3);
const axialResMm = ((parseFloat(wavelengthMm) * cyclesNum) / 2).toFixed(2);
const tC = parseFloat(sterilTempC) || 121;
  const tMin = Math.max(1, parseFloat(sterilMins) || 20);
  const f0Value = (tMin * Math.pow(10, (tC - 121.1) / 10)).toFixed(1);
  const sterilPass = parseFloat(f0Value) >= 12;

  const emTotal = (parseInt(funcScore, 10) || 0) + (parseInt(riskScore, 10) || 0) + (parseInt(maintScore, 10) || 0);
const ppmInterval =
emTotal >= 15
? 'High Priority — Quarterly / Semi-Annual PPM'
: emTotal >= 12
? 'Standard Priority — Semi-Annual / Annual PPM'
: 'Low Risk — Annual Inspection / User Verification';
const copyTemplate = (id, text) => {
if (typeof navigator !== 'undefined' && navigator.clipboard) {
navigator.clipboard.writeText(text).catch(() => {});
}
setCopiedId(id);
setTimeout(() => setCopiedId(null), 2000);
};
const renderTableCard = (title, headers, rows, renderCells) =>
h(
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
return h(
'div',
{ className: 'flex-1 flex flex-col bg-[#F4F8FA]' },
// Header Banner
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
// Sub-Tab Navigation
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
// Main Content Area
h(
'div',
{ className: 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8' },
activeTab === 'calculators'
? h(
'div',
{ className: 'grid grid-cols-1 lg:grid-cols-2 gap-6' },
// 1. IEC 60601 / 62353 Leakage Checker
h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs' },
h(
'div',
{ className: 'flex items-center gap-2.5 mb-4' },
h('div', { className: 'h-10 w-10 rounded-xl bg-[#E8F4F7] flex items-center justify-center' }, h(Zap, { className: 'h-5 w-5 text-[#1E98B0]' })),
h(
'div',
null,
h('h2', { className: 'text-base sm:text-lg font-bold text-[#0B1E45]' }, '1. IEC 60601 / 62353 Leakage Checker'),
h('p', { className: 'text-xs text-slate-500' }, 'Verify applied part patient & earth leakage limits (µA)')
)
),
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4' },
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Applied Part',
h(
'select',
{ value: appliedType, onChange: (e) => setAppliedType(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' },
h('option', { value: 'B' }, 'Type B'),
h('option', { value: 'BF' }, 'Type BF'),
h('option', { value: 'CF' }, 'Type CF')
)
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Condition',
h(
'select',
{ value: testMode, onChange: (e) => setTestMode(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' },
h('option', { value: 'patientNc' }, 'Patient (NC)'),
h('option', { value: 'patientSfc' }, 'Patient (SFC)'),
h('option', { value: 'earthNc' }, 'Earth (NC)'),
h('option', { value: 'earthSfc' }, 'Earth (SFC)')
)
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Measured (µA)',
h('input', { type: 'number', min: '0', step: '0.1', value: measuredUa, onChange: (e) => setMeasuredUa(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' })
)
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
// 2. Medical Gas Cylinder Duration Estimator
h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs' },
h(
'div',
{ className: 'flex items-center gap-2.5 mb-4' },
h('div', { className: 'h-10 w-10 rounded-xl bg-[#E8F4F7] flex items-center justify-center' }, h(Wind, { className: 'h-5 w-5 text-[#1E98B0]' })),
h(
'div',
null,
h('h2', { className: 'text-base sm:text-lg font-bold text-[#0B1E45]' }, '2. Medical Gas Cylinder Duration'),
h('p', { className: 'text-xs text-slate-500' }, 'Remaining O2 runtime including 200 PSI safe refill reserve')
)
),
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4' },
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Cylinder Size',
h(
'select',
{ value: cylSize, onChange: (e) => setCylSize(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' },
...Object.keys(CYLINDER_FACTORS).map((k) => h('option', { key: k, value: k }, CYLINDER_FACTORS[k].name))
)
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Pressure (' + pressureUnit + ')',
h(
'div',
{ className: 'mt-1 flex gap-1.5' },
h('input', { type: 'number', min: '0', value: gaugeValue, onChange: (e) => setGaugeValue(e.target.value), className: 'w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-2.5 py-2 text-xs font-bold text-[#0B1E45]' }),
h('button', { type: 'button', onClick: () => setPressureUnit((u) => (u === 'PSI' ? 'BAR' : 'PSI')), className: 'px-2.5 py-2 rounded-xl bg-[#0B1E45] text-white text-[11px] font-bold cursor-pointer' }, pressureUnit)
)
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Flow (L/min)',
h('input', { type: 'number', min: '0.5', step: '0.5', value: flowLpm, onChange: (e) => setFlowLpm(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' })
)
),
h(
'div',
{ className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between' },
h(
'div',
null,
h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Safe Usable Runtime (above 200 PSI)'),
h('div', { className: 'text-lg font-extrabold text-[#0B1E45]' }, gasHours + ' hr ' + gasMins + ' min')
),
h('span', { className: 'text-xs font-bold px-3 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47]' }, 'Factor: ' + cylMeta.factor)
)
),
// 3. Infusion Flow & Drop-Rate Calculator
h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs' },
h(
'div',
{ className: 'flex items-center gap-2.5 mb-4' },
h('div', { className: 'h-10 w-10 rounded-xl bg-[#E8F4F7] flex items-center justify-center' }, h(Droplets, { className: 'h-5 w-5 text-[#1E98B0]' })),
h(
'div',
null,
h('h2', { className: 'text-base sm:text-lg font-bold text-[#0B1E45]' }, '3. Infusion Flow & Drop-Rate Calculator'),
h('p', { className: 'text-xs text-slate-500' }, 'Volumetric pump rate (mL/hr) & gravity drip rate (gtt/min)')
)
),
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4' },
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Volume (mL)',
h('input', { type: 'number', min: '1', value: infVolume, onChange: (e) => setInfVolume(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' })
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Duration (min)',
h('input', { type: 'number', min: '1', value: infMinutes, onChange: (e) => setInfMinutes(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' })
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Set (gtt/mL)',
h(
'select',
{ value: dropFactor, onChange: (e) => setDropFactor(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' },
h('option', { value: '10' }, '10 gtt/mL (Blood/Macro)'),
h('option', { value: '15' }, '15 gtt/mL (Standard)'),
h('option', { value: '20' }, '20 gtt/mL (Standard)'),
h('option', { value: '60' }, '60 gtt/mL (Microdrip)')
)
)
),
h(
'div',
{ className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between' },
h(
'div',
null,
h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Pump Flow Rate'),
h('div', { className: 'text-lg font-extrabold text-[#0B1E45]' }, mlPerHour + ' mL/hr')
),
h(
'div',
{ className: 'text-right' },
h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Gravity Drip Rate'),
h('div', { className: 'text-lg font-extrabold text-[#1E98B0]' }, dropsPerMin + ' gtt/min')
)
)
),
// 4. Biosignal ADC & AFE Sensitivity
h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs' },
h(
'div',
{ className: 'flex items-center gap-2.5 mb-4' },
h('div', { className: 'h-10 w-10 rounded-xl bg-[#E8F4F7] flex items-center justify-center' }, h(Activity, { className: 'h-5 w-5 text-[#1E98B0]' })),
h(
'div',
null,
h('h2', { className: 'text-base sm:text-lg font-bold text-[#0B1E45]' }, '4. Biosignal ADC & AFE Sensitivity'),
h('p', { className: 'text-xs text-slate-500' }, 'Input-referred LSB resolution (µV) for ECG / EEG / EMG')
)
),
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4' },
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'ADC Bits',
h(
'select',
{ value: adcBits, onChange: (e) => setAdcBits(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' },
h('option', { value: '10' }, '10-bit'),
h('option', { value: '12' }, '12-bit'),
h('option', { value: '16' }, '16-bit'),
h('option', { value: '24' }, '24-bit (ADS1299)')
)
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Vref (mV)',
h('input', { type: 'number', min: '100', value: vRefMv, onChange: (e) => setVRefMv(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' })
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'AFE Gain',
h('input', { type: 'number', min: '1', value: afeGain, onChange: (e) => setAfeGain(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' })
)
),
h(
'div',
{ className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between' },
h(
'div',
null,
h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Input-Referred LSB Step'),
h('div', { className: 'text-lg font-extrabold text-[#0B1E45]' }, lsbUv + ' µV / bit')
),
h(
'div',
{ className: 'text-right' },
h('div', { className: 'text-xs font-semibold text-slate-500' }, 'SNR Dynamic Range'),
h('div', { className: 'text-lg font-extrabold text-[#4B56D2]' }, dynamicRangeDb + ' dB')
)
)
),
// 5. Medical Battery Backup Runtime Estimator
h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs' },
h(
'div',
{ className: 'flex items-center gap-2.5 mb-4' },
h('div', { className: 'h-10 w-10 rounded-xl bg-[#E8F4F7] flex items-center justify-center' }, h(BatteryCharging, { className: 'h-5 w-5 text-[#1E98B0]' })),
h(
'div',
null,
h('h2', { className: 'text-base sm:text-lg font-bold text-[#0B1E45]' }, '5. Medical Battery Backup Runtime'),
h('p', { className: 'text-xs text-slate-500' }, 'Usable runtime at 80% end-of-life health & 85% converter efficiency')
)
),
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4' },
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Nominal Voltage (V)',
h(
'select',
{ value: batVolts, onChange: (e) => setBatVolts(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' },
h('option', { value: '7.4' }, '7.4 V (Li-Ion 2S)'),
h('option', { value: '11.1' }, '11.1 V (Li-Ion 3S)'),
h('option', { value: '12' }, '12.0 V (SLA / LiFePO4)'),
h('option', { value: '24' }, '24.0 V (2x12V Series)')
)
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Capacity (Ah)',
h('input', { type: 'number', min: '0.5', step: '0.1', value: batAh, onChange: (e) => setBatAh(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' })
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Device Load (W)',
h('input', { type: 'number', min: '1', value: loadWatts, onChange: (e) => setLoadWatts(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' })
)
),
h(
'div',
{ className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between' },
h(
'div',
null,
h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Guaranteed Clinical Runtime'),
h('div', { className: 'text-lg font-extrabold text-[#0B1E45]' }, batHrs + ' hr ' + batMins + ' min')
),
h('span', { className: 'text-xs font-bold px-3 py-1 rounded-full bg-[#E8F4F7] text-[#0E3A47]' }, usableWh.toFixed(1) + ' Wh usable')
)
),
// 6. Biosignal RC Filter Cutoff & Nyquist Designer
h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs' },
h(
'div',
{ className: 'flex items-center gap-2.5 mb-4' },
h('div', { className: 'h-10 w-10 rounded-xl bg-[#E8F4F7] flex items-center justify-center' }, h(Radio, { className: 'h-5 w-5 text-[#1E98B0]' })),
h(
'div',
null,
h('h2', { className: 'text-base sm:text-lg font-bold text-[#0B1E45]' }, '6. Biosignal RC Filter & Nyquist Designer'),
h('p', { className: 'text-xs text-slate-500' }, 'First-order -3dB cutoff frequency (fc) & anti-aliasing sample rate')
)
),
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4' },
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Resistor R (kΩ)',
h('input', { type: 'number', min: '0.1', step: '0.1', value: resistorKohm, onChange: (e) => setResistorKohm(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' })
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Capacitor C (nF)',
h('input', { type: 'number', min: '0.1', step: '1', value: capNf, onChange: (e) => setCapNf(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' })
)
),
h(
'div',
{ className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between' },
h(
'div',
null,
h('div', { className: 'text-xs font-semibold text-slate-500' }, '-3dB Cutoff Frequency (fc)'),
h('div', { className: 'text-lg font-extrabold text-[#0B1E45]' }, fcHz + ' Hz')
),
h(
'div',
{ className: 'text-right' },
h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Min ADC Rate (2.5x)'),
h('div', { className: 'text-lg font-extrabold text-[#1E98B0]' }, nyquistHz + ' Hz')
)
)
),
// 7. Ultrasound Wavelength & Axial Resolution
h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs' },
h(
'div',
{ className: 'flex items-center gap-2.5 mb-4' },
h('div', { className: 'h-10 w-10 rounded-xl bg-[#E8F4F7] flex items-center justify-center' }, h(Waves, { className: 'h-5 w-5 text-[#1E98B0]' })),
h(
'div',
null,
h('h2', { className: 'text-base sm:text-lg font-bold text-[#0B1E45]' }, '7. Ultrasound Axial Resolution & Wavelength'),
h('p', { className: 'text-xs text-slate-500' }, 'Soft tissue acoustic propagation (c = 1540 m/s)')
)
),
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4' },
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Transducer Freq (MHz)',
h('input', { type: 'number', min: '1', max: '20', step: '0.5', value: usFreqMhz, onChange: (e) => setUsFreqMhz(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' })
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Cycles per Pulse',
h(
'select',
{ value: pulseCycles, onChange: (e) => setPulseCycles(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' },
h('option', { value: '2' }, '2 Cycles (Broadband Imaging)'),
h('option', { value: '3' }, '3 Cycles (Standard B-Mode)'),
h('option', { value: '5' }, '5 Cycles (Doppler Pulse)')
)
)
),
h(
'div',
{ className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between' },
h(
'div',
null,
h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Acoustic Wavelength (λ)'),
h('div', { className: 'text-lg font-extrabold text-[#0B1E45]' }, wavelengthMm + ' mm')
),
h(
'div',
{ className: 'text-right' },
h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Axial Resolution (SPL/2)'),
h('div', { className: 'text-lg font-extrabold text-[#4B56D2]' }, axialResMm + ' mm')
)
)
),
// 8. HTM Equipment Management (EM) PPM Priority Calculator
h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs' },
h(
'div',
{ className: 'flex items-center gap-2.5 mb-4' },
h('div', { className: 'h-10 w-10 rounded-xl bg-[#E8F4F7] flex items-center justify-center' }, h(ShieldCheck, { className: 'h-5 w-5 text-[#1E98B0]' })),
h(
'div',
null,
h('h2', { className: 'text-base sm:text-lg font-bold text-[#0B1E45]' }, '8. HTM Equipment Risk & PPM Priority'),
h('p', { className: 'text-xs text-slate-500' }, 'Fennigkoh-Smith EM Score (Function + Risk + Maintenance)')
)
),
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4' },
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Function (2–10)',
h(
'select',
{ value: funcScore, onChange: (e) => setFuncScore(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' },
h('option', { value: '10' }, '10 — Life Support'),
h('option', { value: '9' }, '9 — Surgical / ICU Therapy'),
h('option', { value: '7' }, '7 — Patient Monitoring'),
h('option', { value: '5' }, '5 — Analytical Lab'),
h('option', { value: '2' }, '2 — Miscellaneous')
)
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Physical Risk (1–5)',
h(
'select',
{ value: riskScore, onChange: (e) => setRiskScore(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' },
h('option', { value: '5' }, '5 — Potential Patient Death'),
h('option', { value: '4' }, '4 — Potential Injury'),
h('option', { value: '3' }, '3 — Misdiagnosis / Delay'),
h('option', { value: '1' }, '1 — No Significant Risk')
)
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Maintenance (1–5)',
h(
'select',
{ value: maintScore, onChange: (e) => setMaintScore(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' },
h('option', { value: '5' }, '5 — Extensive (Mechanical/Fluid)'),
h('option', { value: '4' }, '4 — Above Average'),
h('option', { value: '3' }, '3 — Average Calibration'),
h('option', { value: '1' }, '1 — Minimal Visual Check')
)
)
),
h(
'div',
{ className: 'rounded-xl p-4 bg-[#F4F8FA] border border-slate-200 flex items-center justify-between gap-2' },
h(
'div',
null,
h('div', { className: 'text-xs font-semibold text-slate-500' }, 'Recommended PPM Schedule'),
h('div', { className: 'text-xs sm:text-sm font-extrabold text-[#0B1E45]' }, ppmInterval)
),
h('span', { className: 'text-xs font-extrabold px-3 py-1 rounded-full bg-[#0B1E45] text-[#4FD1E8] shrink-0' }, 'EM: ' + emTotal + ' / 20')
)
),
// 9. Biohazard Autoclave Sterilization F0 Lethality Checker
h(
'div',
{ className: 'bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs lg:col-span-2' },
h(
'div',
{ className: 'flex items-center gap-2.5 mb-4' },
h('div', { className: 'h-10 w-10 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center' }, h(Biohazard, { className: 'h-5 w-5 text-amber-700' })),
h(
'div',
null,
h('h2', { className: 'text-base sm:text-lg font-bold text-[#0B1E45]' }, '9. Biohazard Autoclave Sterilization (F0 Lethality) Checker'),
h('p', { className: 'text-xs text-slate-500' }, 'Steam sterilization microbial kill equivalence at Tref = 121.1°C, z = 10°C (Minimum safe F0 >= 12 min)')
)
),
h(
'div',
{ className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4' },
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Chamber Temperature (°C)',
h(
'select',
{ value: sterilTempC, onChange: (e) => setSterilTempC(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' },
h('option', { value: '121' }, '121.0°C (Standard Gravity Cycle)'),
h('option', { value: '126' }, '126.0°C (Wrapped Instruments)'),
h('option', { value: '132' }, '132.0°C (Pre-Vacuum Flash)'),
h('option', { value: '134' }, '134.0°C (Prion / High-Risk Biohazard)')
)
),
h(
'label',
{ className: 'block text-xs font-semibold text-slate-700' },
'Exposure Hold Time (min)',
h('input', { type: 'number', min: '1', max: '120', value: sterilMins, onChange: (e) => setSterilMins(e.target.value), className: 'mt-1 w-full rounded-xl border border-slate-200 bg-[#F4F8FA] px-3 py-2 text-xs font-bold text-[#0B1E45]' })
)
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
)
)
)
: activeTab === 'templates'
? h(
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
)
: h(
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
),
// Back to Home Chip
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
h(ArrowLeft, { className: 'h-4 w-4 text-[#1E98B0]'
}),
h('span', null, 'Back to Home')
)
)
)
);
}