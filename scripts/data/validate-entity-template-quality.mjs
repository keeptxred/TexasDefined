import fs from 'node:fs';

const errors = [];
const read = (file) => fs.readFileSync(file, 'utf8');
const readRouteSurface = (file) => {
  const eagerSource = read(file);
  const lazyFile = file.replace(/\.tsx$/, '.lazy.tsx');
  return fs.existsSync(lazyFile) ? `${eagerSource}\n${read(lazyFile)}` : eagerSource;
};
const schema = read('src/data/property/county-property-schema.ts');
const countyRoute = read('src/routes/property-tax.county.$county.tsx');
const entityRelationships = read('src/data/knowledge-graph/relationships.ts');
const entityRoute = readRouteSurface('src/routes/$kind.$slug.tsx');
const entityDepth = read('src/components/content/EntityDepthSections.tsx');
const cityAuthorityProfiles = read('src/data/city-authority-profiles.ts');
const cityMetroAuthority = read('src/data/city-metro-authority.ts');
const citySocialImages = read('src/data/city-social-images.ts');
const entityFoodDestinations = read('src/components/content/EntityFoodDestinations.tsx');
const countyGuide = read('src/components/content/CountyGuideSections.tsx');
const countyIdentity = read('src/components/content/CountyIdentitySection.tsx');
const countyStatewide = read('src/components/content/CountyStatewideContextSection.tsx');
const countyContextRemote = read('src/data/county-statewide-context.remote.ts');
const countyComparison = read('src/data/county-comparison.ts');
const countyComparisonTable = read('src/components/counties/TexasCountyComparisonTable.tsx');
const entityIndex = read('src/data/knowledge-graph/index.ts');
const countyProfile = read('src/data/county-profile.ts');
const localGovernmentProfile = read('src/data/local-government-profile.ts');
const dataSources = read('src/data/texas-data-sources.ts');
const sitemap = read('src/routes/sitemap[.]xml.ts');
const exploreSitemap = read('src/routes/sitemap-explore[.]xml.ts');

for (const feature of [
  'isCountyPropertyIndexReady',
  'record.lastVerifiedAt',
  'COUNTY_PROPERTY_VERIFICATION_MAX_AGE_DAYS',
  'hasFreshCountyPropertyVerification',
  'new Set([',
  'localPropertySources.size >= 2',
]) {
  if (!schema.includes(feature)) errors.push(`County quality gate missing: ${feature}`);
}
for (const feature of ['isCountyPropertyIndexReady(county)',"robots: indexReady ? undefined : 'noindex, follow'","...(county.lastVerifiedAt ? { dateModified: county.lastVerifiedAt } : {})"]) {
  if (!countyRoute.includes(feature)) errors.push(`County route quality contract missing: ${feature}`);
}
for (const feature of ['export function isIndexableEntityPage',"['active', 'seasonal'].includes(entity.status)",'description.length < 180','!entity.sourceCheckedAt',"['official', 'high'].includes(entity.sourceConfidence)",'hasEntitySpecificOfficialUrl(entity)','NON_SPECIFIC_OFFICIAL_URLS',"'https://www.texas.gov/texas-county-websites.html'",'LOCAL_GOVERNMENT_KINDS.has(entity.kind)',"entity.sourceConfidence !== 'official'","entity.status !== 'active'",'contextSignals >= 3']) {
  if (!entityRelationships.includes(feature)) errors.push(`Generic entity quality gate missing: ${feature}`);
}
// Indexability must not fluctuate when Census TIGERWeb coordinates are
// unavailable, while the full county editorial and relationship gates remain.
const countyGate = entityRelationships.match(/if \(entity\.kind === 'county'\) \{[\s\S]*?\n  \}/)?.[0] ?? '';
for (const token of ["'county-series-complete'", 'countyRelationshipsComplete = entity.relationships.length >= 2', '&& editorialComplete', '&& countyRelationshipsComplete']) {
  if (!countyGate.includes(token)) errors.push('County indexation quality gate missing: ' + token);
}
if (countyGate.includes('Boolean(entity.coordinates)')) {
  errors.push('County SEO indexability must not require an intermittent Census coordinates lookup.');
}
for (const feature of ['const entityCounty = countyContext(entity)','if (!isIndexableEntityPage(candidate)) return false;','const sameCounty = Boolean(entityCounty && candidateCounty && entityCounty === candidateCounty)',"score += 120; reasons.push('direct relationship')","score += 70; reasons.push('same county')",'const miles = distanceMiles(entity, candidate)',"miles <= 25","miles <= 75","miles <= 150",'sharedTags.length * 6','LOCAL_GOVERNMENT_KINDS.has(entity.kind) && !sameCounty && !directlyRelated && !incomingRelated','proximityTieBreak(entity, a.entity, b.entity)','function distanceMiles(a: TexasEntityRecord, b: TexasEntityRecord)']) {
  if (!entityRelationships.includes(feature)) errors.push(`Related-entity ranking contract missing: ${feature}`);
}
for (const forbiddenRanking of ['if (entity.kind === candidate.kind) score += 3',"if (entity.kind === candidate.kind) { score += 3"]) {
  if (entityRelationships.includes(forbiddenRanking)) errors.push(`Alphabetical same-kind fallback must not return: ${forbiddenRanking}`);
}
for (const feature of ['findCompleteTexasEntity','TEXAS_ENTITY_REGISTRY','const graph = TEXAS_ENTITY_REGISTRY.some','isIndexableEntityPage(loaderData.entity)',"robots: indexable ? undefined : 'noindex, follow, max-image-preview:large'",'loadCountyProfile(entity.slug, entity.name)','loadLocalGovernmentProfile(entity.slug, entity.name)','loadCountySeriesArticle(entity.slug)','<CountyGuideSections entity={entity} profile={countyProfile} localGovernment={localGovernment} related={related} countySeriesArticle={countySeriesArticle} historicSites={countyHistoricSites ?? undefined} />',"entity.kind !== 'county' && entity.tags?.length",'<EntityDepthSections entity={entity} related={visibleRelated} />','2020 Census population','Official county website',"loaderData.entity.kind === 'county' && countySeriesArticle?.dek","entity.kind === 'county' && countySeriesArticle?.dek ? countySeriesArticle.dek : pageDescription(entity)"]) {
  if (!entityRoute.includes(feature)) errors.push(`Rich county route contract missing: ${feature}`);
}
if (entityRoute.includes('loadTexasKnowledgeGraph()')) errors.push('Generic entity pages must not load the full remote knowledge graph per request.');
for (const feature of ['County feature','The story of {entity.name}','countySeriesArticle.title','countySeriesArticle.dek','<ArticleBody blocks={countySeriesArticle.body} entities={relatedEntities} />','At a glance','The county in numbers','Property & county services','Official local resources','Nearby places','Keep exploring','profile.population2020','profile.landAreaSquareMiles','profile.majorCommunities','localGovernment.appraisalDistrict','localGovernment.taxOffice','localGovernment.countyWebsiteUrl','CountyIdentitySection','profile.populationDensityPerSquareMile','profile.waterSharePercent','How densely populated is','propertyGuideReady','propertyGuideHref','propertyGuideLabel','getCountyPropertyRecordBySlug','isCountyPropertyIndexReady']) {
  if (!countyGuide.includes(feature)) errors.push(`County guide section missing: ${feature}`);
}
for (const retiredCountyMap of ['Places on the map','County seat & communities','VanZandtCommunityMap','openstreetmap.org/search?query=']) {
  if (countyGuide.includes(retiredCountyMap)) errors.push('Retired county map section must not return: ' + retiredCountyMap);
}
for (const feature of ['countySeriesArticle: Article | null']) {
  if (!countyGuide.includes(feature)) errors.push(`County loader-resolved feature handoff missing: ${feature}`);
}
for (const forbiddenFeatureResolution of ["getRouteApi('/$kind/$slug')",'entityRouteApi.useLoaderData()','use(loadCountySeriesArticle(entity.slug))',"from '@/data/county-series'"]) {
  if (countyGuide.includes(forbiddenFeatureResolution)) errors.push(`County render-time feature resolution must not return: ${forbiddenFeatureResolution}`);
}
for (const forbiddenTemplateCopy of ['Where it is','A sense of place','How to use this guide','The county reference point is near']) {
  if (countyGuide.includes(forbiddenTemplateCopy)) errors.push(`County template-heavy section must not return: ${forbiddenTemplateCopy}`);
}
for (const feature of ['Verified county profile','What the data says about','populationDensityPerSquareMile','waterSharePercent','Dividing those two Census figures','structured place directory','not a claim that the list contains every incorporated place','CountyStatewideContextSection','countySlug(countyName)']) {
  if (!countyIdentity.includes(feature)) errors.push(`County identity uniqueness contract missing: ${feature}`);
}
for (const feature of ['Statewide context','Where {countyName} sits in the county data','loadCountyStatewideContext(countySlug)','of {fact.comparedCount} counties with source data','missing source values are excluded rather than estimated']) {
  if (!countyStatewide.includes(feature)) errors.push(`County statewide context missing: ${feature}`);
}
// The statewide rankings must use the same verified source records, but that
// 254-county computation must run on the server, not fetch official sources from browsers.
for (const feature of ["createServerFn({ method: 'GET' })",'buildCountyStatewideContext(await loadTexasCountyComparison(), data.slug)', 'countyContextServerFn({ data: { slug } })', 'countyContextCache.set(slug, promise)']) {
  if (!countyContextRemote.includes(feature)) errors.push(`Server-side county ranking contract missing: ${feature}`);
}
if (countyStatewide.includes('use(loadTexasCountyComparison())')) errors.push('County rankings may not fetch all 254 county sources directly in visitor browsers.');
for (const feature of ['populationDensityPerSquareMile','waterSharePercent','buildCountyStatewideContext','metricRank','landAreaSquareMiles','difference || a.name.localeCompare(b.name)']) {
  if (!countyComparison.includes(feature)) errors.push(`County comparison uniqueness contract missing: ${feature}`);
}
for (const feature of ['Density','Water share','row.populationDensityPerSquareMile','row.waterSharePercent','derived values shown for comparison']) {
  if (!countyComparisonTable.includes(feature)) errors.push(`County comparison table uniqueness contract missing: ${feature}`);
}
for (const forbiddenCopy of ['A closer look at ${entity.name}, where to find it, and what else is worth seeing nearby.','What to know about ${loaderData.entity.name}, where it is, and what is nearby.','This county guide is being expanded']) {
  if (entityRoute.includes(forbiddenCopy)) errors.push(`Generic placeholder copy must not return: ${forbiddenCopy}`);
}

for (const feature of [
  "const relatedItems = (entity.kind === 'city' ? cityRelatedItems : related).slice(0, 6)",
  'Related guides and places',
  'relatedItems.map(({ entity: candidate })',
]) {
  if (!entityDepth.includes(feature)) errors.push(`Generic entity related-reference contract missing: ${feature}`);
}
for (const stale of [
  'Why it belongs in the guide',
  "entity.kind !== 'county' && visibleRelated.length",
  'visibleRelated.map(({ entity: candidate }',
]) {
  if (entityRoute.includes(stale)) errors.push(`Generic entity template must not restore duplicate/vague tail content: ${stale}`);
}

for (const feature of [
  'Primary county context',
  "entity.kind === 'city'",
  "name: title(entity.region)",
  "${entity.name}, Texas: City Guide & Things to Do",
]) {
  if (!entityRoute.includes(feature)) errors.push(`Shared city route authority contract missing: ${feature}`);
}
for (const feature of [
  "related.filter((item) => isLocalCityRelationship(item)",
  "reason === 'same county'",
  "reason === 'within 75 miles'",
  "isNearbyCityRelationship(item)",
  "reason === 'within 25 miles'",
  "Use the wider ${regionName} context",
  'cityProfile.populationEstimate',
  'Know which local government applies',
  'cityProfile?.jurisdiction',
  'cityProfile?.districts?.length',
  'cityProfile?.featured?.length',
  'cityProfile?.tripPlanning',
  'First-time plan',
  'Where to stay',
  'Free things to do',
  'Family-friendly plan',
  'cityProfile.tripPlanning.family',
  'Getting around',
  'cityProfile.tripPlanning.gettingAround',
  'Shopping & entertainment',
  'cityProfile.tripPlanning.shoppingEntertainment',
  'cityDiscoveryItems',
  'Best first stops and planning guides',
  'Places connected to {entity.name}',
  'Plan a move, home search or trip in {entity.name}',
  'Related guides and places',
  'What is ${entity.name} known for?',
]) {
  if (!entityDepth.includes(feature)) errors.push(`Shared city depth contract missing: ${feature}`);
}
for (const staleCityCopy of [
  'is a TexasDefined city reference built to connect',
  'It is not intended to be a generic encyclopedia entry',
  'Useful TexasDefined tools for',
  'Related TexasDefined references',
]) {
  if (entityDepth.includes(staleCityCopy)) errors.push(`Template-heavy city copy must not return: ${staleCityCopy}`);
}
if (cityAuthorityProfiles.includes('TexasDefined city context')) errors.push('City authority systems must use reader-first labels instead of TexasDefined platform language.');
if (entityFoodDestinations.includes('TexasDefined currently connects')) errors.push('City/county food modules must use reader-first copy instead of platform narration.');
const cityPopulationEstimateCount = (cityAuthorityProfiles.match(/populationEstimate:/g) ?? []).length;
if (cityPopulationEstimateCount < 11) {
  errors.push(`All published city authority profiles must carry the current verified Census estimate; found ${cityPopulationEstimateCount}, expected at least 11`);
}
for (const [label, pattern] of [
  ['jurisdiction', /jurisdiction:/g],
  ['hero', /hero:/g],
  ['districts', /districts:/g],
  ['featured', /featured:/g],
  ['tripPlanning', /tripPlanning:/g],
  ['family planning', /\n      family: \[/g],
  ['getting-around planning', /\n      gettingAround: \[/g],
  ['shopping/entertainment planning', /\n      shoppingEntertainment: \[/g],
]) {
  const count = (cityAuthorityProfiles.match(pattern) ?? []).length;
  if (count < 11) errors.push(`Every published city authority profile must carry ${label}; found ${count}, expected at least 11`);
}
for (const feature of [
  "title: 'Use METRORail for the central corridor'",
  "title: 'DART works best on rail-connected trips'",
  "title: 'Walk the downtown core'",
  "title: 'The mountain shapes every cross-city trip'",
  "title: 'Plan the last mile before an event'",
  "title: 'Padre Island is a separate driving block'",
  "title: 'Legacy West'",
  "title: 'Depot District'",
]) {
  if (!cityAuthorityProfiles.includes(feature)) errors.push(`City visitor-planning modules must stay city-specific: missing ${feature}`);
}

for (const feature of [
  'getCitySocialImage',
  "loaderData.entity.kind === 'city' ? getCitySocialImage(loaderData.entity.slug) : undefined",
  'countySeriesArticle?.hero.src ?? citySocialImage?.src',
  'countySeriesArticle?.hero.alt ?? citySocialImage?.alt',
]) {
  if (!entityRoute.includes(feature)) errors.push(`City social preview contract missing: ${feature}`);
}
if (!cityAuthorityProfiles.includes("href: '/explore/near/el-paso/road-trips'")) errors.push('El Paso city authority must retain a contextual crawlable inbound link to the canonical road-trips collection.');
if (!cityAuthorityProfiles.includes("href: '/destination/kimbell-art-museum-fort-worth'")) errors.push('Fort Worth authority must link to the published canonical Kimbell Art Museum guide.');
if (cityAuthorityProfiles.includes("href: '/destination/kimbell-art-museum'")) errors.push('Obsolete Kimbell Art Museum destination slug must not reappear on city authority pages.');
for (const slug of ['houston','dallas','fort-worth','austin','san-antonio','el-paso','arlington','hurst','corpus-christi','plano','lubbock']) {
  if (!citySocialImages.includes(`${slug}:`) && !citySocialImages.includes(`'${slug}':`)) errors.push(`City social image metadata missing for ${slug}`);
}
if (!citySocialImages.includes('import.meta.env.SSR ? {')) errors.push('City social image registry must remain SSR-only so city OG metadata does not consume the protected main client bundle.');
for (const feature of [
  "cityAuthorityCheckedAt = '2026-10-08'",
  "targetId: 'county:fort-bend'",
  "targetId: 'county:rockwall'",
  "targetId: 'county:williamson'",
  "targetId: 'county:comal'",
  "targetId: 'county:san-patricio'",
  "targetId: 'county:denton'",
]) {
  if (!cityMetroAuthority.includes(feature)) errors.push(`Current city jurisdiction/review contract missing: ${feature}`);
}

for (const feature of [
  'value: 1_028_117',
  "'Tarrant County', 'Denton County', 'Parker County', 'Johnson County', 'Wise County'",
  'Fort Worth Stockyards',
  'Kimbell Art Museum',
  'Fort Worth Zoo',
  'Dickies Arena',
  'Near Southside',
  'West 7th',
  'Camp Bowie',
  'Panther Island & Trinity River',
]) {
  if (!cityAuthorityProfiles.includes(feature)) errors.push(`Fort Worth city authority remediation missing: ${feature}`);
}
// Houston's Waller County is ETJ and limited-purpose annexation candidate
// territory, not automatically an ordinary full-service county membership.
const houstonProfile = cityAuthorityProfiles.slice(cityAuthorityProfiles.indexOf('  houston: {'), cityAuthorityProfiles.indexOf('  dallas: {'));
const houstonGraph = cityMetroAuthority.slice(cityMetroAuthority.indexOf('  houston: city('), cityMetroAuthority.indexOf('  dallas: city('));
if (!houstonProfile.includes("counties: ['Harris County', 'Fort Bend County', 'Montgomery County']")) errors.push('Houston must preserve full-purpose three-county list; Waller is not full-purpose by default.');
if (!houstonProfile.includes('limited-purpose annexation') || !houstonProfile.includes('Waller County')) errors.push('Houston Waller limited-purpose/ETJ distinction missing.');
if (!houstonGraph.includes("'etj-overlap', targetId: 'county:waller'")) errors.push('Houston Waller knowledge-graph relationship must be ETJ-specific.');
if (houstonGraph.includes("'jurisdiction-overlap', targetId: 'county:waller'")) errors.push('Houston Waller must not masquerade as ordinary full-purpose county membership.');

for (const feature of [
  'Tarrant County is the city’s primary county context',
  "'jurisdiction-overlap', targetId: 'county:denton'",
  "'jurisdiction-overlap', targetId: 'county:parker'",
  "'jurisdiction-overlap', targetId: 'county:johnson'",
  "'jurisdiction-overlap', targetId: 'county:wise'",
]) {
  if (!cityMetroAuthority.includes(feature)) errors.push(`Fort Worth city jurisdiction contract missing: ${feature}`);
}

for (const feature of [
  'const countyEntries = graph.filter((entity) => entity.kind === \'county\')',
  'Promise.all(countyEntries.map(enrichCountyGeographyEntity))',
  'async function enrichCountyGeographyEntity',
  'enrichLocalOfficeEntityFromSnapshot',
  'getCountyPropertyRecordBySlug',
  'isCountyPropertyIndexReady',
  "status: 'active'",
  'const readyForPublication = hasVerifiedWebsite && hasUsefulContact && description.length >= 180',
  "status: readyForPublication ? 'active' : entity.status",
  'loadLocalGovernmentProfile(entity.countySlug, countyName)',
]) {
  if (!entityIndex.includes(feature)) errors.push(`Existing generated-page remediation missing: ${feature}`);
}

for (const feature of [
  "const loadCountySeats = retryableCountySource('Texas State Library county seats', fetchCountySeats)",
  "const loadCountyCensusFacts = retryableCountySource('U.S. Census TIGERweb county facts', fetchCountyCensusFacts)",
  "loadCountySeats()",
  "loadCountyCensusFacts()",
  "readCountySource(TSL_COUNTY_SEATS_URL, 'text/html'",
  "readCountySource(url, 'application/json'",
  "if (seatsResult.status === 'rejected' || censusFactsResult.status === 'rejected') evict()",
  'fetchCountySeats',
  'fetchCountyCensusFacts',
  'Census2020/State_County/MapServer/1/query',
  "url.searchParams.set('where', \"STATE='48'\")",
  "url.searchParams.set('outFields', 'COUNTY,POP100,AREALAND,AREAWATER,INTPTLAT,INTPTLON')",
  "const population2020 = slug === 'mclennan' ? 260579 : censusFacts.population2020",
  'landAreaSquareMiles: censusFacts.landAreaSquareMiles',
  'waterAreaSquareMiles: censusFacts.waterAreaSquareMiles',
  'populationDensityPerSquareMile',
  'waterSharePercent',
  'density(population2020, censusFacts.landAreaSquareMiles)',
  'waterShare(censusFacts.landAreaSquareMiles, censusFacts.waterAreaSquareMiles)',
  'roughly ${formatDensity(densityValue)} residents per square mile',
  'Broader community coverage is added only when a place-to-county relationship is present',
  'majorCommunities',
  'countyProfileDescription',
]) {
  if (!countyProfile.includes(feature)) errors.push(`Statewide county profile remediation missing: ${feature}`);
}
for (const forbiddenLegacyCensusSource of ['api.census.gov/data/2020/dec/pl','api.census.gov/data/2020/geoinfo']) {
  if (countyProfile.includes(forbiddenLegacyCensusSource)) errors.push(`Retired Census Data API dependency must not return: ${forbiddenLegacyCensusSource}`);
}
for (const forbiddenPerCountyFetch of ['fetchCountySeat(baseName)','fetchPopulation(countyCode)','fetchGeography(countyCode)']) {
  if (countyProfile.includes(forbiddenPerCountyFetch)) errors.push(`Per-county source fanout must not return: ${forbiddenPerCountyFetch}`);
}
if (countyProfile.includes('will expand as additional local sources are verified')) {
  errors.push('County descriptions must not fall back to the old repeated expansion sentence.');
}

for (const feature of ['https://comptroller.texas.gov/taxes/property-tax/county-directory/','https://www.county.org','fetchCountyWebsite','findComptrollerCountyUrl','fetchComptrollerDirectory',"parseOfficeSection(page, 'Appraisal District', 'Tax Assessor/Collector')","parseOfficeSection(page, 'Tax Assessor/Collector')",'websiteUrl','phone','email','address','lastUpdated','localOfficeDescription']) {
  if (!localGovernmentProfile.includes(feature)) errors.push(`Local-government verification contract missing: ${feature}`);
}
for (const feature of ["authority:'Texas Association of Counties'","url:'https://www.county.org/county-information-map'","id:'comptroller-appraisal-districts'","id:'txdmv-tax-offices'"]) {
  if (!dataSources.includes(feature)) errors.push(`Authoritative local-government source contract missing: ${feature}`);
}
for (const feature of ['COUNTY_PROPERTY_RECORDS.filter(isCountyPropertyIndexReady)','`/property-tax/county/${county.slug}`','graph.filter(isIndexableEntityPage)','canonicalEntityPath(entity)']) {
  if (!sitemap.includes(feature)) errors.push(`Primary sitemap quality contract missing: ${feature}`);
}
for (const feature of ['isPrimaryTripPlannerDestination','auditDestination','const indexableDestinations =','auditDestination(destination).readyForIndexing']) {
  if (!exploreSitemap.includes(feature)) errors.push(`Explore sitemap quality contract missing: ${feature}`);
}

// City-specific relocation methodology must never imply TEA maps establish
// campus assignments or that a single municipal levy equals a property's tax.
// Both primary-source explanations are visible only on the 11 deep city guides.
for (const marker of [
  'city-address-verification-title',
  'tea.texas.gov/families-and-students/school-district-locator/school-district-locator-faq',
  'comptroller.texas.gov/taxes/property-tax/rates/',
  'The Texas Education Agency warns that its digital district maps are approximate',
  'a published city tax rate is not the total rate for every address',
  'cityProfile ? <aside',
]) {
  if (!entityDepth.includes(marker)) errors.push(`City primary-source verification missing: ${marker}`);
}
if (entityDepth.includes('Verify the district and campus from an exact address')) {
  errors.push('City relocation cards must not claim district-map tools certify campus attendance zones.');
}

// Reader-facing entity and refuge descriptions must serve visitors, never
// expose TexasDefined editorial/indexing workflows as if they are guidance.
const wildlifeGuide = read('src/routes/explore.wildlife.lazy.tsx');
if (entityDepth.includes('is included in TexasDefined as a practical public-service reference')) errors.push('Government visitor context must not advertise the publisher workflow.');
if (!entityDepth.includes('Use it to understand what the office or agency handles')) errors.push('Government visitor context must offer actionable official-source guidance.');
if (wildlifeGuide.includes('normal indexing-readiness safeguards') || wildlifeGuide.includes('The authority catalog includes current federal names')) errors.push('Wildlife guide must avoid internal indexing and catalogue language.');
if (!wildlifeGuide.includes("Check each refuge's official U.S. Fish and Wildlife Service page for current closures")) errors.push('Wildlife visitor guide must advise official access and closure checks.');

// Editorial templates must describe real visitor value, not our indexing,
// canonicalization, audit or publishing machinery in destination prose.
for (const path of [
  'src/data/gaming.ts',
  'src/data/museum-expansion-statewide-wave32.ts',
  'src/data/museum-expansion-statewide-wave42.ts',
  'src/data/museum-expansion-statewide-wave44.ts',
  'src/data/museum-expansion-statewide-wave50.ts',
  'src/data/museum-expansion-statewide-wave51.ts',
  'src/data/museum-expansion-statewide-wave52.ts',
  'src/data/museum-expansion-statewide-wave53.ts',
  'src/data/museum-expansion-statewide-wave54.ts',
]) {
  const prose = read(path);
  for (const phrase of [
    'TexasDefined\'s event system handles',
    'canonical TexasDefined destination',
    'TexasDefined anchor for',
    'TexasDefined consolidates the audit',
    'standalone TexasDefined authority destination',
    'canonical museum authority destination for search',
    'county-level internal linking',
  ]) {
    if (prose.includes(phrase)) errors.push('Internal editorial-process wording exposed in visitor copy: ' + path + ': ' + phrase);
  }
}

// A reader-facing heritage guide must not describe our canonicalization model
// or refer travelers to an internal editorial coverage layer.
if (read('src/data/museum-expansion-statewide-wave66.ts').includes('TexasDefined treats 130 N. Waco Street as the canonical visitor location')) errors.push('Van Alstyne museum prose still exposes publisher canonical workflow.');
if (read('src/data/museum-expansion-statewide-wave79.ts').includes("TexasDefined's Rockwall County coverage")) errors.push('Royse City museum prose still exposes publisher editorial coverage.');

if (countyRoute.includes("dateModified: '2026-08-08'")) errors.push('County pages must not use a hard-coded modified date.');

if (errors.length) {
  console.error('Entity template quality validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log('County, destination and generated entity quality gates, fail-closed related-entity publication, statewide batch remediation, county uniqueness signals and ranks, snapshot-backed office promotion, authoritative enrichment, geographic/semantic ranking, editorial-first county-guide sections, source specificity, noindex behavior, and partitioned qualified sitemap publication passed validation.');
