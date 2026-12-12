// Zero-Cost Multi-Source Biomedical Aggregator (Instant Cache + Background Refresh)

let memoryCache = {
  items: null,
  timestamp: 0,
  refreshing: false
};

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

async function fetchWithTimeout(url, options = {}, timeoutMs = 2000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

function isValidPastOrCurrentDate(dateObj) {
  if (!(dateObj instanceof Date) || isNaN(dateObj.getTime())) return false;
  const year = dateObj.getFullYear();
  const maxAllowed = Date.now() + 7 * 24 * 60 * 60 * 1000;
  return year >= 2019 && dateObj.getTime() <= maxAllowed;
}

async function fetchOpenFdaRecalls() {
  try {
    const endpoint =
      'https://' + 'api.fda.gov/device/recall.json?limit=15&sort=event_date_initiated:desc';
    const res = await fetchWithTimeout(endpoint, { next: { revalidate: 21600 } }, 2000);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results || []).map((item, idx) => {
      const rawDate = item.event_date_initiated || '';
      const parsed =
        rawDate.length === 8
          ? new Date(
              Number(rawDate.slice(0, 4)),
              Number(rawDate.slice(4, 6)) - 1,
              Number(rawDate.slice(6, 8))
            )
          : new Date();
      const isoDate = isValidPastOrCurrentDate(parsed)
        ? parsed.toISOString()
        : new Date().toISOString();

      const desc = item.product_description || 'Medical Device Safety Notice';
      const reason =
        item.reason_for_recall ||
        'Review official FDA recall notice for clinical engineering risk management.';
      const eventNum = item.res_event_number || 'evt';
      const prodNum = item.product_res_number || idx;

      return {
        id: 'openfda-' + eventNum + '-' + prodNum + '-' + idx,
        title:
          (item.recalling_firm ? item.recalling_firm + ': ' : '') +
          (desc.length > 105 ? desc.slice(0, 105) + '...' : desc),
        link:
          'https://' +
          'www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfRES/res.cfm?id=' +
          eventNum,
        pubDate: isoDate,
        summary: reason.length > 175 ? reason.slice(0, 175) + '...' : reason,
        sourceName: 'OpenFDA Recalls',
        category: 'Regulations & Standards',
        role: 'Clinical/HTM'
      };
    });
  } catch {
    return [];
  }
}

async function fetchPubMedResearch() {
  try {
    const searchUrl =
      'https://' +
      'eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=(biomedical+engineering[Title/Abstract]+OR+medical+device[Title/Abstract]+OR+clinical+engineering[Title/Abstract])+AND+free+full+text[sb]&retmax=15&sort=pub+date&retmode=json';
    const sRes = await fetchWithTimeout(searchUrl, { next: { revalidate: 21600 } }, 2000);
    if (!sRes.ok) return [];
    const sData = await sRes.json();
    const ids = (sData.esearchresult && sData.esearchresult.idlist) || [];
    if (ids.length === 0) return [];

    const sumUrl =
      'https://' +
      'eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=' +
      ids.join(',') +
      '&retmode=json';
    const mRes = await fetchWithTimeout(sumUrl, { next: { revalidate: 21600 } }, 2000);
    if (!mRes.ok) return [];
    const mData = await mRes.json();
    const resultObj = mData.result || {};

    return ids
      .map((pmid) => resultObj[pmid])
      .filter(Boolean)
      .map((art, idx) => {
        const parsed = art.pubdate ? new Date(art.pubdate) : new Date();
        const isoDate = isValidPastOrCurrentDate(parsed)
          ? parsed.toISOString()
          : new Date().toISOString();
        const firstAuthor =
          art.authors && art.authors[0] ? 'By ' + art.authors[0].name + ' et al. ' : '';
        const source = art.source ? 'Published in ' + art.source + '.' : '';
        return {
          id: 'pubmed-' + art.uid + '-' + idx,
          title: (art.title || 'PubMed Biomedical Research').replace(/\.$/, ''),
          link: 'https://' + 'pubmed.ncbi.nlm.nih.gov/' + art.uid + '/',
          pubDate: isoDate,
          summary: (firstAuthor + source).trim() || 'Indexed PubMed open-access research article.',
          sourceName: 'NIH PubMed',
          category: 'Education & Research',
          role: 'Academic'
        };
      });
  } catch {
    return [];
  }
}

async function fetchBiomedicalJournals() {
  try {
    const endpoint =
      'https://' +
      'api.crossref.org/works?query.title=biomedical+OR+prosthetic+OR+biosensor+OR+ventilator+OR+defibrillator+OR+pacemaker+OR+tomography&filter=from-pub-date:2024-01-01,until-pub-date:2026-12-31&rows=15&sort=published&order=desc';
    const res = await fetchWithTimeout(
      endpoint,
      {
        headers: {
          'User-Agent': 'BiomedicalIntel/1.0 (mailto:admin@biomedicalintel.org)'
        },
        next: { revalidate: 21600 }
      },
      2000
    );
    if (!res.ok) return [];
    const data = await res.json();
    const items = (data.message && data.message.items) || [];

    return items
      .filter((w) => {
        if (!w.title || w.title.length === 0) return false;
        const container =
          (w['container-title'] && w['container-title'][0] && w['container-title'][0].toLowerCase()) ||
          '';
        if (
          container.includes('environment') ||
          container.includes('soil') ||
          container.includes('agriculture') ||
          container.includes('civil')
        ) {
          return false;
        }
        return true;
      })
      .map((work, idx) => {
        const title = work.title[0].replace(/<[^>]*>?/gm, '').trim();
        const container =
          work['container-title'] && work['container-title'][0]
            ? work['container-title'][0]
            : 'Biomedical Journal';
        const dateParts =
          (work.published && work.published['date-parts'] && work.published['date-parts'][0]) || [];
        const parsed =
          dateParts.length >= 3
            ? new Date(dateParts[0], dateParts[1] - 1, dateParts[2])
            : dateParts.length === 2
            ? new Date(dateParts[0], dateParts[1] - 1, 1)
            : dateParts.length === 1
            ? new Date(dateParts[0], 0, 1)
            : new Date();

        const isoDate = isValidPastOrCurrentDate(parsed)
          ? parsed.toISOString()
          : new Date().toISOString();

        return {
          id: 'crossref-' + (work.DOI || 'work') + '-' + idx,
          title: title,
          link: work.URL || 'https://' + 'doi.org/' + (work.DOI || ''),
          pubDate: isoDate,
          summary:
            'Peer-reviewed engineering report in ' +
            container +
            (work.DOI ? ' (DOI: ' + work.DOI + ').' : '.'),
          sourceName: container,
          category: 'Biomedical Engineering News',
          role: 'R&D'
        };
      });
  } catch {
    return [];
  }
}

async function refreshCache() {
  if (memoryCache.refreshing) return memoryCache.items || [];
  memoryCache.refreshing = true;
  try {
    const [fdaRecalls, pubmedPapers, bmeJournals] = await Promise.all([
      fetchOpenFdaRecalls(),
      fetchPubMedResearch(),
      fetchBiomedicalJournals()
    ]);

    const flatItems = [...fdaRecalls, ...pubmedPapers, ...bmeJournals];
    const seen = new Set();
    const uniqueItems = flatItems.filter((item) => {
      const key = item.title.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const sorted = uniqueItems.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
    if (sorted.length > 0) {
      memoryCache.items = sorted;
      memoryCache.timestamp = Date.now();
    }
    return sorted;
  } finally {
    memoryCache.refreshing = false;
  }
}

export async function getAggregatedFeed() {
  const now = Date.now();
  if (memoryCache.items && memoryCache.items.length > 0) {
    if (now - memoryCache.timestamp >= CACHE_TTL_MS) {
      refreshCache(); // Non-blocking background refresh
    }
    return memoryCache.items;
  }
  return await refreshCache();
}