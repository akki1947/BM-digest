# Biomedical Intel

Clinical engineering, medical device standards, open-source biomedical software, research projects, regulatory policy, and MENA/India hiring intelligence portal.

## Core Modules
- **Home**: Aggregated biomedical engineering and clinical technology news stream.
- **Software**: Open-source medical imaging, simulation, and clinical engineering software catalog.
- **Learning**: 7-track structured learning hub (`src/data/learning.json`).
- **Projects**: Open hardware, research, and biomedical engineering builds (`src/data/projects.json`).
- **Tools**: Clinical engineering calculators, decontamination templates, and reference tables.
- **Hiring**: 60-day biomedical engineering roles weighted toward UAE/GCC (MOHAP, DOH, DHA, CBAHI) and India (NABH).
- **Societies**: Global and regional biomedical engineering societies (`src/data/societies.json`).
- **Policy**: Regulatory frameworks including IEC 60601, IEC 62353, ISO 13485, ISO 14971, IEC 62304, FDA 524B/CDRH, EU MDR 2017/745, DICOMweb, HL7 v2, HL7 FHIR R4/R5, and WHO guidance.

## Release Notes
- Replaced broken `404` URLs in `src/data/learning.json` and fixed the nested protocol in `src/data/projects.json`.
- Removed the legacy `src/data/directory.json` import from `src/app/page.js`.
- Updated venture links, SOSV NY & SF naming, and label wrapping in `src/components/StartupHubView.js`.