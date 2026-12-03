import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (path) => readFileSync(path, "utf8");
const head = read("src/routes/destination.$slug.tsx");
const resolver = read("src/data/destination-query-runtime.ts");
const fallback = read("src/data/davis-hill-authority-fallback.ts");
const guide = read("src/components/editorial/DavisHillAuthority.tsx");
const liveVerifier = read("scripts/ci/verify-changed-production-pages.mjs");
const indexed = read("src/routes/sitemap[.]xml.ts");
const curation = read("src/data/destination-curation-batch12.ts");
const map = read("src/data/state-park-hero-map.ts");
const availability = read("src/data/destination-availability.ts");
const parksHub = read("src/routes/explore.$category.lazy.tsx");
const redirect = read("src/routes/state-park.$slug.tsx");
const required = (text, needle) => assert.ok(text.includes(needle), "Davis Hill authority missing: " + needle);

required(head, 'createFileRoute("/destination/$slug")');
required(head, 'destination.slug === "davis-hill-state-park"');
required(head, 'const indexable = audit.readyForIndexing && (isPrimaryTripPlannerDestination(destination) || isHistoricalMuseumReference || isEditoriallyIndexablePreopeningDestination(destination));');
required(head, 'import("@/components/editorial/DavisHillAuthority")');
required(head, 'scripts: isDavisHill ? [] :');
required(head, "Davis Hill State Natural Area in Liberty County is not open for ordinary visits.");
required(guide, "publicAccess: false");
required(guide, '"@type": "ImageObject"');
required(guide, 'creator: { "@type": "Person", name: "William L. Farr" }');
required(resolver, 'slug === "davis-hill-state-park"');
required(fallback, 'brandId:"texasdefined"');
required(fallback, 'https://upload.wikimedia.org/wikipedia/commons/d/d1/Trinity_River_National_Wildlife_Refuge%2C_Page_Unit%2C_Bottomland_Hardwood_Forest.jpg');
required(curation, 'https://upload.wikimedia.org/wikipedia/commons/d/d1/Trinity_River_National_Wildlife_Refuge%2C_Page_Unit%2C_Bottomland_Hardwood_Forest.jpg');
const landscape = read("public/images/state-parks/davis-hill-conservation-landscape.svg");
const geology = read("public/images/state-parks/davis-hill-salt-dome-concept.svg");
required(landscape, '<svg xmlns="http://www.w3.org/2000/svg"');
required(geology, '<svg xmlns="http://www.w3.org/2000/svg"');
required(guide, '<img');
required(guide, 'const DAVIS_HILL_PHOTO_PROXY = "/media/remote?url=" + encodeURIComponent(DAVIS_HILL_PHOTO_ORIGINAL);');
required(guide, 'src={DAVIS_HILL_PHOTO_PROXY}');
for (const marker of [
  "if (davisHillPages.includes(path))",
  "const heroProxy = '/media/remote?url=' + encodeURIComponent(heroUrl);",
  "[origin, 'https://texasdefined-site.freddy-coppola.workers.dev']",
  "photoBytes[0] !== 0xff || photoBytes[1] !== 0xd8",
  "photoBytes.length < 10000",
  "!photoDigests[0].equals(photoDigests[1])",
  "Davis Hill photographic hero original bytes differ",
]) required(liveVerifier, marker);

required(guide, 'Trinity_River_National_Wildlife_Refuge%2C_Page_Unit%2C_Bottomland_Hardwood_Forest.jpg');
required(guide, "Trinity River National Wildlife Refuge");
required(guide, "CC BY 4.0");
required(guide, "not Davis Hill itself");
required(guide, 'loading="eager"');
required(guide, 'src="/images/state-parks/davis-hill-salt-dome-concept.svg"');
assert.ok(guide.indexOf('src={DAVIS_HILL_PHOTO_PROXY}') >= 0 && guide.indexOf('src={DAVIS_HILL_PHOTO_PROXY}') < guide.indexOf('src="/images/state-parks/davis-hill-salt-dome-concept.svg"'), "Licensed proxied photographic hero must precede the inline geology image");
assert.ok(!guide.includes('src="/images/state-parks/davis-hill-conservation-landscape.svg"'), "Old illustrated hero must not be rendered");
required(guide, '/images/state-parks/davis-hill-salt-dome-concept.svg');
required(head, '"battleship-texas", "davis-hill-state-park"');
required(head, "canonicalLink(texasDefinedBrand, canonicalPath)");
required(guide, "export default function DavisHillAuthorityPage()");
required(guide, "Public access: not open for ordinary visits");
required(guide, 'type="application/ld+json"');
required(guide, "citation: sources.map");
const reviewDate = guide.match(/<time dateTime="(\d{4}-\d{2}-\d{2})"/)?.[1];
assert.ok(reviewDate, "Missing Davis Hill review date");
const modifiedDate = guide.match(/dateModified: "(\d{4}-\d{2}-\d{2})"/)?.[1];
assert.ok(modifiedDate && modifiedDate <= reviewDate, "Modification date must not exceed genuine review date");
required(fallback, 'sourceCheckedAt:"' + reviewDate + '"');
required(curation.split("\n").find(line => line.startsWith('"davis-hill-state-park":')) ?? "", 'sourceCheckedAt:"' + reviewDate + '"');
required(guide, "Trinity River");
required(guide, "General James Davis");
required(guide, 'to="/county/liberty"');
required(guide, 'to="/destination/davis-mountains-state-park"');
for(const fragment of ["park-information/future-parks","2022/0324/agenda", "texas-state-parks-on-the-horizon", "20230502b"]) required(guide, fragment);
for(const fragment of ["DestinationVisitPlanner", "DestinationViatorBooking", "CityPassContextualCallout", "MapPreview", "<main>"]) {
  assert.ok(!guide.includes(fragment), "Davis Hill must not imply public access: " + fragment);
}
required(indexed, '{ path: "/destination/davis-hill-state-park", lastmod: "' + modifiedDate + '" }');
required(curation, 'nearestTown:"Tarkington Prairie"');
required(curation, 'county:"Liberty"');
required(curation, 'reservationUrl:undefined');
required(availability, '"davis-hill-state-park"');
required(parksHub, 'to="/destination/davis-hill-state-park"');
required(redirect, 'statusCode: 301');
assert.ok(!map.includes('"davis-hill-state-park"'), "Unverified photo still mapped as Davis Hill");

required(guide, "https://www.fws.gov/locations/trinity-river-national-wildlife-refuge");
required(guide, "is not a way into Davis Hill");
required(guide, 'to="/article/texas-trinity-river-guide"');
const county = read("src/components/content/CountyVisitorPlaces.tsx");
required(county, "countySlug === 'liberty'");
required(county, 'href="/destination/davis-hill-state-park"');
required(county, "Conservation reference — no public access");
const riverLinks = read("src/data/article-internal-links.ts");
required(riverLinks, '"texas-trinity-river-guide": [');
required(riverLinks, 'href: "/destination/davis-hill-state-park"');
const workflow = read(".github/workflows/davis-hill-source-refresh.yml");
required(workflow, "cron: '43 14 * * 2'");
required(workflow, "node scripts/data/monitor-davis-hill-sources.mjs");
required(workflow, "gh issue create");
required(read("scripts/data/monitor-davis-hill-sources.mjs"), "84 * 86400000");

// The global booking bootstrap must reject the closed property before and after hydration.
required(guide, 'data-stay-nearby-disabled="true"');
const browser = {
  URL,
  window: { location: { origin: "https://texasdefined.com", pathname: "/destination/davis-hill-state-park" }, addEventListener() {} },
  document: {
    readyState: "loading",
    querySelectorAll() { return []; },
    querySelector(selector) {
      return selector.startsWith("link") ? { getAttribute() { return browser.window.location.origin + browser.window.location.pathname; } } : null;
    },
  },
};
vm.runInNewContext(read("public/expedia-travel.js"), browser);
const stay = browser.window.TexasDefinedStayNearby;
assert.equal(stay.isIndexabilityEligible(), true, "Davis Hill remains indexable");
assert.equal(stay.isMonetizationEligible(), false, "Davis Hill must not mount a commercial lodging module before hydration");
browser.window.location.pathname += "/";
assert.equal(stay.isMonetizationEligible(), false, "Trailing slash cannot re-enable lodging");
browser.window.location.pathname = "/destination/lake-livingston-state-park";
assert.equal(stay.isMonetizationEligible(), true, "Operating park remains eligible");
console.log("Davis Hill canonical route, date, links, sources, accessibility, sitemap, and image safeguards validated.");
