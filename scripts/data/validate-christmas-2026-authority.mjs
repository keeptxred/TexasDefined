import fs from "node:fs";

const read = (path) => fs.readFileSync(path, "utf8");
const authority = read("src/data/major-event-expanded-authority-tranche57.server.ts");
const resolver = read("src/data/major-event-page.server.ts");
const registry = read("src/data/major-event-supplemental-registry.server.ts");
const links = read("src/data/fixtures/seasonal-authority-links.ts");
const legacy = read("src/data/major-event-expanded-authority-tranche35.server.ts");
const media = read("src/data/major-event-schema-enrichment-batch31.server.ts");
const issues = [];
const santaStart = authority.indexOf('slug: "santas-wonderland-college-station"');
const santaEnd = santaStart < 0 ? -1 : authority.indexOf('slug: "houston-zoo-lights"', santaStart);
const santaRecord = santaStart < 0 || santaEnd < 0 ? '' : authority.slice(santaStart, santaEnd);
// Repeated object keys silently overwrite operator-confirmed visitor guidance.
if ((santaRecord.match(/\bdateNote:/g) ?? []).length !== 1) {
  issues.push("Santa's Wonderland must have exactly one authoritative dateNote");
}
if (!santaRecord.includes('November 13, 2026–January 3, 2027') ||
    !santaRecord.includes('18898 Highway 6')) {
  issues.push("Santa's Wonderland date/entrance details must remain first-party grounded");
}

const santaTitle = santaRecord.match(/seoTitle: "([^"]+)"/)?.[1];
if (santaTitle !== "Santa's Wonderland 2026–27: Tickets & Hours" ||
    (santaTitle + " | Texas Defined").length > 68 || /[:,&]$/.test(santaTitle) ||
    !santaRecord.includes('name: "Santa\'s Wonderland Christmas Experience 2026–27"')) {
  issues.push("Santa's Wonderland must preserve the full visitor-facing name and complete concise search title");
}

const zooStart = authority.indexOf('slug: "houston-zoo-lights"');
const zooEnd = authority.indexOf('slug: "moody-gardens-ice-land"', zooStart);
const zoo = authority.slice(zooStart, zooEnd);
for (const marker of ["December 14–17 appreciation events are past dates", "Santa’s Workshop was listed only through December 23", "December 25 Christmas Night Package", "usual final-entry time does not establish the cutoff", "https://ticket.houstonzoo.org/zoolights"]) {
  if (!zoo.includes(marker)) issues.push("Zoo Lights late-season exception missing: " + marker);
}
for (const marker of ["December 24 as 4–11 p.m.", "December 25 as 4 p.m.–midnight", "January 3 as 3–11 p.m.", "$42.20 adult", "$37.20 child", "$33.20 adult", "$28.20 child", "December 27 at 11:59 p.m.", "60 consecutive minutes", "within 48 hours", "https://www.santas-wonderland.com/rain-policy"]) {
  if (!santaRecord.includes(marker)) issues.push("Santa’s Wonderland late-season fact missing: " + marker);
}
if (santaRecord.includes("online any-day prices were") || zoo.includes("can plan around the designated November 30 program")) issues.push("Past offer or sensory program presented as actionable");
const galaxyStart = authority.indexOf('slug: "galaxy-lights-space-center-houston"');
const galaxyEnd = authority.indexOf('slug: "concho-christmas-tour-of-lights"', galaxyStart);
const galaxy = galaxyStart < 0 || galaxyEnd < 0 ? "" : authority.slice(galaxyStart, galaxyEnd);
for (const marker of [
  "December 24 has daytime visiting hours only", "December 25 is closed",
  "December 31 has a shorter 6–8 p.m. event window",
  "usual 9 p.m. final entry does not establish the cutoff",
  "a scheduled session is not proof tickets remain",
  "separate evening ticket, not daytime general admission",
  "https://spacecenter.org/hours-of-operation/",
  "https://spacecenter.org/plan-your-visit-to-galaxy-lights-hours-parking-and-what-to-bring/",
  "https://spacecenter.org/visitor-information/",
]) {
  if (!galaxy.includes(marker)) issues.push("Galaxy Lights holiday exception missing: " + marker);
}
if (galaxy.includes("Last admission is at 9 p.m.;")) issues.push("Galaxy Lights must not promise ordinary cutoff for a shortened session");

const required = [
  "grapevine-christmas-capital-of-texas",
  "austin-trail-of-lights",
  "santas-wonderland-college-station",
  "houston-zoo-lights",
  "moody-gardens-ice-land",
  "holiday-at-the-dallas-arboretum",
  "galaxy-lights-space-center-houston",
  "concho-christmas-tour-of-lights",
  "main-street-bethlehem-burnet",
];
for (const slug of required) {
  if (!authority.includes(`slug: "${slug}"`)) issues.push(`Missing dedicated 2026 authority: ${slug}`);
  if (!registry.includes(`"${slug}"`)) issues.push(`Missing calendar/sitemap registration: ${slug}`);
  if (!links.includes(`"/event/${slug}"`)) issues.push(`Missing Christmas hub internal link: ${slug}`);
}
if (!legacy.includes('slug: "ford-holiday-river-parade"')) issues.push("Existing Ford River Parade authority must be preserved");
if (!links.includes('"/event/ford-holiday-river-parade"')) issues.push("Existing Ford River Parade missing Christmas hub link");
if (!resolver.includes('getExpandedMajorEventAuthorityTranche57Server(slug)')) issues.push("Christmas authority resolver not wired");
for (const [path,marker] of [
  ["src/routes/holiday.magical-winter-lights.lazy.tsx","2026–27 dates not yet verified"],
  ["src/routes/holiday.enchant-christmas-arlington.lazy.tsx","No 2026 Arlington/Dallas event announced"],
]) {
  const page = read(path);
  if (!page.includes(marker)) issues.push(`Unverified Texas event improperly represented: ${path}`);
  if (page.includes('startDate:') || page.includes('"@type": "Event"')) issues.push(`Unverified Texas event has scheduled schema: ${path}`);
}
for (const slug of ["magical-winter-lights", "enchant-christmas-arlington"]) {
  if (!links.includes(`"/holiday/${slug}"`)) issues.push(`Missing historic-status hub link: ${slug}`);
  if (registry.includes(`"${slug}"`)) issues.push(`Unverified 2026 event added to live calendar: ${slug}`);
}
for (const url of ["https://www.houstonzoo.org/events/zoolights/","https://austintrailoflights.org/event-faqs","https://www.moodygardens.com/holiday-season/ice-land","https://www.fbcburnet.org/main-street-bethlehem"]) {
  if (!authority.includes(url)) issues.push(`Missing organizer citation: ${url}`);
}
if (!authority.includes('startDate: "2026-12-04"') || !authority.includes('startDate: "2026-12-11"')) issues.push("Bethlehem two-weekend date windows missing");
if (!authority.includes("ChristmasAuthorityRecord")) issues.push("Christmas typed occurrence windows missing");
const at = media.indexOf('slug: "austin-trail-of-lights"');
const endAt = media.indexOf('    slug: ', at + 8);
const photo = at < 0 ? '' : media.slice(at, endAt < 0 ? undefined : endAt);
for (const marker of ['image: {', 'Austin_Trail_of_Lights_Zilker_Park.JPG', 'CC BY-SA 3.0', 'Photo: Klugheit', 'exactLocation: true', 'approvedForCommercialUse: true']) {
  if (!photo.includes(marker)) issues.push('Austin Trail of Lights verified historic photo rights missing: ' + marker);
}
if (issues.length) {
  console.error(issues.join("\n"));
  process.exitCode = 1;
} else console.log("Christmas 2026–27 authority coverage validated: 10 confirmed event pages, 2 evergreen status pages.");
