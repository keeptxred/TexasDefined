// Exact reader-SEO acceptance, separate from generic 40-page smoke to preserve its existing budget.
import { PROACTIVE_READER_DESCRIPTIONS, PROACTIVE_READER_LANDMARKS, proactiveReaderScope } from './reader-seo-proactive-scope.mjs';
import { ARTICLE_META, ADSENSE_ARTICLE_PROOF, articleReaderScope, isArticleProof, articleProofSpecs } from './reader-article-metadata-scope.mjs';
import { DRIVER_READER_PATH } from './driver-license-reader-proof.mjs';
import { poinsettReaderScope, isPoinsettReaderProof, poinsettReaderSpecs, poinsettDescriptionValid } from './poinsett-reader-browser-proof.mjs';
import { HELD_READER_EXPECTED, heldReaderScope, isHeldReaderProof, heldReaderSpecs } from './held-history-reader-browser-proof.mjs';
import { practicalReaderScope, isPracticalReaderProof, practicalReaderSpecs, practicalDescriptionValid } from './flyover-practical-reader-browser-proof.mjs';
const DRIVER_REPAIR_FILES = new Set([
  "src/routes/track-texas-drivers-license.tsx",
  "src/lib/driver-license-reader-route-module.tsx",
  "src/components/editorial/TrackTexasDriverLicensePage.tsx",
  "scripts/ci/driver-license-reader-proof.mjs",
  "scripts/ci/verify-reader-seo-production.mjs",
  "scripts/ci/reader-seo-release-scope.mjs",
  "scripts/ci/verify-built-worker-ssr-core.mjs",
  "scripts/data/scoped-reader-seo.test.mjs",
  "scripts/ci/update-scan-policy.test.mjs"
]);
const isExactDriverRepair = changedFiles => changedFiles.length===DRIVER_REPAIR_FILES.size && new Set(changedFiles).size===DRIVER_REPAIR_FILES.size && changedFiles.every(path=>DRIVER_REPAIR_FILES.has(path));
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
  "/explore/painted-churches/how-to-read",
  ...PROACTIVE_READER_LANDMARKS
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
export function readerSeoPaths(changedFiles, provenance=null) {
  const practical=practicalReaderScope(changedFiles,provenance);
  if(practical.registration)return practical.paths; // exact isolated four-file enrollment
  const poinsett=poinsettReaderScope(changedFiles);
  if(poinsett.registration)return poinsett.paths; // exact four-file isolated enrollment
  const held=heldReaderScope(changedFiles);
  if(held.registration)return held.paths; // exact registration already fences the four or ten paths
  const proactive=proactiveReaderScope(changedFiles);
  const article=articleReaderScope(changedFiles);
  const found = new Set(changedFiles.flatMap(p => MAPPING[p] || []));
  const legacyVerifierChanged=changedFiles.some(p => p === 'scripts/ci/reader-seo-release-scope.mjs' || p === 'scripts/ci/verify-reader-seo-production.mjs');
  if(proactive.manifestChanged && found.size) throw Error('Proactive reader group must not mix unrelated legacy reader owners');
  // Initial registration changes the shared verifier, but exercises it with the
  // complete new owning group. Legacy verifier-only changes still run all prior
  // cases; subsequent group additions require the exact manifest and ownership.
  if(article.registration&&(found.size||proactive.manifestChanged||proactive.paths.length))throw Error('Article registration cannot mix existing reader owners');
  const legacy=legacyVerifierChanged&&!proactive.manifestChanged&&!article.registration&&!isExactDriverRepair(changedFiles) ? ALL.slice() : ALL.filter(path => found.has(path));
  const paths=[...legacy,...proactive.paths,...article.paths,...held.paths,...poinsett.paths,...practical.paths];
  if(new Set(paths).size!==paths.length||paths.length>15||readerSeoCaseCount(paths)>18) throw Error('Reader SEO scope exceeds its exact bounded browser budget');
  return paths;
}
function readerSeoCaseCount(paths) {
  return paths.length+paths.filter(isPracticalReaderProof).length*3+paths.filter(isPoinsettReaderProof).length*3+paths.filter(isHeldReaderProof).length+(paths.includes('/corporate-events')?3:0)+(paths.includes(DRIVER_READER_PATH)?3:0)+paths.filter(path=>PROACTIVE_READER_LANDMARKS.includes(path)).length+paths.filter(isArticleProof).reduce((n,p)=>n+articleProofSpecs(p).length-1,0);
}
export function readerSeoBrowserSpecs(paths) {
  const apex='https://texasdefined.com', worker='https://texasdefined-site.freddy-coppola.workers.dev';
  if(paths.some(path=>!Object.hasOwn(READER_SEO_DESCRIPTIONS,path)&&!Object.hasOwn(PROACTIVE_READER_DESCRIPTIONS,path)&&!isArticleProof(path)&&!isHeldReaderProof(path)&&!isPoinsettReaderProof(path)&&!isPracticalReaderProof(path))||new Set(paths).size!==paths.length||paths.length>15||readerSeoCaseCount(paths)>18) throw Error('Reader SEO browser cases exceed their exact bounded budget or are not registered');
  const specs=paths.flatMap(path=>isPracticalReaderProof(path)?practicalReaderSpecs(path):isPoinsettReaderProof(path)?poinsettReaderSpecs(path):isHeldReaderProof(path)?heldReaderSpecs(path):isArticleProof(path)?articleProofSpecs(path):[{path,origin:apex,width:1366}]);
  if(paths.includes('/corporate-events')) specs.push({path:'/corporate-events',origin:apex,width:390},{path:'/corporate-events',origin:worker,width:1366},{path:'/corporate-events',origin:worker,width:390});
  if(paths.includes(DRIVER_READER_PATH)) specs.push({path:DRIVER_READER_PATH,origin:apex,width:390},{path:DRIVER_READER_PATH,origin:worker,width:1366},{path:DRIVER_READER_PATH,origin:worker,width:390});
  for(const path of paths.filter(p=>PROACTIVE_READER_LANDMARKS.includes(p))) specs.push({path,origin:apex,width:390});
  return specs;
}
export function readerSeoDescriptionValid(path, description) {
  if(isPracticalReaderProof(path))return practicalDescriptionValid(description);
  if(isPoinsettReaderProof(path))return poinsettDescriptionValid(description);
  if(isHeldReaderProof(path))return description===HELD_READER_EXPECTED[path].description;
  if(Object.hasOwn(ADSENSE_ARTICLE_PROOF,path))return typeof description==='string'&&description.trim().length>0;
  if(isArticleProof(path))return description===ARTICLE_META[path].description;
  if (path === '/explore/near/dallas/things-to-do') return /^Choose Dallas museums, skyline views and family attractions\. Compare (?:0|[1-9]\d{0,3}) researched places, free or paid outings, parks and nearby day trips\.$/.test(description) && description.length <= 160;
  if(Object.hasOwn(PROACTIVE_READER_DESCRIPTIONS,path)) {
    const expected=PROACTIVE_READER_DESCRIPTIONS[path];
    return typeof description==='string' && description.trim().length>0 && (expected===null || expected===description);
  }
  const expected = READER_SEO_DESCRIPTIONS[path];
  return expected === null ? Object.hasOwn(READER_SEO_DESCRIPTIONS,path) : typeof expected === 'string' && expected === description;
}
