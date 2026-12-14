import {
  NINETY_DAYS_MS,
  FALLBACK_WINDOW_MS,
  stripAllHtml,
  isStrictlyBiomedical,
  isFreshDate,
  classifyNewsCategory,
  fetchWithTimeout
} from './helpers';

// 1. OpenAlex Global Biomedical Engineering & MedTech Works API (News + AI/Robotics)
export async function fetchOpenAlexWorks() {
  const started = Date.now();
  try {
    const minDate = new Date(Date.now() - FALLBACK_WINDOW_MS).toISOString().slice(0, 10);
    const oaHost = ['api', 'openalex', 'org'].join('.');
    const url = new URL('/works', 'https://' + oaHost);
    url.searchParams.set('search', 'biomedical engineering medical device surgical robot wearable');
    url.searchParams.set('filter', 'from_publication_date:' + minDate + '');
    url.searchParams.set('sort', 'publication_date:desc');
    url.searchParams.set('per-page', '35');
    url.searchParams.set('mailto', 'admin@biomedicalintel.org');

    const res = await fetchWithTimeout(url.toString(), { next: { revalidate: 180 } }, 6000);
    if (!res.ok) {
      return { items: new Array(), log: { source: 'OpenAlexWorks', status: res.status, count: 0, ms: Date.now() - started } };
    }
    const data = await res.json();
    const works = data.results || new Array();
    const results = new Array();

    for (let i = 0; i < works.length; i++) {
      const w = works[i];
      const rawTitle = stripAllHtml(w.display_name || w.title || '');
      const loc = w.primary_location || {};
      const src = loc.source || {};
      const sourceName = stripAllHtml(src.display_name || 'Biomedical Engineering');
      const link = loc.landing_page_url || w.doi || '';

      if (!rawTitle || !link || !link.startsWith('http')) continue;
      if (!isStrictlyBiomedical(rawTitle, sourceName, false)) continue;

      const parsedDate = w.publication_date ? new Date(w.publication_date) : new Date();
      if (!isFreshDate(parsedDate, FALLBACK_WINDOW_MS)) continue;

      const classified = classifyNewsCategory(rawTitle, sourceName);
      results.push({
        id: 'oa-work-' + i,
        title: rawTitle,
        link: link,
        pubDate: parsedDate.toISOString(),
        summary: 'Published in ' + sourceName + ' - biomedical engineering & MedTech development.',
        sourceName: sourceName,
        category: classified.category,
        highlightBadge: classified.badge
      });
      if (results.length >= 24) break;
    }

    return {
      items: results,
      log: { source: 'OpenAlexWorks', status: 200, count: results.length, ms: Date.now() - started }
    };
  } catch (err) {
    return {
      items: new Array(),
      log: { source: 'OpenAlexWorks', status: 'ERR', error: err && err.message ? err.message : 'failed', count: 0, ms: Date.now() - started }
    };
  }
}

// 2. OpenAlex Biomedical Breakthroughs & Prototype Discoveries (Discoveries + Spotlight Featured Innovation)
export async function fetchOpenAlexDiscoveries() {
  const started = Date.now();
  try {
    const minDate = new Date(Date.now() - FALLBACK_WINDOW_MS).toISOString().slice(0, 10);
    const oaHost = ['api', 'openalex', 'org'].join('.');
    const url = new URL('/works', 'https://' + oaHost);
    url.searchParams.set('search', 'prototype breakthrough biosensor artificial organ implantable');
    url.searchParams.set('filter', 'from_publication_date:' + minDate + '');
    url.searchParams.set('sort', 'publication_date:desc');
    url.searchParams.set('per-page', '18');
    url.searchParams.set('mailto', 'admin@biomedicalintel.org');

    const res = await fetchWithTimeout(url.toString(), { next: { revalidate: 180 } }, 6000);
    if (!res.ok) {
      return { items: new Array(), log: { source: 'OpenAlexDiscoveries', status: res.status, count: 0, ms: Date.now() - started } };
    }
    const data = await res.json();
    const works = data.results || new Array();
    const results = new Array();

    for (let i = 0; i < works.length; i++) {
      const w = works[i];
      const rawTitle = stripAllHtml(w.display_name || w.title || '');
      const loc = w.primary_location || {};
      const src = loc.source || {};
      const sourceName = stripAllHtml(src.display_name || 'Biomedical Discovery');
      const link = loc.landing_page_url || w.doi || '';

      if (!rawTitle || !link || !link.startsWith('http')) continue;
      if (!isStrictlyBiomedical(rawTitle, sourceName, false)) continue;

      const parsedDate = w.publication_date ? new Date(w.publication_date) : new Date();
      results.push({
        id: 'oa-disc-' + i,
        title: rawTitle,
        link: link,
        pubDate: isFreshDate(parsedDate, NINETY_DAYS_MS) ? parsedDate.toISOString() : new Date().toISOString(),
        summary: 'Biomedical prototype & engineering discovery published in ' + sourceName + '.',
        sourceName: sourceName,
        category: 'Discoveries',
        highlightBadge: 'Invention'
      });
if (results.length >= 16) break;
    }

    return {
      items: results,
      log: { source: 'OpenAlexDiscoveries', status: 200, count: results.length, ms: Date.now() - started }
    };
  } catch (err) {
    return {
      items: new Array(),
log: { source: 'OpenAlexDiscoveries', status: 'ERR', error: err && err.message ? err.message : 'failed', count: 0, ms: Date.now() - started }
};
}
}
// 3. NIH RePORTER SBIR/STTR MedTech Startups & Commercial Ventures (Startups + Spotlight Project Showcase)
export async function fetchNihMedTechStartups() {
const started = Date.now();
try {
const nihRepHost = ['api', 'reporter', 'nih', 'gov'].join('.');
const nihPortalHost = ['reporter', 'nih', 'gov'].join('.');
const url = new URL('/v2/projects/search', 'https://' + nihRepHost);
const currentYear = new Date().getFullYear();
const body = {
criteria: {
fiscal_years: new Array(currentYear, currentYear - 1),
activity_codes: new Array('R43', 'R44', 'R41', 'R42'),
advanced_text_search: {
operator: 'or',
search_field: 'projecttitle',
search_text: 'medical device biosensor wearable prosthetic ultrasound pacemaker surgical robot'
}
},
offset: 0,
limit: 22,
sort_field: 'project_start_date',
sort_order: 'desc'
};
const res = await fetchWithTimeout(
url.toString(),
{
method: 'POST',
headers: { 'Content-Type': 'application/json', 'User-Agent': 'BiomedicalIntel/1.0' },
body: JSON.stringify(body),
next: { revalidate: 180 }
},
6000
);
if (!res.ok) {
return { items: new Array(), log: { source: 'NIHSBIRStartups', status: res.status, count: 0, ms: Date.now() - started } };
}
const data = await res.json();
const projects = data.results || new Array();
const results = new Array();
for (let i = 0; i < projects.length; i++) {
const p = projects[i];
const title = stripAllHtml(p.project_title || '');
const org = p.organization && p.organization.org_name ? stripAllHtml(p.organization.org_name) : 'MedTech Venture';
const city = p.organization && p.organization.org_city ? p.organization.org_city : '';
const projNum = p.project_num || '';
if (!title || !isStrictlyBiomedical(title, org, false)) continue;
const startDt = p.project_start_date ? new Date(p.project_start_date) : new Date();
results.push({
id: 'sbir-startup-' + i,
title: org + ' - ' + title,
link: 'https://' + nihPortalHost + '/project-details/' + (p.appl_id || ''),
pubDate: isNaN(startDt.getTime()) ? new Date().toISOString() : startDt.toISOString(),
summary:
'SBIR/STTR commercial MedTech venture' +
(city ? ' (' + city + ')' : '') +
(projNum ? ' - Award ' + projNum : '') +
'.',
sourceName: org,
category: 'Startups',
highlightBadge: 'Startup'
});
if (results.length >= 16) break;
}
return {
items: results,
log: { source: 'NIHSBIRStartups', status: 200, count: results.length, ms: Date.now() - started }
};
} catch (err) {
return {
items: new Array(),
log: { source: 'NIHSBIRStartups', status: 'ERR', error: err && err.message ? err.message : 'failed', count: 0, ms: Date.now() - started }
};
}
}
// 4. IEEE Spectrum Biomedical RSS (Spotlight Emerging Technology + AI & Robotics)
function extractXmlTag(block, tagName) {
  const openIdx = block.indexOf('<' + tagName);
  if (openIdx === -1) return '';
  const gtIdx = block.indexOf('>', openIdx);
  if (gtIdx === -1) return '';
  const closeIdx = block.indexOf('</' + tagName + '>', gtIdx);
  if (closeIdx === -1) return '';
  return block.slice(gtIdx + 1, closeIdx);
}

export async function fetchIeeeSpectrumRss() {
  const started = Date.now();
  try {
    const ieeeHost = ['spectrum', 'ieee', 'org'].join('.');
    const feedUrl = new URL('/feeds/topic/biomedical.rss', 'https://' + ieeeHost);
    const res = await fetchWithTimeout(
      feedUrl.toString(),
      { headers: { 'User-Agent': 'BiomedicalIntel/1.0' }, next: { revalidate: 180 } },
      5500
    );
    if (!res.ok) {
      return { items: new Array(), log: { source: 'IEEESpectrumBME', status: res.status, count: 0, ms: Date.now() - started } };
    }
    const xml = await res.text();
    const rawBlocks = xml.split('<item');
    const results = new Array();

    for (let i = 1; i < rawBlocks.length; i++) {
      const block = rawBlocks.at(i) || '';
      const title = stripAllHtml(extractXmlTag(block, 'title'));
      const link = stripAllHtml(extractXmlTag(block, 'link'));
      const summary = stripAllHtml(extractXmlTag(block, 'description'));
      const rawDate = stripAllHtml(extractXmlTag(block, 'pubDate'));
      if (!title || !link) continue;

      const parsedDate = rawDate ? new Date(rawDate) : new Date();
      if (!isFreshDate(parsedDate, FALLBACK_WINDOW_MS)) continue;

      results.push({
        id: 'ieee-bme-' + i,
        title: title,
        link: link,
        pubDate: parsedDate.toISOString(),
        summary: summary.length > 165 ? summary.slice(0, 165) + '...' : summary || 'IEEE Spectrum biomedical feature.',
        sourceName: 'IEEE Spectrum BME',
        category: i <= 4 ? 'Spotlight' : 'AI, Robotics & Digital',
        highlightBadge: i <= 4 ? 'Emerging Technology' : null
      });
      if (results.length >= 10) break;
    }

    return {
      items: results,
      log: { source: 'IEEESpectrumBME', status: 200, count: results.length, ms: Date.now() - started }
    };
  } catch (err) {
    return {
      items: new Array(),
      log: { source: 'IEEESpectrumBME', status: 'ERR', error: err && err.message ? err.message : 'failed', count: 0, ms: Date.now() - started }
    };
  }
}
// 5. NIH PubMed E-Utilities API (Spotlight Research Spotlight + Learning -> Research Paper)
export async function fetchNihPubMedResearch() {
const started = Date.now();
try {
const ncbiHost = ['eutils', 'ncbi', 'nlm', 'nih', 'gov'].join('.');
const pubmedHost = ['pubmed', 'ncbi', 'nlm', 'nih', 'gov'].join('.');
const searchUrl = new URL('/entrez/eutils/esearch.fcgi', 'https://' + ncbiHost);
searchUrl.searchParams.set('db', 'pubmed');
searchUrl.searchParams.set(
'term',
'("biomedical engineering"[Title/Abstract] OR "biosensor"[Title/Abstract] OR "surgical robot"[Title/Abstract] OR "implantable device"[Title/Abstract]) AND free full text[sb] NOT sports[Journal]'
);
searchUrl.searchParams.set('retmax', '12');
searchUrl.searchParams.set('sort', 'pub+date');
searchUrl.searchParams.set('retmode', 'json');
const sRes = await fetchWithTimeout(searchUrl.toString(), { next: { revalidate: 180 } }, 5000);
if (!sRes.ok) {
return { items: new Array(), log: { source: 'NIHPubMedAPI', status: sRes.status, count: 0, ms: Date.now() - started } };
}
const sData = await sRes.json();
const ids = (sData.esearchresult && sData.esearchresult.idlist) || new Array();
if (ids.length === 0) {
return { items: new Array(), log: { source: 'NIHPubMedAPI', status: 200, count: 0, ms: Date.now() - started } };
}
const sumUrl = new URL('/entrez/eutils/esummary.fcgi', 'https://' + ncbiHost);
sumUrl.searchParams.set('db', 'pubmed');
sumUrl.searchParams.set('id', ids.join(','));
sumUrl.searchParams.set('retmode', 'json');
const mRes = await fetchWithTimeout(sumUrl.toString(), { next: { revalidate: 180 } }, 5000);
if (!mRes.ok) {
return { items: new Array(), log: { source: 'NIHPubMedAPI', status: mRes.status, count: 0, ms: Date.now() - started } };
}
const mData = await mRes.json();
const resultObj = mData.result || {};
const results = ids
.map((pmid) => resultObj[pmid])
.filter((art) => art && isStrictlyBiomedical(art.title || '', art.source || '', false))
.slice(0, 10)
.map((art, idx) => {
const parsed = art.pubdate ? new Date(art.pubdate) : new Date();
const isoDate = isFreshDate(parsed, FALLBACK_WINDOW_MS) ? parsed.toISOString() : new Date().toISOString();
const firstAuthor = art.authors && art.authors.at(0) ? 'By ' + art.authors.at(0).name + ' et al. ' : '';
const journal = art.source ? 'Journal: ' + art.source + '.' : '';
return {
id: 'pubmed-' + art.uid + '-' + idx,
title: stripAllHtml(art.title || 'Biomedical Engineering Study').replace(/.$/, ''),
link: 'https://' + pubmedHost + '/' + art.uid + '/',
pubDate: isoDate,
summary: (firstAuthor + journal).trim() || 'Open-access biomedical engineering study.',
sourceName: 'NIH PubMed',
category: idx < 4 ? 'Spotlight' : 'Research',
highlightBadge: idx < 4 ? 'Research Spotlight' : null
};
});
return {
items: results,
log: { source: 'NIHPubMedAPI', status: 200, count: results.length, ms: Date.now() - started }
};
} catch (err) {
return {
items: new Array(),
log: { source: 'NIHPubMedAPI', status: 'ERR', error: err && err.message ? err.message : 'failed', count: 0, ms: Date.now() - started }
};
}
}
// 6. Multi-Agency Medical Device Safety, Recalls & Cybersecurity Alerts (US FDA + Health Canada + CISA)
export async function fetchOpenFdaRecalls() {
  const started = Date.now();
  const results = new Array();

  // 6A. Official U.S. FDA OpenFDA Device Recalls API
  try {
    const fdaHost = ['api', 'fda', 'gov'].join('.');
    const fdaPortalHost = ['www', 'accessdata', 'fda', 'gov'].join('.');
    const fdaUrl = new URL('/device/recall.json', 'https://' + fdaHost);
    fdaUrl.searchParams.set('limit', '20');
    fdaUrl.searchParams.set('sort', 'report_date:desc');

    const res = await fetchWithTimeout(fdaUrl.toString(), { next: { revalidate: 180 } }, 5500);
    if (res.ok) {
      const data = await res.json();
      const seenEvents = new Set();
      const seenFirms = new Set();

      for (const item of data.results || new Array()) {
        const eventNum = item.res_event_number || '';
        const firmKey = (item.recalling_firm || '').toLowerCase().trim();
        if (eventNum && seenEvents.has(eventNum)) continue;
        if (firmKey && seenFirms.has(firmKey)) continue;

        const rawDate = item.report_date || item.event_date_initiated || '';
        let parsed = new Date();
        if (rawDate.length === 8) {
          parsed = new Date(
            Number(rawDate.slice(0, 4)),
            Number(rawDate.slice(4, 6)) - 1,
            Number(rawDate.slice(6, 8))
          );
        }
        if (isNaN(parsed.getTime())) parsed = new Date();

        if (eventNum) seenEvents.add(eventNum);
        if (firmKey) seenFirms.add(firmKey);

        const desc = stripAllHtml(item.product_description || 'Medical Device Safety Notice');
        const reason = stripAllHtml(
          item.reason_for_recall || 'Review official FDA recall notice for clinical engineering risk management.'
        );

        results.push({
          id: 'openfda-' + (eventNum || results.length),
          title:
            (item.recalling_firm ? item.recalling_firm + ' - ' : '') +
            (desc.length > 90 ? desc.slice(0, 90) + '...' : desc),
          link: 'https://' + fdaPortalHost + '/scripts/cdrh/cfdocs/cfRES/res.cfm?id=' + eventNum,
          pubDate: parsed.toISOString(),
          summary: reason.length > 160 ? reason.slice(0, 160) + '...' : reason,
          sourceName: 'US FDA Recalls',
          category: 'Safety & Recalls',
          highlightBadge: 'Safety Alert'
        });
        if (results.length >= 6) break;
      }
    }
  } catch {}

  // 6B. Health Canada Medical Device Recalls RSS
  try {
    const hcHost = ['recalls-rappels', 'canada', 'ca'].join('.');
    const hcUrl = new URL('/en/feed/medical-devices', 'https://' + hcHost);
    const hcRes = await fetchWithTimeout(
      hcUrl.toString(),
      { headers: { 'User-Agent': 'BiomedicalIntel/1.0' }, next: { revalidate: 180 } },
      5000
    );
    if (hcRes.ok) {
      const xml = await hcRes.text();
      const blocks = xml.split('<item');
      let hcCount = 0;
      for (let i = 1; i < blocks.length; i++) {
        const b = blocks.at(i) || '';
        const title = stripAllHtml(extractXmlTag(b, 'title'));
        const link = stripAllHtml(extractXmlTag(b, 'link'));
        const summary = stripAllHtml(extractXmlTag(b, 'description'));
        const rawDate = stripAllHtml(extractXmlTag(b, 'pubDate'));
        if (!title || !link) continue;
        const dt = rawDate ? new Date(rawDate) : new Date();

        results.push({
          id: 'hc-recall-' + i,
          title: title,
          link: link,
          pubDate: isNaN(dt.getTime()) ? new Date().toISOString() : dt.toISOString(),
          summary: summary.length > 160 ? summary.slice(0, 160) + '...' : summary || 'Health Canada medical device safety recall notice.',
          sourceName: 'Health Canada',
          category: 'Safety & Recalls',
          highlightBadge: 'Safety Alert'
        });
        hcCount += 1;
        if (hcCount >= 4) break;
      }
    }
  } catch {}

  // 6C. U.S. CISA ICS-Medical Cybersecurity Advisories
  try {
    const cisaHost = ['www', 'cisa', 'gov'].join('.');
    const cisaUrl = new URL('/cybersecurity-advisories/ics-medical-advisories.xml', 'https://' + cisaHost);
    const cisaRes = await fetchWithTimeout(
      cisaUrl.toString(),
      { headers: { 'User-Agent': 'BiomedicalIntel/1.0' }, next: { revalidate: 180 } },
      5000
    );
    if (cisaRes.ok) {
      const xml = await cisaRes.text();
      const blocks = xml.split('<item');
      let cisaCount = 0;
      for (let i = 1; i < blocks.length; i++) {
        const b = blocks.at(i) || '';
        const title = stripAllHtml(extractXmlTag(b, 'title'));
        const link = stripAllHtml(extractXmlTag(b, 'link'));
        const summary = stripAllHtml(extractXmlTag(b, 'description'));
        const rawDate = stripAllHtml(extractXmlTag(b, 'pubDate'));
        if (!title || !link) continue;
        const dt = rawDate ? new Date(rawDate) : new Date();

        results.push({
          id: 'cisa-med-' + i,
          title: title,
          link: link,
          pubDate: isNaN(dt.getTime()) ? new Date().toISOString() : dt.toISOString(),
          summary: summary.length > 160 ? summary.slice(0, 160) + '...' : summary || 'CISA medical device cybersecurity vulnerability advisory.',
          sourceName: 'CISA Medical Cyber',
          category: 'Safety & Recalls',
          highlightBadge: 'Cyber Advisory'
        });
        cisaCount += 1;
        if (cisaCount >= 4) break;
      }
    }
  } catch {}

  return {
    items: results,
    log: { source: 'MultiAgencySafetyRecalls', status: results.length > 0 ? 200 : 'EMPTY', count: results.length, ms: Date.now() - started }
  };
}