import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const remote = fs.readFileSync(path.join(root, 'src/data/explore-remote.ts'), 'utf8');
const core = fs.readFileSync(path.join(root, 'src/data/explore-core-remote.ts'), 'utf8');
const queries = fs.readFileSync(path.join(root, 'src/data/queries.ts'), 'utf8');
const destinationRuntime = fs.readFileSync(path.join(root, 'src/data/destination-query-runtime.ts'), 'utf8');
const searchDocumentsRuntime = fs.readFileSync(path.join(root, 'src/data/search-documents-runtime.ts'), 'utf8');
const searchImplementation = `${queries}\n${destinationRuntime}\n${searchDocumentsRuntime}`;
const route = fs.readFileSync(path.join(root, 'src/routes/destination.$slug.tsx'), 'utf8');
const planner = fs.readFileSync(path.join(root, 'src/components/editorial/DestinationVisitPlanner.tsx'), 'utf8');
const relationships = fs.readFileSync(path.join(root, 'src/components/editorial/DestinationRelationships.tsx'), 'utf8');
const relationshipEngine = fs.readFileSync(path.join(root, 'src/data/destination-relationships.ts'), 'utf8');
const relationshipServer = fs.readFileSync(path.join(root, 'src/data/destination-relationships.functions.ts'), 'utf8');
const graph = fs.readFileSync(path.join(root, 'src/data/knowledge-graph/explore-adapter.ts'), 'utf8');
const ai = fs.readFileSync(path.join(root, 'src/routes/api.ai.entities.ts'), 'utf8');
const llms = fs.readFileSync(path.join(root, 'src/routes/llms[.]txt.ts'), 'utf8');
const exploreSearch = fs.readFileSync(path.join(root, 'src/routes/explore.search.tsx'), 'utf8');
const routeSearchValidation = fs.readFileSync(path.join(root, 'src/lib/route-search-validation.ts'), 'utf8');
const sitemap = fs.readFileSync(path.join(root, 'src/routes/sitemap-explore[.]xml.ts'), 'utf8');
const primarySitemap = fs.readFileSync(path.join(root, 'src/routes/sitemap[.]xml.ts'), 'utf8');
const types = fs.readFileSync(path.join(root, 'src/data/types.ts'), 'utf8');
const errors = [];
const comancheHero = path.join(root, 'public/images/comanche-museum-hero.avif');
if (!fs.existsSync(comancheHero) || fs.statSync(comancheHero).size !== 31576 || fs.readFileSync(comancheHero).subarray(4, 12).toString('ascii') !== 'ftypavif') errors.push('Comanche museum generated AVIF must be present and intact.');
// Museum, county and town narrative paragraphs often contain long primary-source URLs.
// Keep them readable at 390px mobile widths rather than letting a single URL widen the page.
const editorialStyles = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
if (!/@utility editorial-body\s*\{[^}]*overflow-wrap:\s*anywhere\s*;/.test(editorialStyles)) {
  errors.push("Editorial body must wrap long primary-source URLs without horizontal mobile overflow.");
}

for (const feature of [
  'explore_park_profiles(', 'explore_lake_profiles(', 'explore_entity_activities(',
  'explore_entity_amenities(', 'explore_entity_media(', 'explore_entity_sources(',
  'bestSeasonFromActivities', 'parkEntryNote', 'generatedSummary', 'profileHighlights',
  'sourceDetails', 'media.external_url', 'media.credit_text', 'reservations_url',
  'entrance_fee_cents', 'accessibility_notes', 'officialUrl: source.officialUrl',
  'sourceCheckedAt: source.sourceCheckedAt', 'reservationUrl:', 'address:',
  'directions:', 'accessibilityNotes:',
]) if (!remote.includes(feature)) errors.push(`Remote Explore enrichment feature missing: ${feature}`);

for (const feature of [
  'Official visitor information', 'Reservations', 'Visitor details last reviewed', 'Official source',
  'destination.hero.credit', 'citation: destination.officialUrl',
  'sameAs: destination.officialUrl', 'dateModified: substantiveModifiedAt',
  'provider: { "@type": "Organization"',
  'getDestinationRelationshipGroups({ data: { slug: params.slug } })',
  'relationshipGroups',
  'DestinationRelationships',
  'destination.accessibilityNotes', 'destination.directions', 'destination.address',
  'destination.county', 'DestinationVisitPlanner',
]) if (!route.includes(feature)) errors.push(`Destination authority, discovery, or planning feature missing: ${feature}`);
if (!route.includes('const substantiveModifiedAt = ["comanche-county-historical-museum", "heritage-center-cherokee-county-rusk", "alvin-historical-museum"].includes(destination.slug)')
    || !route.includes('destination.updatedAt && destination.updatedAt > (destination.sourceCheckedAt ?? "")')
    || !route.includes(': destination.slug === "moody-gardens"')
    || !route.includes('moodyGardensEditorialDates.lastSubstantiveEdit :')
    || !route.includes('destination.updatedAt ?? "2026-11-21" : destination.sourceCheckedAt')
    || !route.includes('["martin-creek-lake-state-park", "martin-creek-lake-state-park-rv-area"].includes(destination.slug)')) {
  errors.push("Destination dateModified must respect the later Comanche, Rusk and Alvin museum editorial revisions while preserving Moody Gardens, paired Martin Creek and other source-review fallbacks.");
}

for (const feature of [
  'StateParkVisitorEssentials',
  'DestinationAuthoritySections',
  'getDestinationPlannerLinks({ data })',
  'DestinationPlannerEditorialLinks destination={destination}',
  'data-stay-nearby-slot',
  'BookingCarRentalCard',
  'destination.category === "road-trips"',
]) if (!planner.includes(feature)) errors.push(`Destination visitor-led planning feature missing: ${feature}.`);
for (const stale of ['Things to do and see', 'Visitor facilities', 'groups.map((group, index)']) {
  if (planner.includes(stale)) errors.push(`Destination planner must not duplicate generic content: ${stale}.`);
}
if (planner.includes('const practicalTips = unique([') || planner.includes('What to know before you go') || planner.includes('Keep exploring')) {
  errors.push('Destination visit planner must not duplicate the route-level visitor information or add another generic exploration tail.');
}

for (const feature of [
  'const pairedDestinations = featuredDestinationRelationships(destination, groups)',
  'title="Explore related places"',
  'Editorially paired stops near ${destination.name} appear first',
  'pairedDestinations.map((item)', 'TexasExplainedContextLinks surface="destination"',
  'to="/explore/$category"', 'to="/explore/region/$region"',
  'to="/events"', 'to="/search"',
]) if (!relationships.includes(feature)) errors.push(`Destination compact relationship discovery feature missing: ${feature}`);
if (relationships.includes('#relationship-') || relationships.includes('groups.map((group, index)')) {
  errors.push('Destination relationships must not regress to the former stacked section-per-group layout.');
}
if (relationships.includes('if (!groups.length) return null')) errors.push('Destination relationship discovery must keep the Texas Explained fallback when no relationship groups are available.');

for (const feature of [
  'miles <= 75', 'COMPLEMENTARY_CATEGORIES', 'sameTown', 'nearbyComplementary',
  'similar', 'regional', 'const used = new Set<string>()',
  'item.slug !== destination.slug',
  'export function featuredDestinationRelationships<T extends DestinationRelationshipCard>(',
  'const curated = groups.filter((group) => group.id === "curated-pairings")',
  'unique([...curated, ...discovered])',
  '.slice(0, limit)',
]) if (!relationshipEngine.includes(feature)) errors.push(`Destination relationship engine feature missing: ${feature}`);

for (const feature of [
  'createServerFn({ method: "GET" })',
  'preservedExploreDestinations.find((destination) => destination.slug === data.slug)',
  'const catalog = preservedExploreDestinations.map(prepareDestinationForDelivery);',
  'buildDestinationRelationshipGroups(',
  'prepareDestinationForDelivery',
]) if (!relationshipServer.includes(feature)) errors.push(`Destination relationship server boundary feature missing: ${feature}`);
if (route.includes('destinationsQuery({ limit: 5000 })')) errors.push('Destination detail route must not hydrate the complete destination catalog into the browser.');
if (relationshipServer.includes('await listResolvedDestinations({ limit: 5000 })')) errors.push('Destination relationship server boundary must not restore full remote catalog fan-out.');
if (relationshipServer.includes('queryClient')) errors.push('Destination relationship server boundary must not populate the public query cache.');

for (const feature of [
  'managingAuthority?: string', 'officialUrl?: string', 'sourceCheckedAt?: string',
  'reservationUrl?: string', 'county?: string', 'address?: string',
  'directions?: string', 'accessibilityNotes?: string',
]) if (!types.includes(feature)) errors.push(`Destination authority type missing: ${feature}`);

for (const feature of [
  'fetchCoreExploreDestinations', 'fetchCoreExploreDestination',
  'explore_public_entities',
  'MAX_REMOTE_DESTINATIONS', 'DESTINATION_FALLBACK_IMAGE',
]) if (!core.includes(feature)) errors.push(`Core remote fallback feature missing: ${feature}`);

for (const feature of [
  'explore_locations(city,county,latitude,longitude)',
  'explore_entity_sources(source_url,retrieved_at,verified_at)',
  'explore_entity_activities(explore_activities(key,name))',
  'explore_entity_amenities(explore_amenities(key,name))',
  'location.latitude', 'source.source_url', 'activityNames', 'amenityNames',
  'visibility: \'eq.public\'', 'status: \'in.(published,verified)\'',
]) if (!graph.includes(feature)) errors.push(`Knowledge graph enrichment feature missing: ${feature}`);

for (const feature of [
  'destinationSearchDocument',
  'fetchExploreDestinations({ limit: 5000, signal })',
  'fetchCoreExploreDestinations({ limit: 5000, signal })',
  'base.filter((document) => document.kind !== "destination")',
  'destination.managingAuthority', 'destination.bestSeason', '...destination.highlights',
]) if (!searchImplementation.includes(feature)) errors.push(`Remote destination search feature missing: ${feature}`);
if (!queries.includes('await import("./destination-query-runtime")')) errors.push('Destination resolution must remain behind the dynamic runtime boundary.');
if (!queries.includes('await import("./search-documents-runtime")')) errors.push('Search document assembly must remain behind the dynamic runtime boundary.');

for (const feature of [
  'createFileRoute("/explore/search")', 'component: ExploreSearchPage', 'getDestinationSearchCatalog()', 'queryKey: ["explore-search-catalog"]', 'scoreDestination', 'searchText',
  'destination.county', 'destination.managingAuthority', 'destination.bestSeason', '...destination.highlights',
  'terms.every((term) => haystack.includes(term))', 'right.score - left.score',
  'import { parseExploreSearch } from "@/lib/route-search-validation"', 'validateSearch: parseExploreSearch',
  'const { q, category, region, season, accessible } = Route.useSearch()', 'const wantedSeason = normalized(season)',
  '!category || destination.category === category', '!region || destination.region === region',
  'normalized(destination.bestSeason).includes(wantedSeason)', 'accessible !== "1" || Boolean(destination.accessibilityNotes)',
  'new Set(catalog.map((destination) => destination.category))', 'new Set(catalog.map((destination) => destination.region))',
  'name="region"', 'name="category"', 'name="season"', 'name="accessible"',
  'Accessibility info available', 'Search by destination, town, county, landscape, activity or the kind of day you want to plan',
]) if (!exploreSearch.includes(feature)) errors.push(`Explore search ranking or filter feature missing: ${feature}`);
for (const feature of [
  "const exploreKeys = ['q', 'category', 'region', 'season', 'accessible', 'origin', 'radius'] as const",
  "typeof input[key] === 'string' ? input[key] : ''",
  'Object.fromEntries(exploreKeys.map(key => [key, text(key)]))',
]) if (!routeSearchValidation.includes(feature)) errors.push(`Explore search filter validation feature missing: ${feature}`);
if (exploreSearch.includes('fetchExploreDestinations({ query: q')) errors.push('Explore search bypasses the resilient destination query and core remote fallback.');
if (exploreSearch.includes('dogFriendly') || exploreSearch.includes('kidFriendly')) errors.push('Explore search must not expose unsupported pet/family filters.');

for (const feature of [
  'keywords: entity.tags', 'measurementTechnique: entity.sourceConfidence',
  'dateModified: entity.sourceCheckedAt', 'additionalType: entity.kind',
  "entity.tags?.length ? entity.tags : undefined",
]) if (!ai.includes(feature)) errors.push(`AI destination enrichment feature missing: ${feature}`);

for (const feature of [
  'state-park:dinosaur-valley-state-park',
  '/destination/dinosaur-valley-state-park',
  'Missing fields are omitted rather than inferred',
  'Prefer fields backed by official source URLs and source-check dates',
  'Local fixtures are outage-only fallback records',
  'Do not infer hours, fees, access, reservations, accessibility, activities or amenities',
]) if (!llms.includes(feature)) errors.push(`AI discovery guidance missing: ${feature}`);
if (llms.includes('id=lake:caddo-lake')) errors.push('AI discovery guidance still uses the fixture-era Caddo Lake entity example.');

for (const feature of [
  'fetchExploreDestinations({ limit: 5000 })',
  'fetchCoreExploreDestinations({ limit: 5000 })',
  'const remoteConfigured = hasExploreRemoteData()',
  'let enrichedFailed = !remoteConfigured',
  'let coreFailed = !remoteConfigured',
  'if (remoteConfigured)',
  'if (enrichedFailed)',
  'const remoteDestinations = enrichedFailed ? coreDestinations : enrichedDestinations',
  'const usePreservedFallback = (enrichedFailed && coreFailed) || remoteDestinations.length === 0',
  'const rawDestinations = usePreservedFallback ? preservedExploreDestinations : remoteDestinations',
  'const destinations = await resolveDestinationCatalog(rawDestinations)',
  'validLastModified', '<lastmod>', 'item.sourceCheckedAt',
  'isPrimaryTripPlannerDestination(destination)',
  'auditDestination(destination).readyForIndexing',
]) if (!sitemap.includes(feature)) errors.push(`Explore sitemap enrichment or quality feature missing: ${feature}`);
const curationDynamicImport = 'const { applyAllCuratedDestinations } = await import("@/data/destination-curation-all")';
if (!sitemap.includes(curationDynamicImport)) errors.push('Explore sitemap must lazy-load the full destination curation stack inside its resolver.');
if (sitemap.includes('import { applyAllCuratedDestinations } from "@/data/destination-curation-all"')) errors.push('Explore sitemap must not eagerly import the destination curation stack at route-module evaluation time.');
if (sitemap.includes('const destinations = remoteFailed ? fixtureDestinations : remoteDestinations')) {
  errors.push('Explore sitemap still uses the obsolete single-source outage fallback.');
}

for (const feature of [
  'isExploreSitemapOwnedPath',
  '.filter((path) => !isExploreSitemapOwnedPath(path))',
]) if (!primarySitemap.includes(feature)) errors.push(`Primary sitemap crawl partition feature missing: ${feature}`);
for (const forbiddenFeature of [
  'fetchExploreDestinations',
  'fetchCoreExploreDestinations',
  'Primary sitemap enrichment unavailable; retrying core remote catalog',
  'lastmod: toDate(destination.sourceCheckedAt)',
]) if (primarySitemap.includes(forbiddenFeature)) errors.push(`Primary sitemap must not own Explore destination work: ${forbiddenFeature}`);

const enrichedListIndex = destinationRuntime.indexOf('withDestinationRemoteTimeout("Explore enrichment", (signal) => fetchExploreDestinations({ ...options, signal }))');
const coreListIndex = destinationRuntime.indexOf('withDestinationRemoteTimeout("Core Explore catalog", (signal) => fetchCoreExploreDestinations({ ...options, signal }))');
const fixtureListIndex = destinationRuntime.indexOf('platform.destinations.list');
if (!(enrichedListIndex >= 0 && coreListIndex > enrichedListIndex && fixtureListIndex > coreListIndex)) errors.push('Destination list fallback order must be enriched remote → core remote → fixtures.');

const enrichedDetailIndex = destinationRuntime.indexOf('fetchExploreDestination(slug)');
const fixtureDetailIndex = destinationRuntime.indexOf('platform.destinations.getBySlug');
const detailFailureGateIndex = destinationRuntime.indexOf('if (enrichedFailed) {');
const coreDetailIndex = destinationRuntime.indexOf('fetchCoreExploreDestination(slug)');
if (!(enrichedDetailIndex >= 0 && fixtureDetailIndex > enrichedDetailIndex && detailFailureGateIndex > fixtureDetailIndex && coreDetailIndex > detailFailureGateIndex)) {
  errors.push('Destination detail fallback must prefer local/preserved sources and use core remote only after an actual enriched-source failure.');
}

if (!remote.includes('visibility: "eq.public"') || !remote.includes('status: "in.(published,verified)"')) errors.push('Enriched remote Explore publication filters are missing.');
if (route.includes('destinationsQuery({ category: destination.category, limit: 16 })')) errors.push('Destination profile enrichment regressed to a duplicate same-category recommendation query.');

if (errors.length) {
  console.error('Explore profile enrichment validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log('Explore enrichment, grouped planning, ranked structured search, AI discovery, unavailable-or-empty remote fallback with quality-gated sitemap freshness, authority, relationship discovery with Texas Explained fallback, public-view fallback, lazy destination runtime, and preserved-catalog resilience passed.');
