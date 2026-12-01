import fs from 'node:fs';

const read = (path) => fs.readFileSync(path, 'utf8');
const route = read('src/routes/destination.$slug.tsx');
const paloDuroRedirect = read('src/routes/destination.palo-duro-canyon.tsx');
const enchantedRockRedirect = read('src/routes/destination.enchanted-rock.tsx');
const sitemap = read('src/routes/sitemap-explore[.]xml.ts');
const audit = read('src/data/destination-audit.ts');
const availability = read('src/data/destination-availability.ts');
const queries = read('src/data/queries.ts');
const destinationRuntime = read('src/data/destination-query-runtime.ts');
const preservedCatalog = read('src/data/destination-preserved-catalog.ts');
const legacyLakes = read('src/data/fixtures/legacy-lakes.ts');
const curationAll = read('src/data/destination-curation-all.ts');
const legacyRedirects = read('src/lib/legacy-editorial-redirects.ts');
const seminoleSource = read('src/data/state-park-authority-recovery.ts');
const waterCuration = read('src/data/destination-curation-batch45.ts');
const museumCuration = read('src/data/destination-curation-batch49.ts');
const batch52Curation = read('src/data/destination-curation-batch52.ts');
const coreFallbacks = read('src/data/destination-curation-batch53.ts');
const failures = [];

// A historic closed-site duplicate must never create an independently indexable
// copy that competes with the published Battleship Texas museum history.
if (!route.includes('"battleship-texas-state-historic-site": "battleship-texas"')) {
  failures.push("Legacy Battleship Texas destination must 301 to the canonical historical visitor guide.");
}


for (const marker of [
  'const audit: DestinationAuditResult = auditDestination(destination)',
  'const audit = loaderData.audit;',
  'const indexable = audit.readyForIndexing && (isPrimaryTripPlannerDestination(destination) || isHistoricalMuseumReference || isEditoriallyIndexablePreopeningDestination(destination))',
  'const isHistoricalMuseumReference = ',
  'robots: indexable ? undefined : "noindex, follow"',
]) {
  if (!route.includes(marker)) failures.push(`Destination route indexing contract missing: ${marker}`);
}

if (route.includes('...(!indexable ? [{ name: "robots", content: "noindex, follow" }] : [])')) {
  failures.push('Destination route must not append a second robots meta after buildMeta; pass robots into buildMeta so index/noindex signals cannot conflict.');
}

for (const [source, legacyPath, canonicalPath] of [
  [paloDuroRedirect, '/destination/palo-duro-canyon', '/destination/palo-duro-canyon-state-park'],
  [enchantedRockRedirect, '/destination/enchanted-rock', '/destination/enchanted-rock-state-natural-area'],
]) {
  for (const marker of [
    `createFileRoute("${legacyPath}")`,
    `href: \`${canonicalPath}\${location.searchStr || ""}\``,
    'statusCode: 301',
  ]) {
    if (!source.includes(marker)) failures.push(`Legacy destination redirect contract missing for ${legacyPath}: ${marker}`);
  }
}

for (const marker of [
  'function mergeDestinationSources',
  'if (enrichedFailed)',
  'const remoteDestinations = enrichedFailed ? coreDestinations : enrichedDestinations',
  'const remoteConfigured = hasExploreRemoteData()',
  'let enrichedFailed = !remoteConfigured',
  'let coreFailed = !remoteConfigured',
  'if (remoteConfigured)',
  'const usePreservedFallback = (enrichedFailed && coreFailed) || remoteDestinations.length === 0',
  'const rawDestinations = usePreservedFallback ? preservedExploreDestinations : remoteDestinations',
  'function resolveDestinationCatalog',
  'applyStateParkHeroAssets(destinations)',
  'applyExploreHeroAssets(',
  'reconcileDestinationHeroes(',
  'applyAllCuratedDestinations(',
  'improveDestinationCatalog(',
  'const destinations = await resolveDestinationCatalog(rawDestinations)',
  '.filter((destination) => isPrimaryTripPlannerDestination(destination) && auditDestination(destination).readyForIndexing)',
  'entry(`/destination/${item.slug}`',
]) {
  if (!sitemap.includes(marker)) failures.push(`Explore sitemap resolved-catalog/indexing contract missing: ${marker}`);
}
// Full authority guides are loaded only within the server-side Explore sitemap.
// If someone changes discovery card summaries without this overlay, the normal
// 3-paragraph/450-character indexability gate correctly excludes all new pages.
const coastalAuthoritySitemapImport = 'const { coastalHeritageAuthorityDestinations } = await import("@/data/coastal-heritage-authority")';
if (!sitemap.includes(coastalAuthoritySitemapImport) ||
    !sitemap.includes('for (const canonicalDestination of coastalHeritageAuthorityDestinations)') ||
    !sitemap.includes('auditDestination(destination).readyForIndexing')) {
  failures.push('Coastal authority sitemap must audit complete sourced guides, not thin main-client discovery summaries.');
}
if (sitemap.includes('import { coastalHeritageAuthorityDestinations } from "@/data/coastal-heritage-authority"')) {
  failures.push('Do not eagerly import full coastal authority into the sitemap route; keep the server-handler dynamic import.');
}
const preservedCatalogDynamicImport = 'const { preservedExploreDestinations } = await import("@/data/destination-preserved-catalog")';
if (!sitemap.includes(preservedCatalogDynamicImport)) {
  failures.push('Explore sitemap must lazy-load the shared preserved destination catalog rather than rebuilding a narrower fallback locally.');
}
if (sitemap.includes('import { preservedExploreDestinations } from "@/data/destination-preserved-catalog"')) {
  failures.push('Explore sitemap must not eagerly import the heavy preserved destination catalog into the route module.');
}
const curationDynamicImport = 'const { applyAllCuratedDestinations } = await import("@/data/destination-curation-all")';
if (!sitemap.includes(curationDynamicImport)) {
  failures.push('Explore sitemap must lazy-load the full destination curation stack before resolving sitemap destinations.');
}
if (sitemap.includes('import { applyAllCuratedDestinations } from "@/data/destination-curation-all"')) {
  failures.push('Explore sitemap must not eagerly import the heavy destination curation stack into the route module.');
}
for (const obsolete of [
  'preservedDestinationFallback()',
  'fixtureDestinations,',
  'topAttractionDestinations,',
  'legacyExploreDestinations,',
  'legacyLakeDestinations,',
]) {
  if (sitemap.includes(obsolete)) failures.push(`Explore sitemap still carries duplicated preserved-catalog wiring: ${obsolete}`);
}

for (const marker of [
  'summary.length < 90',
  'destination.body.length < 3 || bodyText.length < 450 || uniqueBody.size < 3',
  'code: "generic-fallback-copy"',
  'code: "hero-placeholder"',
  'code: "coordinates"',
  'const SOURCE_MAX_AGE_DAYS = 730',
  'function sourceReviewIsFresh(value: string)',
  'code: "official-source", severity: "error"',
  'destination-specific HTTPS official visitor-information source before indexing',
  'code: "source-review-missing", severity: "warning"',
  'does not yet record when that source was reviewed',
  'code: "source-freshness", severity: "error"',
  'sourceReviewIsFresh(destination.sourceCheckedAt)',
  'readyForIndexing: errors === 0 && score >= 76',
]) {
  if (!audit.includes(marker)) failures.push(`Destination readiness gate missing: ${marker}`);
}

for (const marker of [
  'NON_PRIMARY_TRIP_PLANNER_SLUGS',
  'enchanted-rock',
  'palo-duro-canyon',
  'world-birding-center-bentsen-rio-grande-valley-state-park',
  'cooper-lake-doctors-creek-unit-state-park',
  'ray-roberts-lake-jordon-unit-state-park',
  'return isCurrentlyVisitableDestination(destination) && !NON_PRIMARY_TRIP_PLANNER_SLUGS.has(destination.slug)',
]) {
  if (!availability.includes(marker)) failures.push(`Destination primary/duplicate policy missing: ${marker}`);
}

const aliasBlock = curationAll.match(/const CURATION_SLUG_ALIASES:[\s\S]*?= \{([\s\S]*?)\n\};/);
if (!aliasBlock) {
  failures.push('Could not parse CURATION_SLUG_ALIASES for duplicate-publication coverage.');
} else {
  const aliasKeys = [...aliasBlock[1].matchAll(/"([^"]+)"\s*:/g)].map((match) => match[1]);
  const curationOnlyExceptions = new Set(['possum-kingdom-lake', 'seminole-canyon-state-park']);
  // These three *live primary URLs* intentionally resolve to richer curation
  // entries under older long-form keys. A curation lookup key does NOT imply
  // that the public URL is a duplicate. Guard both sides of the relationship.
  const primaryHistoricLookups = {
    'goliad-state-park': 'goliad-state-park-and-historic-site',
    'san-jacinto-battleground': 'san-jacinto-battleground-state-historic-site',
    'washington-on-the-brazos': 'washington-on-the-brazos-state-historic-site',
    'lyndon-b-johnson-state-park-historic-site': 'lyndon-b-johnson-state-park-and-historic-site',
  };
  const nonPrimaryBlock = availability.split('const NON_PRIMARY_TRIP_PLANNER_SLUGS = new Set([')[1]?.split(']);')[0] ?? '';
  for (const [primary, curationKey] of Object.entries(primaryHistoricLookups)) {
    if (!aliasBlock[1].includes(`"${primary}": "${curationKey}"`))
      failures.push(`Historic primary ${primary} must reuse its original, source-backed curation record.`);
    if (nonPrimaryBlock.includes(`"${primary}",`))
      failures.push(`Live historic primary must be eligible for publication: ${primary}`);
    if (!nonPrimaryBlock.includes(`"${curationKey}",`))
      failures.push(`Historic long-form duplicate must be suppressed from discovery: ${curationKey}`);
    if (!route.includes(`"${curationKey}": "${primary}"`) || !route.includes('statusCode: 301'))
      failures.push(`Historic long-form duplicate must permanently redirect to live primary: ${curationKey}`);
  }
  // Seminole Canyon is a current, visitable TPWD state park with an
  // October 2026-reviewed source, exact-location licensed hero and complete
  // independent visitor content. The short published URL is the ONLY
  // index-eligible canonical; the long-form source key is not a second page.
  const seminolePrimary = 'seminole-canyon-state-park';
  const seminoleCuration = 'seminole-canyon-state-park-and-historic-site';
  if (!aliasBlock[1].includes(`"${seminolePrimary}": "${seminoleCuration}"`))
    failures.push('Seminole short canonical must retain complete TPWD curation source.');
  if (nonPrimaryBlock.includes(`"${seminolePrimary}",`))
    failures.push('Do not suppress the public Seminole Canyon canonical as a duplicate.');
  if (!nonPrimaryBlock.includes(`"${seminoleCuration}",`))
    failures.push('Suppress long-form Seminole source from Explore publication and sitemap.');
  if (!legacyRedirects.includes(`"${seminoleCuration}": "${seminolePrimary}"`))
    failures.push('Seminole long-form source must redirect to the short primary authority URL.');
  for (const marker of [`slug: "${seminoleCuration}"`, 'https://tpwd.texas.gov/state-parks/seminole-canyon', 'sourceCheckedAt: "2026-10-12"', 'CC BY-SA 3.0', 'Fate Bell Shelter guided interpretation']) {
    if (!seminoleSource.includes(marker)) failures.push(`Seminole indexed authority provenance is missing: ${marker}`);
  }
  for (const slug of aliasKeys) {
    if (curationOnlyExceptions.has(slug) || Object.hasOwn(primaryHistoricLookups, slug)) continue;
    if (!availability.includes(`"${slug}"`)) {
      failures.push(`Known legacy/duplicate curation alias is still eligible as a primary destination: ${slug}`);
    }
  }
}

for (const marker of [
  'import { preservedExploreDestinations } from "./destination-preserved-catalog"',
  'reconcileExploreCatalog(mergeDestinations(enriched, core, preservedExploreDestinations))',
  'reconcileDestinationHeroes(applyExploreHeroAssets(applyStateParkHeroAssets(destinations)))',
]) {
  if (!destinationRuntime.includes(marker)) failures.push(`Destination runtime publication/resolution contract missing: ${marker}`);
}
const exactPlaceParkPublicationGuard = "filterSeoReadyDestinations(filterCurrentlyVisitableDestinations(improved.map((destination)=>applyStateParkHeroAsset(correctDestinationTravelRegion(destination)))))";
if (!destinationRuntime.replace(/\s+/g, "").replace(/,\)/g, ")").includes(exactPlaceParkPublicationGuard)) {
  failures.push("Destination publication must retain final exact-place park photo selection within both SEO-readiness and visitor-availability filters.");
}
if (!queries.includes('await import("./destination-query-runtime")')) {
  failures.push('Destination queries must keep heavy resolution behind the dynamic runtime boundary.');
}

for (const marker of [
  'topAttractionDestinations',
  'topAttractionExpansionDestinations',
  'legacyExploreDestinations',
  'legacyLakeDestinations',
  'historicSiteDestinations',
  'export const preservedExploreDestinations = mergePreservedDestinations(',
]) {
  if (!preservedCatalog.includes(marker)) failures.push(`Shared preserved destination catalog missing source/contract: ${marker}`);
}
for (const marker of [
  'const isTpwdStatePark = officialUrl.startsWith("https://tpwd.texas.gov/state-parks/")',
  'category: isTpwdStatePark ? "state-parks" : "lakes-rivers"',
  'src: "/images/texasdefined-destination-placeholder.svg"',
  'choke-canyon-state-park|Choke Canyon State Park',
  'caddo-lake-state-park|Caddo Lake State Park',
  'lake-whitney-state-park|Lake Whitney State Park',
]) {
  if (!legacyLakes.includes(marker)) failures.push(`Legacy lake/state-park taxonomy contract missing: ${marker}`);
}
if (legacyLakes.includes('category: "lakes-rivers",')) {
  failures.push('Legacy lake fixture must not hardcode every TPWD state park as lakes-rivers.');
}

if (!preservedCatalog.includes('instead of relying on the') || !preservedCatalog.includes('import-time mutation')) {
  failures.push('Shared preserved destination catalog must document that Top-25 expansion fallbacks are explicit and import-order independent.');
}

for (const marker of [
  'import { applyCuratedDestinationBatch53 } from "./destination-curation-batch53"',
  'applyCuratedDestinationBatch53,',
]) {
  if (!curationAll.includes(marker)) failures.push(`Verified fallback destination curation wiring missing: ${marker}`);
}

const coreFallbackSlugs = [
  'enchanted-rock',
  'palo-duro-canyon',
  'blue-hole-wimberley',
  'big-bend-chisos-basin',
  'gruene-historic-district',
];
for (const slug of coreFallbackSlugs) {
  if (!coreFallbacks.includes(`"${slug}"`)) failures.push(`Verified core fallback curation missing destination: ${slug}.`);
  if (!coreFallbacks.includes('const CHECKED')) failures.push(`Verified core fallback curation is missing an explicit review-date constant for ${slug}.`);
}

const reviewedWaterCurationSlugs = [
  'caddo-lake',
  'possums-kingdom-lake',
  'lake-travis',
  'lake-conroe',
  'toledo-bend-reservoir',
  'guadalupe-river',
];
for (const slug of reviewedWaterCurationSlugs) {
  if (!waterCuration.includes(`"${slug}"`)) failures.push(`Reviewed water curation missing destination key: ${slug}`);
}
for (const marker of ['const CHECKED', 'officialUrl:', 'sourceCheckedAt:CHECKED']) {
  if (!waterCuration.includes(marker)) failures.push(`Reviewed water curation provenance contract missing: ${marker}`);
}

const reviewedMuseumCurationSlugs = [
  'kimbell-art-museum',
  'museum-of-fine-arts-houston',
  'dallas-museum-of-art',
  'nasher-sculpture-center',
  'menil-collection',
  'rothko-chapel',
];
for (const slug of reviewedMuseumCurationSlugs) {
  if (!museumCuration.includes(`"${slug}"`)) failures.push(`Reviewed museum curation missing destination key: ${slug}`);
}
for (const marker of ['const CHECKED', 'officialUrl:', 'sourceCheckedAt:CHECKED']) {
  if (!museumCuration.includes(marker)) failures.push(`Reviewed museum curation provenance contract missing: ${marker}`);
}

const reviewedBatch52Slugs = [
  'fort-richardson-state-park-state-historic-site',
  'hancock-springs-park',
  'lipantitlan-state-historic-site',
];
for (const slug of reviewedBatch52Slugs) {
  if (!batch52Curation.includes(`"${slug}"`)) failures.push(`Reviewed batch 52 curation missing destination key: ${slug}`);
}
for (const marker of [
  'const CHECKED = "2026-08-19"',
  'sourceCheckedAt: CHECKED',
  'Texas Historical Commission',
  'https://thc.texas.gov/historic-sites/lipantitlan',
  'https://lampasas.org/367/Hancock-Springs-Park',
  'https://tpwd.texas.gov/state-parks/fort-richardson/',
]) {
  if (!batch52Curation.includes(marker)) failures.push(`Reviewed batch 52 provenance/current-authority contract missing: ${marker}`);
}
for (const marker of [
  'officialUrl:',
  'sourceCheckedAt: CHECKED',
  'Big Bend National Park remains open',
  'check the current NPS Chisos Basin access page',
]) {
  if (!coreFallbacks.includes(marker)) failures.push(`Core fallback provenance/current-conditions contract missing: ${marker}`);
}

if (route.includes('const indexable = isPrimaryTripPlannerDestination(destination);')) {
  failures.push('Destination route must not index a primary destination without passing the substantive readiness audit.');
}
if (sitemap.includes('.filter(isPrimaryTripPlannerDestination)')) {
  failures.push('Explore sitemap must not publish primary destinations without also applying auditDestination readiness.');
}
if (sitemap.includes('const destinations = remoteFailed ? fixtureDestinations : remoteDestinations;')) {
  failures.push('Explore sitemap must not audit raw remote destination records before source merging, curation, hero reconciliation and quality improvement.');
}

// Historical and temporarily-closed museum guides may remain discoverable as
// factual references, but these exact institutions must NOT re-enter trip planning.
const referenceSource = route.match(/const isHistoricalMuseumReference = \[([^\]]+)\]\.includes\(destination\.slug\)/);
const historicalMuseumReferences = referenceSource ? [...referenceSource[1].matchAll(/"([a-z0-9-]+)"/g)].map((match) => match[1]) : [];
if (!referenceSource) failures.push('Historical museum exception must be an explicit slug allowlist, never an open-ended indexability bypass.');
for (const requiredSlug of ['1940-air-terminal-museum-houston', 'elisabet-ney-museum-austin', 'buffalo-soldiers-national-museum-houston', 'battleship-texas']) {
  if (!historicalMuseumReferences.includes(requiredSlug)) failures.push('Required historical museum exception missing: ' + requiredSlug);
}
for (const slug of historicalMuseumReferences) {
  if (!availability.includes('"' + slug + '"')) failures.push('Closed museum missing from unavailable trip-planner set: ' + slug);
}

if (failures.length) {
  console.error('Destination indexing policy validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Destination indexing policy passed: route metadata emits one consistent robots policy; live destination resolution/search and the Explore sitemap share an import-order-independent preserved catalog containing Top 25 attractions plus expansion fallbacks, legacy Explore destinations, legacy lakes and statewide historic sites before the same curation/readiness gate; all known legacy curation aliases except explicitly documented curation-only adapters are non-primary; legacy Enchanted Rock and Palo Duro slugs consolidate with permanent 301 redirects; substantive-copy, hero, coordinate and official-source gates remain aligned; recorded review dates must be fresh; and reviewed curation overlays remain tracked separately from guaranteed local routes.');
