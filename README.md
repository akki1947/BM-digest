# Biomedical Intel

Clinical engineering, medical device standards, open-source biomedical software, research projects, regulatory policy, and MENA/India hiring intelligence portal.

## Release Notes (2026-12-17 00:42 Asia/Dubai)
- Split src/components/ToolsView.js into src/components/tools/toolsData.js, src/components/tools/CalculatorsPanel.js, and src/components/tools/TemplatesAndRefsPanel.js.
- Preserved all 9 BME/HTM calculators, 4 clinical templates, and 7 quick reference tables.
- Resolved all Critical, Major, and Minor audit findings across src/.
## Release Notes (2026-12-18 21:42 Asia/Dubai)

- Fixed root metadataBase/OpenGraph URLs, UTF-8 punctuation encoding, and stale search/category labels across layout.js, PortalWorkspace.js, and HomeView.js.
- Replaced synthetic visitor inflation and SSR ellipsis in VisitorCounter.js with organic session telemetry.
- Added sentence/word-boundary clipping (cleanSummary) and uniform DD MMM YYYY date formatting (formatPortalDate) across news, startup, and job feeds.
## Release Notes (2026-12-19 11:47 Asia/Dubai)

- Upgraded LearningView.js into a 4-mode Biomedical Academy & Career Workbench: 7-Track Curriculum, Medical Equipment Lab, BME Interview Prep Studio, and Career Prospects & Roadmaps.
- Added src/data/equipmentLab.json and EquipmentLabPanel.js with 8 core hospital devices, IEC 60601/62353 preventive maintenance checks, and verified free video lectures, PPT/slide modules, and service manuals.
- Added src/data/interviewPrep.json and InterviewPrepPanel.js covering Fresher, Intermediate, and Senior BME scenarios (including UAE DOH/DHA/MOHAP, Saudi CBAHI, and India NABH clinical audits) with persistent mastery tracking.
- Added src/data/careerRoadmaps.json and CareerRoadmapsPanel.js with Final-Year Student and Mid-Level Professional pathways across 5 MedTech tracks and enriched learning.json to 43 verified deep sub-page links.