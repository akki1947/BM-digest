# Biomedical Intel

Clinical engineering, medical device standards, open-source biomedical software, research projects, regulatory policy, and MENA/India hiring intelligence portal.

## Core Modules
- **Home**: Aggregated biomedical engineering and clinical technology news stream.
- **Software**: Open-source medical imaging, simulation, and clinical engineering software catalog (src/data/software.json).
- **Learning**: 7-track knowledge hub with 35 curated resources and live RSS/Atom feeds filtered with zero-leakage classification.
- **Projects**: Open hardware, research, and biomedical engineering builds (src/data/projects.json).
- **Tools**: Clinical engineering calculators, decontamination templates, and reference tables.
- **Hiring**: Strict 60-day biomedical engineering roles prioritized for UAE/GCC (DOH, DHA, MOHAP/EDE, CBAHI) and India (NABH).
- **Societies**: Global and regional biomedical engineering societies (src/data/societies.json).
- **Policy**: Regulatory frameworks including IEC 60601, IEC 62353, ISO 13485, ISO 14971, IEC 62304, FDA 524B/CDRH, EU MDR 2017/745, DICOMweb, HL7 v2, HL7 FHIR R4/R5, and WHO guidance.

## Release Notes (2026-12-17 00:27 Asia/Dubai)
- Added word-boundary matching for short acronyms (htm, qa, mri) and marked standing role channels with isChannel in src/lib/feeds/jobs.js.
- Added UAE/GCC and India regional priority sorting, future-date bounds on client cache, deep Stryker and Boston Scientific career URLs, Unicode arrows, and full portal title wrapping in src/components/HiringView.js.
