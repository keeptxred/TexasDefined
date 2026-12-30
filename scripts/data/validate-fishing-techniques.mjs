import fs from "node:fs";

const read = (path) => fs.readFileSync(path, "utf8");
const paths = {
  routing: "src/data/fishing/technique-routing.ts",
  redirects: "src/data/fishing/technique-redirects.ts",
  server: "src/data/fishing/technique-data.server.ts",
  functions: "src/data/fishing/technique-data.functions.ts",
  directoryRoute: "src/routes/fishing.techniques.tsx",
  directoryLazy: "src/routes/fishing.techniques.lazy.tsx",
  profileRoute: "src/routes/fishing.techniques.$slug.tsx",
  profileLazy: "src/routes/fishing.techniques.$slug.lazy.tsx",
  directoryComponent: "src/components/fishing/FishingTechniqueDirectory.tsx",
  profileComponent: "src/components/fishing/FishingTechniqueProfile.tsx",
  guideContent: "src/data/fishing/technique-guide-content.ts",
  decisionGuide: "src/data/fishing/technique-decision-guide.ts",
  sourceNotes: "src/data/fishing/technique-source-notes.ts",
  sourceComparisons: "src/data/fishing/technique-primary-source-comparisons.ts",
  sourceMonitor: "scripts/ci/check-fishing-13-source-state.mjs",
  sourceWorkflow: ".github/workflows/fishing-thirteen-authority.yml",
  authorityContent: "src/data/fishing/technique-authority-content.ts",
  prototypeTechniques: "src/data/fishing/prototype-technique-profiles.ts",
  fishingIndex: "src/data/fishing/index.ts",
  showcasePrototypes: "src/data/fishing/showcase-lakes-prototype.ts",
  expandedPrototypes: "src/data/fishing/expanded-showcase-lakes-prototype.ts",
  wave2Prototypes: "src/data/fishing/wave2-showcase-lakes-prototype.ts",
  imageRegistry: "src/data/fishing/technique-images.ts",
  relatedTechniques: "src/data/fishing/related-techniques.ts",
  habitatData: "src/data/fishing/habitat-guides.ts",
  habitatComponent: "src/components/fishing/FishingHabitatGuidePage.tsx",
  structureRoute: "src/routes/fishing.structure.tsx",
  vegetationRoute: "src/routes/fishing.vegetation.tsx",
  productionSmoke: "scripts/ci/verify-production-surfaces.mjs",
  hubRoute: "src/routes/fishing.tsx",
  hubComponent: "src/components/fishing/FishingHub.tsx",
  fixtures: "src/data/fishing/fixtures.ts",
  sitemap: "src/data/fishing/sitemap.ts",
  search: "src/data/fishing/search.ts",
  links: "src/data/fishing/internal-links.ts",
  publicRoutes: "src/lib/public-routes.ts",
  package: "package.json",
};
for (const path of Object.values(paths)) if (!fs.existsSync(path)) throw new Error(`Fishing Batch 13 missing required file: ${path}`);
for (const path of ["public/images/fishing/crankbaits-hero.avif", "public/images/fishing/crankbait-types-depth-cover.avif"]) {
  if (!fs.existsSync(path)) throw new Error(`Fishing Batch 13 missing crankbait image asset: ${path}`);
}
for (const path of [
  "public/images/fishing/rigs/texas-rig.svg",
  "public/images/fishing/rigs/carolina-rig.svg",
  "public/images/fishing/rigs/drop-shot.svg",
  "public/images/fishing/rigs/wacky-rig.svg",
]) {
  if (!fs.existsSync(path)) throw new Error(`Fishing Batch 13 missing soft-plastics rig image asset: ${path}`);
}
const techniqueDiagramImageAssets = [
  "public/images/fishing/rigs/spinnerbait-shallow-cover.svg",
  "public/images/fishing/rigs/spinnerbait-slow-roll.svg",
  "public/images/fishing/rigs/topwater-walking-bait.svg",
  "public/images/fishing/rigs/topwater-popper.svg",
  "public/images/fishing/rigs/topwater-buzzbait.svg",
  "public/images/fishing/rigs/topwater-frog.svg",
  "public/images/fishing/rigs/trolling-contour-pass.svg",
  "public/images/fishing/rigs/trolling-suspended-fish.svg",
  "public/images/fishing/rigs/vertical-jigging-suspended-school.svg",
  "public/images/fishing/rigs/vertical-jigging-bottom-structure.svg",
  "public/images/fishing/rigs/crappie-vertical-jig.svg",
  "public/images/fishing/rigs/crappie-slip-float.svg",
  "public/images/fishing/rigs/live-bait-suspended.svg",
  "public/images/fishing/rigs/live-bait-bottom.svg",
  "public/images/fishing/rigs/cut-bait-slip-sinker.svg",
  "public/images/fishing/rigs/cut-bait-three-way.svg",
  "public/images/fishing/rigs/cut-bait-suspended-drift.svg",
];
for (const path of techniqueDiagramImageAssets) {
  if (!fs.existsSync(path)) throw new Error(`Fishing Batch 13 missing technique diagram image asset: ${path}`);
}
const files = Object.fromEntries(Object.entries(paths).map(([key, path]) => [key, read(path)]));
const pkg = JSON.parse(files.package);
const requireText = (text, token, label) => { if (!text.includes(token)) throw new Error(`Fishing Batch 13 validation failed: ${label}`); };
const techniqueSlugs = ["soft-plastics","crankbaits","spinnerbaits","topwater","trolling","vertical-jigging","jigs-and-minnows","live-bait","cut-bait"];

requireText(files.routing, 'FISHING_TECHNIQUES_DIRECTORY_PATH = "/fishing/techniques"', "canonical directory path missing");
requireText(files.routing, "PUBLISHED_FISHING_TECHNIQUE_SLUGS", "published technique allowlist missing");
requireText(files.routing, "PUBLISHED_FISHING_TECHNIQUE_PATHS", "explicit crawl-discovery paths missing");
requireText(files.routing, "fishingTechniqueCanonicalPath", "canonical profile helper missing");
for (const slug of techniqueSlugs) {
  requireText(files.routing, `"${slug}"`, `published technique slug missing ${slug}`);
  requireText(files.routing, `"/fishing/techniques/${slug}"`, `crawl-discovery path missing ${slug}`);
  requireText(files.fixtures, `technique("${slug}"`, `typed fixture missing ${slug}`);
  requireText(files.publicRoutes, `"/fishing/techniques/${slug}"`, `public-route governance missing ${slug}`);
}

requireText(files.server, "isCompleteFishingLakeSlug", "publication must be restricted to complete lake guides");
requireText(files.server, "Boolean(profile.verifiedAt) && profile.sources.length > 0", "lake-technique relationships must be verified and sourced");
requireText(files.server, "!technique.verifiedAt || !technique.sources.length", "technique records must be verified and sourced");
requireText(files.server, "sponsorship", "commercial/editorial separation missing");
requireText(files.server, "not a live bite report", "live-condition separation missing");
requireText(files.server, "fishingTechniqueFaq.map", "structured FAQ must use the shared visible answers");
requireText(files.directoryComponent, "fishingTechniqueFaq.map", "visible FAQ must use the shared structured answers");
requireText(read("src/data/fishing/technique-faq.ts"), "Which fishing technique should I start with?", "practical directory FAQ missing");
requireText(files.functions, "loadFishingTechniqueDirectoryServer", "directory server boundary missing");
requireText(files.functions, "loadFishingTechniqueProfileServer", "profile server boundary missing");

for (const token of ["buildFishingTechniqueDirectoryHead",'"@type": "CollectionPage"','"@type": "ItemList"','"@type": "FAQPage"','"@type": "BreadcrumbList"']) requireText(files.server, token, `directory server-side head contract missing ${token}`);
for (const token of ['createFileRoute("/fishing/techniques")','head: ({ loaderData }) => loaderData?.head ?? {}']) requireText(files.directoryRoute, token, `directory critical route contract missing ${token}`);
for (const token of ['createLazyFileRoute("/fishing/techniques")','useRouterState','state.location.pathname','pathname !== FISHING_TECHNIQUES_DIRECTORY_PATH','return <Outlet />','FishingTechniqueDirectory data={Route.useLoaderData()} search={Route.useSearch()}']) requireText(files.directoryLazy, token, `directory native lazy route missing ${token}`);
for (const token of ["Texas Fishing Techniques","Match the Method to the Water","Browse techniques","Check Conditions Before You Go",'method="get"','name="category"','name="species"','name="season"',"dated fishing reports","current regulations"]) requireText(files.directoryComponent, token, `directory UI contract missing ${token}`);

for (const token of ["buildFishingTechniqueProfileHead",'"@type": "WebPage"','"@type": "ItemList"','"@type": "BreadcrumbList"',"citation:"]) requireText(files.server, token, `profile server-side head contract missing ${token}`);
for (const token of ['createFileRoute("/fishing/techniques/$slug")',"throw notFound()",'content: "noindex, nofollow"','head: ({ loaderData }) => loaderData?.head']) requireText(files.profileRoute, token, `profile critical route contract missing ${token}`);
for (const token of ['createLazyFileRoute("/fishing/techniques/$slug")','FishingTechniqueProfile data={Route.useLoaderData()}']) requireText(files.profileLazy, token, `profile native lazy route missing ${token}`);
for (const token of ["How to Fish","When to Use","Where to Fish","Basic Tackle and Rigging Setup","Season-by-Season Guide","Common Mistakes to Avoid","Texas Lakes Covered in This Guide","Check Current Conditions Before You Fish","Sources and Verification","not a prediction of current fishing conditions","fishingTechniqueImages","images?.hero","images?.depthGuide",'technique.slug === "crankbaits"','technique.slug === "soft-plastics"',"Rigging at a glance","Recognize the Basic Layout Before You Tie It","/images/fishing/rigs/texas-rig.svg","/images/fishing/rigs/carolina-rig.svg","/images/fishing/rigs/drop-shot.svg","/images/fishing/rigs/wacky-rig.svg",'target="_blank"','rel="noopener noreferrer"']) requireText(files.profileComponent, token, "profile UI contract missing " + token);
for (const token of ["relatedFishingTechniques","Related Fishing Techniques","FISHING_STRUCTURE_PATH","FISHING_VEGETATION_PATH","Read the structure guide","Read the vegetation guide"]) requireText(files.profileComponent, token, "technique cross-link contract missing " + token);
const liveBaitRelated = files.relatedTechniques.match(/"live-bait": \[([\s\S]*?)\n  \]/)?.[1] ?? "";
requireText(liveBaitRelated, 'slug: "cut-bait"', "live-bait readers need the contextual alternate for catfish");
for (const slug of techniqueSlugs) requireText(files.relatedTechniques, `"${slug}":`, "related technique map missing " + slug);
for (const token of ['FISHING_STRUCTURE_PATH = "/fishing/structure"','FISHING_VEGETATION_PATH = "/fishing/vegetation"',"structure is the shape or contour","Aquatic vegetation is cover and habitat","TPWD — Locations of Fish Habitat Structures","TPWD — Native Aquatic Vegetation"]) requireText(files.habitatData, token, "fishing habitat authority data missing " + token);
for (const token of ["Quick answer","Turn Lake Features Into Fishing Targets","What to Fish Once You Find It","Related Fishing Guides","Source Trail"]) requireText(files.habitatComponent, token, "fishing habitat UI missing " + token);
for (const [routeText, routePath] of [[files.structureRoute, "/fishing/structure"], [files.vegetationRoute, "/fishing/vegetation"]]) {
  requireText(routeText, `createFileRoute("${routePath}")`, "fishing habitat route missing " + routePath);
  requireText(routeText, "buildMeta", "fishing habitat metadata builder missing " + routePath);
  requireText(routeText, "canonicalLink", "fishing habitat canonical link missing " + routePath);
  requireText(routeText, "canonicalPath:", "fishing habitat canonical path missing " + routePath);
  requireText(routeText, "title:", "fishing habitat search title missing " + routePath);
  requireText(routeText, "description:", "fishing habitat description missing " + routePath);
  requireText(routeText, "FishingHabitatGuidePage", "fishing habitat component missing " + routePath);
}
for (const slug of techniqueSlugs) {
  requireText(files.guideContent, `"${slug}"`, "practical guide content missing " + slug);
  requireText(files.authorityContent, `"${slug}"`, "authority content missing " + slug);
}
for (const token of ["Choose the setup","Target differences","Practical questions","TechniqueDiagram","Texas rules","src={rig.image}","alt={rig.imageAlt}"]) requireText(files.profileComponent, token, "shared technique authority UI missing " + token);
const techniqueVisualContracts = [
  ["soft-plastics", files.profileComponent, "Recognize the Basic Layout Before You Tie It"],
  ["crankbaits", files.imageRegistry, "crankbait-types-depth-cover.avif"],
  ["spinnerbaits", files.authorityContent, "Spinnerbait Control at a Glance"],
  ["topwater", files.authorityContent, "Topwater Cadence at a Glance"],
  ["trolling", files.authorityContent, "Build a Repeatable Trolling Pass"],
  ["vertical-jigging", files.authorityContent, "Vertical Jigging Positioning"],
  ["jigs-and-minnows", files.authorityContent, "Keep the Bait Above the Fish"],
  ["live-bait", files.authorityContent, "Live-Bait Rigging at a Glance"],
  ["cut-bait", files.authorityContent, "Three Useful Cut-Bait Rig Layouts"],
];
for (const [slug, sourceText, marker] of techniqueVisualContracts) requireText(sourceText, marker, `visual instruction missing for ${slug}`);
for (const path of techniqueDiagramImageAssets) {
  requireText(files.authorityContent, path.replace("public", ""), `technique diagram image registry missing ${path}`);
}
requireText(files.authorityContent, "imageAlt:", "technique diagram alt text contract missing");
requireText(files.profileComponent, 'diagram.eyebrow ?? "Presentation at a glance"', "generic technique visual label fallback missing");
for (const token of ["fishingTechniqueAuthorityContent","faq.map","newestDate","source.checkedAt"]) requireText(files.server, token, "profile FAQ/freshness contract missing " + token);
for (const token of ["What Cut Bait Is Legal in Texas?","Three Useful Cut-Bait Rig Layouts","Blue, Channel and Flathead Catfish Are Different","Do not use a Texas game fish","Can I cut up a game fish and use it as bait in Texas?"]) requireText(files.authorityContent, token, "cut-bait authority content missing " + token);
for (const token of ["game fish or any part of a game fish","slip-sinker, three-way/current or suspended/drift","washed-out bait","Treating blue, channel and flathead catfish"]) requireText(files.guideContent, token, "cut-bait practical/legal guide missing " + token);
for (const token of ["Texas Live-Bait Rules Come First","dated receipt identifying the bait seller","Personally caught live bait has separate rules","Commercially purchased live bait exposed to water from a public water body","drain vessels, livewells, bait buckets","Check current water-specific exceptions"]) requireText(files.authorityContent, token, "live-bait legal guidance missing " + token);
for (const token of ["derivePrototypeTechniqueProfiles","reconcileLakeTechniqueProfiles","publishedTechniqueAliases","cut bait","live shad","jigs-and-minnows"]) requireText(files.prototypeTechniques, token, "prototype technique reconciliation missing " + token);
for (const token of ["derivePrototypeTechniqueProfiles","reconcileLakeTechniqueProfiles","showcaseLakePrototypes","expandedShowcaseLakePrototypes","wave2ShowcaseLakePrototypes","prototypeTechniqueProfiles"]) requireText(files.fishingIndex, token, "fishing catalog reconciliation boundary missing " + token);
for (const [sourceKey, sourceText] of [["core", files.showcasePrototypes], ["expanded", files.expandedPrototypes], ["wave2", files.wave2Prototypes]]) {
  requireText(sourceText, 'techniques: ["Cut bait"', `${sourceKey} lake prototypes no longer expose cut-bait authority data`);
}
for (const token of ["Crankbait Types by Depth and Cover","Squarebill","Deep diver","Lipless crankbait","running depth","contact or narrowly clear"]) requireText(files.guideContent, token, "crankbait authority content missing " + token);
for (const token of ["Texas rig","Weightless stick bait","Carolina rig","Drop shot","Shaky head","Ned rig","Choose the Soft-Plastic Rig for the Job"]) requireText(files.guideContent, token, "soft-plastics authority content missing " + token);
for (const token of ["/images/fishing/crankbaits-hero.avif","/images/fishing/crankbait-types-depth-cover.avif","AI-generated","OpenAI image generation","subjectScope"]) requireText(files.imageRegistry, token, "crankbait image governance missing " + token);
for (const token of ["fishingTechniqueImages","image: images.hero.src","imageAlt: images.hero.alt","imageType: images.hero.imageType"]) requireText(files.server, token, "crankbait social image metadata missing " + token);
const workerSmokeEntrypoint = read("scripts/ci/verify-built-worker-ssr.mjs");
const workerSmokeCorePath = "scripts/ci/verify-built-worker-ssr-core.mjs";
const workerSmoke = fs.existsSync(workerSmokeCorePath)
  ? `${workerSmokeEntrypoint}\n${read(workerSmokeCorePath)}`
  : workerSmokeEntrypoint;
for (const [path, marker] of [["/fishing/structure","Fishing Structure and Cover in Texas Lakes"],["/fishing/vegetation","Fishing Aquatic Vegetation in Texas"],["/fishing/techniques/soft-plastics","Related Fishing Techniques"]]) {
  requireText(workerSmoke, path, "built Worker habitat/cross-link smoke missing " + path);
  requireText(workerSmoke, marker, "built Worker habitat/cross-link marker missing " + marker);
  requireText(files.productionSmoke, path, "live habitat/cross-link smoke missing " + path);
  requireText(files.productionSmoke, marker, "live habitat/cross-link marker missing " + marker);
}
for (const token of ["/fishing/techniques/crankbaits","How to Fish Crankbaits in Texas","/images/fishing/crankbaits-hero.avif","/images/fishing/crankbait-types-depth-cover.avif"]) requireText(files.productionSmoke, token, "crankbait live production verification missing " + token);
const techniqueRouteSmokeExpectations = [
  ["/fishing/techniques/soft-plastics", "How to Fish Soft Plastics in Texas"],
  ["/fishing/techniques/crankbaits", "How to Fish Crankbaits in Texas"],
  ["/fishing/techniques/spinnerbaits", "How to Fish Spinnerbaits in Texas"],
  ["/fishing/techniques/topwater", "How to Fish Topwater in Texas"],
  ["/fishing/techniques/trolling", "How to Troll for Fish in Texas"],
  ["/fishing/techniques/vertical-jigging", "How to Fish Vertical Jigging in Texas"],
  ["/fishing/techniques/jigs-and-minnows", "How to Fish Jigs and Minnows in Texas"],
  ["/fishing/techniques/live-bait", "How to Fish Live Bait in Texas"],
  ["/fishing/techniques/cut-bait", "How to Fish Cut Bait in Texas"],
];
for (const [path, marker] of techniqueRouteSmokeExpectations) {
  requireText(workerSmoke, path, "built Worker technique detail smoke missing " + path);
  requireText(workerSmoke, marker, "built Worker technique detail marker missing " + marker);
  requireText(files.productionSmoke, path, "live technique detail smoke missing " + path);
  requireText(files.productionSmoke, marker, "live technique detail marker missing " + marker);
}

for (const [routeName, routeText, componentPath] of [
  ["directory", files.directoryRoute, "@/components/fishing/FishingTechniqueDirectory"],
  ["profile", files.profileRoute, "@/components/fishing/FishingTechniqueProfile"],
]) {
  if (routeText.includes(componentPath) || /\bcomponent\s*:/.test(routeText)) throw new Error(`Fishing Batch 13 validation failed: ${routeName} page component leaked back into its critical route module.`);
}
for (const routeText of [files.directoryRoute, files.profileRoute]) {
  if (routeText.includes('from "@/data/fishing/technique-data.server"')) throw new Error("Fishing Batch 13 validation failed: critical client route imports technique server module directly.");
  for (const eagerHeadToken of ["buildMeta", "canonicalLink", "texasDefinedBrand", '"@type":']) {
    if (routeText.includes(eagerHeadToken)) throw new Error(`Fishing Batch 13 validation failed: eager SEO/schema payload leaked into critical technique route (${eagerHeadToken}).`);
  }
}
// Regrade regression gates: protect honest source attribution, editorial clarity,
// unique method comparisons and the distinction between lake-linked records and general advice.
for (const token of ["fishingTechniqueDecisionGuide.map", "Which Fishing Method Fits Your Water?", "Depth and cover:", "Switch if:"]) requireText(files.directoryComponent, token, "decision framework missing " + token);
for (const slug of techniqueSlugs) requireText(files.decisionGuide, `slug: "${slug}"`, "method comparison missing " + slug);
for (const token of ["fishingTechniqueSourceNotes", "sourceNote.officialUrl", "sourceNote.officialFinding", "sourceNote.interpretation", "editorial interpretation", "lake connections"]) requireText(files.profileComponent, token, "transparent sourcing/limits missing " + token);
for (const slug of techniqueSlugs) if (!files.sourceNotes.includes(`${slug}:`) && !files.sourceNotes.includes(`"${slug}":`)) throw new Error("TPWD case study missing " + slug);
for (const slug of ["sam_rayburn","texoma","fork","canyon","conroe"]) requireText(files.sourceNotes, `/${slug}/`, "TPWD reservoir citation missing " + slug);
for (const slug of techniqueSlugs) {
  if (!files.sourceComparisons.includes(`${JSON.stringify(slug)}: {`) && !files.sourceComparisons.includes(`${slug}: {`)) throw new Error("Researched two-water comparison missing " + slug);
}
for (const token of [
  "texasFishingTechniqueScenarios.map", "Nine Texas Situations Where the Method Changes",
  "weekly fishing reports are on hold", "reports archive", "corrections policy",
]) requireText(files.directoryComponent, token, "Source-backed fishing method directory research missing " + token);
for (const token of [
  "techniqueReservoirComparisons", "reservoirContrast.first", "reservoirContrast.second",
  "Read TPWD lake tactics", "Lake guide", "Documented by TPWD:", "Compiled by the Texas Defined editorial team",
  "dated fishing reports and archives", "Browse dated fishing reports",
]) requireText(files.profileComponent, token, "Individual source comparison/editorial method missing " + token);
const sourcedTPWDLakeUrls = [...files.sourceComparisons.matchAll(/sourceUrl:\s*"(https:\/\/tpwd\.texas\.gov\/fishboat\/fish\/recreational\/lakes\/[^"]+)"/g)].map((match) => match[1]);
if (sourcedTPWDLakeUrls.length !== 27) throw new Error("Nine independent research contrasts plus nine directory examples must link to 27 primary TPWD lake source references");
for (const officialSource of ["sam_rayburn", "texoma", "fork", "canyon", "conroe", "amistad", "tawakoni", "toledo_bend", "whitney", "possum_kingdom", "fishreport.phtml"]) {
  requireText(files.sourceMonitor, officialSource, "Official fishing source refresh monitor omits " + officialSource);
}
requireText(files.sourceWorkflow, "check-fishing-13-source-state.mjs", "Source governance workflow disconnected");
requireText(files.sourceWorkflow, "cron: '13 11 * * 1,4'", "Twice-weekly primary source checking lost");
// Editorial freshness is a verifiable page-level change date, not a catalog
// source ping, original launch timestamp, scheduler execution or build date.
// These exact five methods received the Nov 13 two-water research upgrade.
const researched = ["soft-plastics", "crankbaits", "spinnerbaits", "topwater", "trolling"];
const routeGroup = files.routing.split("export const FISHING_TECHNIQUE_RESEARCH_SLUGS = [")[1]?.split("] as const;")[0];
if (!routeGroup) throw new Error("Missing audited five-guide research date cohort");
const actualResearched = [...routeGroup.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]).sort();
if (actualResearched.join("|") !== [...researched].sort().join("|"))
  throw new Error("Research dates must apply to exactly five truly edited techniques");
for (const token of [
  'FISHING_TECHNIQUES_DIRECTORY_EDITORIAL_UPDATED_AT = "2026-12-09"',
  'FISHING_TECHNIQUE_RESEARCH_UPDATED_AT = "2026-11-13"',
  'FISHING_TECHNIQUE_EDITORIAL_UPDATED_AT = "2026-12-09"',
  "export function fishingTechniqueEditorialUpdatedAt(slug: string)",
  "if (!isPublishedFishingTechniqueSlug(slug))",
]) requireText(files.routing, token, "Grounded sitemap lastmod contract missing " + token);
for (const token of [
  "dateModified: FISHING_TECHNIQUES_DIRECTORY_EDITORIAL_UPDATED_AT",
  "const dateModified = fishingTechniqueEditorialUpdatedAt(technique.slug)",
]) requireText(files.server, token, "JSON-LD date and sitemap lastmod must follow actual editorial edits");
if (/dateModified = newestDate\(\[editorialDate, technique.verifiedAt/.test(files.server))
  throw new Error("Metadata must not promote unchanged external-source check dates to page edit dates");
const techniqueSitemap = read("src/data/fishing/sitemap.ts");
for (const token of [
  "lastmod: FISHING_TECHNIQUES_DIRECTORY_EDITORIAL_UPDATED_AT",
  "lastmod: fishingTechniqueEditorialUpdatedAt(slug)",
]) requireText(techniqueSitemap, token, "Sitemap still falsely claims pre-research lastmod");
if (techniqueSitemap.includes("lastmod: FISHING_TECHNIQUES_VERIFIED_AT"))
  throw new Error("Technique sitemap dates are stuck at August 13 despite substantive November updates");
const primarySitemapRoute = read("src/routes/sitemap[.]xml.ts");
for (const token of [
  'cacheUrl.searchParams.set("fishing-techniques-lastmod"',
  "FISHING_TECHNIQUES_DIRECTORY_EDITORIAL_UPDATED_AT",
  "FISHING_TECHNIQUE_RESEARCH_UPDATED_AT",
  "FISHING_TECHNIQUE_EDITORIAL_UPDATED_AT",
]) requireText(primarySitemapRoute, token, "Primary sitemap must invalidate older edge-cached August dates without faking new editorial edits");
const liveVerifier = read("scripts/ci/verify-fishing-thirteen-production.mjs");
for (const token of [
  "const expectedTechniqueLastmod = new Map([",
  'fetch(root + "/sitemap.xml"',
  "missing_or_inaccurate_jsonld_dateModified",
  "inaccurate_or_missing_sitemap_lastmod",
  "sitemapChecks.length!==10",
]) requireText(liveVerifier, token, "Strict live XML and JSON-LD date acceptance must remain enabled");


const canonicalSourcePaths = [...files.sourceComparisons.matchAll(/lakePath:\s*"([^"]+)"/g)].map((match) => match[1]);
if (canonicalSourcePaths.length !== 18 || canonicalSourcePaths.some((item) => !/^\/fishing\/lakes\/[a-z0-9-]+$/.test(item)))
  throw new Error("Research comparisons must link eighteen complete canonical lake paths, without underscore slugs");
for (const lake of ["lake-conroe", "lake-fork", "lake-texoma", "canyon-lake", "sam-rayburn-reservoir", "amistad-reservoir", "lake-tawakoni", "toledo-bend-reservoir", "lake-whitney", "possum-kingdom-reservoir"]) {
  if (!files.sourceComparisons.includes(`/fishing/lakes/${lake}`) || !read("src/data/fishing/slugs.ts").includes(`"${lake}"`))
    throw new Error("Comparative lake is missing an existing complete fishery guide: " + lake);
}
for (const snippet of ["Fresh reports →", "Check current fishing reports →", ">fresh fishing reports</a>"])
  if (files.directoryComponent.includes(snippet) || files.profileComponent.includes(snippet))
    throw new Error("Technique navigation falsely labels paused historical reports as fresh: " + snippet);

requireText(files.imageRegistry, "Lake_Texoma,_Eisenhower_State_Park.jpg", "trolling image lacks verified Texas location and licensing");
if (files.imageRegistry.includes("Hauling%20in%20salmon")) throw new Error("Fishing authority validation failed: non-Texas archival salmon photo still used as trolling hero.");
if (files.profileComponent.includes("four seasons, not five")) throw new Error("Fishing authority validation failed: editorial seasonal count jargon returned.");
if (files.server.includes(". sponsorship")) throw new Error("Fishing authority validation failed: broken commercial policy sentence returned.");

for (const forbidden of ["guaranteed catch","today's best technique","affiliate pick","sponsored ranking","buy this lure"]) if (`${files.directoryRoute}\n${files.profileRoute}\n${files.directoryComponent}\n${files.profileComponent}`.toLowerCase().includes(forbidden)) throw new Error(`Fishing Batch 13 validation failed: unsupported technique claim leaked (${forbidden}).`);

requireText(files.hubRoute, 'import { FishingHubRouteComponent } from "@/lib/fishing-hub-route-module"', "statewide fishing hub actual module split and preload contract missing");
requireText(files.hubRoute, 'component: FishingHubRouteComponent', "statewide fishing hub actual module split and preload contract missing");
for (const marker of ["const loadFishingHubModule = () => fishingHubPromise ??= import(\"@/components/fishing/FishingHub\")","export const FishingHubRouteComponent = Object.assign(FishingHubPreloadedPage, { preload: preloadFishingHubRoute })"]) requireText(read("src/lib/fishing-hub-route-module.tsx"), marker, "Statewide fishing hub actual module cache and dynamic import missing");
for (const token of ['beforeLoad: ({ location })','getFishingTechniquePathNormalizationRedirect(location.pathname, location.searchStr)','throw redirect(redirectOptions)']) requireText(files.hubRoute, token, `duplicate fishing technique route hook missing ${token}`);
for (const token of ['DUPLICATED_FISHING_TECHNIQUE_PREFIX = "/fishing/fishing/techniques/"','fishingTechniqueCanonicalPath(slug)','searchStr || ""','statusCode: 301 as const']) requireText(files.redirects, token, `duplicate fishing technique normalization policy missing ${token}`);
if (`${files.routing}\n${files.sitemap}\n${files.publicRoutes}`.includes("/fishing/fishing/")) throw new Error("Fishing Batch 13 validation failed: malformed duplicated fishing prefix entered canonical discovery.");

for (const token of ['<Resource href="/fishing/techniques" title="Fishing techniques"','<Resource href="/fishing/seasons" title="Fishing seasons"','Link to="/fishing/lakes"','<Resource href="/fishing/guides" title="Fishing guides"','<Resource href="/fishing/access" title="Fishing access"','href="/fishing/reports"','fishingFoundationAnchor("lake", lake.slug)','fishingFoundationAnchor("species", fish.slug)',"Featured Texas Fishing Lakes","Full fishing guide","Lake profile"]) requireText(files.hubComponent, token, `live fishing hub discovery contract missing ${token}`);
for (const token of [
  'resourceAvailability.reports ? <Resource href="/fishing/reports"',
  'title={resourceAvailability.reportsCurrent ? "Fishing reports" : "Historical fishing reports"}',
  'resourceAvailability.reportsCurrent ? "Read dated fishing reports',
  'weekly reports are currently on hold',
]) requireText(files.hubComponent, token, "Fishing report discovery must distinguish fresh reports from historical archives: " + token);
for (const token of ["FISHING_STRUCTURE_PATH","FISHING_VEGETATION_PATH"]) requireText(files.sitemap, token, "fishing habitat sitemap entry missing " + token);
for (const token of ['"/fishing/structure"','"/fishing/vegetation"']) requireText(files.publicRoutes, token, "fishing habitat public-route governance missing " + token);
for (const token of ['<Resource href="/fishing/structure"','<Resource href="/fishing/vegetation"']) requireText(files.hubComponent, token, "fishing habitat hub discovery missing " + token);
requireText(files.sitemap, "FISHING_TECHNIQUES_DIRECTORY_PATH", "technique sitemap directory entry missing");
requireText(files.sitemap, "PUBLISHED_FISHING_TECHNIQUE_SLUGS", "technique sitemap profile expansion missing");
requireText(files.search, "fishing-directory:texas-fishing-techniques", "global-search directory document missing");
requireText(files.search, "fishing-technique:", "global-search profile documents missing");
requireText(files.links, 'kind: "technique"', "internal-link technique kind missing");
requireText(files.links, "fishing-reference:techniques", "internal-link directory entity missing");
requireText(files.links, "fishing-technique:", "internal-link profile entities missing");
requireText(files.publicRoutes, '"/fishing/techniques"', "public-route directory governance missing");
requireText(pkg.scripts["fishing:validate"], "validate-fishing-techniques.mjs", "Batch 13 validator not wired into fishing:validate");

for (const token of ["redirectTargets","/fishing/fishing/techniques/soft-plastics?source=smoke","expectedStatus: 301","expectedPath: '/fishing/techniques/soft-plastics'","redirect: 'manual'"]) requireText(workerSmoke, token, `duplicate fishing technique redirect smoke missing ${token}`);


console.log("Fishing Batch 13 techniques validation passed: nine verified source-backed profiles, native TanStack lazy file routes, server-side SEO head payloads, complete-lake gates, live-condition separation, commercial neutrality, schemas and discovery governance are protected.");