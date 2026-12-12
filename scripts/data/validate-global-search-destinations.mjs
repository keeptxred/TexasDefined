import fs from 'node:fs';

const queries = fs.readFileSync('src/data/queries.ts', 'utf8');
const destinationRuntime = fs.readFileSync('src/data/destination-query-runtime.ts', 'utf8');
const searchRuntime = fs.readFileSync('src/data/search-documents-runtime.ts', 'utf8');
const cityMetroSearch = fs.readFileSync('src/data/city-metro-search.ts', 'utf8');
const industrySearch = fs.readFileSync('src/data/texas-industry-search.ts', 'utf8');
const types = fs.readFileSync('src/data/types.ts', 'utf8');
const searchImplementation = `${queries}\n${destinationRuntime}\n${searchRuntime}`;
const searchShell = fs.readFileSync('src/routes/search.tsx', 'utf8');
const searchLazy = fs.readFileSync('src/routes/search.lazy.tsx', 'utf8');
const searchRoute = `${searchShell}\n${searchLazy}`;
const errors = [];

// Exercise the exact deployed eligibility function independently of the
// expensive fixture imports. A failed load must be retried; a successful
// snapshot must reuse the unchanged editorial gate for this build only.
const indexSource = searchRuntime.slice(
  searchRuntime.indexOf("let staticArticleSearchIndex:"),
  searchRuntime.indexOf("export async function buildSearchDocuments"),
);
let loads = 0;
let fail = true;
const platform = { articles: { list: async () => {
  loads++;
  if (fail) throw new Error("fixture load failed");
  return [{ slug: "public", ready: true }, { slug: "held", ready: false }];
} } };
const scope = { brandId: "texasdefined" };
const prepareArticleForDelivery = article => article;
const isArticleDiscoveryReady = article => article.ready;
const compileIndex = new Function("platform", "scope", "prepareArticleForDelivery", "isArticleDiscoveryReady",
  indexSource.replace(": ReadonlySet<string> | undefined", "").replace(": Promise<ReadonlySet<string>>", "") + "\nreturn loadStaticArticleSearchIndex;");
const loadIndex = compileIndex(platform, scope, prepareArticleForDelivery, isArticleDiscoveryReady);
try {
  await loadIndex();
  errors.push("Static editorial search index swallowed a source failure.");
} catch {
  // Expected: no successful snapshot is retained on a failed source read.
}
fail = false;
const firstIndex = await loadIndex();
const secondIndex = await loadIndex();
if (loads !== 2 || firstIndex !== secondIndex || firstIndex.size !== 1 || !firstIndex.has("/article/public") || firstIndex.has("/article/held")) {
  errors.push("Static editorial search eligibility must reuse only a successful, publication-gated build snapshot.");
}
if (!searchRuntime.includes("await loadStaticArticleSearchIndex()")) errors.push("Global search does not reuse static editorial eligibility.");


for (const feature of [
  'function destinationSearchDocument',
  'id: `destination:${destination.slug}`',
  'brandId: "texasdefined"',
  'kind: "destination"',
  'href: `/destination/${destination.slug}`',
  'destination.category',
  'destination.region',
  'destination.nearestTown',
  'destination.county',
  'destination.managingAuthority',
  'destination.bestSeason',
  '...destination.highlights',
  'keywords: [...new Set(keywords)]',
  'platform.search.documents(scope)',
  'platform.articles.list(scope)',
  '.filter(isArticleDiscoveryReady)',
  'document.kind !== "article" || indexableArticleHrefs.has(document.href)',
  'fetchExploreDestinations({ limit: 5000, signal })',
  'fetchCoreExploreDestinations({ limit: 5000, signal })',
  'mergeDestinations(enriched, core, preservedExploreDestinations)',
  'return reconcileExploreCatalog(',
  'const nonDestinationDocuments = base.filter((document) => document.kind !== "destination")',
  'if (!destinations.length) return nonDestinationDocuments',
  '...nonDestinationDocuments',
  'destinations.map(destinationSearchDocument)',
]) {
  if (!searchImplementation.includes(feature)) errors.push(`Global destination search feature missing: ${feature}.`);
}

for (const feature of [
  'searchDocumentsQuery',
  'const { data: documents } = useSuspenseQuery(searchDocumentsQuery())',
  'search(documents, { term: query, brandId: texasDefinedBrand.identity.id })',
]) {
  if (!searchRoute.includes(feature)) errors.push(`Global search route must use the publication-ready search index: ${feature}.`);
}
if (!searchShell.includes('await import("@/data/queries")')) {
  errors.push('Global search route shell must dynamically load the publication-ready query module.');
}
if (!searchLazy.includes('createLazyFileRoute("/search")')) {
  errors.push('Global search result renderer must remain behind the explicit lazy route boundary.');
}
if (!queries.includes('await import("./destination-query-runtime")')) {
  errors.push('Heavy destination resolution must stay behind a dynamic runtime boundary.');
}
if (!queries.includes('await import("./search-documents-runtime")')) {
  errors.push('Global search document assembly must stay behind its dynamic runtime boundary.');
}

for (const feature of [
  'await import("./texas-industry-search")',
  'buildTexasIndustrySearchDocuments()',
]) {
  if (!searchImplementation.includes(feature)) errors.push(`Global search must lazily add Texas industry authority documents: ${feature}.`);
}

for (const feature of [
  'TEXAS_INDUSTRIES',
  'id: "collection:texas-industries"',
  'href: "/texas-industries"',
  'kind: "collection"',
  'kind: "guide"',
  'href: industry.href',
  '...industry.clusters',
  '...industry.hubs.map((hub) => hub.name)',
  'SECTOR_ALIASES',
]) {
  if (!industrySearch.includes(feature)) errors.push(`Texas industry search adapter missing: ${feature}.`);
}

for (const feature of [
  '{ to: "/texas-industries", label: "Texas Industries"',
  '["/texas-industries", "Texas Industries"]',
]) {
  if (!searchLazy.includes(feature)) errors.push(`Texas industry search discovery link missing: ${feature}.`);
}

for (const feature of [
  'await import("./city-metro-search")',
  'buildCityMetroSearchDocuments()',
]) {
  if (!searchImplementation.includes(feature)) errors.push(`Global search must lazily add city/metro authority documents: ${feature}.`);
}

for (const feature of [
  'TEXAS_ENTITY_REGISTRY',
  'cityMetroAuthoritySeedEntities()',
  'enrichCityMetroAuthorityEntity(entity)',
  "entity.kind !== 'city' && entity.kind !== 'metro-area'",
  'isIndexableEntityPage(entity)',
  'canonicalEntityPath(entity)',
  "kind === 'metro-area' ? 'Texas metro' : 'Texas city'",
  'keywords: [...new Set(keywords)]',
]) {
  if (!cityMetroSearch.includes(feature)) errors.push(`City/metro search authority adapter missing: ${feature}.`);
}
if (!types.includes('"city" | "metro-area" | "county"')) {
  errors.push('SearchDocumentKind must model metro-area as a first-class result type.');
}
if (cityMetroSearch.includes('loadTexasKnowledgeGraph')) {
  errors.push('City/metro global search must not load the complete knowledge graph; preserve the lazy authority split.');
}
if (cityMetroSearch.includes("status === 'active'") || cityMetroSearch.includes("sourceConfidence === 'official'")) {
  errors.push('City/metro search must reuse isIndexableEntityPage instead of maintaining a second quality gate.');
}

if (searchImplementation.includes('href: `/explore/${destination.category}/${destination.slug}`')) {
  errors.push('Global destination search documents must link to canonical /destination/:slug routes.');
}
if (!searchImplementation.includes('Enriched destination search index unavailable; merging core and preserved catalogs')) {
  errors.push('Enriched destination search fallback logging is missing.');
}
if (!searchImplementation.includes('Core remote destination search index unavailable; retaining preserved destinations')) {
  errors.push('Core destination search fallback logging is missing.');
}
if (searchImplementation.includes('if (!destinations.length) return base')) {
  errors.push('Empty resolved destination catalogs must not fall back to raw fixture destination search documents.');
}
if (searchRoute.includes('fetchExploreDestinations')) {
  errors.push('Global search route must not append a raw destination feed that bypasses the resolved SEO-readiness pipeline.');
}
if (searchRoute.includes('remoteDocuments')) {
  errors.push('Global search route must not merge raw remote destination documents over the publication-ready search index.');
}

if (errors.length) {
  console.error('Global destination and entity search validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log('Global search destinations and articles are resolved through publication-readiness gates before discovery; verified city and metro authority nodes reuse the canonical entity indexability gate and routes through a lazy adapter; search uses canonical URLs and deduplicated keywords, retains core/preserved destination fallbacks, fails closed when no destination is ready, keeps heavy discovery resolution behind runtime splits, uses a lazy result renderer with dynamic query loading, and cannot be bypassed by raw route-level feeds.');
