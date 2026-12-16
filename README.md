# Biomedical Intel

Clinical engineering, medical device standards, open-source biomedical software, research projects, regulatory policy, and MENA/India hiring intelligence portal.

## Core Modules
- **Home**: Aggregated biomedical engineering and clinical technology news stream.
- **Software**: Open-source medical imaging, simulation, and clinical engineering software catalog (src/data/software.json).
- **Learning**: 7-track knowledge hub with live RSS/Atom feeds and strict single-track zero-leakage classification (src/data/learning.json, src/lib/feeds/learningFeeds.js, src/app/api/learning-feed/route.js).
- **Projects**: Open hardware, research, and biomedical engineering builds (src/data/projects.json).
- **Tools**: Clinical engineering calculators, decontamination templates, and reference tables.
- **Hiring**: 60-day biomedical engineering roles weighted toward UAE/GCC (MOHAP, DOH, DHA, CBAHI) and India (NABH).
- **Societies**: Global and regional biomedical engineering societies (src/data/societies.json).
- **Policy**: Regulatory frameworks including IEC 60601, IEC 62353, ISO 13485, ISO 14971, IEC 62304, FDA 524B/CDRH, EU MDR 2017/745, DICOMweb, HL7 v2, HL7 FHIR R4/R5, and WHO guidance.

## Release Notes (2026-12-16 22:45 Asia/Dubai)
- Upgraded LearningView.js to the 7-track layout and mounted LearningFeedPanel.js.
- Added src/lib/feeds/learningFeeds.js and src/app/api/learning-feed/route.js with word-boundary scoring, negative exclusions, and noise filtering.
- Tagged all 31 curated records in src/data/learning.json with explicit track IDs.
