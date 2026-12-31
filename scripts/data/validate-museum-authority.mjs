#!/usr/bin/env node
// Museum authority contract: no dependencies and no paid services.
// New museum destination records in a PR require a full verified dossier.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const read = (path) => readFileSync(path, "utf8");
const src = read("src/data/museum-authority-network.ts");
const failures = [];

// The Yoakum Heritage Museum's original, rights-owned local illustration must
// win over a remote, photo-missing row. Do not substitute photographs of
// Yoakum COUNTY Museum in Plains, Missouri's Elkins House or unlicensed images.
const yoakumRecord = read("src/data/yoakum-heritage-museum-authority-destination.ts");
const yoakumResolver = read("src/data/destination-query-runtime.ts");
const yoakumSVG = read("public/images/yoakum-heritage-museum-editorial.svg");
for (const marker of ['"/images/yoakum-heritage-museum-editorial.svg"', 'TexasDefined original graphic', 'not a photograph of the museum']) {
  if (!yoakumRecord.includes(marker)) failures.push("Yoakum original illustrated hero provenance lost: " + marker);
}
if (!yoakumResolver.includes('if (slug === "yoakum-heritage-museum")')
    || !yoakumResolver.includes('resolveSeoReadyDestination(original)')
    || !yoakumResolver.includes('ready?.hero.src === "/images/yoakum-heritage-museum-editorial.svg"')) {
  failures.push("Yoakum first-party authority must override remote placeholder only after normal source quality gates");
}
if (!yoakumSVG.includes('<svg') || !yoakumSVG.includes('</svg>')) {
  failures.push("Original Yoakum source-owned illustration must be a complete checked-in SVG");
}

// AAM Dallas currently publishes conflicting normal/event-day hours.
// Treat this as a disclosure requirement, not a reason to invent one schedule.
const aamRecords = read("src/data/museum-authority-new-destinations.ts");
 
// Fort Worth Water Gardens links to this museum's destination dossier. A past
// October installation closure must not keep advertising CLOSED galleries or a
// completed free workshop after the collection galleries reopened October 31.
// Verified with the operator's current /visit/hours-and-admission and homepage.
const modernArtRecord = aamRecords.split('slug: "modern-art-museum-fort-worth"')[1]?.split('slug: "', 1)[0] ?? "";
if (!modernArtRecord.includes("In the Making: Stories from the Collection") ||
    !modernArtRecord.includes("August 15, 2027") ||
    !modernArtRecord.includes('sourceCheckedAt: "2026-11-13"')) {
  failures.push("Fort Worth Modern must show post-installation exhibition and source-reviewed visitor details");
}
if (/galleries CLOSED|All exhibition galleries are CLOSED|October lobby sculpture activities are free|galleries reopening after installation/i.test(modernArtRecord)) {
  failures.push("Fort Worth Water Gardens' linked Modern Art Museum preview still advertises past gallery closures or workshops");
}

const modernSourceManifest = read("public/museum-verification-manifest.json");
const modernSourceEntry = modernSourceManifest.split('"path": "/destination/modern-art-museum-fort-worth"')[1]?.split('"path": "', 1)[0] ?? "";
if (!modernSourceEntry.includes("https://www.themodern.org/exhibitions/current") ||
    modernSourceEntry.includes("https://www.themodern.org/exhibition/making-sculpture-project")) {
  failures.push("Fort Worth Modern source-refresh manifest still monitors an expired October lobby workshop instead of current exhibitions");
}
const modernSourceBenchmark = read("docs/museum-official-site-benchmarks.json");
if (modernSourceBenchmark.includes('"https://www.themodern.org/exhibition/making-sculpture-project"')) {
  failures.push("Fort Worth Modern museum-source benchmark retains an expired, time-limited workshop source");
}
const aamFaqSource = read("src/data/museum-visitor-faqs.ts");
const modernFaqSection = aamFaqSource.split('"modern-art-museum-fort-worth": [')[1]?.split('"american-quarter-horse-hall-of-fame-museum-amarillo": [')[0] ?? "";
if (!modernFaqSection.includes("In the Making: Stories from the Collection") ||
    !modernFaqSection.includes("August 15, 2027") ||
    !modernFaqSection.includes("Sunday Family Tour") ||
    !modernFaqSection.includes('"reviewed": "2026-11-13"') ||
    /making-sculpture-project|gallery closure supersedes|galleries closed the entire|when exhibition rooms reopen/i.test(modernFaqSection)) {
  failures.push("Modern Fort Worth FAQs still promote expired October gallery closure or lack current visit/tour evidence");
}

const aamRecord = aamRecords.split('slug: "african-american-museum-dallas-fair-park"')[1]?.split('slug: "', 1)[0] || "";
const aamFaq = aamFaqSource.split('"african-american-museum-dallas-fair-park": [')[1]?.split('"texas-forestry-museum-lufkin": [')[0] || "";
for (const [label, content] of [["destination", aamRecord], ["FAQ", aamFaq]]) {
  for (const marker of ["10 a.m.", "11 a.m.", "State Fair", "214-565-9026"]) {
    if (!content.includes(marker)) failures.push("African American Museum Dallas " + label + " lost official-hours conflict/phone detail: " + marker);
  }
}

// The Rockport visitor guide must preserve primary-source dates and links,
// and must not mistakenly refer to Spain's American Revolution role as a
// "Spanish Revolution". This guard covers the actual rendered dossier contract,
// not a standalone duplicate museum page.
const rockportDossierSource = src.split('  "texas-maritime-museum-rockport": {')[1]?.split('  "national-museum-pacific-war": {')[0] || "";
const rockportDestinationSource = read("src/data/museum-expansion-statewide-wave2.ts").split('slug: "texas-maritime-museum-rockport"')[1]?.split('slug: "museum-south-texas-history-edinburg"')[0] || "";
const rockportFaqSource = aamFaqSource.split('"texas-maritime-museum-rockport": [')[1]?.split('"national-museum-pacific-war": [')[0] || "";
const rockportManifest = JSON.parse(read("public/museum-verification-manifest.json"));
const rockportManifestEntry = JSON.stringify(rockportManifest).includes('"/destination/texas-maritime-museum-rockport"') ? read("public/museum-verification-manifest.json").split('"path": "/destination/texas-maritime-museum-rockport"')[1]?.split('"path": "', 1)[0] || "" : "";
for (const [sectionName, content, markers] of [
  ["dossier", rockportDossierSource, ["Tides of Freedom", "Built for Victory", "February 2–December 31, 2026", "September 30–December 31, 2026", "https://texasmaritimemuseum.org/event/tides-of-freedom/", "https://texasmaritimemuseum.org/event/built-for-victory/"]],
  ["destination", rockportDestinationSource, ["Tides of Freedom", "Built for Victory", "December 31, 2026", "2026-10-14"]],
  ["FAQ", rockportFaqSource, ["Tides of Freedom", "Built for Victory", "2026-10-14", "https://texasmaritimemuseum.org/event/tides-of-freedom/", "https://texasmaritimemuseum.org/event/built-for-victory/"]],
  ["source manifest", rockportManifestEntry, ['"faqCount": 8', "https://texasmaritimemuseum.org/event/tides-of-freedom/", "https://texasmaritimemuseum.org/event/built-for-victory/"]],
]) {
  for (const marker of markers) if (!content.includes(marker)) failures.push("Rockport museum " + sectionName + " missing " + marker);
}
if (rockportDestinationSource.includes("Spanish Revolution")) failures.push("Rockport museum must not misidentify Spanish support for the American Revolution");

const required = [
  "bullock-texas-state-history-museum",
  "perot-museum-nature-science-dallas",
  "witte-museum",
  "museum-of-the-big-bend-alpine",
  "panhandle-plains-historical-museum-canyon",
  "george-ranch-historical-park",
  "texas-maritime-museum-rockport",
  "national-museum-pacific-war",
  "frontier-texas",
  "texas-energy-museum-beaumont",
];
const manifestStart = src.indexOf("export const museumAuthorityDossiers");
const manifestEnd = src.indexOf("\n};\n\nexport const museumAuthorityDirectory", manifestStart);
if (manifestStart < 0 || manifestEnd < 0) {
  console.error("Museum dossier manifest cannot be identified.");
  process.exit(1);
}
const allDossiers = [...src.slice(manifestStart, manifestEnd).matchAll(/^  "([a-z0-9-]+)": \{/gm)].map((m) => m[1]);
const lightweightSource = read("src/data/museum-authority-slugs.ts");
const compactSlugMatch = lightweightSource.match(/new Set\(\s*"([a-z0-9|-]+)"\.split\("\|"\)\s*\)/);
const lightweightSlugs = compactSlugMatch
  ? compactSlugMatch[1].split("|")
  : [...lightweightSource.matchAll(/^  "([a-z0-9-]+)",$/gm)].map(m => m[1]);
// Parse the compact representation as a full set. Duplicates, a truncated list,
// or any drift from the authoritative dossiers must fail the existing contract.
if (lightweightSlugs.length !== new Set(lightweightSlugs).size)
  failures.push("Duplicate slug in compact museum identity set");

if (lightweightSlugs.length !== allDossiers.length || lightweightSlugs.some(s => !allDossiers.includes(s))) failures.push("Museum SEO slug index must match all dossier keys exactly.");
if (new Set(allDossiers).size !== allDossiers.length) failures.push("Duplicate museum authority dossier keys.");
function dossier(slug) {
  const start = src.indexOf('  "' + slug + '": {');
  if (start < 0) return "";
  const next = src.indexOf('\n  "', start + slug.length + 8);
  const end = next < 0 ? src.indexOf('\n};', start) : next;
  return src.slice(start, end);
}
function section(entry, key) {
  const index = entry.indexOf(key + ": [");
  if (index < 0) return "";
  const tail = entry.slice(index + key.length + 3);
  const end = tail.indexOf("\n    ],");
  return end < 0 ? "" : tail.slice(0, end);
}
function value(entry, key) {
  const expression = new RegExp("\\b" + key + '\\s*:\\s*"([^"\\n]*)"');
  return entry.match(expression)?.[1] || "";
}
for (const slug of new Set([...required, ...allDossiers])) {
  const entry = dossier(slug);
  if (!entry) { failures.push("No museum dossier for " + slug); continue; }
  for (const key of ["name", "slug", "county", "city", "reviewed", "whyVisit", "visitorStrategy", "accessibility", "familiesAndGroups", "researchValue"]) {
    if (!value(entry, key)) failures.push(slug + ": missing " + key);
  }
  if (value(entry, "slug") !== slug) failures.push(slug + ": canonical slug mismatches key");
  const reviewed = Date.parse(value(entry, "reviewed"));
  if (!Number.isFinite(reviewed) || reviewed > Date.now() + 86400000 || Date.now() - reviewed > 365 * 86400000)
    failures.push(slug + ": invalid/stale source review date");
  for (const key of ["whyVisit", "visitorStrategy", "accessibility", "familiesAndGroups", "researchValue"]) {
    if (value(entry, key).length < 100) failures.push(slug + ": thin " + key);
  }
  const topics = entry.match(/\btopics:\s*\[([^\]]*)\]/)?.[1] || "";
  const topicValues = [...topics.matchAll(/"([a-z-]+)"/g)].map((match) => match[1]);
  if (new Set(topicValues).size < 2) failures.push(slug + ": at least two distinct research topics needed for automatic peer-museum linking");
  const exhibits = section(entry, "exhibits");
  const routes = section(entry, "routes");
  const sources = section(entry, "sources");
  const links = section(entry, "connections");
  const exhibitCount = (exhibits.match(/heading: "/g) || []).length;
  if (exhibitCount < 1 || exhibitCount > 10 || (exhibits.match(/detail: "/g) || []).length !== exhibitCount)
    failures.push(slug + ": include 1–10 meaningful, briefly interpreted exhibit/topic highlights; do not inventory museum collections.");
  const routeCount = (routes.match(/label: "/g) || []).length;
  if (routeCount < 1 || routeCount > 4 || (routes.match(/steps: \[/g) || []).length !== routeCount)
    failures.push(slug + ": provide 1–4 useful visit plans suited to this actual museum, never invented routes.");
  const urls = [...sources.matchAll(/url: "(https:\/\/[^"]+)"/g)].map((x) => x[1]);
  if (new Set(urls).size < 2 || urls.some((x) => x.includes("example.com") || x.includes("wikipedia.org")))
    failures.push(slug + ": fewer than two distinct authoritative source URLs");
  const hrefs = [...links.matchAll(/href: "(\/[^"]+)"/g)].map((x) => x[1]);
  if (hrefs.length < 2 || !hrefs.some((x) => x.startsWith("/county/")))
    failures.push(slug + ": county and context cross-links required");
}
for (const [path, marker] of [
  ["src/data/destination-preserved-catalog.ts", "museumAuthorityDestinations"],
  ["src/data/destination-query-runtime.ts", "enrichMuseumMedia"],
  ["src/components/editorial/DestinationRelationships.tsx", "MuseumAuthorityNetworkSection"],
  ["src/routes/destination.$slug.tsx", "museumAuthoritySlugs"],
  ["src/routes/$kind.$slug.lazy.tsx", "CountyCityMuseums"],
]) {
  if (!read(path).includes(marker)) failures.push("Missing museum integration in " + path);
}
// Main destination discovery must not import the full museum research dossier payload.
for (const path of ["src/data/destination-query-runtime.ts", "src/data/destination-preserved-catalog.ts", "src/data/museum-authority-new-destinations.ts"]) {
  if (read(path).includes('from "./museum-authority-network"')) failures.push(path + ": heavyweight dossier import regresses main client performance.");
}
if (!read("src/data/museum-authority-heroes.ts").includes("export const museumLicensedHeroes")) failures.push("Lightweight license-cleared museum heroes module missing.");
// Licensed museum photos must survive final catalog reconciliation before corridor authority overlays.
if (!/\.map\(enrichMuseumMedia\)\s*\.map\(applyTownAuthority\)\s*\.map\(enforceFredericksburgJohnsonCityHeritageAuthority\);/.test(read("src/data/destination-query-runtime.ts")))
  failures.push("Explore catalog lacks final licensed museum hero reconciliation.");
execFileSync(process.execPath, ["scripts/data/test-museum-owner-inventory-parser.mjs"], { stdio: "inherit" });
if (!read("src/routes/destination.$slug.tsx").includes("enrichMuseumAuthority")) failures.push("Museum body enrichment must remain in the museum destination page, not global search.");
if (read("src/routes/destination.$slug.tsx").includes('from "@/data/museum-authority-network"')) failures.push("Museum route must lazily load full research dossiers.");

if (!read("src/data/museum-authority-new-destinations.ts").includes('slug: "george-ranch-historical-park"'))
  failures.push("Missing George Ranch destination record");

// Museum FAQs are a researched publishing requirement, not generated boilerplate.
const faqSource = read("src/data/museum-visitor-faqs.ts");
const faqMatch = faqSource.match(/export const museumVisitorFaqs: Record<string, MuseumVisitorFaq\[\]> = (\{[\s\S]*?\});\nexport const museumVisitorFaqFor/);
if (!faqMatch) failures.push("Museum FAQ registry must remain machine-readable and referenced in the UI.");
let faqRegistry = {};
try { faqRegistry = JSON.parse(faqMatch?.[1] ?? "{}"); } catch { failures.push("Museum FAQ registry cannot be parsed."); }
for (const slug of allDossiers) {
  const faqs = faqRegistry[slug] ?? [];
  if (faqs.length < 4 || faqs.length > 16) failures.push(slug + ": need a researched, appropriately scoped FAQ (4–16 genuine questions, not a fixed template).");
  const unique = new Set();
  let independentlyDiscovered = 0;
  for (const faq of faqs) {
    if (typeof faq.question !== "string" || faq.question.length < 18 ||
        typeof faq.answer !== "string" || faq.answer.length < 80)
      failures.push(slug + ": a FAQ has a thin question or unsourced short answer.");
    const normalized = (faq.question || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    if (unique.has(normalized)) failures.push(slug + ": duplicate FAQ question.");
    unique.add(normalized);
    if (!["museum-faq", "visitor-qna", "editorial-research"].includes(faq.questionOrigin))
      failures.push(slug + ": FAQ question origin must be documented.");
    if (faq.questionOrigin !== "museum-faq") independentlyDiscovered++;
    if (!/^https:\/\/[^/]+/.test(faq.verificationUrl || "") ||
        !/^https:\/\/[^/]+/.test(faq.questionEvidenceUrl || ""))
      failures.push(slug + ": FAQ source URL missing.");
    if (!["monthly", "quarterly"].includes(faq.reviewCycle)) failures.push(slug + ": FAQ needs its fact review cadence.");
    const date = Date.parse(faq.reviewed || "");
    if (!Number.isFinite(date) || date > Date.now() + 86400000 || Date.now() - date > 365 * 86400000)
      failures.push(slug + ": FAQ needs a real recent review date.");
  }
  if (independentlyDiscovered < 2) failures.push(slug + ": do not stop at the operator's FAQ; research other visitor questions.");
}
if (!read("src/components/editorial/MuseumAuthorityNetworkSection.tsx").includes("museumVisitorFaqFor"))
  failures.push("Museum-specific FAQs must render on live museum guide templates.");


const sourceManifest = JSON.parse(read("public/museum-verification-manifest.json"));
if (sourceManifest.schemaVersion !== 1 || !Array.isArray(sourceManifest.museums))
  failures.push("The production Supabase museum verification source manifest is missing or invalid.");
const manifestByPath = new Map((sourceManifest.museums || []).map((item) => [item.path, item]));
for (const slug of allDossiers) {
  const row = manifestByPath.get("/destination/" + slug);
  const faqs = faqRegistry[slug] || [];
  if (!row || row.cadenceDays > 30 || row.cadenceDays < 1)
    failures.push(slug + ": missing current ≤30-day Supabase museum source registration.");
  else {
    if (row.faqCount !== faqs.length) failures.push(slug + ": manifest FAQ count differs from source FAQ registry.");
    for (const faq of faqs) {
      if (!row.sources.some((source) => source.sourceUrl === faq.verificationUrl &&
          /^https:\/\//.test(source.fetchUrl)))
        failures.push(slug + ": an FAQ verification source is missing from the automated Supabase source manifest.");
    }
  }
}
if (manifestByPath.size !== allDossiers.length)
  failures.push("Museum source manifest has missing or stale museum paths relative to the complete dossier registry.");

const base = process.env.MUSEUM_AUTHORITY_BASE_REF;
if (base) {
  try {
    // A new museum record must be a destination definition, not a reference to
    // a historic site in a cross-link graph, itinerary, timeline or FAQ.
    // Keep checking the source catalogs where new museum records are authored.
    const candidatePaths = [
      "src/data/*museum*",
      "src/data/*destination*",
      "src/data/historic-sites.ts",
      "src/data/*top-attraction*",
      "src/data/fixtures/*museum*",
      "src/data/fixtures/*destination*",
    ];
    const diff = execFileSync("git", ["diff", "--no-ext-diff", "--unified=8", base + "...HEAD", "--", ...candidatePaths], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
    const added = diff.split("\n").filter((line) => line.startsWith("+") && !line.startsWith("+++")).map((line) => line.slice(1)).join("\n");
    const found = new Set();
    // Parse actual newly added destination records, not nearby references,
    // FAQ data or unrelated taxonomy slugs like "law-enforcement".
    // Requiring the adjacent id/brandId/slug/name sequence prevents false
    // positives from concatenated git diff hunks without weakening the gate.
    for (const match of added.matchAll(/\bid:\s*"[^"\n]+"\s*,\s*brandId:\s*"[^"\n]+"\s*,\s*slug:\s*"([a-z0-9-]+)"\s*,\s*name:\s*"([^"\n]+)"/g)) {
      const [, slug, name] = match;
      if (/(museum|historical-park|science-center)/i.test(slug) ||
          /(museum|historical park|science center)/i.test(name)) found.add(slug);
    }
    // Triples such as ["texas-history", "law-enforcement", "museum-heritage"]
    // are category taxonomy, not a destination tuple. Only a complete,
    // exactly three-field [id, slug, human name] record qualifies; an
    // embedded topic like ["presidential-history", "dallas-history", "museum", ...]
    // is not a new museum destination. Require museum in the human name.
    for (const match of added.matchAll(/\[\s*"[^"\n]+"\s*,\s*"([a-z0-9-]+)"\s*,\s*"([^"\n]+)"\s*\]/g)) {
      if (/(?:^|[\s(])(?:museums?|historical park|science center)(?=$|[\s),.!])/i.test(match[2])) found.add(match[1]);
    }
    for (const slug of found) {
      if (!dossier(slug)) failures.push("NEW museum destination " + slug + " lacks museum authority dossier. See docs/museum-authority-standard.md");
    }
  } catch (error) {
    failures.push("Cannot validate changed museum records against " + base + ": " + String(error));
  }
}
// A researched closed museum is historical reference content, not a bookable stop.
const historicalMuseumReferences = ["1940-air-terminal-museum-houston", "elisabet-ney-museum-austin", "buffalo-soldiers-national-museum-houston"];
// Wave 3 exact visitor-source safeguards.
const w3seed=read("src/data/museum-expansion-statewide-wave3.ts");
const w3slice=(s,m,e)=>s.split(m)[1]?.split(e,1)[0]||"";
for(const [slug,markers] of [["east-texas-oil-museum-kilgore",["January 1, 2027","navigation lists Tuesday–Saturday"]],["texas-transportation-museum-san-antonio",["January 16, 2027","Confirm reopening"]],["texas-cotton-gin-museum-burton",["April 17, 2027","$8"]],["heard-natural-science-museum-wildlife-sanctuary-mckinney",["not wheelchair- or walker-accessible"]],["rosenberg-railroad-museum",["45 minutes","December 31, 2026"]]]) {
 const row=w3slice(w3seed,'slug: "'+slug+'"','\n  {');
 for(const marker of markers)if(!row.includes(marker))failures.push("Wave3 visitor evidence missing "+slug+": "+marker);
}
for(const [slug,markers] of [["east-texas-oil-museum-kilgore",["January 1, 2027","navigation lists Tuesday–Saturday"]],["texas-transportation-museum-san-antonio",["January 16, 2027","$5"]]]) for(const [s,m] of [[src,'  "'+slug+'": {'],[aamFaqSource,'"'+slug+'": [']]){
 const row=w3slice(s,m,'\n  "');
 for(const marker of markers)if(!row.includes(marker))failures.push("Wave3 dossier/FAQ visitor evidence missing "+slug+": "+marker);
 if(slug==="texas-transportation-museum-san-antonio"&&row.includes("cab rides are suspended"))failures.push("Old cab suspension still claimed.");
}
// Source-first statewide museum follow-through: dated statements remain conditional and independently monitored.
const pphm = src.split('  "panhandle-plains-historical-museum-canyon": {')[1]?.split('\n  "', 1)[0] || "";
const pphmSeed = read("src/data/museum-expansion-statewide.ts").split('slug: "panhandle-plains-historical-museum-canyon"')[1]?.split('slug: "', 1)[0] || "";
const pphmFaq = aamFaqSource.split('"panhandle-plains-historical-museum-canyon": [')[1]?.split('\n  "', 1)[0] || "";
for (const [label, value, markers] of [
  ["PPHM dossier", pphm, ["December 3, 2026", "2027", "state fire marshal approval", "West Texas A&M University", "Historical Society"]],
  ["PPHM seed", pphmSeed, ["December 3, 2026", "possible 2027 reopening", "no fixed reopening date"]],
  ["PPHM FAQ", pphmFaq, ["December 3, 2026", "subject to state fire marshal approval", "No fixed date", "2026-12-31"]],
  ["Maritime dossier", rockportDossierSource, ["December 31, 2026", "January 4", "January 11", "https://texasmaritimemuseum.org/events/"]],
  ["Maritime seed", rockportDestinationSource, ["December 31, 2026", "2027", "Monday"]],
  ["Maritime FAQ", rockportFaqSource, ["December 31, 2026", "January 4 and 11", "not ordinary Monday gallery admission", "https://texasmaritimemuseum.org/events/", "2026-12-31"]],
  ["Maritime manifest", rockportManifestEntry, ['"faqCount": 8', "https://texasmaritimemuseum.org/events/"]]
]) {
  for (const marker of markers) if (!value.includes(marker)) throw new Error(label + " source follow-through missing: " + marker);
}

// Exact Wave 4–6 source visitor corrections; retain all seed identities and citation connections.
for (const [path, slug, marker] of [
  [
    "src/data/museum-expansion-statewide-wave4.ts",
    "chisholm-trail-heritage-museum-cuero",
    "Regular gallery hours are Tuesday–Saturday 10 a"
  ],
  [
    "src/data/museum-expansion-statewide-wave4.ts",
    "museum-of-the-coastal-bend-victoria",
    "Regular hours Tuesday–Saturday 10 a"
  ],
  [
    "src/data/museum-expansion-statewide-wave4.ts",
    "sam-houston-memorial-museum-republic-texas-presidential-library-huntsville",
    "Museum galleries normally open Tuesday–Saturday 9 a"
  ],
  [
    "src/data/museum-expansion-statewide-wave4.ts",
    "museum-of-western-art-kerrville",
    "Regular gallery hours Tuesday–Saturday 10 a"
  ],
  [
    "src/data/museum-expansion-statewide-wave4.ts",
    "tyler-museum-of-art",
    "Regular hours Tuesday–Saturday 10 a"
  ],
  [
    "src/data/museum-expansion-statewide-wave4.ts",
    "texas-heritage-museum-hillsboro",
    "Gallery hours vary by academic calendar"
  ],
  [
    "src/data/museum-expansion-statewide-wave4.ts",
    "rockport-center-for-the-arts",
    "Free gallery admission"
  ],
  [
    "src/data/museum-expansion-statewide-wave4.ts",
    "harlingen-arts-heritage-museum",
    "Free public admission, Tuesday–Saturday 10 a"
  ],
  [
    "src/data/museum-expansion-statewide-wave4.ts",
    "laredo-center-for-the-arts",
    "Official contact-page snapshots disagree on weekday opening: one lists Tuesday by appointm"
  ],
  [
    "src/data/museum-expansion-statewide-wave5.ts",
    "fannin-county-museum-of-history-bonham",
    "The museum opens Tuesday–Saturday noon–4 p"
  ],
  [
    "src/data/museum-expansion-statewide-wave5.ts",
    "brazoria-county-historical-museum-angleton",
    "The museum is at 100 E Cedar Street"
  ],
  [
    "src/data/museum-expansion-statewide-wave5.ts",
    "matagorda-county-museum-bay-city",
    "The operator lists Wednesday–Saturday 1–4 p"
  ],
  [
    "src/data/museum-expansion-statewide-wave5.ts",
    "harrison-county-historical-museum-marshall",
    "Admission by donation"
  ],
  [
    "src/data/museum-expansion-statewide-wave5.ts",
    "smith-county-historical-society-museum-tyler",
    "The operator's current site lists Tuesday–Friday 10 a"
  ],
  [
    "src/data/museum-expansion-statewide-wave5.ts",
    "freestone-county-historical-museum-fairfield",
    "Public hours Wednesday, Friday and Saturday 10 a"
  ],
  [
    "src/data/museum-expansion-statewide-wave5.ts",
    "polk-county-memorial-museum-livingston",
    "The operator's dated holiday notice closes the museum December 24, 2026–January 4, 2027, w"
  ],
  [
    "src/data/museum-expansion-statewide-wave5.ts",
    "nacogdoches-railroad-depot-museum",
    "City tours run Thursday–Saturday 10 a"
  ],
  [
    "src/data/museum-expansion-statewide-wave6.ts",
    "tyler-rose-museum",
    "The outdoor garden is free"
  ],
  [
    "src/data/museum-expansion-statewide-wave6.ts",
    "wichita-falls-museum-of-art",
    "Admission is free, with a voluntary $5 donation per person or family"
  ],
  [
    "src/data/museum-expansion-statewide-wave6.ts",
    "heritage-house-museum-orange",
    "Tours are donation-supported Tuesday–Thursday 9 a"
  ],
  [
    "src/data/museum-expansion-statewide-wave6.ts",
    "sherman-museum",
    "The museum opens Wednesday–Saturday 10 a"
  ],
  [
    "src/data/museum-expansion-statewide-wave6.ts",
    "beeville-art-museum",
    "Admission is free"
  ],
  [
    "src/data/museum-expansion-statewide-wave6.ts",
    "frontier-times-museum-bandera",
    "Regular hours are Monday–Saturday 10 a"
  ]
]) {
 const row=read(path).split('slug: "'+slug+'"')[1]?.split('\n  {',1)[0]||"";
 if(!row.includes(marker)||!row.includes("bodyReferences:")) failures.push("Current museum visitor evidence missing "+slug);
}
const edinburghDossier=src.split('  "museum-of-south-texas-history-edinburg": {')[1]?.split('\n  "',1)[0]||"";
if(!edinburghDossier.includes("December 31, 2026 and January 1, 2027")||!edinburghDossier.includes("new-years-holiday-museum-closed")) failures.push("Current Edinburg dated closure evidence missing");
// Wave 7 exact source visitor corrections; no indexing or photo-rights promotion.
for (const [slug, marker] of [
  [
    "rockwall-county-historical-foundation-museum",
    "Free admission"
  ],
  [
    "ellen-noel-art-museum-odessa",
    "Free admission"
  ],
  [
    "midland-army-air-field-museum",
    "The High Sky Wing's public visitor listing gives Saturdays 10 a"
  ],
  [
    "fort-worth-aviation-museum",
    "Regular hours: Wednesday–Friday 9 a"
  ],
  [
    "texas-air-museum-stinson-field-san-antonio",
    "Tuesday–Saturday 9 a"
  ]
]) {
 const row=read("src/data/museum-expansion-statewide-wave7.ts").split('slug: "'+slug+'"')[1]?.split('\n  {',1)[0]||"";
 if(!row.includes(marker)||!row.includes("bodyReferences:")) failures.push("Wave7 visitor evidence missing "+slug);
}
// Wave 8 source-backed visitor distinctions and bounded natural monthly companion.
for (const [slug, markers] of [
  ["childress-county-heritage-museum", ["third Saturday", "940-937-2261", "https://www.childresscountymusem.com/"]],
  ["northeast-texas-rural-heritage-museum-pittsburg", ["One ticket covers the Depot and Farmstead", "2:30 p.m.", "Adults $10", "two phone numbers", "https://pittsburgtexasmuseum.org/about-us/", "https://pittsburgtexasmuseum.org/contact-us/"]],
  ["calhoun-county-museum-port-lavaca", ["December 31, 2026 and January 1, 2027", "research library is available by appointment", "https://calhouncountymuseum.org/visit/"]],
  ["burleson-county-historical-museum-caldwell", ["first-floor courthouse", "by appointment", "https://www.burlesoncountytx.gov/page/gov.bchc"]],
  ["fort-croghan-museum-grounds-burnet", ["Free parking includes accessible spaces", "half doors limit some wheelchair sightlines", "https://www.fortcroghan.com/about"]],
  ["bell-county-museum-belton", ["January 1, 2027 closure", "actual archaeological-site tours are arranged separately", "https://www.bellcountymuseum.org/p/visit"]],
  ["brown-county-museum-history-brownwood", ["confirm current regular rates", "Guided Old Jail tours are included", "https://www.browncountymuseum.org/contact-us"]]
]) {
 const row=read("src/data/museum-expansion-statewide-wave8.ts").split('slug: "'+slug+'"')[1]?.split('\n  {',1)[0]||"";
 for(const marker of [...markers,"bodyReferences:"]) if(!row.includes(marker)) failures.push("Wave8 visitor evidence missing "+slug+": "+marker);
}
const bellVisitorDossier=dossier("bell-county-museum-belton");
if(!bellVisitorDossier.includes("January 1, 2027 closure")||!bellVisitorDossier.includes("Family programs have independent dates")) failures.push("Wave8 Bell dated visitor evidence missing.");
// Wave 9 source-backed visitor decision distinctions. No route or eligibility changes.
for(const [slug,markers] of [
  [
    "museum-of-east-texas-lufkin",
    [
      "January 15",
      "January 1 closed",
      "Paul Avenue",
      "free field trips",
      "https://www.metlufkin.org/visit",
      "https://www.metlufkin.org/festival-of-trees"
    ]
  ],
  [
    "rusk-county-depot-museum-history-center-henderson",
    [
      "Arnold Building (main exhibit hall)",
      "genealogy",
      "903-657-4303",
      "https://www.ruskcountyhistory.org/contact",
      "https://www.ruskcountyhistory.org/about-commission",
      "https://www.ruskcountyhistory.org/arnold-building"
    ]
  ],
  [
    "heritage-museum-falfurrias",
    [
      "second/fourth Saturdays",
      "Carol Dryden",
      "361-325-2907",
      "https://www.falfurrias.us/175/The-Heritage-Museum"
    ]
  ],
  [
    "zapata-county-museum-history",
    [
      "956-765-8983",
      "does not publish those details",
      "did not show verified museum visitor information",
      "https://www.co.zapata.tx.us/page/zapata.county.museum"
    ]
  ],
  [
    "whitehead-memorial-museum-del-rio",
    [
      "age bands overlap",
      "$3 each for up to four",
      "stone Perry Mercantile",
      "weather/event",
      "https://whiteheadmuseum.org/plan-your-visit.html"
    ]
  ],
  [
    "briscoe-garner-museum-uvalde",
    [
      "January 4–5, 2027 closure",
      "second-floor elevator",
      "registered service",
      "https://briscoecenter.org/visit/briscoe-garner-museum/"
    ]
  ],
  [
    "frio-pioneer-jail-museum-pearsall",
    [
      "830-334-4181",
      "Friday 1–5 p.m.",
      "no accessible upstairs route is confirmed",
      "https://texastimetravel.com/directory/frio-pioneer-jail-museum/",
      "https://texashighways.com/destination/south-texas-plains/"
    ]
  ]
]) {
 const row=read("src/data/museum-expansion-statewide-wave9.ts").split('slug: "'+slug+'"')[1]?.split('\n  {',1)[0]||"";
 for(const marker of [...markers,"bodyReferences:"]) if(!row.includes(marker)) failures.push("Wave9 visitor evidence missing "+slug+": "+marker);
 if(slug==="zapata-county-museum-history"&&(row.includes('https://www.zapatamuseum.org/')||row.includes("Published adult admission $7"))) failures.push("Zapata unverified admission or questionable linked domain retained.");
}
const museumSourceWatch=read("scripts/ci/watch-two-historic-museum-visitor-sources.mjs");
const museumSourceWorkflow=read(".github/workflows/site-quality-watchdog.yml");
for(const marker of ["DAILY_BUDGET = 2","SOURCE_TIMEOUT_MS = 20_000","LAST_SOURCE_DAY = 25",'FIRST_ROTATION_MONTH = "2027-01"',"DAY_PASS_RECEIPT_","requireReservation","workflow_run?.id","SOURCE_CHANGED_REVIEW_REQUIRED"]) if(!museumSourceWatch.includes(marker)) failures.push("Bounded museum source rotation missing "+marker);
for(const marker of ["37 12 * * *","museum-source-watch:","timeout-minutes: 8","actions: read","github.event_name == 'schedule' && github.run_attempt == 1","--preflight","--execute","--self-test","month-pass"]) if(!museumSourceWorkflow.includes(marker)) failures.push("Bounded museum watch workflow missing "+marker);
if((museumSourceWorkflow.match(/cron:/g)||[]).length!==1||museumSourceWorkflow.includes("run: node scripts/ci/watch-two-historic-museum-visitor-sources.mjs\n")) failures.push("Museum source check must not duplicate natural schedule or run unbounded.");
execFileSync(process.execPath, ["scripts/ci/watch-two-historic-museum-visitor-sources.mjs", "--self-test"], { stdio: "inherit" });
const museumAvailability = read("src/data/destination-availability.ts");
const museumSeoRoute = read("src/routes/destination.$slug.tsx");
const museumSitemapRoute = read("src/routes/sitemap-explore[.]xml.ts");
for(const historicalSlug of historicalMuseumReferences) {
  if(!museumAvailability.includes('"' + historicalSlug + '"'))
    failures.push("Closed historical museum is missing from trip planner exclusion: " + historicalSlug);
  if(!museumSeoRoute.includes('"' + historicalSlug + '"') || !museumSitemapRoute.includes('"' + historicalSlug + '"'))
    failures.push("Closed researched historical museum is missing from search-indexing exception: " + historicalSlug);
}

if (failures.length) {
  console.error("Museum authority gate FAILED:\n" + failures.map((x) => " - " + x).join("\n"));
  process.exit(1);
}
execFileSync(process.execPath, ["scripts/data/validate-dallas-black-history.mjs"], { stdio: "inherit" });
// Prevent future owner-inventory reassignments or silent resumption regressions.
execFileSync(process.execPath, ["scripts/data/next-museum-owner-batch.mjs", "--self-test"], { stdio: "inherit" });
// Print the next read-only 25-candidate queue in CI so reviewers can checkpoint it
// explicitly after merging, rather than claiming an uncommitted assignment is a lock.
execFileSync(process.execPath, ["scripts/data/next-museum-owner-batch.mjs"], { stdio: "inherit" });
console.log("Museum authority gate PASSED: " + allDossiers.length + " museum guides + cross-links + new-museum rule.");
