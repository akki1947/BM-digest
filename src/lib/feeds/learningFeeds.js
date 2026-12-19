import { cleanSummary } from './helpers';

export const LEARNING_TRACKS = [
  {
    id: 'foundations',
    num: '01',
    label: 'Foundations & Students',
    audience: 'Students',
    desc: 'Core anatomy, physiology, biomechanics, biomaterials, and open university lectures.'
  },
  {
    id: 'clinical-htm',
    num: '02',
    label: 'Clinical Eng & BMET',
    audience: 'Technicians',
    desc: 'Preventive maintenance, electrical safety testing, service manuals, and hospital HTM.'
  },
  {
    id: 'imaging-signals',
    num: '03',
    label: 'Imaging & Biosignals',
    audience: 'Engineers',
    desc: 'DICOMweb, PACS, HL7 FHIR telemetry, CT/MRI reconstruction, ECG/EEG processing, and toolkits.'
  },
  {
    id: 'standards-qms',
    num: '04',
    label: 'Standards, QMS & Cyber',
    audience: 'Professionals',
    desc: 'IEC 60601, IEC 62353, ISO 13485, ISO 14971, FDA 524B, EU MDR, DOH, DHA, MOHAP, CBAHI, and NABH.'
  },
  {
    id: 'lab-diagnostics',
    num: '05',
    label: 'Lab & Diagnostics',
    audience: 'Lab Scientists',
    desc: 'Hematology, clinical chemistry, microbiology, immunoassays, PCR, IVD, and biosensors.'
  },
  {
    id: 'research-methods',
    num: '06',
    label: 'Research & Preprints',
    audience: 'Researchers',
    desc: 'Peer-reviewed biomedical engineering studies, clinical device trials, and bioengineering preprints.'
  },
  {
    id: 'career-certs',
    num: '07',
    label: 'Certifications & CPD',
    audience: 'All Roles',
    desc: 'CBET, CCET, CCE, ICH GCP, free regulatory training modules, and continuing education.'
  }
];

function rssUrl(host, path) {
  return 'https://' + host + path;
}

export const LEARNING_RSS_FEEDS = [
  {
    id: 'pubmed-bme-core',
    name: 'PubMed: Biomedical & Clinical Eng',
    url: rssUrl('pubmed.ncbi.nlm.nih.gov', '/rss/search/1u1k5y0/?limit=20&format=abstract&term=biomedical+engineering+OR+clinical+engineering+OR+medical+device')
  },
  {
    id: 'biorxiv-bioeng',
    name: 'bioRxiv: Bioengineering',
    url: rssUrl('connect.biorxiv.org', '/biorxiv_xml.php?subject=bioengineering')
  },
  {
    id: 'biorxiv-biophysics',
    name: 'bioRxiv: Biophysics & Bioinstrumentation',
    url: rssUrl('connect.biorxiv.org', '/biorxiv_xml.php?subject=biophysics+bioinformatics')
  },
  {
    id: 'medrxiv-imaging-icu',
    name: 'medRxiv: Radiology, Informatics & ICU',
    url: rssUrl('connect.medrxiv.org', '/medrxiv_xml.php?subject=radiology_and_imaging+health_informatics+intensive_care_and_critical_care_medicine')
  },
  {
    id: 'jmir-bme',
    name: 'JMIR Biomedical Engineering',
    url: rssUrl('biomedeng.jmir.org', '/feed/atom')
  },
  {
    id: 'fda-meddev-news',
    name: 'FDA Medical Devices Updates',
    url: rssUrl('www.fda.gov', '/about-fda/contact-fda/stay-informed/rss-feeds/medical-devices/rss.xml')
  }
];

const LEGACY_CATEGORY_MAP = {
  'Technical documents': 'clinical-htm',
  'Medical Equipment Resources': 'clinical-htm',
  'Research Paper': 'research-methods',
  'Standards and safety': 'standards-qms',
  'Engineering tools': 'imaging-signals',
  'Free Courses': 'career-certs'
};

const GLOBAL_NOISE_RE = /\b(stock price|shareholder|dividend|box office|nfl|nba|fifa|recipe|cryptocurrency|bitcoin|real estate|celebrity|dietary risk|sunlight exposure|oseltamivir|methylphenidate|atomoxetine|melanoma|nevus)\b/i;

const TRACK_RULES = [
  {
    id: 'standards-qms',
    include: [
      { re: /\b(iec\s*60601|iec\s*62353|iec\s*62304|iec\s*81001|iec\s*82304|iec\s*80001)\b/i, w: 6 },
      { re: /\b(iso\s*13485|iso\s*14971|iso\s*15189|iso\s*10993|iso\s*11073)\b/i, w: 6 },
      { re: /\b(section\s*524b|524b|sbom|eu\s*mdr|2017\/745|ivdr|cdrh|510\(k\)|de\s*novo|pma|medical\s*device)\b/i, w: 5 },
      { re: /\b(nabh|cbahi|doh\s*abu\s*dhabi|dha\s*dubai|mohap|emirates\s*drug\s*establishment|qms|capa|dhf)\b/i, w: 5 },
      { re: /\b(cybersecurity|vulnerability\s*disclosure|recognized\s*consensus\s*standard|recall|safety\s*alert)\b/i, w: 5 }
    ],
    exclude: /\b(undergraduate\s*syllabus|histology\s*stain|blood\s*smear)\b/i
  },
  {
    id: 'clinical-htm',
    include: [
      { re: /\b(bmet|clinical\s*engineering|healthcare\s*technology\s*management|htm|cmms)\b/i, w: 6 },
      { re: /\b(preventive\s*maintenance|electrical\s*safety\s*test|leakage\s*current|defibrillator|infusion\s*pump)\b/i, w: 6 },
      { re: /\b(ventilator|patient\s*monitor|electrosurgical|anesthesia\s*workstation|autoclave|sterilizer|hemodialysis)\b/i, w: 5 },
      { re: /\b(equipment\s*lifecycle|incoming\s*inspection|service\s*manual|troubleshooting|calibration)\b/i, w: 5 }
    ],
    exclude: /\b(mouse\s*model|in\s*vivo|xenograft|gwas|transcriptomics)\b/i
  },
  {
    id: 'imaging-signals',
    include: [
      { re: /\b(dicom|dicomweb|pacs|hl7\s*fhir|hl7\s*v2|rdsr|ieee\s*11073)\b/i, w: 6 },
      { re: /\b(mri|ct\s*reconstruction|pet\/ct|spect|ultrasound|beamforming|photoacoustic|tomography)\b/i, w: 5 },
      { re: /\b(ecg|eeg|emg|ppg|wfdb|physionet|biosignal|waveform|segmentation|radiomics)\b/i, w: 5 }
    ],
    exclude: /\b(autoclave|sterilization\s*cycle|job\s*posting|salary)\b/i
  },
  {
    id: 'lab-diagnostics',
    include: [
      { re: /\b(hematology|haematology|clinical\s*chemistry|cellular\s*pathology|cytology|transfusion\s*science)\b/i, w: 6 },
      { re: /\b(microbiology|virology|immunoassay|elisa|pcr|flow\s*cytometry|point-of-care|ivd|in\s*vitro\s*diagnostic)\b/i, w: 5 },
      { re: /\b(full\s*blood\s*count|biomarker\s*assay|microfluidic|biosensor|lateral\s*flow)\b/i, w: 5 }
    ],
    exclude: /\b(electrical\s*safety\s*analyzer|leakage\s*current|pacs\s*archive)\b/i
  },
  {
    id: 'career-certs',
    include: [
      { re: /\b(cbet|ccet|cce|ich\s*gcp|gcp\s*e6|gclp|certification|accreditation|cpd|licensing\s*exam)\b/i, w: 6 },
      { re: /\b(competency-based|fellowship|internship|curriculum|continuing\s*education|training\s*module)\b/i, w: 5 }
    ],
    exclude: /\b(preprint|randomized\s*trial|finite\s*element)\b/i
  },
  {
    id: 'foundations',
    include: [
      { re: /\b(anatomy|physiology|biomechanics|biomaterials|bioinstrumentation|biomedical\s*education)\b/i, w: 5 },
      { re: /\b(textbook|lecture|introductory|first-year|undergraduate|tutorial|primer|study\s*guide)\b/i, w: 5 }
    ],
    exclude: /\b(510\(k\)|section\s*524b|preventive\s*maintenance\s*schedule)\b/i
  },
  {
    id: 'research-methods',
    include: [
      { re: /\b(biomedical\s*engineering|bioengineering|medical\s*device|neural\s*engineering|prosthetic|implantable)\b/i, w: 5 },
      { re: /\b(finite\s*element|tissue\s*engineering|drug\s*delivery|nanoparticle|organ-on-a-chip|clinical\s*trial)\b/i, w: 5 }
    ],
    exclude: /\b(cbet\s*exam|service\s*manual|preventive\s*maintenance)\b/i
  }
];

export function resolveCuratedTrack(item) {
  const explicit = item && item.track ? String(item.track) : '';
  if (LEARNING_TRACKS.some((t) => t.id === explicit)) {
    return explicit;
  }
  const classified = classifyLearningItem(item);
  if (classified) {
    return classified;
  }
  const legacy = item && item.category ? LEGACY_CATEGORY_MAP[item.category] : null;
  return legacy || null;
}

export function classifyLearningItem(item) {
  const title = String(item && item.title ? item.title : '');
  const summary = String(item && item.summary ? item.summary : '');
  const text = (title + ' ' + summary).trim();
  if (!text || GLOBAL_NOISE_RE.test(text)) {
    return null;
  }

  const scored = [];
  for (const rule of TRACK_RULES) {
    if (rule.exclude && rule.exclude.test(text)) {
      continue;
    }
    let score = 0;
    for (const term of rule.include) {
      if (term.re.test(title)) {
        score += term.w + 2;
      } else if (term.re.test(summary)) {
        score += term.w;
      }
    }
    if (score >= 5) {
      scored.push({ id: rule.id, score: score });
    }
  }

  if (scored.length === 0) {
    return null;
  }
  scored.sort((a, b) => b.score - a.score);
  if (scored.length > 1 && scored[0].score - scored[1].score < 2) {
    return null;
  }
  return scored[0].id;
}

export function partitionLearningFeed(items) {
  const buckets = {};
  for (const track of LEARNING_TRACKS) {
    buckets[track.id] = [];
  }
  const seen = new Set();

  for (const item of Array.isArray(items) ? items : []) {
    const url = String(item && (item.url || item.link) ? (item.url || item.link) : '').trim();
    if (!url.startsWith('https://') || seen.has(url)) {
      continue;
    }
    const track = classifyLearningItem(item);
    if (!track) {
      continue;
    }
    seen.add(url);
    buckets[track].push({
      title: String(item.title || '').trim(),
      summary: cleanSummary(item.summary || '', 190),
      url: url,
      source: String(item.source || item.sourceName || 'Verified Feed').trim(),
      pubDate: item.pubDate || null,
      track: track
    });
  }
  return buckets;
}