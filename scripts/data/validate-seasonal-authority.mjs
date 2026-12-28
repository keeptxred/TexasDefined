import fs from "node:fs";
import { createHash } from "node:crypto";

const read = (path) => fs.readFileSync(path, "utf8");
const authority = read("src/data/fixtures/seasonal-authority-articles.ts");
const intents = read("src/data/fixtures/seasonal-intent-articles.ts");
const authorityLazy = read("src/data/fixtures/lazy-seasonal-authority.ts");
const intentLazy = read("src/data/fixtures/lazy-seasonal-intents.ts");
const hillCountryFallHero = read("src/data/fixtures/hill-country-fall-colors-hero.ts");
const eastTexasFallHero = read("src/data/fixtures/east-texas-fall-colors-hero.ts");
const articleRoute = read("src/routes/article.$slug.tsx");
const links = read("src/data/fixtures/seasonal-authority-links.ts");
const countyRegistry = read("src/data/county-seasonal-links.ts");
const countyLegacyLinks = read("src/data/fixtures/seasonal-county-links.ts");
const countyComponent = read("src/components/content/CountySeasonalPlanning.tsx");
const countyIdentity = read("src/components/content/CountyIdentitySection.tsx");
const destinationLinks = read("src/data/destination-editorial-links.ts");
const newest = read("src/data/fixtures/lazy-newest-evergreen.ts");
const exploreIntents = read("src/components/editorial/ExploreIntentPaths.tsx");
const server = read("src/server.ts");
const imageRights = read("src/data/image-rights.ts");

const groups = {
  bluebonnets: ["texas-bluebonnets-complete-guide", "best-places-to-see-bluebonnets-in-texas", "texas-bluebonnet-road-trip", "bluebonnets-near-austin", "bluebonnets-near-houston", "bluebonnets-near-dallas-fort-worth", "bluebonnets-near-san-antonio", "texas-bluebonnet-festivals", "is-it-illegal-to-pick-bluebonnets-in-texas"],
  christmas: ["christmas-in-texas-complete-guide", "best-christmas-towns-in-texas", "texas-christmas-road-trip", "best-christmas-lights-in-texas", "texas-christmas-train-rides", "free-christmas-events-in-texas"],
  fall: ["fall-in-texas-complete-guide", "texas-fall-foliage-road-trip", "east-texas-fall-colors", "hill-country-fall-colors", "best-texas-state-parks-for-fall-colors"],
};

const retiredSeasonalRedirects = {
  "/article/best-places-for-fall-colors-in-texas": "/article/best-texas-state-parks-for-fall-colors",
};

const fail = (message) => { console.error(`SEASONAL AUTHORITY FAIL: ${message}`); process.exitCode = 1; };
const allSource = `${authority}\n${intents}`;
const lazySource = `${authorityLazy}\n${intentLazy}`;

for (const [group, slugs] of Object.entries(groups)) {
  for (const slug of slugs) {
    if (!allSource.includes(`slug: \"${slug}\"`)) fail(`${group}: missing full article ${slug}`);
    if (!lazySource.includes(`slug: \"${slug}\"`)) fail(`${group}: missing discovery stub ${slug}`);
    if (!links.includes(`\"${slug}\"`)) fail(`${group}: missing reciprocal authority-link entry ${slug}`);
  }
}

// The live Hill Country article renders its own embedded internalLinks.
// Supplemental discovery links alone do not guarantee a visible reciprocal link.
const hillCountryInternalLinks = intents.split('slug: "hill-country-fall-colors"')[1]?.split("body: [")[0] ?? "";
if (!hillCountryInternalLinks.includes('href: "/article/east-texas-fall-colors"')) {
  fail("Hill Country must render a direct East Texas reciprocal link");
}

// Verify links embedded in the full rendered article fixtures, not only supplemental links.
const foliageArticleLinks = [
  ["fall-in-texas-complete-guide", authority, ["/article/east-texas-fall-colors", "/article/hill-country-fall-colors", "/article/best-texas-state-parks-for-fall-colors"]],
  ["texas-fall-foliage-road-trip", authority, ["/article/east-texas-fall-colors", "/article/hill-country-fall-colors", "/article/best-texas-state-parks-for-fall-colors"]],
  ["east-texas-fall-colors", intents, ["/article/best-texas-state-parks-for-fall-colors"]],
  ["hill-country-fall-colors", intents, ["/article/east-texas-fall-colors", "/article/best-texas-state-parks-for-fall-colors"]],
  ["best-texas-state-parks-for-fall-colors", intents, ["/article/east-texas-fall-colors", "/article/hill-country-fall-colors"]],
];
for (const [slug, source, targets] of foliageArticleLinks) {
  const metadata = source.split('slug: "' + slug + '"')[1]?.split("body: [")[0] ?? "";
  for (const target of targets) {
    if (!metadata.includes('href: "' + target + '"')) fail(slug + ": missing rendered foliage link to " + target);
  }
}

// Protect the Hill Country fall guide from accidentally reusing a green park photo.
// Both list/discovery and the full article must share the same verified autumn hero.
for (const [name, source] of [["full article", intents], ["discovery stub", intentLazy]]) {
  if (!source.includes('hero: hillCountryFallColorsHero')) fail(`Hill Country fall ${name} must use the verified autumn hero`);
  if (!source.includes('import { hillCountryFallColorsHero } from "./hill-country-fall-colors-hero"')) fail(`Hill Country fall ${name} missing shared photo import`);
}
for (const marker of ["The_Lost_Maples_State_Park_-_Fall_Colors_in_Texas", "Golden-orange and rust-red autumn", "G. Lamar", "24 Nov 2012", "CC BY 2.0"]) {
  if (!hillCountryFallHero.includes(marker) && !hillCountryFallHero.includes(marker.toLowerCase())) fail(`Hill Country autumn hero missing ${marker}`);
}
const lostMaplesLocalPath = "/images/editorial/The_Lost_Maples_State_Park_-_Fall_Colors_in_Texas_29567585500.webp";
if (!hillCountryFallHero.includes(`src: "${lostMaplesLocalPath}"`)) fail("Hill Country historical hero must use the licensed local copy");
const lostMaplesBytes = fs.readFileSync("public" + lostMaplesLocalPath);
const isExactLostMaplesWebp = (bytes) => bytes.length === 317096 &&
  bytes.toString("ascii", 0, 4) === "RIFF" &&
  bytes.toString("ascii", 8, 16) === "WEBPVP8 " &&
  bytes.readUInt32LE(4) + 8 === bytes.length &&
  bytes.subarray(23, 26).toString("hex") === "9d012a" &&
  (bytes.readUInt16LE(26) & 0x3fff) === 960 &&
  (bytes.readUInt16LE(28) & 0x3fff) === 540 &&
  createHash("sha256").update(bytes).digest("hex") === "1a398115bc9740afbb016f0fc9c01d2b7ad099b88b0ca5db090ce299df402fe0";
if (!isExactLostMaplesWebp(lostMaplesBytes)) fail("Hill Country historical local hero bytes or decoded dimensions do not match the exact credited photo");
for (const marker of ["Hero photo: G. Lamar, November 2012", "CC BY 2.0 license", "foliageHeroRights?.license", "not a verified report of current foliage"]) {
  if (!articleRoute.includes(marker)) fail(`Hill Country hero credit or historical caveat missing: ${marker}`);
}

// East Texas should also illustrate actual autumn foliage, not evergreen Caddo Lake.
for (const [name, source] of [["full article", intents], ["discovery stub", intentLazy]]) {
  if (!source.includes('hero: eastTexasFallColorsHero')) fail(`East Texas fall ${name} must use the authentic Daingerfield autumn hero`);
  if (!source.includes('import { eastTexasFallColorsHero } from "./east-texas-fall-colors-hero"')) fail(`East Texas fall ${name} missing shared autumn photo import`);
}
for (const marker of ["Daingerfield_sp_reflection.jpg", "autumn trees", "Larry D. Moore", "24 Oct 2014", "CC BY 4.0"]) {
  if (!eastTexasFallHero.includes(marker)) fail(`East Texas autumn hero missing ${marker}`);
}
if (!articleRoute.includes("The autumn-colored hero photograph shows Daingerfield State Park on October 24, 2014")) fail("East Texas autumn hero date and provenance missing");

// Photo rights metadata must identify authentic locations, both creators,
// both CC licenses and the original Commons file pages.
for (const token of [
  "29567585500",
  "Daingerfield_sp_reflection",
  "G. Lamar",
  "Larry D. Moore",
  "creativecommons.org/licenses/by/",
  "commons.wikimedia.org/wiki/File:",
  "The_Lost_Maples_State_Park_-_Fall_Colors_in_Texas_(29567585500).jpg",
  "Daingerfield_sp_reflection.jpg",
  "Guadalupe_river_state_park_bluff.jpg",
  "acquireLicensePage",
  "creator:",
]) if (!imageRights.includes(token)) fail(`Fall image structured-data provenance missing ${token}`);
if (/decodeURIComponent\(src|src\.slice\(src\.lastIndexOf/.test(imageRights)) {
  fail("Commons source links must use verified original filenames, never proxied image URLs");
}



for (const [from, to] of Object.entries(retiredSeasonalRedirects)) {
  const retiredSlug = from.slice("/article/".length);
  if (!server.includes(`\"${from}\": \"${to}\"`)) fail(`missing canonical seasonal redirect ${from} -> ${to}`);
  if (lazySource.includes(`slug: \"${retiredSlug}\"`)) fail(`${retiredSlug}: retired page must not remain in discovery stubs`);
  if (links.includes(`\"${retiredSlug}\": [`)) fail(`${retiredSlug}: retired page must not retain reciprocal authority-link entry`);
}

const retiredFallHref = 'href: "/article/best-places-for-fall-colors-in-texas"';
for (const [label, source] of Object.entries({
  "seasonal authority links": links,
  "county seasonal links": countyRegistry,
  "destination seasonal links": destinationLinks,
})) {
  if (source.includes(retiredFallHref)) fail(`${label}: retired fall URL remains internally linked`);
}

for (const hub of ["texas-bluebonnets-complete-guide", "christmas-in-texas-complete-guide", "fall-in-texas-complete-guide"]) {
  const marker = `slug: \"${hub}\"`;
  const at = authority.indexOf(marker);
  if (at < 0) continue;
  const next = authority.indexOf("\n  {\n    id:", at + marker.length);
  const block = authority.slice(at, next < 0 ? authority.length : next);
  const headings = (block.match(/type: \"heading\"/g) || []).length;
  const paragraphs = (block.match(/type: \"paragraph\"/g) || []).length;
  if (headings < 4 || paragraphs < 5) fail(`${hub}: authority body is too thin (${headings} headings, ${paragraphs} paragraphs)`);
  if (!exploreIntents.includes(`/article/${hub}`)) fail(`${hub}: missing direct Explore discovery path`);
}

const freeChristmasSlug = "free-christmas-events-in-texas";
const freeChristmasMarker = `slug: \"${freeChristmasSlug}\"`;
const freeChristmasAt = intents.indexOf(freeChristmasMarker);
if (freeChristmasAt < 0) {
  fail(`${freeChristmasSlug}: canonical seasonal intent article missing`);
} else {
  const next = intents.indexOf("\n  {\n    id:", freeChristmasAt + freeChristmasMarker.length);
  const block = intents.slice(freeChristmasAt, next < 0 ? intents.length : next);
  const bodyAt = block.indexOf("body: [");
  const body = bodyAt >= 0 ? block.slice(bodyAt) : "";
  const headings = (body.match(/type: \"heading\"/g) || []).length;
  const paragraphs = (body.match(/type: \"paragraph\"/g) || []).length;
  const bodyWords = [...body.matchAll(/text: \"([^\"]*)\"/g)]
    .flatMap((match) => match[1].trim().split(/\s+/).filter(Boolean))
    .length;
  if (headings < 8 || paragraphs < 12 || bodyWords < 900) {
    fail(`${freeChristmasSlug}: authority body is too thin (${bodyWords} words, ${headings} headings, ${paragraphs} paragraphs)`);
  }
  for (const required of ["San Antonio River Walk", "Fredericksburg", "Georgetown Christmas Stroll", "Grapevine", "What 'free' does and does not mean", "Verify this year's schedule before you leave"]) {
    if (!body.includes(required)) fail(`${freeChristmasSlug}: missing researched planning section ${required}`);
  }
}

const destinationRequirements = {
  "enchanted-rock-state-natural-area": ["/article/texas-bluebonnets-complete-guide", "/article/best-places-to-see-bluebonnets-in-texas", "/article/texas-bluebonnet-road-trip"],
  "caddo-lake-state-park": ["/article/fall-in-texas-complete-guide", "/article/east-texas-fall-colors", "/article/best-texas-state-parks-for-fall-colors", "/article/texas-fall-foliage-road-trip"],
  "caddo-lake": ["/article/fall-in-texas-complete-guide", "/article/east-texas-fall-colors", "/article/best-texas-state-parks-for-fall-colors"],
  "guadalupe-river-state-park": ["/article/fall-in-texas-complete-guide", "/article/hill-country-fall-colors", "/article/best-texas-state-parks-for-fall-colors"],
  "new-braunfels": ["/article/christmas-in-texas-complete-guide", "/article/best-christmas-towns-in-texas", "/article/texas-christmas-road-trip"],
  "gruene-historic-district": ["/article/christmas-in-texas-complete-guide", "/article/best-christmas-towns-in-texas"],
};
for (const [destination, hrefs] of Object.entries(destinationRequirements)) {
  if (!destinationLinks.includes(`\"${destination}\"`)) fail(`missing seasonal destination link group for ${destination}`);
  for (const href of hrefs) if (!destinationLinks.includes(`href: \"${href}\"`)) fail(`${destination}: missing ${href}`);
}

const countyRequirements = {
  gillespie: ["/article/texas-bluebonnets-complete-guide", "/article/texas-bluebonnet-road-trip", "/article/texas-christmas-road-trip", "/article/christmas-in-texas-complete-guide"],
  harrison: ["/article/east-texas-fall-colors", "/article/fall-in-texas-complete-guide", "/article/best-christmas-towns-in-texas"],
  marion: ["/article/east-texas-fall-colors", "/article/fall-in-texas-complete-guide", "/article/best-christmas-towns-in-texas"],
  ellis: ["/article/bluebonnets-near-dallas-fort-worth", "/article/best-places-to-see-bluebonnets-in-texas", "/article/texas-bluebonnet-festivals"],
  washington: ["/article/bluebonnets-near-houston", "/article/texas-bluebonnets-complete-guide", "/article/texas-bluebonnet-road-trip"],
  burnet: ["/article/texas-bluebonnets-complete-guide", "/article/best-places-to-see-bluebonnets-in-texas", "/article/texas-bluebonnet-road-trip"],
  llano: ["/article/texas-bluebonnets-complete-guide", "/article/best-places-to-see-bluebonnets-in-texas", "/article/texas-bluebonnet-road-trip"],
  uvalde: ["/article/fall-in-texas-complete-guide", "/article/hill-country-fall-colors", "/article/best-texas-state-parks-for-fall-colors"],
  bandera: ["/article/hill-country-fall-colors", "/article/fall-in-texas-complete-guide"],
};
for (const [county, hrefs] of Object.entries(countyRequirements)) {
  if (!countyRegistry.includes(`\n  ${county}: [`)) fail(`missing canonical seasonal county link group for /county/${county}`);
  for (const href of hrefs) if (!countyRegistry.includes(`href: \"${href}\"`)) fail(`/county/${county}: missing ${href}`);
}
if (!countyComponent.includes("countySeasonalLinks(countySlug)")) fail("canonical county seasonal component is not reading the shared county registry");
if (!countyComponent.includes("Best times to visit {countyName}")) fail("canonical county seasonal heading must use visitor-facing copy");
if (countyComponent.includes("When to plan {countyName}")) fail("canonical county seasonal heading must not use awkward legacy planning copy");
if (!countyIdentity.includes("<CountySeasonalPlanning countySlug={slug} countyName={countyName} />")) fail("canonical county pages are not rendering the seasonal planning layer");
if (!countyLegacyLinks.includes("countySeasonalLinksBySlug, legacyCountyArticleSlugByCountySlug")) fail("legacy county articles are not sharing the canonical seasonal registry");
if (!newest.includes('import "./seasonal-county-links"')) fail("legacy seasonal county reciprocity compatibility file is not loaded");

if (!exploreIntents.includes('title: "Seasonal Texas"')) fail("Explore seasonal planning group missing");
if (!authority.includes("There is no statewide law that simply bans picking bluebonnets everywhere")) fail("bluebonnet law caveat missing from statewide authority content");
if (!intents.includes("Texas does not have a statewide law that simply says 'it is illegal to pick a bluebonnet.'")) fail("bluebonnet-law intent answer missing");
if (!authority.includes("Treat event dates as current information, not evergreen facts")) fail("Christmas current-date caveat missing");
if (!authority.includes("Use current foliage reports whenever they exist")) fail("fall current-report caveat missing");
if (!authority.includes("private ranch country") || !authority.includes("never assume a roadside flower patch creates public access")) fail("bluebonnet private-property caveat missing");
if (!newest.includes("loadSeasonalIntentArticle") || !newest.includes("loadSeasonalAuthorityArticle")) fail("seasonal articles are not wired through lazy evergreen loaders");
if (!authorityLazy.includes('await import("./seasonal-authority-articles")')) fail("seasonal authority full bodies are not dynamically imported");
if (!intentLazy.includes('await import("./seasonal-intent-articles")')) fail("seasonal intent full bodies are not dynamically imported");

if (!process.exitCode) console.log("Seasonal authority guardrail passed: 20 canonical pages, 1 retired redirect, county/destination reciprocity, Explore discovery, safety/currentness caveats and lazy loading verified.");
