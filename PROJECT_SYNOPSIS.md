# Biomedical Intel - Project Synopsis & Architecture Log

**Live URL:** https://vercel.app
**Repository:** https://github.com

## 1. Core Architecture & Zero-Cost Protocol
* **Framework:** Next.js 15 App Router with React.createElement architecture, Tailwind CSS (Kliniko palette), and Fuse.js search.
* **ISR & CDN Edge Caching:** Homepage pre-renders live headlines on frame 1 via ISR (revalidate = 180s). Stateless /api/feed endpoint serves CDN-cached responses (s-maxage=300, stale-while-revalidate=900) with single-flight coalescing.
* **PWA & Client SWR:** Standalone installable PWA (public/manifest.json, public/sw.js, public/icon.svg) with Network-First + Offline Cache fallback for /api/* and post-mount localStorage SWR persistence.
* **Zero Paid APIs & Zero Database:** 100% stateless aggregation + curated static JSON datasets in src/data/.

## 2. Active Portal Modules
* **Home:** Default landing view displaying Spotlight (12 top-ranked stories across Featured Innovation, Research Spotlight, Emerging Technology, Project Showcase), News, Startups, Discoveries, AI & Robotics, and Safety & Recalls.
* **Directory:** Categorized biomedical equipment, manufacturer portals, standards, HTM safety, open datasets, and careers.
* **Software:** 24 open-source/free engineering software tools across 8 domains.
* **Learning:** 6 specialized learning tracks including live NIH PubMed & Europe PMC research papers and Medical Equipment Resources.
* Projects: 24 open-hardware, 3D printing, robotics, and design builds across 8 tracks.
* Hiring: Dedicated biomedical & clinical engineering career workspace ready for live feed integration.
* Societies: Regional & international biomedical engineering societies plus global conferences.
* Policy: Editorial transparency, attribution, and copyright declaration.

## 3. Latest Build & Release Log (2026-12-13 11:18 GST)
* Verified 4-source low-footprint aggregator (Google News Biomedical RSS, IEEE Spectrum BME RSS, NIH PubMed E-Utilities API, U.S. FDA OpenFDA Recalls API) with single-flight coalescing and 90-day freshness filtering.
* Deployed stateless CDN-cached /api/feed endpoint (s-maxage=300, stale-while-revalidate=900), 180s ISR, PWA service worker (public/sw.js), and post-mount localStorage SWR sync.
* Added crisp dynamic PNG favicons (src/app/icon.js, apple-icon.js) and 1200x630 social preview cards (opengraph-image.js, twitter-image.js).

## 4. Modular Feed Engine & Cloud Release (2026-12-13 11:47 GST)
* Refactored feed aggregation into modular units: src/lib/feeds/helpers.js, src/lib/feeds/sources.js, and src/lib/aggregator.js.
* Replaced datacenter-blocked RSS feeds with cloud-safe open REST APIs (OpenAlex Works, OpenAlex Discoveries, NIH RePORTER SBIR/STTR MedTech Startups, NIH PubMed E-Utilities, U.S. FDA OpenFDA Recalls) plus zero-regex IEEE Spectrum BME RSS parsing.
* Populated all 6 Home categories (12-item 4-pillar Spotlight, News, Startups, Discoveries, AI & Robotics, Safety & Recalls) with sports/noise exclusions and color-coded Spotlight pillar badges.

## 5. Minor Polish & Phase 9 Tools Release (2026-12-13 12:53 GST)
* Unified 'Biomedical Intel' wordmark across header and footer; expanded OpenAlex Works & Discoveries streams to populate all 12 Spotlight items.
* Built Phase 9 Tools & Utilities workbench (src/components/ToolsView.js): 9 interactive calculators (IEC 60601 leakage, medical gas duration, infusion flow/drop-rate, biosignal ADC sensitivity, battery backup runtime, RC filter cutoff, ultrasound axial resolution, HTM EM risk priority, and Biohazard Autoclave F0 sterilization), 4 copy-ready clinical & biohazard decontamination templates, and 7 quick reference tables (including UAE/WHO/OSHA biohazard waste & BSL-1 to BSL-4 segregation).

## 6. Global Startups Hub, Multi-Agency Recalls & Full URL Repair (2026-12-14 19:21 GST)
* Redesigned Startups tab into executive Global Biomedical Startups Hub (src/components/StartupHubView.js) with 3 KPI cards, sub-track pills, 2x2 featured ventures grid, and Global MedTech Hub Rankings + VC/Accelerator sidebar.
* Renamed Discovery/Discoveries to Invention/Inventions and removed duplicate card badges.
* Expanded Safety & Recalls with US FDA OpenFDA, Health Canada Medical Device Recalls, and CISA ICS-Medical Cybersecurity advisories.
* Audited and repaired all broken and root-domain URLs across Directory, Software, Learning, Projects, Societies, StartupHubView, and VisitorCounter.

## 7. Interactive Engagement Hub & Phase 8 Strict Biomedical Hiring Release (2026-12-14 22:17 GST)
* Added Interactive EngagementHub (src/components/EngagementHub.js) to HomeView: Persona Quick-Launch Tracks, Live ECG & Biosignal Oscilloscope Lab, and Daily BME & CBET Engineering Quiz.
* Built Phase 8 Biomedical Engineering Hiring & Fellowships Hub (src/lib/feeds/jobs.js, src/app/api/jobs/route.js, src/components/HiringView.js) with strict job-title filtering (Biomedical Engineer, Biomedical Technician / BMET, Clinical Engineer, Regulatory/QA, NIH Training Fellowships) and UAE/GCC + global OEM career portals.

## 8. Full Production Audit Resolution & Organic Counter Release (2026-12-14 23:12 GST)
* Fixed Critical Hiring leakage by removing datacenter-blocked RSS searches and enforcing strict biomedical/BMET/clinical role title validation in src/lib/feeds/jobs.js.
* Expanded OpenAlex Works & Discoveries window to 180 days so all 12 Spotlight items and Inventions populate reliably on Vercel.
* Removed redundant 'Global Spotlight' badge on Spotlight cards, added Direct Role-Specific Job Channels across all Hiring tracks, replaced ASCII arrows with crisp icons, and installed genuine organic visitor tracking in src/components/VisitorCounter.js.

## 9. Editorial Feed Redesign & Unified 7-Track Learning Hub Release (2026-12-15 01:36 GST)
* Redesigned HomeView.js into un-truncated 2-tier editorial cards with 5 focused category pills (Spotlight, News, Startups, Inventions, AI & Robotics).
* Consolidated Directory into Learning & Engineering Resources (7 tracks, 31 verified sub-page deep-links including Philips Healthcare UAE, Siemens Healthineers, GE HealthCare, Medtronic, PhysioNet, TCIA, and OpenNeuro) and streamlined top navigation to 8 core tabs.

## 10. Corporate Role Hierarchy & India / Middle East Hiring Expansion (2026-12-15 19:47 GST)
* Redefined HiringView.js role chips from Junior to Executive (Intern / Graduate, Technician / BMET, Biomedical / Clinical Eng, Field Service & Apps, R&D & Product Eng, QA / RA & Clinical, Manager / Lead, Director / Executive) with keyword sorting and organization type filters.
* Removed on-page keyword pill declarations, enforced a strict 60-day maximum job age, eliminated non-BME and research-grant leakage, and prioritized Intern/Graduate classification before Manager/Lead.
* Expanded job boards and hospital/OEM career portals with dedicated India (Naukri, LinkedIn India, Foundit, Apollo, Manipal, Fortis) and Middle East (Bayt, Naukrigulf, GulfTalent, LinkedIn MENA, KFSHRC, Hamad Medical Corp) plus UK and APAC coverage.

## 11. Software Stack Workbench Redesign & Feed Gap Fixes (2026-12-16 10:15 GST)
* Redesigned SoftwareView.js with a single-line hero heading, an enlarged interactive BME Stack Topology SVG diagram (L1 Hardware & CAD -> L2A ECG/EEG & L2B DICOM/PACS -> L3 AI & FEA -> L4 HL7/FHIR), underline domain tabs, and Cards/Matrix toggle backed by 16 verified documentation links in src/data/software.json.
* Added NCBI PubMed backfill for empty MedTech & Devices (News) streams in src/app/api/feed/route.js, stripped unused Safety & Recalls items, updated the Hospital Clinical / HTM card text, removed the Choose Your Engineering Track section from HomeView.js, and replaced the static 15,420 SSR fallback in VisitorCounter.js.
