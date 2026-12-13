import { interleaveStreams } from './feeds/helpers';
import {
fetchOpenAlexWorks,
fetchOpenAlexDiscoveries,
fetchNihMedTechStartups,
fetchIeeeSpectrumRss,
fetchNihPubMedResearch,
fetchOpenFdaRecalls
} from './feeds/sources';
let memoryCache = {
items: null,
diagnostics: null,
timestamp: 0
};
let inFlightRefresh = null;
const CACHE_TTL_MS = 10 * 60 * 1000;
async function runSingleFlightRefresh() {
if (inFlightRefresh) {
return await inFlightRefresh;
}
inFlightRefresh = (async () => {
try {
const [oaWorksRes, oaDiscRes, startupRes, ieeeRes, pubmedRes, fdaRes] = await Promise.all([
fetchOpenAlexWorks(),
fetchOpenAlexDiscoveries(),
fetchNihMedTechStartups(),
fetchIeeeSpectrumRss(),
fetchNihPubMedResearch(),
fetchOpenFdaRecalls()
]);
const oaWorks = oaWorksRes.items;
const discoveries = oaDiscRes.items;
const startups = startupRes.items;
const ieeeItems = ieeeRes.items;
const pubmedItems = pubmedRes.items;
const fdaRecalls = fdaRes.items;
// Build 12-item 4-Pillar Spotlight
const spotInnovations = discoveries.slice(0, 3).map((x, idx) => ({
...x,
id: 'spot-innov-' + idx,
category: 'Spotlight',
highlightBadge: 'Featured Innovation'
}));
const spotResearch = pubmedItems.filter((x) => x.category === 'Spotlight');
const spotEmerging = ieeeItems.filter((x) => x.category === 'Spotlight');
const spotProjects = startups.slice(0, 3).map((x, idx) => ({
...x,
id: 'spot-proj-' + idx,
category: 'Spotlight',
highlightBadge: 'Project Showcase'
}));
const exclusiveSpotlight = interleaveStreams([
spotInnovations,
spotResearch,
spotEmerging,
spotProjects
]).slice(0, 12);
const otherIeee = ieeeItems.filter((x) => x.category !== 'Spotlight');
const learningResearch = pubmedItems.filter((x) => x.category === 'Research');
const combined = new Array(
...exclusiveSpotlight,
...oaWorks,
...startups,
...discoveries,
...otherIeee,
...fdaRecalls,
...learningResearch
);
const categoryCounts = {};
for (const item of combined) {
categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
}
const diagnostics = {
updatedAt: new Date().toISOString(),
totalItems: combined.length,
categoryCounts: categoryCounts,
sources: new Array(
oaWorksRes.log,
oaDiscRes.log,
startupRes.log,
ieeeRes.log,
pubmedRes.log,
fdaRes.log
)
};
if (combined.length > 0) {
memoryCache.items = combined;
memoryCache.diagnostics = diagnostics;
memoryCache.timestamp = Date.now();
}
return {
items: memoryCache.items || combined,
diagnostics: memoryCache.diagnostics || diagnostics
};
} finally {
inFlightRefresh = null;
}
})();
return await inFlightRefresh;
}
export async function getAggregatedFeedWithDiagnostics() {
const now = Date.now();
if (memoryCache.items && memoryCache.items.length > 0) {
if (now - memoryCache.timestamp >= CACHE_TTL_MS) {
runSingleFlightRefresh();
}
return {
items: memoryCache.items,
diagnostics: memoryCache.diagnostics
};
}
return await runSingleFlightRefresh();
}
export async function getAggregatedFeed() {
const result = await getAggregatedFeedWithDiagnostics();
return result.items;
}