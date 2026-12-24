import fs from 'node:fs';
import './validate-texas-facts-provenance.mjs';
import './validate-texas-facts-machine-discovery.mjs';
import './validate-six-flags-history-authority.mjs';
import './validate-fm-rm-roads-authority.mjs';
import './validate-texas-254-counties-authority.mjs';
import './validate-texas-courthouse-square-authority.mjs';
import './validate-texas-railroad-town-growth-authority.mjs';
import './validate-texas-aquifers-springs-authority.mjs';
import './validate-texas-prairies-grasslands-authority.mjs';

const seoSource = fs.readFileSync('src/lib/seo.ts', 'utf8');
const dallasProximityRoute = fs.readFileSync('src/routes/explore.near.$metro.$collection.tsx', 'utf8');
const dallasProximityServer = fs.readFileSync('src/data/metro-proximity-page-data.server.ts', 'utf8');
const fredericksburgChurchRoute = fs.readFileSync('src/routes/explore.painted-churches.$slug.tsx', 'utf8');
const fishingSpeciesServer = fs.readFileSync('src/data/fishing/species-guide-data.server.ts', 'utf8');
const fishAuthoritySource = fs.readFileSync('src/data/fishing/species-authority-notes.ts', 'utf8');
const fishAuthorityNotes = JSON.parse(fishAuthoritySource.split('export const FISH_AUTHORITY_NOTES: Record<string,FishAuthorityNote> = ')[1].split(';\n')[0]);
const stateFairRoute = fs.readFileSync('src/routes/texas-state-fair.tsx', 'utf8');
const stateFairLazyRoute = fs.readFileSync('src/routes/texas-state-fair.lazy.tsx', 'utf8');
const stateFairEnhancements = fs.readFileSync('src/components/editorial/StateFairGuideEnhancements.tsx', 'utf8');
const prioritySearchLoader = fs.readFileSync('src/data/priority-search-page.ts', 'utf8');
const texasFactsRoute = fs.readFileSync('src/routes/texas-facts.tsx', 'utf8');
const texasFactsData = fs.readFileSync('src/data/texas-essential-facts.ts', 'utf8');
const brandSuffix = ' | Texas Defined';
const targets = [
  ['/county/bexar', 'Bexar County, Texas Guide'],
  ['/explore', 'Explore Texas: Places, Road Trips & Outdoors'],
  ['/explore/top-attractions', 'Top 25 Texas Attractions'],
  ['/explore/road-trips', 'Texas Road Trips & Scenic Drives'],
  ['/texas-history', 'Texas History: People, Places & Stories'],
  ['/texas-explained', 'Texas Explained: How the State Works'],
  ['/texas-closing-cost-calculator', 'Texas Closing Cost Calculator'],
  ['/texas-property-tax-estimator', 'Texas Property Tax Estimator'],
  ['/texas-home-equity-calculator', 'Texas Home Equity Calculator'],
  ['/texas-moving-cost-calculator', 'Texas Moving Cost Calculator: Move Budget'],
  ['/property-tax-calculators', 'Texas Property Tax Calculators'],
  ['/fishing', 'Texas Fishing Guide | Lakes & Species'],
  ['/sports-venues', 'Texas Stadiums & Sports Venues'],
  ['/events', 'Texas Events & Festivals'],
  ['/destination/palo-duro-canyon-state-park', 'Palo Duro Canyon State Park Guide'],
  ['/texas-vs/california', 'Texas vs California: Cost & Living'],
  ['/article/texas-wildlife-guide', 'Texas Wildlife Guide: Animals & Habitats'],
  ['/article/texas-farm-to-market-roads-explained', 'Texas Farm-to-Market Roads Explained'],
  ['/article/beginners-guide-ordering-texas-barbecue', 'How to Order Texas Barbecue'],
];

const gscIntentTargets = [
  [
    '/explore/landscapes/where-does-texas-turn-into-desert',
    'Where Does Texas Turn Into Desert? Texas Regions Explained',
    'See where Texas shifts from plains and Hill Country into Chihuahuan Desert landscapes, and how elevation, rainfall and geography define the transition.',
  ],
  [
    '/article/texas-regions-explained',
    'Texas Landforms & Regions: Mountains, Plains, Coast & More',
    'Explore Texas landforms and regions, from the Hill Country and Piney Woods to the Gulf Coast, High Plains, Big Bend mountains, basins and South Texas.',
  ],
  [
    '/article/texas-septic-systems-homeowner-guide',
    'Texas Septic System Design & OSSF Guide',
    'Texas septic system design guide covering OSSF site evaluation, permits, conventional and aerobic systems, drainfields, approved plans and homeowner maintenance.',
  ],
  [
    '/article/texas-rio-grande-river-guide',
    'Rio Grande in Texas: Basin, Border, Reservoirs & River Guide',
    "Guide to the Rio Grande in Texas, from desert canyons and the border to Amistad, Falcon, water treaties, irrigation and the river's Gulf outlet.",
  ],
  [
    '/article/texas-major-cities-regional-differences',
    'Major Texas Cities Compared: Houston, DFW, Austin & San Antonio',
    'Compare Houston, Dallas-Fort Worth, Austin, San Antonio and Texas regions on climate, culture, jobs, driving and daily life before choosing where to live.',
  ],
  [
    '/article/texas-lakes-reservoirs-explained',
    'Texas Lakes & Reservoirs: Why Most Are Man-Made',
    'See why most familiar inland Texas lakes are reservoirs built for water supply and flood control, including Lake Travis, Texoma and Canyon Lake.',
  ],
  [
    '/article/texas-national-parks-big-bend-guadalupe-guide',
    'Big Bend & Guadalupe Mountains National Parks: Texas Guide',
    'Compare Big Bend National Park and Guadalupe Mountains National Park in Texas, including landscapes, hiking, access, seasons and which park fits your trip.',
  ],
];

const exactQuerySourceTargets = [
  {
    label: '/explore/painted-churches/fredericksburg-st-marys-catholic-church',
    source: fredericksburgChurchRoute,
    tokens: [
      'params.slug === "fredericksburg-st-marys-catholic-church"',
      `"St. Mary's Catholic Church Fredericksburg TX"`,
      `"Historic St. Mary's Catholic Church in Fredericksburg, Texas: 1906 Gothic Revival architecture, painted interior, German Catholic history and visitor planning."`,
    ],
  },
  {
    label: '/fishing/species/blue-catfish',
    source: fishingSpeciesServer,
    tokens: [
      'FISH_AUTHORITY_NOTES[species.slug]',
      'const title = note?.title',
      'const description = note?.description',
      'title,\n      description,\n      canonicalPath,',
    ],
  },
  {
    label: '/texas-state-fair',
    source: stateFairRoute,
    tokens: [
      '"State Fair of Texas 2026: Dates, Hours, Schedule & Tickets"',
      '"The 2026 State Fair of Texas concluded October 18 at Fair Park in Dallas. Review historical dates, hours, ticket prices, food, DART and next-date sources."',
      '...stateFairData',
      'startDate: "2026-09-25"',
      'endDate: "2026-10-18"',
    ],
  },
];

const failures = [];
const blueCatfish = fishAuthorityNotes['blue-catfish'];
if (blueCatfish?.title !== 'Blue Catfish in Texas: River Channels & Fishing Tactics' || blueCatfish?.description !== 'Identify blue catfish, choose channel habitat and plan a trip around documented Texas fisheries.') failures.push('Blue catfish exact canonical search-intent metadata regression');
// Reconstruct the compact, exact URL/title/description records from the SEO
// source. This validates the same content contract even when a positional
// representation avoids shipping repetitive field names in the client bundle.
const technicalOverrideStart = seoSource.indexOf('const TEXASDEFINED_TECHNICAL_SEO_OVERRIDES:');
const technicalOverrideEnd = seoSource.indexOf('const TEXASDEFINED_GSC_SSR_OVERRIDES:', technicalOverrideStart);
const technicalOverrideSource = seoSource.slice(technicalOverrideStart, technicalOverrideEnd);
const compactMetadataEntries = [...technicalOverrideSource.matchAll(/^\s*\[("(?:\\.|[^"\\])*"),\s*("(?:\\.|[^"\\])*")(?:,\s*("(?:\\.|[^"\\])*"))?\],\s*$/gm)];
const compactOverrides = new Map();
if (compactMetadataEntries.length) {
  if (!technicalOverrideSource.includes('path.startsWith("@") ? "/article/" + path.slice(1) : path')
    || !technicalOverrideSource.includes('Object.fromEntries(')) {
    throw new Error('Compressed technical SEO override mapping is not demonstrably equivalent to canonical paths.');
  }
  for (const entry of compactMetadataEntries) {
    const encodedPath = JSON.parse(entry[1]);
    const canonicalPath = encodedPath.startsWith('@') ? '/article/' + encodedPath.slice(1) : encodedPath;
    const title = JSON.parse(entry[2]);
    const description = entry[3] ? JSON.parse(entry[3]) : undefined;
    if (!canonicalPath.startsWith('/') || !title || compactOverrides.has(canonicalPath)) {
      throw new Error('Malformed or duplicate canonical SEO override: ' + canonicalPath);
    }
    compactOverrides.set(canonicalPath, { title, description });
  }
  // B045 YMLA's source-backed authored metadata supersedes this one former recovery override.
  if (compactOverrides.size !== 107 || compactOverrides.has('/texas-high-school-football-teams/san-antonio-young-mens-leadership'))
    throw new Error('Expected exactly 107 technical SEO overrides; YMLA must use its authored B045 title.');
  const suti = compactOverrides.get('/destination/suti-craft-distillery');
  if (suti?.title !== 'SuTi Craft Distillery, Kennedale: Tours, Hours & History' ||
      suti?.description !== 'Plan a visit to SuTi Craft Distillery in Kennedale, Texas: free tours and tastings, hours, Vietnamese rice spirits, founder history and visitor tips.')
    throw new Error('SuTi canonical metadata override missing or changed.');
}

if (!seoSource.includes('brand.identity.id === "texasdefined" && page.canonicalPath')) {
  failures.push('Phase 7 metadata overrides are no longer scoped to TexasDefined canonical paths.');
}
if (!seoSource.includes('technicalOverride?.title ?? page.title')) failures.push('Phase 7 title override is not wired into buildMeta.');
if (!seoSource.includes('technicalOverride?.description ?? page.description')) failures.push('Phase 7 description override is not wired into buildMeta.');
if (!prioritySearchLoader.includes('createServerFn({ method: "POST" })')) failures.push('Priority search loader RPC must use POST so intermediary caches cannot serve stale page bodies.');
if (prioritySearchLoader.includes('createServerFn({ method: "GET" })')) failures.push('Priority search loader RPC must not use cacheable GET semantics.');
if (!stateFairRoute.includes('await import("@/data/state-fair-guide-data")')) failures.push('/texas-state-fair: dedicated archive data must load only for this route.');
if (stateFairRoute.includes('PRIORITY_SEARCH_PAGES')) failures.push('/texas-state-fair: dedicated route must not depend on shared priority-page data at runtime.');
if (!stateFairLazyRoute.includes('showSectionNumbers={false}')) failures.push('/texas-state-fair: section numbering must stay disabled for the event guide.');
for (const token of [
  'data-state-fair-featured-gallery',
  'data-state-fair-historical-gallery',
  'data-state-fair-official-ticket-cta',
  'data-state-fair-stay-slot',
  'https://bigtex.com/about-us/media-room/photo-gallery/',
  'https://bigtex.com/buy-tickets-new/',
  'to="/event/state-fair-classic"',
  'to="/event/red-river-rivalry"',
  'CC BY-SA 4.0',
  'View the full 31-photo historical State Fair gallery',
]) {
  if (!stateFairEnhancements.includes(token)) failures.push(`/texas-state-fair: missing media/commerce marker ${token}.`);
}

for (const [canonicalPath, expectedTitle] of targets) {
  const escapedPath = canonicalPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedTitle = expectedTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const overridePattern = new RegExp(`"${escapedPath}"\\s*:\\s*\\{[\\s\\S]*?title\\s*:\\s*"${escapedTitle}"`);
  const compactOverride = compactOverrides.get(canonicalPath);
  if (compactOverride ? compactOverride.title !== expectedTitle : !overridePattern.test(seoSource)) {
    failures.push(`${canonicalPath}: expected audited title override is missing.`);
  }
  const fullTitle = `${expectedTitle}${brandSuffix}`;
  if (fullTitle.length < 30 || fullTitle.length > 60) failures.push(`${canonicalPath}: final title length ${fullTitle.length} is outside 30–60 chars.`);
}

for (const [canonicalPath, expectedTitle, expectedDescription] of gscIntentTargets) {
  const escapedPath = canonicalPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedTitle = expectedTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedDescription = expectedDescription.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const overridePattern = new RegExp(
    `"${escapedPath}"\\s*:\\s*\\{[\\s\\S]*?title\\s*:\\s*"${escapedTitle}"[\\s\\S]*?description\\s*:\\s*["']${escapedDescription}["']`,
  );
  const compactOverride = compactOverrides.get(canonicalPath);
  if (compactOverride
    ? compactOverride.title !== expectedTitle || compactOverride.description !== expectedDescription
    : !overridePattern.test(seoSource)) {
    failures.push(`${canonicalPath}: expected GSC intent title/description override is missing.`);
  }
}

for (const target of exactQuerySourceTargets) {
  for (const token of target.tokens) {
    if (!target.source.includes(token)) failures.push(`${target.label}: expected exact-query intent marker is missing: ${token}`);
  }
}

for (const token of [
  "const canonicalPath = '/texas-facts';",
  "const pageUrl = absoluteUrl(texasDefinedBrand, canonicalPath);",
  "'@type': 'CollectionPage'",
  "'@type': 'ItemList'",
  "'@type': 'BreadcrumbList'",
  "name: '100 Essential Facts About Texas'",
  "name: 'Texas Facts', item: pageUrl",
  'citation: item.sources.map((source) => source.url)',
]) {
  if (!texasFactsRoute.includes(token)) failures.push(`/texas-facts: provenance-backed page schema marker is missing: ${token}`);
}
for (const forbiddenType of ['FAQPage', 'ClaimReview']) {
  if (texasFactsRoute.includes(`'@type': '${forbiddenType}'`) || texasFactsRoute.includes(`\"@type\": \"${forbiddenType}\"`)) {
    failures.push(`/texas-facts: ${forbiddenType} schema must not be emitted by the sourced reference collection.`);
  }
}

for (const token of [
  "Cotton has shaped Texas agriculture for generations, with the High Plains developing into one of the state\\'s defining cotton-growing regions.",
  'Cattle ranching has shaped Texas agriculture, land use and cultural identity for centuries.',
]) {
  if (!texasFactsData.includes(token)) failures.push(`/texas-facts: durable agriculture wording is missing: ${token}`);
}
for (const staleRankingClaim of [
  'leading U.S. cotton-producing state in most years',
  'largest cattle inventory of any U.S. state',
]) {
  if (texasFactsData.includes(staleRankingClaim)) failures.push(`/texas-facts: time-sensitive ranking claim must not remain in the durable-facts collection: ${staleRankingClaim}`);
}

const roadTripsMatch = seoSource.match(/"\/explore\/road-trips"\s*:\s*\{[\s\S]*?description\s*:\s*"([^"]+)"/);
const roadTripsDescription = compactOverrides.get('/explore/road-trips')?.description ?? roadTripsMatch?.[1] ?? '';
if (roadTripsDescription.length < 100 || roadTripsDescription.length > 160) {
  failures.push(`/explore/road-trips: description length ${roadTripsDescription.length} is outside 100–160 chars.`);
}

for (const marker of [
  'data-dallas-local-intent',
  'What to do in Dallas: choose a day that fits',
  'sixth-floor-museum-at-dealey-plaza',
  'reunion-tower-dallas',
  'dallas-museum-of-art',
  'nasher-sculpture-center-dallas',
  'perot-museum-nature-science-dallas',
  'dallas-zoo',
  'collection: "day-trips"',
]) {
  if (!dallasProximityRoute.includes(marker)) failures.push(`Dallas search-intent guidance marker missing: ${marker}`);
}
for (const marker of [
  'const isDallasThingsToDo = metro.slug === "dallas" && collection.slug === "things-to-do";',
  'Things to Do in Dallas & Nearby: Museums, Parks & Day Trips',
  'const robots = indexReady ? "index, follow, max-image-preview:large" : "noindex, follow";',
  'links: [canonicalLink(texasDefinedBrand, canonicalPath)]',
]) {
  if (!dallasProximityServer.includes(marker)) failures.push(`Dallas canonical/index governance marker missing: ${marker}`);
}

if (failures.length) {
  console.error('Phase 7 technical SEO validation failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`Phase 7 technical SEO validation passed for ${targets.length} audited canonical URLs, ${gscIntentTargets.length} current GSC intent overrides, ${exactQuerySourceTargets.length} exact-query source targets, the provenance-backed Texas Facts CollectionPage/ItemList boundary and durable Texas agriculture facts.`);