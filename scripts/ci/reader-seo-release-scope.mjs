// Exact reader-SEO acceptance, separate from generic 40-page smoke to preserve its existing budget.
export const READER_SEO_DESCRIPTIONS = Object.freeze({
  "/corporate-events": "Find source-backed Texas corporate event venues in Houston, DFW, Austin, San Antonio, Bryan–College Station and more. Compare group size and budget.",
  "/texas-old-west": "Explore Texas ranching, cattle trails, frontier forts, Buffalo Soldiers, Native history, longhorns, rodeo and dance halls beyond the cowboy myth.",
  "/texas-flag": "Compare the 1836 Burnet flag and the 1839 Lone Star flag, with primary records, design meaning, adoption history and Texas display rules.",
  "/lubbock-music-history": "Trace Lubbock's music history through local radio, Buddy Holly, the Crickets and the wider West Texas network that shaped early rock and roll.",
  "/editorial-policy": "Texas Defined's editorial policy explains bylines, sourcing, verification, corrections, independence, automated tools and the limits of editorial guidance.",
  "/sourcing-methodology": "How Texas Defined evaluates official, primary, archival and secondary sources, records verification dates and separates documented facts from analysis.",
  "/citation-guide": "Learn how to cite Texas Defined guides and datasets using canonical URLs, source precedence, dates and machine-readable reference resources.",
  "/texas-vs-every-state": "Compare Texas with all 49 other U.S. states across living costs, housing, taxes, jobs, climate, geography and everyday life in one consistent guide.",
  "/texas-vs/oklahoma": "Compare Texas and Oklahoma on taxes, housing, jobs, living costs, climate, transportation and everyday life using official state-specific data.",
  "/explore/painted-churches/how-to-read": "Learn to read Texas Painted Churches on a visit: architecture, visual illusion, decorative techniques, symbols, immigrant context and preservation.",
  "/texas-vs/massachusetts": "Compare Texas and Massachusetts on taxes, housing, jobs, living costs, climate, transportation and everyday life using official state-specific data.",
  "/texas-vs/new-york": "Moving from New York to Texas? Compare housing, taxes, jobs, climate, transportation and everyday costs using official sources and planning tools.",
  "/texas-symbols": null,
  "/explore/near/dallas/things-to-do": null,
  "/things-unique-to-texas/methodology": null
});
export const READER_SEO_LANDMARKS = Object.freeze([
  "/corporate-events",
  "/texas-symbols",
  "/texas-vs/oklahoma",
  "/texas-vs/massachusetts",
  "/texas-vs/new-york",
  "/things-unique-to-texas/methodology",
  "/explore/painted-churches/how-to-read"
]);
const MAPPING = Object.freeze({
  "src/data/metro-proximity-page-data.server.ts": [
    "/explore/near/dallas/things-to-do"
  ],
  "src/routes/corporate-events.tsx": [
    "/corporate-events"
  ],
  "src/routes/corporate-events.lazy.tsx": [
    "/corporate-events"
  ],
  "src/routes/texas-old-west.tsx": [
    "/texas-old-west"
  ],
  "src/routes/texas-flag.tsx": [
    "/texas-flag"
  ],
  "src/routes/lubbock-music-history.tsx": [
    "/lubbock-music-history"
  ],
  "src/routes/editorial-policy.tsx": [
    "/editorial-policy"
  ],
  "src/routes/sourcing-methodology.tsx": [
    "/sourcing-methodology"
  ],
  "src/routes/citation-guide.tsx": [
    "/citation-guide"
  ],
  "src/routes/texas-vs-every-state.tsx": [
    "/texas-vs-every-state"
  ],
  "src/routes/texas-vs.$state.tsx": [
    "/texas-vs/oklahoma",
    "/texas-vs/massachusetts",
    "/texas-vs/new-york"
  ],
  "src/routes/explore.painted-churches.how-to-read.tsx": [
    "/explore/painted-churches/how-to-read"
  ],
  "src/routes/texas-symbols.lazy.tsx": [
    "/texas-symbols"
  ],
  "src/routes/things-unique-to-texas_.methodology.tsx": [
    "/things-unique-to-texas/methodology"
  ]
});
const ALL = Object.keys(READER_SEO_DESCRIPTIONS);
export function readerSeoPaths(changedFiles) {
  if (changedFiles.some(p => p === 'scripts/ci/reader-seo-release-scope.mjs' || p === 'scripts/ci/verify-reader-seo-production.mjs')) return ALL.slice();
  const found = new Set(changedFiles.flatMap(p => MAPPING[p] || []));
  return ALL.filter(path => found.has(path));
}
export function readerSeoDescriptionValid(path, description) {
  if (path === '/explore/near/dallas/things-to-do') return /^Choose Dallas museums, skyline views and family attractions\. Compare (?:0|[1-9]\d{0,3}) researched places, free or paid outings, parks and nearby day trips\.$/.test(description) && description.length <= 160;
  const expected = READER_SEO_DESCRIPTIONS[path];
  return expected === null ? Object.hasOwn(READER_SEO_DESCRIPTIONS,path) : typeof expected === 'string' && expected === description;
}
