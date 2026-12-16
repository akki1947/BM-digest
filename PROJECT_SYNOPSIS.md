# Project Synopsis: Biomedical Intel

- **Last Updated**: 2026-12-16 16:21 (Asia/Dubai)
- **Production URL**: https://vercel.app
- **Repository**: https://github.com
- **Stack**: Next.js App Router, React (React.createElement), Tailwind CSS, lucide-react
- **Encoding Policy**: UTF-8 without BOM across all source and documentation files

## Recent Release Summary
1. Fixed four 404 external links in `src/data/learning.json` (ECRI, OpenWHO, Fluke Biomedical, and MOHAP registered product directory).
2. Fixed the duplicate `https://` prefix in `src/data/projects.json`.
3. Decoupled `src/app/page.js` from legacy `src/data/directory.json` while keeping `PortalWorkspace` prop compatibility.
4. Updated `src/components/StartupHubView.js` to label SOSV NY & SF (formerly IndieBio) and allow natural wrapping on source and hub labels.