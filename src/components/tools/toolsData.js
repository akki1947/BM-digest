export const IEC_LIMITS = {
  B: { label: 'Type B (Body / Non-Cardiac)', earthNc: 500, earthSfc: 1000, patientNc: 100, patientSfc: 500 },
  BF: { label: 'Type BF (Body Floating)', earthNc: 500, earthSfc: 1000, patientNc: 100, patientSfc: 500 },
  CF: { label: 'Type CF (Cardiac Floating)', earthNc: 500, earthSfc: 1000, patientNc: 10, patientSfc: 50 }
};

export const CYLINDER_FACTORS = {
  D: { name: 'D Cylinder (Portable)', factor: 0.16, fullPsi: 2000 },
  E: { name: 'E Cylinder (Transport / Crash Cart)', factor: 0.28, fullPsi: 2000 },
  M: { name: 'M Cylinder (Medium Ward)', factor: 1.56, fullPsi: 2200 },
  H: { name: 'H / K Cylinder (Bulk Manifold)', factor: 3.14, fullPsi: 2200 },
  JD: { name: 'JD Cylinder (MRI Non-Magnetic)', factor: 0.30, fullPsi: 2000 }
};

export const CLINICAL_TEMPLATES = [
  {
    id: 'biohazard-decon',
    title: 'Pre-Service Biohazard Decontamination & Equipment Quarantine Certificate',
    tag: 'Biohazard & Infection Control',
    content: [
      'BIOMEDICAL ENGINEERING - BIOHAZARD DECONTAMINATION CLEARANCE',
      '1. Equipment & Clinical Origin:',
      '   - Asset ID / Serial No.: [________________] | Department: [ICU / OR / Lab / Dialysis]',
      '   - Potential Contamination: [ ] Blood / Body Fluids  [ ] Airborne / Isolation  [ ] Cytotoxic  [ ] None',
      '2. Surface & Internal Decontamination Performed:',
      '   - Disinfectant Used: [e.g., 0.5% Sodium Hypochlorite / 70% IPA / Hydrogen Peroxide Wipes]',
      '   - Contact Time Verified: [>= 5 minutes] | Fluid Traps / Filters / Tubing Removed & Disposed',
      '3. PPE & Containment Requirements for HTM Engineer:',
      '   - Required PPE: [ ] Nitrile Gloves  [ ] Fluid-Resistant Gown  [ ] Face Shield / N95 Respirator',
      '   - Status Tag: [GREEN = Cleared for Bench Service] / [YELLOW BIOHAZARD = Quarantine Only]',
      '4. Clinical & Biomedical Sign-Off:',
      '   - Decontaminated By (Clinical Nurse / Lab Tech): ______________ Date/Time: __________',
      '   - Verified By (Biomedical Engineer): __________________________ Date/Time: __________'
    ].join('\n')
  },
  {
    id: 'acceptance',
    title: 'Incoming Medical Equipment Acceptance Checklist (IEC 62353 / JCI / DOH)',
    tag: 'HTM Commissioning',
    content: [
      'BIOMEDICAL ENGINEERING - INCOMING ACCEPTANCE PROTOCOL',
      '1. Asset & Purchase Verification:',
      '   - Verify Purchase Order, Model/Serial No., UDI Barcode, and Country of Origin.',
      '   - Confirm local regulatory approval (FDA 510(k)/PMA, CE MDR, UAE MOHAP/EDE/DOH).',
      '2. Physical & Accessory Inspection:',
      '   - Inspect chassis, display, wheels/brakes, power cord (Hospital Grade), and probes/cables.',
      '   - Confirm Operator Manual, Service Manual, and Preventive Maintenance (PPM) schedule received.',
      '3. Electrical Safety Test (IEC 62353):',
      '   - Protective Earth Resistance: < 0.2 Ohm (with detachable cord <= 0.3 Ohm).',
      '   - Insulation Resistance: > 2 MOhm (Mains to Earth) / > 70 MOhm (Type CF Applied Part).',
      '   - Equipment / Applied Part Leakage: PASS within Type B / BF / CF limits.',
      '4. Functional & Alarm Verification:',
      '   - Verify battery backup runtime, audible/visual high-priority alarms, and clinical parameter accuracy.',
      '   - Affix Asset Tag & Next PPM Due Date sticker prior to clinical handover.'
    ].join('\n')
  },
  {
    id: 'ppm',
    title: 'Preventive Maintenance (PPM) Field Protocol',
    tag: 'Scheduled Maintenance',
    content: [
      'PREVENTIVE MAINTENANCE (PPM) STANDARD WORKFLOW',
      '1. Pre-Service Lockout & Visual Inspection:',
      '   - Inspect enclosure, strain reliefs, cooling vents/filters, and fluid ingress seals.',
      '   - Clean internal dust/lint and replace air/bacteria filters per OEM interval.',
      '2. Battery & Power Supply Health:',
      '   - Measure open-circuit & load voltage; replace backup batteries > 24 months or < 80% capacity.',
      '3. Quantitative Calibration & Simulator Test:',
      '   - Patient Monitor: Test ECG (60/120 BPM), NIBP (120/80 mmHg), SpO2 (98%), and Temp (37.0 C).',
      '   - Infusion Pump: Verify flow accuracy within +/- 5% and occlusion alarm threshold.',
      '   - Defibrillator: Verify delivered energy (50J, 150J, 200J) into 50 Ohm analyzer & charge time < 7s.',
      '4. Post-Service Electrical Safety & CMMS Logging:',
      '   - Perform IEC 62353 leakage test, update CMMS work order, and affix green PPM pass label.'
    ].join('\n')
  },
  {
    id: 'iso14971',
    title: 'ISO 14971 Clinical Risk Assessment Matrix',
    tag: 'Risk Management',
    content: [
      'ISO 14971 MEDICAL DEVICE RISK EVALUATION TEMPLATE',
      '- Hazard Identified: [e.g., Microshock via intracardiac catheter / Infusion over-delivery]',
      '- Hazardous Situation: [e.g., Broken protective earth + fluid spill on patient monitor]',
      '- Harm: [e.g., Ventricular fibrillation / Adverse drug event]',
      '- Severity (S1-S5): S1 Negligible | S2 Minor | S3 Serious | S4 Critical | S5 Catastrophic',
      '- Probability (P1-P5): P1 Improbable | P2 Remote | P3 Occasional | P4 Probable | P5 Frequent',
      '- Risk Control Hierarchy (ISO 14971 Clause 7):',
      '  1. Inherent safety by design (e.g., galvanic CF isolation barrier)',
      '  2. Protective measures in device/manufacturing (e.g., dual-channel watchdog, drip sensor)',
      '  3. Information for safety & user training (e.g., IFU warning & periodic PPM testing)',
      '- Residual Risk Evaluation: Acceptable (ALARP verified) / Requires Design Mitigation.'
    ].join('\n')
  }
];

export const IEC_SYMBOLS = [
  { symbol: 'Type B', isolation: 'Earthed / Non-Isolated', maxPatientAc: '100 µA (NC) / 500 µA (SFC)', examples: 'Hospital beds, examination lamps, diagnostic ultrasound chassis' },
  { symbol: 'Type BF', isolation: 'Floating (F-Type)', maxPatientAc: '100 µA (NC) / 500 µA (SFC)', examples: 'ECG leads, NIBP cuffs, SpO2 sensors, fetal monitors, ventilators' },
  { symbol: 'Type CF', isolation: 'Cardiac Floating (Highest)', maxPatientAc: '10 µA (NC) / 50 µA (SFC)', examples: 'Direct cardiac catheters, pacemaker analyzers, invasive BP transducers' }
];

export const GAS_COLORS = [
  { gas: 'Oxygen (O2)', isoColor: 'White', usColor: 'Green', pinIndex: '2 - 5' },
  { gas: 'Medical Air', isoColor: 'Black & White Quarters', usColor: 'Yellow', pinIndex: '1 - 5' },
  { gas: 'Nitrous Oxide (N2O)', isoColor: 'Blue', usColor: 'Blue', pinIndex: '3 - 5' },
  { gas: 'Carbon Dioxide (CO2)', isoColor: 'Grey', usColor: 'Grey', pinIndex: '1 - 6' },
  { gas: 'Nitrogen (N2)', isoColor: 'Black', usColor: 'Black', pinIndex: '1 - 4' }
];

export const BIOSIGNAL_SPECS = [
  { signal: 'ECG (Diagnostic)', bandwidth: '0.05 – 150 Hz', amplitude: '0.5 – 5 mV', minSampleRate: '500 – 1000 Hz' },
  { signal: 'EEG (Scalp)', bandwidth: '0.5 – 100 Hz', amplitude: '10 – 100 µV', minSampleRate: '256 – 512 Hz' },
  { signal: 'EMG (Surface)', bandwidth: '10 – 500 Hz', amplitude: '0.1 – 5 mV', minSampleRate: '1000 – 2000 Hz' },
  { signal: 'PPG (Pulse Oximetry)', bandwidth: '0.5 – 10 Hz', amplitude: '1 – 10 mV (AC/DC)', minSampleRate: '50 – 100 Hz' },
  { signal: 'Invasive BP (IBP)', bandwidth: 'DC – 40 Hz', amplitude: '0 – 300 mmHg', minSampleRate: '100 – 250 Hz' }
];

export const HOSPITAL_POWER_ZONES = [
  { group: 'Group 0 (General Ward)', power: 'Standard TN-S Mains (230V 50Hz UAE/EU)', switchover: 'N/A', areas: 'Consultation rooms, waiting areas, non-applied part clinics' },
  { group: 'Group 1 (Diagnostic & Ward)', power: 'Essential UPS / Generator + RCD (30 mA)', switchover: '< 15 sec (UPS < 0.5s)', areas: 'General wards, radiology, physiotherapy, endoscopy suites' },
  { group: 'Group 2 (Critical Care / OT)', power: 'Medical IT Isolated Power System (IPS) + IMD', switchover: '< 0.5 sec (Zero-break)', areas: 'ICU, CCU, Operating Theatres, Cath Labs, Neonatal ICU' }
];

export const ULTRASOUND_PROBES = [
  { probe: 'Linear Array', freq: '7.5 – 15 MHz', depth: 'Shallow (1 – 6 cm)', apps: 'Vascular access, thyroid, breast, musculoskeletal, nerve blocks' },
  { probe: 'Curvilinear (Convex)', freq: '2.5 – 5 MHz', depth: 'Deep (10 – 25 cm)', apps: 'Abdominal, OB/GYN, FAST trauma exam, renal imaging' },
  { probe: 'Phased Array (Sector)', freq: '1.5 – 4 MHz', depth: 'Deep / Narrow Window', apps: 'Transthoracic echocardiography (TTE), transcranial Doppler' },
  { probe: 'Endocavitary', freq: '5 – 9 MHz', depth: 'Near-Field (2 – 8 cm)', apps: 'Transvaginal, transrectal, transesophageal (TEE) imaging' }
];

export const BIOHAZARD_WASTE_SPECS = [
  { stream: 'Infectious / Biohazard Waste', colorCode: 'Yellow Bag / Biohazard Symbol', container: 'Leak-proof autoclavable biohazard bag', disposal: 'Autoclave sterilization or licensed incineration (UAE Tadweer / WHO)' },
  { stream: 'Sharps (Needles, Scalpels, Glass)', colorCode: 'Yellow / Red Rigid Box', container: 'Puncture-resistant sharps container (max 3/4 full)', disposal: 'High-temperature incineration; never recap needles' },
  { stream: 'Pathological & Anatomical Waste', colorCode: 'Red Bag / Biohazard Symbol', container: 'Double-lined rigid leak-proof container', disposal: 'Dedicated pathological incineration' },
  { stream: 'Cytotoxic / Chemotherapy Waste', colorCode: 'Purple Bag / Cytotoxic Symbol', container: 'Rigid sealed cytotoxic drum', disposal: 'High-temp (>1100 C) rotary kiln incineration' },
  { stream: 'BSL-1 / BSL-2 / BSL-3 Labs', colorCode: 'Amber / Red Biohazard Signage', container: 'BSC Class II cabinet + HEPA exhaust (BSL-3)', disposal: 'Validated steam sterilization (121 C, 30 min) prior to exit' }
];

export const IEC_ALARMS = [
{ priority: 'High Priority', color: 'Flashing Red (1.4 – 2.8 Hz)', audio: '10-pulse burst (c-c-c-c-c)', action: 'Immediate operator response required (e.g., Asystole, Apnea, Occlusion)' },
{ priority: 'Medium Priority', color: 'Flashing Yellow (0.4 – 0.8 Hz)', audio: '3-pulse burst (c-c-c)', action: 'Prompt operator awareness (e.g., SpO2 low, HR limit, Battery low)' },
{ priority: 'Low Priority', color: 'Solid Cyan or Yellow', audio: '1 or 2 gentle tones', action: 'Operator awareness advisory (e.g., Lead off, Sensor check)' }
];