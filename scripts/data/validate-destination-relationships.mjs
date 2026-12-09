import fs from 'node:fs';

const route = fs.readFileSync('src/routes/destination.$slug.tsx', 'utf8');
const engine = fs.readFileSync('src/data/destination-relationships.ts', 'utf8');
const serverBoundary = fs.readFileSync('src/data/destination-relationships.functions.ts', 'utf8');
const component = fs.readFileSync('src/components/editorial/DestinationRelationships.tsx', 'utf8');
const errors = [];

const requireFeatures = (source, features, area) => {
  for (const feature of features) {
    if (!source.includes(feature)) errors.push(`${area} feature missing: ${feature}.`);
  }
};

requireFeatures(route, [
  'getDestinationRelationshipGroups({ data: { slug: params.slug } })',
  'DestinationRelationships',
  '"@type": "ItemList"',
  '"@id": `${url}#related-places`',
  'hasPart: { "@id": `${url}#related-places` }',
  'numberOfItems: relatedPlaces.length',
  'relationshipGroups.flatMap',
  'url: `${siteUrl}/destination/${item.slug}`',
], 'Destination relationship route');

requireFeatures(engine, [
  'const earthRadiusMiles = 3958.8',
  'Math.atan2',
  'Math.abs(lat) <= 90 && Math.abs(lng) <= 180',
  'const town = destination.nearestTown?.trim().toLowerCase()',
  'isPrimaryTripPlannerDestination(item)',
  'const sameTown = take(town ? others.filter',
  'miles <= 75',
  'COMPLEMENTARY_CATEGORIES',
  'WATER_CATEGORIES',
  'HISTORY_CATEGORIES',
  'OUTDOOR_CATEGORIES',
  'WEEKEND_CATEGORIES',
  'sameTown',
  'nearbyComplementary',
  'nearbyWater',
  'nearbyHistory',
  'nearbyOutdoors',
  'weekendPairings',
  'id: "nearby-water"',
  'id: "history-nearby"',
  'id: "outdoors-nearby"',
  'id: "weekend"',
  'similar',
  'regional',
  'const used = new Set<string>()',
  'item.slug !== destination.slug',
  'new Map(items.map((item) => [item.slug, item]))',
  'export function featuredDestinationRelationships<T extends DestinationRelationshipCard>(',
  'const curated = groups.filter((group) => group.id === "curated-pairings")',
  'unique([...curated, ...discovered])',
  '.slice(0, limit)',
], 'Destination relationship engine');

requireFeatures(serverBoundary, [
  'createServerFn({ method: "GET" })',
  'preservedExploreDestinations.find((destination) => destination.slug === data.slug)',
  'const catalog = preservedExploreDestinations.map(prepareDestinationForDelivery);',
  'buildDestinationRelationshipGroups(',
  'prepareDestinationForDelivery',
], 'Destination relationship server boundary');

if (route.includes('destinationsQuery({ limit: 5000 })')) {
  errors.push('Destination relationship route must not hydrate the full 5,000-item catalog into the browser.');
}
if (serverBoundary.includes('await listResolvedDestinations({ limit: 5000 })')) {
  errors.push('Destination relationship server boundary must not fan each detail request into a full remote destination catalog scan.');
}
if (serverBoundary.includes('queryClient')) {
  errors.push('Destination relationship server boundary must not populate the public query cache.');
}

requireFeatures(component, [
  'const pairedDestinations = featuredDestinationRelationships(destination, groups)',
  'TexasExplainedContextLinks surface="destination"',
  'title="Explore related places"',
  'Editorially paired stops near ${destination.name} appear first',
  'pairedDestinations.map((item)',
  'DestinationCard',
  'distanceMiles(destination, item)',
  'const roundedMiles = miles === null ? null : Math.max(1, Math.round(miles))',
  'roundedMiles === 1 ? "mile" : "miles"',
  'away',
  'to="/explore/trip-planner"',
  'search={{ destination: destination.slug }}',
  'Build the weekend',
  'to="/explore/$category"',
  'to="/explore/region/$region"',
  'to="/events"',
  'to="/search"',
  'search={{ q: destination.nearestTown }}',
  'const areaGroups = AREA_GROUPS.filter((group) => guide[group.key].length > 0)',
  '<details key={group.key} open={index === 0}',
  'Continue exploring from ${destination.name}',
  'className="flex flex-wrap gap-x-6 gap-y-3"',
], 'Destination relationship UI');

for (const specialHub of ['destination.category === "guides" ? <Link to="/guides"', 'destination.category === "sports" ? <Link to="/sports"', 'destination.category === "events" ? <Link to="/events"', 'destination.region === "panhandle-plains" ? "panhandle" : destination.region']) {
  if (!component.includes(specialHub)) errors.push('Destination relationship continuation must use public canonical hub routes: ' + specialHub);
}
if (component.includes('if (!groups.length) return null')) {
  errors.push('Destination relationship UI must preserve Texas Explained fallback discovery when no relationship groups are available.');
}
if (component.includes('#relationship-') || component.includes('groups.map((group, index)')) {
  errors.push('Destination relationship UI must not regress to a stacked relationship-section tail.');
}
if (component.includes('mt-12 grid gap-x-12 gap-y-14 lg:grid-cols-2') || component.includes('mt-6 grid border-t border-ink-foreground/20 sm:grid-cols-2 lg:grid-cols-3')) {
  errors.push('Destination relationship UI must keep the area guide and continuation links compact instead of restoring the tall stacked tail.');
}

if (route.includes('destinationsQuery({ category: destination.category, limit: 16 })')) {
  errors.push('Destination route regressed to the former same-category-only relationship query.');
}

if (errors.length) {
  console.error('Destination relationship validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log('Destination proximity and trip-intent relationships remain crawlable and structured while relationship assembly avoids full remote catalog fan-out.');
