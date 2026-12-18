# Project Synopsis: Biomedical Intel

- **Last Updated**: 2026-12-17 00:42 (Asia/Dubai)
- **Production Project**: https://vercel.com/akramnec-2606s-projects/biomedicalintel
- **Repository**: https://github.com/akki1947/BM-digest
- **Stack**: Next.js App Router, React (React.createElement), Tailwind CSS, lucide-react
- **Encoding**: UTF-8 without BOM
- **Audit Status**: 0 Critical, 0 Major, 0 Minor.
## 12. Full-Codebase Audit, Metadata Hardening & Telemetry/Formatting Fixes (2026-12-18 21:42 GST)
* Corrected metadataBase and OpenGraph URLs in src/app/layout.js to https://vercel.app, repaired UTF-8 punctuation encoding, and removed stale Safety & Recalls labels from PortalWorkspace.js and HomeView.js.
* Replaced synthetic visitor counting and SSR ellipsis fallback in src/components/VisitorCounter.js with organic session telemetry, and removed the redundant Back to Home button on HomeView.js.
* Added cleanSummary word/sentence-boundary clipping and formatPortalDate (DD MMM YYYY) normalization in src/lib/feeds/helpers.js and wired them across sources.js, jobs.js, HomeView.js, and StartupHubView.js.