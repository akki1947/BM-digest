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