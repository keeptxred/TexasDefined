import fs from "node:fs";

const read = (path) => fs.readFileSync(path, "utf8");
const requiredFiles = [
  "src/data/fishing/planner-routing.ts",
  "src/data/fishing/consumption-advisories.json",
  "src/data/fishing/planner-twdb-coordinates.json",
  "src/data/fishing/planner-official-coordinate-fallbacks.json",
  "scripts/ci/research-fishing-map-coordinates.mjs",
  "scripts/ci/audit-fishing-planner-live-sources.mjs",
  "src/data/fishing/planner-data.server.ts",
  "src/data/fishing/planner-data.functions.ts",
  "src/data/fishing/location.server.ts",
  "src/data/fishing/location.functions.ts",
  "src/data/fishing/fixtures.ts",
  "src/data/fishing/lake-expansion-fixtures.ts",
  "src/data/fishing/lake-expansion-wave2-fixtures.ts",
  "src/routes/fishing.plan.tsx",
  "src/lazy/fishing-plan.tsx",
  "src/routes/fishing.compare.tsx",
  "src/lazy/fishing-compare.tsx",
  "src/components/fishing/FishingHub.tsx",
  "src/components/fishing/FishingResultsMap.tsx",
  "src/components/fishing/GenericFishingLakeGuide.tsx",
  "src/routes/fishing.lakes.$slug.tsx",
  "src/data/fishing/lake-sitemap.server.ts",
];
for (const path of requiredFiles) {
  if (!fs.existsSync(path)) throw new Error(`Fishing Batch 9 missing required file: ${path}`);
}

const routing = read("src/data/fishing/planner-routing.ts");
const server = read("src/data/fishing/planner-data.server.ts");
const plannerRoute = read("src/routes/fishing.plan.tsx");
const plannerLazy = read("src/lazy/fishing-plan.tsx");
const planner = `${plannerRoute}\n${plannerLazy}`;
const locationServer = read("src/data/fishing/location.server.ts");
const locationFunctions = read("src/data/fishing/location.functions.ts");
const resultsMap = read("src/components/fishing/FishingResultsMap.tsx");
const consumptionAdvisories = JSON.parse(read("src/data/fishing/consumption-advisories.json"));
const sourcedCoordinates = JSON.parse(read("src/data/fishing/planner-twdb-coordinates.json"));
const officialFallbackCoordinates = JSON.parse(read("src/data/fishing/planner-official-coordinate-fallbacks.json"));
const coordinateResearch = read("scripts/ci/research-fishing-map-coordinates.mjs");
const plannerSourceAudit = read("scripts/ci/audit-fishing-planner-live-sources.mjs");
const fishingFixtures = read("src/data/fishing/fixtures.ts");
const expandedLakeFixtures = read("src/data/fishing/lake-expansion-fixtures.ts");
const wave2LakeFixtures = read("src/data/fishing/lake-expansion-wave2-fixtures.ts");
const compareRoute = read("src/routes/fishing.compare.tsx");
const compareLazy = read("src/lazy/fishing-compare.tsx");
const compare = `${compareRoute}\n${compareLazy}`;
const search = read("src/data/fishing/search.ts");
const links = read("src/data/fishing/internal-links.ts");
const sitemap = read("src/data/fishing/sitemap.ts");
const publicRoutes = read("src/lib/public-routes.ts");
const hub = read("src/routes/fishing.tsx");
const hubComponent = read("src/components/fishing/FishingHub.tsx");
const genericLake = read("src/components/fishing/GenericFishingLakeGuide.tsx");
const lakeRoute = read("src/routes/fishing.lakes.$slug.tsx");
const lakeSitemap = read("src/data/fishing/lake-sitemap.server.ts");
const pkg = JSON.parse(read("package.json"));

const requireText = (text, needle, label) => { if (!text.includes(needle)) throw new Error(`Fishing Batch 9 validation failed: ${label}`); };

requireText(routing, '"/fishing/plan"', "trip planner canonical route missing");
requireText(routing, '"/fishing/compare"', "lake comparison canonical route missing");
requireText(plannerRoute, '.lazy(() => import("@/lazy/fishing-plan").then((d) => d.Route))', "planner lazy route boundary missing");
requireText(plannerLazy, 'createLazyFileRoute("/fishing/plan")', "planner lazy route definition missing");
requireText(compareRoute, '.lazy(() => import("@/lazy/fishing-compare").then((d) => d.Route))', "comparison lazy route boundary missing");
requireText(compareLazy, 'createLazyFileRoute("/fishing/compare")', "comparison lazy route definition missing");
requireText(compareLazy, 'aria-label="Lake comparison table"', "lake comparison must have a named keyboard-scrollable region");
requireText(compareLazy, 'tabIndex={0}', "lake comparison region must support keyboard scrolling");
requireText(compareLazy, '<table className=', "lake comparison must use a semantic table");
requireText(compareLazy, 'scope="col"', "lake comparison must expose semantic lake column headers");
requireText(compareLazy, 'scope="row"', "lake comparison must expose semantic fact row headers");
requireText(server, "fullGuide: isCompleteFishingLakeSlug", "planner must distinguish full guides from basic lake profiles");
requireText(server, "Boolean(relation.verifiedAt) && relation.sources.length > 0", "planner lake/species relationships must be verified and sourced");
// TPWD Canyon Lake Angling Opportunities table, checked 2026-12-08.
// Keep the shared comparison/lookup relationship and showcase fish card in agreement.
const canyonShowcase = read("src/data/fishing/expanded-showcase-lakes-prototype.ts").split("const canyon:")[1]?.split("\nconst ")[0] || "";
requireText(expandedLakeFixtures, 'id: "canyon-catfish", lakeId: "canyon-lake", speciesId: "catfish", prominence: "primary", quality: "excellent"', "Canyon Lake catfish grade must match TPWD");
requireText(canyonShowcase, 'id: "catfish", name: "Catfish", prominence: "Primary target", quality: "Excellent"', "Canyon Lake showcase catfish grade must match comparison");

requireText(server, ".filter((row) => row.targets.length > 0)", "planner must omit lakes without verified fish relationships");
requireText(server, "verifiedListing: true", "planner guide inventory must enforce verified listings");
requireText(server, "filter(isFishingRecordVerified)", "planner local inventory must enforce source verification");
requireText(server, 'freshness === "current"', "planner must explicitly gate current reports by freshness");
requireText(server, "staleReports", "planner must preserve older reports separately from current conditions");
requireText(server, "Sponsorship never changes planner order", "planner editorial independence policy missing");
requireText(server, "Zero means no verified listing is currently published", "planner zero-inventory language must avoid false absence claims");

requireText(planner, "Where would you like to go fishing?", "planner location search missing");
requireText(planner, "ZIP code", "planner ZIP search copy missing");
requireText(planner, "Use my location", "planner browser-location control missing");
requireText(planner, "roundCoordinate(coords.latitude)", "planner must round browser latitude before URL storage");
requireText(planner, "roundCoordinate(coords.longitude)", "planner must round browser longitude before URL storage");
requireText(planner, "haversineMiles", "planner distance calculation missing");
requireText(planner, 'value="closest"', "planner closest-sort control missing");
requireText(planner, 'name="radius"', "planner distance-radius control missing");
requireText(planner, "More filters", "planner advanced filters disclosure missing");
for (const token of ['name="shore"', 'name="boat"', 'name="camp"', 'name="guide"', 'name="report"']) requireText(planner, token, `planner verified filter missing ${token}`);
requireText(planner, '<FishingResultsMap rows={mapRows}', "planner map view missing");
requireText(planner, 'aria-label="Results view"', "planner list/map view switch missing");
requireText(locationFunctions, "createServerFn", "fishing location resolver must remain behind a server function");
requireText(locationFunctions, "resolveFishingLocationServer", "fishing location server isolation missing");
requireText(locationServer, "api.zippopotam.us/us/", "ZIP lookup provider missing");
requireText(locationServer, "api.zippopotam.us/us/tx/", "Texas city lookup provider missing");
requireText(locationServer, 'source: "zip"', "ZIP origin classification missing");
requireText(locationServer, 'source: "city"', "city origin classification missing");
requireText(resultsMap, "Map of matching Texas fishing lakes", "fishing map accessibility title missing");
requireText(resultsMap, "simplified Texas outline", "fishing map orientation disclosure missing");
requireText(planner, "totalMatching={ranked.length}", "map must report total matches instead of silently omitting missing coordinates");
requireText(resultsMap, "unmappedCount", "map must disclose unusable or unverified coordinates");
requireText(resultsMap, "fishing-map-lake-selector", "map must offer a keyboard-accessible picker when reservoir pins overlap");
requireText(resultsMap, "selected.coordinateSource", "map-selected lake must cite the source of TWDB reference points");
requireText(server, "twdbPlannerCoordinates", "planner must enrich source-backed coordinates instead of silently omitting 57 statewide lakes");
requireText(server, "coordinateSource", "planner must retain precise coordinate provenance");
requireText(planner, "coordinateSource: row.coordinateSource", "map results must carry source links");
requireText(planner, "ranked.slice(0, visibleCount)", "planner must avoid duplicating every lake-directory summary in default SSR");
requireText(planner, 'aria-label="All matching fishing lake guides"', "planner must keep all matching lake destinations discoverable to crawlers");
requireText(coordinateResearch, "waterdatafortexas.org/reservoirs/statewide/recent-conditions.geojson", "map coordinates must derive from official TWDB feed");
const savedPoints = Object.entries(sourcedCoordinates);
if (savedPoints.length !== 47) throw new Error("Fishing planner TWDB registry must retain 47 reviewed coordinates");
const alternatePoints = Object.entries(officialFallbackCoordinates);
if (alternatePoints.length !== 10) throw new Error("Fishing planner must retain all ten separately reviewed agency coordinate fallbacks");
if (savedPoints.length + alternatePoints.length !== 57) throw new Error("Fishing planner 57 previously unmapped statewide lakes must have sourced points");
const allowedOfficialCoordinateSource = /^https:\/\/(?:waterdata\.usgs\.gov\/monitoring-location\/|www\.waterqualitydata\.us\/provider\/STORET\/TCEQMAIN\/|tpwd\.texas\.gov\/|edits\.nationalmap\.gov\/apps\/gaz-domestic\/public\/summary\/)/;
for (const [slug, point] of alternatePoints) {
  if (Object.hasOwn(sourcedCoordinates, slug) || !/^[a-z0-9-]+$/.test(slug) ||
      !Number.isFinite(point.lat) || !Number.isFinite(point.lng) ||
      point.lat < 25 || point.lat > 37 || point.lng < -107 || point.lng > -93 ||
      !point.sourceName || !point.pointType ||
      !allowedOfficialCoordinateSource.test(point.sourceUrl) ||
      !/^20\d\d-\d\d-\d\d$/.test(point.reviewedAt)) {
    throw new Error(`Missing official-source or overlapping fishing coordinate: ${slug}`);
  }
}
for (const [slug, point] of savedPoints) {
  if (!/^[a-z0-9-]+$/.test(slug) ||
      !Number.isFinite(point.lat) || !Number.isFinite(point.lng) ||
      point.lat < 25 || point.lat > 37 || point.lng < -107 || point.lng > -93 ||
      !point.sourceName || !point.sourceUrl.startsWith("https://waterdatafortexas.org/") ||
      !/^20\d\d-\d\d-\d\d$/.test(point.reviewedAt)) {
    throw new Error(`Unverified or invalid TWDB lake coordinate: ${slug}`);
  }
}
requireText(resultsMap, "List view", "map must offer the complete list when coordinates are absent");
requireText(resultsMap, "Every matching lake is represented", "complete source-backed map must display the actual full coverage");
requireText(resultsMap, "pointType", "alternate agency point types must be available in the map methodology");
requireText(server, "officialCoordinateFallbacks", "planner must add only official named lake reference points");
requireText(server, "mappedLake", "planner must carry trusted coordinates to lake search and map results");
requireText(planner, "consumptionAdvisories", "planner must show source-backed fish-consumption warnings");
requireText(resultsMap, "selected.consumptionAdvisory", "map-selected result must show applicable consumption warning");
requireText(planner, "tpwd.texas.gov/regulations/outdoor-annual/fishing/", "planner must link to official current fishing rules");
requireText(planner, "seven days", "current-report filter must disclose freshness threshold");
requireText(plannerSourceAudit, "stillPaused", "TPWD report suspension status must be monitored in GitHub");
requireText(plannerSourceAudit, "sourceNeedle", "fish-consumption advisory source matching must be monitored in GitHub");
if (Object.keys(consumptionAdvisories).length < 8) throw new Error("Fishing planner consumption registry must retain researched lake advisory matches.");
const fixtureCoordinateCount = (fishingFixtures.match(/coordinates:\s*\{\s*lat:/g) ?? []).length;
const expandedCoordinateCount = (expandedLakeFixtures.match(/coordinates:\s*\{\s*lat:/g) ?? []).length;
const wave2CoordinateCount = (wave2LakeFixtures.match(/coordinates:\s*\{\s*lat:/g) ?? []).length;
if (fixtureCoordinateCount < 5) throw new Error("Fishing Batch 9 validation failed: base showcase lakes must publish representative source-backed coordinates.");
if (expandedCoordinateCount < 5) throw new Error("Fishing Batch 9 validation failed: expanded showcase lakes must publish representative source-backed coordinates.");
if (wave2CoordinateCount < 5) throw new Error("Fishing Batch 15 validation failed: wave-2 showcase lakes must publish representative source-backed coordinates.");
for (const token of ["National Weather Service HADS", "USGS-08039300", "TCEQMAIN-14007", "USGS-07331500"]) requireText(fishingFixtures, token, `base fishing coordinate provenance missing ${token}`);
for (const token of ["USGS-08025350", "USGS-08088500", "USGS-08167700", "USGS-08206910", "TCEQMAIN-13211"]) requireText(expandedLakeFixtures, token, `expanded fishing coordinate provenance missing ${token}`);
for (const token of ["USGS-08136600", "USGS-302329097542100", "USGS-08092500", "USGS-08017400", "USGS-263318099090800"]) requireText(wave2LakeFixtures, token, `wave-2 fishing coordinate provenance missing ${token}`);
requireText(planner, "What would you like to fish for?", "planner multi-species prompt missing");
requireText(planner, 'type="checkbox" name="species"', "planner multi-select species controls missing");
requireText(planner, "Require every selected fish", "planner all-species match option missing");
requireText(planner, "GROUP_MEMBER_SLUGS", "planner group-to-species expansion missing");
requireText(planner, "Why this matches", "planner match explanation missing");
requireText(planner, "Full fishing guide", "planner full-guide distinction missing");
requireText(planner, "Lake profile", "planner basic-profile distinction missing");
requireText(planner, "Current report", "planner current-condition layer missing");
requireText(planner, "Check current fishing conditions before you go", "planner stale-condition safeguard heading missing");
requireText(planner, "not necessarily what is biting today", "planner stale-condition safeguard explanation missing");
if (planner.includes("None published")) throw new Error("Fishing Batch 9 validation failed: zero-inventory clutter reintroduced into lake results.");
requireText(planner, '"@type": "ItemList"', "planner ItemList schema missing");
requireText(planner, '"@type": "BreadcrumbList"', "planner breadcrumb schema missing");
requireText(planner, "canonicalPath: FISHING_TRIP_PLANNER_PATH", "planner canonical metadata missing");
requireText(planner, "return unique.length ? unique : undefined;", "planner must omit an empty species search instead of redirecting the canonical route");
requireText(hubComponent, 'action="/fishing/plan"', "fishing hub must expose the lake finder directly");
requireText(hubComponent, "multi-select", "fishing hub must explain multi-select species search");
requireText(hubComponent, "ZIP code", "fishing hub must expose ZIP-aware lake discovery");
requireText(hubComponent, "Browse every Texas fish guide", "fishing hub species discovery missing");
for (const token of ['kind: "generic"', "GenericFishingLakeGuide", 'canonicalFishingPath("lake", lake.slug)', "lakeSpeciesProfilesQuery", "fishingAccessPointsQuery"]) requireText(lakeRoute, token, `generic lake route contract missing ${token}`);
for (const token of ["Fish Species at", 'fishingFoundationAnchor("species", fish.slug)', "/county/", "Check Current Conditions Before You Go"]) requireText(genericLake, token, `generic lake profile contract missing ${token}`);
for (const token of ['status: "published"', "Boolean(relationship.verifiedAt) && relationship.sources.length > 0", "fishing/lakes/"]) requireText(lakeSitemap, token, `generic lake sitemap gate missing ${token}`);

requireText(compare, "Choose up to three", "comparison selection control missing");
requireText(compare, "Source-backed fishery grades", "comparison fishery-strength row and primary source link missing");
requireText(compare, "Verified guides (local fishing businesses)", "comparison guide business disambiguation missing");
requireText(compare, "Recorded access, not open-now status", "comparison must not mislabel access facilities as open ramps");
requireText(compare, "Verified services (published local listings)", "comparison optional local listings missing");
requireText(compare, "Reviewed source dates", "comparison must disclose source verification dates");
requireText(compare, "Official lake level and conditions", "comparison official live conditions source links missing");
requireText(compare, "Regulations, hazards and launch restrictions", "comparison advisory section missing");
requireText(compare, "Current fishing reports", "comparison fresh-report gating missing");
requireText(server, "LAKE_AUTHORITY_RESEARCH_WAVE1", "comparison source-backed per-lake restriction data missing");
requireText(server, "importantAdvisories", "comparison curated source notices missing");
requireText(server, "Historical open/closed descriptions may be obsolete", "comparison stale operator status warning missing");
requireText(compare, "How to Read This Comparison", "comparison anti-ranking safeguard missing");
requireText(compare, "does not rank the selected lakes", "comparison must explicitly reject selection-as-ranking");
requireText(compare, "does not accept paid weighting", "comparison sponsorship independence missing");
requireText(compare, "canonicalPath: FISHING_LAKE_COMPARE_PATH", "comparison canonical metadata missing");
requireText(compare, '"@type": "ItemList"', "comparison ItemList schema missing");

for (const path of ["/fishing/plan", "/fishing/compare"]) {
  requireText(publicRoutes, `"${path}"`, `public route governance missing ${path}`);
  requireText(sitemap, path === "/fishing/plan" ? "FISHING_TRIP_PLANNER_PATH" : "FISHING_LAKE_COMPARE_PATH", `sitemap missing ${path}`);
  requireText(hub, `to="${path}"`, `fishing hub discovery missing ${path}`);
}
requireText(search, "fishing-directory:texas-fishing-trip-planner", "global search planner destination missing");
requireText(search, "fishing-directory:texas-fishing-lake-compare", "global search comparison destination missing");
requireText(links, "fishing-planner:trip", "internal-link planner target missing");
requireText(links, "fishing-planner:compare", "internal-link comparison target missing");
requireText(pkg.scripts["fishing:validate"], "validate-fishing-planner-platform.mjs", "Batch 9 validator is not wired into npm run fishing:validate");


// Run the actual planner wire loader against controlled in-memory records.
// This never calls Supabase, official providers, or the deployed Worker.
const fixtureLake = (id, name) => ({
  id, slug:id, name, aliases:[name+" alias"], region:"north", counties:["County"],
  nearestCities:["City"], summary:"Reader summary "+id, surfaceAcres:123, maxDepthFeet:42,
  sources:[{url:"https://tpwd.texas.gov/fishboat/fish/recreational/lakes/"+id+"/",checkedAt:"2026-12-01"}],
  verifiedAt:"2026-12-01", unusedCatalogBody:"DO_NOT_SERIALIZE_"+id,
});
const fixture = {
  lakes:[{...fixtureLake("b","Beta"),coordinates:{lat:30,lng:-97}},fixtureLake("a","Alpha"),fixtureLake("c","Unverified")],
  species:[{id:"fish",slug:"fish",commonName:"Fish",taxonKind:"group",unusedSpeciesBody:"DO_NOT_SERIALIZE_SPECIES"},{id:"second",slug:"second",commonName:"Second",taxonKind:"species"}],
  lakeSpecies:[
    {id:"r1",lakeId:"a",speciesId:"fish",quality:"good",prominence:"primary",verifiedAt:"2026-12-02",sources:[{url:"https://example.invalid/first",extra:"DO_NOT_SERIALIZE_SOURCE"},{url:"https://example.invalid/second"}],seasonalPatterns:[{season:"spring",summary:"Seasonal reader fact",details:"DO_NOT_SERIALIZE_SEASON"}]},
    {id:"r2",lakeId:"a",speciesId:"second",quality:"excellent",prominence:"secondary",verifiedAt:"2026-12-03",sources:[{url:"https://example.invalid/grade"}],seasonalPatterns:[]},
    {id:"r3",lakeId:"b",speciesId:"fish",quality:"fair",prominence:"primary",verifiedAt:"2026-12-01",sources:[{url:"https://example.invalid/third"}],seasonalPatterns:[]},
    {id:"r4",lakeId:"c",speciesId:"fish",quality:"excellent",prominence:"primary",sources:[{url:"https://example.invalid/notverified"}],seasonalPatterns:[]},
  ],
  reports:[{lakeId:"a",slug:"new",title:"Current",publishedAt:"2026-12-03",freshness:"current",body:"DO_NOT_SERIALIZE_REPORT"},{lakeId:"a",slug:"old",title:"Historic",publishedAt:"2026-11-01",freshness:"older"}],
  guides:[{slug:"guide",lakeIds:["a","b"],businessName:"Guide name",privateExtra:"DO_NOT_SERIALIZE_GUIDE"}],
  accessPoints:[{slug:"ramp",lakeIds:["a","b"],kind:"boat-ramp",name:"Ramp",verified:true,verifiedAt:"2026-12-04",unused:"DO_NOT_SERIALIZE_ACCESS"},{slug:"shore",lakeIds:["a"],kind:"shore",name:"Shore",verified:true,verifiedAt:"2026-12-03"},{slug:"unverified",lakeIds:["a"],kind:"pier",name:"Not verified",verified:false}],
  tackleShops:[{slug:"shop",lakeIds:["a"],name:"Shop",verified:true}],
  businesses:[{slug:"camp",lakeIds:["a"],name:"Camp",category:"campground",verified:true,unused:"DO_NOT_SERIALIZE_BUSINESS"}],
};
const injectPlanner = `
const catalog = ${JSON.stringify(fixture)};
const fishingScope={};
const fishingPlatform=Object.fromEntries(Object.entries(catalog).map(([k,v])=>[k,{list:async()=>v}]));
const fishingGuideCanonicalPath=s=>"/fishing/guides/"+s;
const twdbPlannerCoordinates={a:{lat:31,lng:-98,sourceName:"Fixture",sourceUrl:"https://waterdatafortexas.org/reservoirs",reviewedAt:"2026-12-01"}};
const officialCoordinateFallbacks={};
const expandedShowcaseLakePrototypes={}, LAKE_AUTHORITY_RESEARCH_WAVE1={}, statewideNetworkLakeDefinitions=[];
const fishingAccessCanonicalPath=s=>"/fishing/access/"+s, fishingServiceCanonicalPath=s=>"/fishing/services/"+s;
const FISHING_PLANNER_VERIFIED_AT="2026-12-01";
const fishingReportCanonicalPath=s=>"/fishing/reports/"+s, fishingReportFreshness=r=>r.freshness;
const fishingFoundationAnchor=(_,s)=>"/fishing/lakes/"+s, isCompleteFishingLakeSlug=s=>s==="a";
const isFishingRecordVerified=x=>x.verified===true;
`;
const { stripTypeScriptTypes } = await import("node:module");
const { default: assert } = await import("node:assert/strict");
const wireModule = stripTypeScriptTypes(server.replace(/^import .*;$/gm,"").replace("function compactFish(", injectPlanner+"\nfunction compactFish("),{mode:"strip"});
const { loadFishingPlannerDataServer } = await import("data:text/javascript;base64,"+Buffer.from(wireModule).toString("base64"));
const projected = await loadFishingPlannerDataServer();
assert.deepEqual(projected.rows.map(r=>r.lake.slug),["a","b"]);
const [alpha,beta]=projected.rows;
assert.deepEqual(alpha.lake,{id:"a",slug:"a",name:"Alpha",aliases:["Alpha alias"],region:"north",counties:["County"],nearestCities:["City"],summary:"Reader summary a",surfaceAcres:123,maxDepthFeet:42,coordinates:{lat:31,lng:-98}});
assert.deepEqual(beta.lake.coordinates,{lat:30,lng:-97});
assert.equal(alpha.coordinateSource.url,"https://waterdatafortexas.org/reservoirs");
assert.equal(beta.coordinateSource,null);
assert.deepEqual(alpha.targets.map(r=>r.relation.id),["r2","r1"]);
assert.deepEqual(alpha.targets[1].relation.sources,[{url:"https://example.invalid/first"}]);
assert.deepEqual(alpha.targets[1].relation.seasonalPatterns,[{season:"spring",summary:"Seasonal reader fact"}]);
assert.equal(alpha.comparisonAuthority.fisheryReviewedAt,"2026-12-03");
assert.equal(alpha.comparisonAuthority.accessReviewedAt,"2026-12-04");
assert.equal(alpha.reports.current[0].report.title,"Current");
assert.equal(alpha.reports.older[0].report.title,"Historic");
assert.deepEqual(alpha.access.map(r=>r.point.kind),["boat-ramp","shore"]);
assert.equal(beta.access.length,1);
assert.equal(alpha.guides.length,1);assert.equal(beta.guides.length,1);
assert.deepEqual(alpha.services.map(r=>r.category),["campground","tackle-shop"]);
assert.deepEqual(projected.species.map(r=>[r.slug,r.taxonKind]),[["fish","group"],["second","species"]]);
assert.ok(projected.rows.every(r=>r.href==="/fishing/lakes/"+r.lake.slug));
assert.equal(alpha.fullGuide,true);assert.equal(beta.fullGuide,false);
assert.ok(!JSON.stringify(projected).includes("DO_NOT_SERIALIZE_"));
console.log("Fishing planner compact wire contract passed: reader and comparison fields, source links, coordinates, counts, verified restrictions and omitted unused payload.");

await import("./validate-fishing-monetization.mjs");

console.log("Fishing Batch 9 planner/comparison validation passed.");
