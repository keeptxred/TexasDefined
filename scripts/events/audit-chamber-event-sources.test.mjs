import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  loadCountyNames, validateRegistry, allowedByRobots, extractEventLeads, extractCalendarLinks, auditChamberSources as auditChamberSourcesRaw, createExtensionCourtesyFetch, fetchPublicCalendar,
} from "./audit-chamber-event-sources.mjs";

// Every mock audit uses a deterministic monotonic clock instead of real sleeping.
function auditChamberSources(options = {}) {
  let clock = 0;
  return auditChamberSourcesRaw({ ...options, extensionCourtesy: {
    nowMs: () => clock, wait: async ms => { clock += ms; },
  }});
}

const counties = loadCountyNames(readFileSync("src/data/texas-places.ts", "utf8"));
const registry = JSON.parse(readFileSync("ops/editorial/chamber-event-sources.json", "utf8"));
// Exact reviewed registry baseline; update once per accepted source batch.
const REVIEWED_SOURCE_COUNT = 397;
const REVIEWED_CALENDAR_COUNTIES = 207;
const REVIEWED_CALENDAR_GAPS = 254 - REVIEWED_CALENDAR_COUNTIES;

test("all 254 canonical county guides are present in the research roster", () => {
  assert.equal(counties.length, 254);
  assert.equal(new Set(counties.map(c => c.slug)).size, 254);
  for (const slug of ["gregg", "upshur", "angelina", "kimble", "jefferson", "rusk"])
    assert.ok(counties.some(c => c.slug === slug));
});

test("verified chamber source registry maps only real counties and requires O365", () => {
  assert.equal(validateRegistry(registry, counties), true);
  assert.throws(() => validateRegistry({
    ...registry, rules: { ...registry.rules, noGmail: false },
  }, counties), /O365-only/);
  assert.throws(() => validateRegistry({
    ...registry, sources: [...registry.sources, { ...registry.sources[0], id: "made-up", countySlugs: ["fake-county"] }],
  }, counties), /Unmatched county/);
  assert.throws(() => validateRegistry({
    ...registry, sources: [{ ...registry.sources[0], contactEmail: "someone@example.com" }],
  }, counties), /Do not commit/);
  assert.throws(() => validateRegistry({
    ...registry, sources: [{ ...registry.sources[0], calendarUrl: "http://127.0.0.1/admin" }],
  }, counties), /approved public HTTPS/);
});

test("owner-approved outreach scope fails closed when broadened or removed", () => {
  const scope = registry.rules.outreachScope;
  assert.equal(validateRegistry(registry, counties), true);
  for (const patch of [
    { allowed: [...scope.allowed, "independent-newspapers"] },
    { excluded: scope.excluded.filter(x => x !== "independent-newspapers") },
    { separateExplicitOwnerAuthorizationRequired: false },
    { firstPartyOrganizationRoleVerificationRequired: false },
    { unknownEligibility: "contact" },
    { declinesOptOutsAndFailedAddressSuppression: "ignore" },
    { newsReports: "contact newsroom" },
    { automatedSending: true },
  ]) assert.throws(() => validateRegistry({
    ...registry, rules: { ...registry.rules, outreachScope: { ...scope, ...patch } },
  }, counties), /Owner-approved outreach scope/);
  assert.throws(() => validateRegistry({
    ...registry, rules: { ...registry.rules, outreachScope: undefined },
  }, counties), /Owner-approved outreach scope/);
});

test("Chronicle publisher exclusion rejects named, hosted and syndicated leads", () => {
  const block = registry.rules.excludedPublishers[0];
  for (const patch of [
    { domains: ["doublemountainchronicle.com"] },
    { includeSyndicationAndDerivatives: false },
    { policy: "research-only" },
  ]) assert.throws(() => validateRegistry({
    ...registry, rules: { ...registry.rules, excludedPublishers: [{ ...block, ...patch }] },
  }, counties), /Owner-ordered publisher exclusion/);
  for (const patch of [
    { organization: "Double Mountain Chronicle" },
    { organization: "The Newspaper Office, LLC" },
    { calendarUrl: "https://www.doublemountainchronicle.com/events" },
    { contactPageUrl: "https://dmchronicle.com/contact" },
  ]) assert.throws(() => validateRegistry({
    ...registry, sources: [{ ...registry.sources[0], ...patch }],
  }, counties), /Owner-excluded publisher/);
  assert.deepEqual(extractEventLeads('<a href="https://www.doublemountainchronicle.com/festival">Christmas Festival</a><a href="https://example.org/reprint">Double Mountain Chronicle Festival</a>', "https://example.org/calendar"), []);
  assert.equal(extractEventLeads('<a href="/festival">Double Mountain Festival</a>', "https://example.org/calendar").length, 1);
});

test("robot restriction takes precedence over calendar discoverability", () => {
  assert.equal(allowedByRobots("User-agent: *\nDisallow: /calendar", "/calendar/2026"), false);
  assert.equal(allowedByRobots("User-agent: *\nDisallow: /private", "/calendar"), true);
  assert.equal(allowedByRobots("User-agent: *\nDisallow: /", "/"), false);
});

test("robots rules select the research agent, not unrelated Google or GPT bans", () => {
  const text = "User-agent: Googlebot\nDisallow: /\nUser-agent: GPTBot\nDisallow: /\nUser-agent: *\nDisallow: /private\nAllow: /";
  assert.equal(allowedByRobots(text, "/events"), true);
  assert.equal(allowedByRobots(text, "/private"), false);
  const own = "User-agent: *\nDisallow: /\nUser-agent: TexasDefined-Events-Research\nDisallow: /internal\nAllow: /events";
  assert.equal(allowedByRobots(own, "/events"), true);
  assert.equal(allowedByRobots(own, "/internal"), false);
  const specific = "User-agent: *\nDisallow: /events\nAllow: /events/public\nDisallow: /private/*";
  assert.equal(allowedByRobots(specific, "/events/private"), false);
  assert.equal(allowedByRobots(specific, "/events/public/festival"), true);
  assert.equal(allowedByRobots(specific, "/private/press"), false);
  const suffix = "User-agent: *\nDisallow: /feed$";
  assert.equal(allowedByRobots(suffix, "/feed"), false);
  assert.equal(allowedByRobots(suffix, "/feed/events"), true);
});

test("event calendar leads are unverified and never publishable", () => {
  const html = '<script type="application/ld+json">' +
    '{"@graph":[{"@type":"Event","name":"Downtown Holiday Festival","startDate":"2027-11-14","url":"https://example.org/events/festival"}]}' +
    '</script><a href="/festival">Annual Blueberry Festival</a>';
  const leads = extractEventLeads(html, "https://example.org/calendar");
  assert.equal(leads.length, 2);
  assert.equal(leads[0].dateShownByDiscoverySource, "2027-11-14");
  assert.equal(leads[0].organizerVerified, false);
  assert.equal(leads[0].publishable, false);
  assert.ok(leads.every(x => x.sourceUrl.startsWith("https://")));
  assert.deepEqual(extractEventLeads('<a href="javascript:alert(1)">Christmas Parade</a>',
    "https://example.org/calendar"), []);
});

test("offline audit enumerates every uncovered county without network, email or publication", async () => {
  const report = await auditChamberSources({
    offline: true, now: new Date("2026-11-22T12:00:00Z"),
    fetchImpl: () => { throw new Error("Offline audit must not make a request"); },
  });
  assert.equal(report.countiesTotal, 254);
  assert.equal(report.countiesWithRegisteredSources, new Set(registry.sources.flatMap(source => source.countySlugs)).size);
  assert.equal(report.countiesMissingSources, 254 - report.countiesWithRegisteredSources);
  assert.equal(report.countiesWithRegisteredSources + report.countiesMissingSources, 254);
  assert.equal(report.sourceCount, registry.sources.length);
  assert.equal(report.eventSpecificSourceCount, registry.sources.filter(s => s.sourceKind === "event-specific").length);
  assert.equal(report.annualEventsListSourceCount, registry.sources.filter(s => s.sourceKind === "annual-events-list").length);
  assert.equal(report.countiesWithExplicitCalendarSources, new Set(registry.sources.filter(s => s.sourceKind === "public-calendar").flatMap(s => s.countySlugs)).size);
  assert.equal(report.countiesNeedingCalendarEvidence, 254 - report.countiesWithExplicitCalendarSources);
  assert.equal(report.candidateCount, 0);
  assert.equal(report.unservedCounties.length, report.countiesMissingSources);
  const mapped = new Set(registry.sources.flatMap(source => source.countySlugs));
  assert.ok(report.unservedCounties.every(county => !mapped.has(county.slug)));
  assert.ok(!report.unservedCounties.some(county => county.slug === "borden"));
  assert.ok(!report.unservedCounties.some(c => c.slug === "gregg"));
  assert.ok(!report.unservedCounties.some(c => c.slug === "comanche"));
  assert.ok(report.observations.every(x => x.state === "offline-validation" ||
    (x.sourceTrust === "quarantined" && x.state === "quarantined-source" && x.leads.length === 0)),
    "Offline validation cannot override a security quarantine or generate leads");
  assert.match(report.eventPublication, /^NO/);
});

test("new local and regional source cohorts retain their correct Texas county geography", () => {
  const roster = new Set(registry.sources.flatMap(source => source.countySlugs));
  const documented = [
    "gillespie", "mclennan", "taylor", "val-verde", "victoria", "johnson",
    "parker", "midland", "rockwall", "kaufman", "webb", "polk",
    "san-patricio", "kleberg", "wise", "wichita", "hidalgo",
    "hood", "hunt", "walker", "lavaca", "matagorda", "comal", "grayson", "guadalupe",
    "cass", "marion", "kendall", "navarro", "tom-green", "nolan", "maverick", "titus",
    "ward", "mcculloch", "lampasas", "llano", "medina", "jasper", "somervell",
    "freestone", "san-augustine", "milam", "panola",
    "gray", "hardin", "scurry", "dewitt", "runnels", "young", "howard",
    "hutchinson", "wilson", "wilbarger", "sutton", "pecos", "terry", "yoakum",
    "hamilton", "madison", "jackson", "liberty", "karnes", "frio", "leon",
    "houston", "limestone",
    "mason", "moore", "hale", "gaines", "hansford", "stephens", "reeves", "rains",
    "robertson", "refugio", "willacy", "wheeler", "starr", "zavala",
    "tyler", "newton",
    "crockett", "dallam", "hartley", "hardeman", "ochiltree", "red-river",
    "jim-wells", "haskell", "castro", "swisher", "floyd",
    "dickens", "crosby", "franklin", "mills", "throckmorton",
    "jones", "knox", "shackelford", "hall",
    "zapata", "lamb", "parmer", "morris", "live-oak", "coke", "crane",
    "oldham", "lee", "donley", "garza", "jeff-davis",
  ];
  assert.equal(roster.size, 254, "Every canonical Texas county needs at least one reviewed public event-source contact");
  assert.ok(registry.sources.length >= 313, "Do not lose the verified original 270 sources plus three official tourism calendars");
  const directCalendars = registry.sources.filter(source => source.sourceKind === "public-calendar");
  assert.ok(directCalendars.length >= 158, "Keep the reviewed official community calendar sources");
  for (const county of documented)
    assert.ok(roster.has(county), "Missing official event-source mapping for " + county);

  const denison = registry.sources.find(source => source.id === "denison-city-discover");
  assert.ok(denison);
  assert.deepEqual(denison.countySlugs, ["grayson"]);
  assert.match(denison.organization, /City of Denison/);
  const bayCity = registry.sources.find(source => source.id === "bay-city-matagorda-events");
  assert.ok(bayCity?.countySlugs.includes("matagorda"));
  const newton = registry.sources.find(source => source.id === "newton-county-chamber-county");
  assert.ok(newton, "Use a Texas county-hosted Newton Chamber contact, not the Georgia lookalike");
  assert.deepEqual(newton.countySlugs, ["newton"]);
  assert.match(newton.homeUrl, /^https:\/\/www\.co\.newton\.tx\.us\//);
  assert.ok(!registry.sources.some(source => /newtonchamber\.com/i.test(source.homeUrl)),
    "An out-of-state Newton Chamber may not be mapped to Texas");

});


test("festival-specific pages and annual guides are real leads, not complete county calendars", () => {
  const annual = registry.sources.find(s => s.id === "pittsburg-official-festivals");
  const parade = registry.sources.find(s => s.id === "san-saba-chamber-lighted-parade");
  assert.equal(annual?.sourceKind, "annual-events-list");
  assert.equal(parade?.sourceKind, "event-specific");
  const calendar = new Set(registry.sources.filter(s => s.sourceKind === "public-calendar").flatMap(s => s.countySlugs));
  assert.ok(calendar.has("camp"), "New independent City of Pittsburg current events source establishes Camp; old annual guide alone would not");
  assert.notEqual(parade?.sourceKind, "public-calendar", "A single lighted parade page is not a complete calendar, even after a separate verified full Chamber calendar for the county is added");
});


test("independent first-party tourism calendars supplement blocked Chamber sources without claiming press opt-ins", async () => {
  const expected = [
    ["destination-waco-community-calendar", "mclennan", "destinationwaco.org"],
    ["visit-fredericksburg-events", "gillespie", "visitfredericksburgtx.com"],
    ["visit-laredo-cvb-calendar", "webb", "visitlaredo.com"],
  ];
  for (const [id, county, domain] of expected) {
    const source = registry.sources.find(s => s.id === id);
    assert.ok(source, "Missing independent tourism organization source " + id);
    assert.equal(source.sourceKind, "public-calendar");
    assert.deepEqual(source.countySlugs, [county]);
    assert.ok(new URL(source.calendarUrl).hostname.endsWith(domain));
  }
  const report = await auditChamberSources({ offline: true });
  assert.ok(report.countiesWithExplicitCalendarSources >= 148);
  assert.equal(report.countiesMissingSources, 0);
  assert.equal(report.countiesWithRegisteredSources, 254);
  assert.equal(report.countiesWithExplicitCalendarSources + report.countiesNeedingCalendarEvidence, 254);
  assert.equal(report.eventSpecificSourceCount, registry.sources.filter(s => s.sourceKind === "event-specific").length);
  assert.equal(report.annualEventsListSourceCount, registry.sources.filter(s => s.sourceKind === "annual-events-list").length);
  assert.match(report.outreachStatus, /tracked privately/);
});

test("reject invented source-kind classifications rather than silently counting an event page as a calendar", () => {
  const altered = { ...registry, sources: [
    ...registry.sources.filter(s => s.id !== "shamrock-wheeler-st-patricks"),
    { ...registry.sources.find(s => s.id === "shamrock-wheeler-st-patricks"), sourceKind: "confirmed-press-opt-in" },
  ] };
  assert.throws(() => validateRegistry(altered, counties), /Unsupported source classification/);
});

test("new official local tourism/municipal fallbacks retain geography and honest annual-vs-calendar classification", () => {
  const expected = [
    ["city-gainesville-community-events", "cooke", "public-calendar"],
    ["visit-granbury-official-events", "hood", "public-calendar"],
    ["visit-new-braunfels-tourism-events", "comal", "public-calendar"],
    ["discover-bastrop-tourism-events", "bastrop", "public-calendar"],
    ["orange-city-cvb-festival-guide", "orange", "annual-events-list"],
    ["visit-mcallen-annual-festival-guide", "hidalgo", "annual-events-list"],
  ];
  for (const [id, county, kind] of expected) {
    const source = registry.sources.find(s => s.id === id);
    assert.ok(source, "Missing first-party research source " + id);
    assert.equal(source.sourceKind, kind);
    assert.deepEqual(source.countySlugs, [county]);
  }
  const pampa = registry.sources.find(s => s.id === "pampa-gray-chamber");
  assert.equal(pampa?.sourceKind, "public-calendar");
  assert.equal(pampa?.calendarUrl, "https://business.pampachamber.com/events");
  const allCalendarCounties = new Set(registry.sources.filter(s => s.sourceKind === "public-calendar").flatMap(s => s.countySlugs));
  assert.ok(allCalendarCounties.size >= 139);
  assert.ok(!registry.sources.filter(s=>s.sourceKind==="public-calendar").some(s=>s.id==="visit-mcallen-annual-festival-guide"), "Visit McAllen annual list is not a dated full community calendar");
});

test("dated community calendars are separate from Canadian annual-events brochure", () => {
  const calendarIDs = ["andrews-chamber","bee-county-chamber","port-lavaca-chamber",
    "discover-lockhart","brownsville-chamber","bowie-texas-chamber","clifton-chamber","columbus-chamber"];
  for (const id of calendarIDs) {
    const record = registry.sources.find(s=>s.id===id);
    assert.ok(record, "Missing public calendar " + id);
    assert.equal(record.sourceKind,"public-calendar");
  }
  const canadian=registry.sources.find(s=>s.id==="visit-canadian-hemphill");
  assert.equal(canadian?.sourceKind, "annual-events-list");
  const c = new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(!registry.sources.filter(s=>s.sourceKind==="public-calendar").some(s=>s.id==="visit-canadian-hemphill"), "Annual event brochure does not itself qualify as full community calendar");
  assert.ok(c.size >= 139, "Do not lose the classified calendar geography when adding new verified counties");
});

test("ten additional independently reviewed 2026 official community calendars keep correct counties", () => {
  const required={
    "burnet-chamber":"burnet","marion-jefferson-chamber":"marion",
    "boerne-kendall-chamber":"kendall","mt-pleasant-titus-chamber":"titus",
    "glen-rose-somervell-chamber":"somervell","graham-young-chamber":"young",
    "vernon-wilbarger-chamber":"wilbarger","plainview-hale-chamber":"hale",
    "seminole-gaines-chamber":"gaines","giddings-lee-chamber":"lee",
  };
  for(const [id,slug] of Object.entries(required)){
    const record=registry.sources.find(s=>s.id===id);
    assert.ok(record,"Missing verified official community calendar "+id);
    assert.equal(record.sourceKind,"public-calendar");
    assert.ok(record.countySlugs.includes(slug));
    assert.equal(new URL(record.calendarUrl).protocol,"https:");
  }
  const evidence=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(evidence.size>=139,"Never lose the 101 distinct documented county calendar sources");
});

test("2026 official community calendar source batch does not confuse annual brochures or contact-only sites",()=>{
 const official = {
 "eagle-pass-chamber":"maverick",
 "cuero-dewitt-chamber":"dewitt",
 "jackson-edna-chamber":"jackson",
 "snyder-scurry-chamber":"scurry",
 "liberty-trinity-valley-chamber":"liberty",
 "polk-county-chamber":"polk",
 "mason-county-chamber":"mason",
 "fort-stockton-pecos-chamber":"pecos",
 "visit-sugar-land-calendar":"fort-bend",
 "discover-denison-tourism-calendar":"grayson",
 "gotxk-leadership-texarkana-community-calendar":"bowie",
 "pecos-city-community-calendar":"reeves"
 };
 for(const [id,county] of Object.entries(official)){
  const item=registry.sources.find(s=>s.id===id);
  assert.ok(item,"Missing official source "+id);
  assert.equal(item.sourceKind,"public-calendar");
  assert.ok(item.countySlugs.includes(county));
 }
 for(const id of ["silsbee-hardin-chamber","visit-mcallen-annual-festival-guide"]){
  assert.equal(registry.sources.find(s=>s.id===id)?.sourceKind,"annual-events-list");
 }
 assert.equal(registry.sources.find(s=>s.id==="raymondville-willacy-chamber")?.sourceKind,"contact-only");
 assert.equal(registry.sources.find(s=>s.id==="city-alvin-home-for-holidays-2026")?.sourceKind,"event-specific");
 const all = new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
 assert.ok(all.size>=139);
});

test("reconciled official local calendar classifications preserve geography, publisher roles and source count", async () => {
  const expected = {
    "delta-county-chamber-christmas-2026":["delta","public-calendar"],
    "shelby-chamber-christmas-parade":["shelby","public-calendar"],
    "plantersville-official-community-calendar":["grimes","public-calendar"],
    "visit-goliad-christmas":["goliad","public-calendar"],
    "visit-seguin-city":["guadalupe","public-calendar"],
    "sweetwater-nolan-chamber":["nolan","public-calendar"],
    "del-rio-chamber":["val-verde","public-calendar"],
    "hearne-robertson-chamber":["robertson","public-calendar"],
    "portland-san-patricio-chamber":["san-patricio","public-calendar"],
    "visit-kingsville-kleberg":["kleberg","public-calendar"],
    "dumas-moore-chamber":["moore","public-calendar"],
    "zapata-community-events":["zapata","public-calendar"],
    "denver-city-yoakum-chamber":["yoakum","public-calendar"],
    "bonham-fannin-chamber":["fannin","public-calendar"],
    "cleburne-chamber":["johnson","public-calendar"],
    "goldthwaite-mills-chamber":["mills","public-calendar"],
    "gainesville-christmas-parade":["cooke","event-specific"],
    "poteet-city-christmas-2026":["atascosa","contact-only"],
    "crosbyton-chamber":["crosby","contact-only"],
    "oldham-vega-chamber":["oldham","public-calendar"],
  };
  for (const [id,[county,kind]] of Object.entries(expected)) {
    const src=registry.sources.find(x=>x.id===id);
    assert.ok(src,"Official source is missing "+id);
    assert.ok(src.countySlugs.includes(county),"Wrong Texas county for "+id);
    assert.equal(src.sourceKind,kind);
    assert.equal(new URL(src.calendarUrl).protocol,"https:");
  }
  assert.ok(registry.sources.length >= 284, "Do not lose the reconciled primary-source baseline when discovering new sources");
  const audit = await auditChamberSources({offline:true});
  assert.equal(audit.countiesWithRegisteredSources,254);
  assert.ok(audit.countiesWithExplicitCalendarSources >= 130);
  assert.equal(audit.countiesWithExplicitCalendarSources + audit.countiesNeedingCalendarEvidence,254);
  assert.ok(registry.sources.every(s=>!("contactEmail" in s)), "Public registry must not contain private O365 recipient data");
  assert.ok(!registry.sources.some(s=>s.id==="shelby-chamber-christmas-parade"&&s.calendarUrl.includes("shelbychamber.org")),
    "Do not confuse Texas Shelby County Chamber with Tennessee Shelby Chamber");
});

test("Brownwood, Marshall and Medina County official tourism calendars are additional original 2026 source organizations",()=>{
 const want=[
  ["visit-brownwood-community-calendar","brown","visitbrownwood.com"],
  ["visit-marshall-current-event-directory","harrison","visitmarshalltexas.com"],
  ["go-medina-county-upcoming-community-events","medina","gomedinacounty.com"]
 ];
 for(const [id,county,domain]of want){
  const record=registry.sources.find(x=>x.id===id);
  assert.ok(record,"Missing first party community calendar "+id);
  assert.equal(record.sourceKind,"public-calendar");
  assert.deepEqual(record.countySlugs,[county]);
  assert.ok(new URL(record.calendarUrl).hostname.endsWith(domain));
 }
 const reportCount=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
 assert.ok(reportCount.size>=139);
 assert.ok(registry.sources.length >= 287, "Source count may only grow after new official source research");
});

test("Jack, Cherokee and Gonzales official 2026 events calendars keep appropriate organization and county",()=>{
 const expected=[
  ["jacksboro-chamber-community-calendar","jack","jacksborochamber.com"],
  ["jacksonville-chamber-community-events","cherokee","business.jacksonvilletexas.com"],
  ["city-gonzales-community-venue-calendar","gonzales","www.gonzales.texas.gov"]
 ];
 for(const [id,county,host]of expected){
  const row=registry.sources.find(x=>x.id===id);
  assert.ok(row,"Missing first-party community calendar "+id);
  assert.deepEqual(row.countySlugs,[county]);
  assert.equal(row.sourceKind,"public-calendar");
  assert.equal(new URL(row.calendarUrl).hostname,host);
 }
 assert.ok(registry.sources.length >= 290);
 assert.ok(new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs)).size>=139);
});

test("Odessa visitor bureau calendar is distinct from inaccessible Chamber member feed",()=>{
 const chamber=registry.sources.find(s=>s.id==="odessa-ector-chamber");
 const visitor=registry.sources.find(s=>s.id==="discover-odessa-tourism-calendar");
 assert.ok(chamber&&visitor);
 assert.equal(chamber.sourceKind,"annual-events-list");
 assert.equal(visitor.sourceKind,"public-calendar");
 assert.deepEqual(visitor.countySlugs,["ector"]);
 assert.equal(visitor.calendarUrl,"https://discoverodessa.org/events/month/");
 assert.ok(!visitor.calendarUrl.includes("cca.odessachamber.com"));
 assert.ok(new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs)).size>=137);
});

test("El Campo and Friona public 2026 community event calendar sources remain county-qualified",()=>{
 const elCampo=registry.sources.find(s=>s.id==="el-campo-chamber-community-calendar");
 const friona=registry.sources.find(s=>s.id==="friona-parmer-chamber");
 assert.ok(elCampo&&friona);
 assert.equal(elCampo.sourceKind,"public-calendar");
 assert.equal(friona.sourceKind,"public-calendar");
 assert.deepEqual(elCampo.countySlugs,["wharton"]);
 assert.deepEqual(friona.countySlugs,["parmer"]);
 assert.equal(elCampo.calendarUrl,"https://www.elcampochamber.com/events");
 assert.equal(friona.calendarUrl,"https://www.friona-chamber.com/new-events-2");
 assert.ok(registry.sources.length>=292, "Keep the verified county source baseline while expanding sources");
 const counties=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
 assert.ok(counties.size>=139);
});

test("Eastland and La Grange dated official community calendars are distinct from empty local event submission desks", () => {
  const current = [
    ["eastland-chamber","eastland","business.eastlandchamber.com"],
    ["la-grange-fayette-chamber","fayette","business.lagrangetx.org"],
  ];
  for (const [id,county,host] of current) {
    const source=registry.sources.find(s=>s.id===id);
    assert.ok(source,"Missing verified official calendar "+id);
    assert.ok(source.countySlugs.includes(county));
    assert.equal(source.sourceKind,"public-calendar");
    assert.equal(new URL(source.calendarUrl).hostname,host);
  }
  const researchDesks=["quanah-hardeman-chamber","haskell-city-calendar","refugio-county-chamber","littlefield-lamb-city-events"];
  for (const id of researchDesks) {
    const source=registry.sources.find(s=>s.id===id);
    assert.ok(source,"Missing public source "+id);
    assert.equal(source.sourceKind,"empty-calendar", "Blank date/submission page must stay monitored but not count as live festival calendar");
  }
  const officialCounties=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(officialCounties.size>=141,"Protect at least 141 distinct explicitly dated public calendars");
});

test("Unfilled event pages remain on the scheduled respectful discovery audit without inflating county calendar coverage", async () => {
  const emptyIds=["quanah-hardeman-chamber","haskell-city-calendar","refugio-county-chamber","littlefield-lamb-city-events"];
  const allCalendars=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  for(const id of emptyIds){
    const row=registry.sources.find(s=>s.id===id);
    assert.ok(row);
    assert.equal(row.sourceKind,"empty-calendar");
  }
  assert.ok(allCalendars.has("hardeman"),"Current municipal Quanah community calendar is independently sourced; Chamber-only submission page remains empty");
  assert.ok(!allCalendars.has("haskell"));
  assert.ok(allCalendars.has("refugio"),"The separately verified 2026–27 Refugio County Fair Association original calendar qualifies fair events; the Refugio Chamber empty-event page stays empty");
  assert.equal(registry.sources.find(s=>s.id==="refugio-county-chamber")?.sourceKind,"empty-calendar");
  assert.ok(!allCalendars.has("lamb"));
  const seenDue=new Set();
  const fetched=[];
  const fetchStub=async (url)=>{
    const href=String(url);
    fetched.push(href);
    if(href.endsWith("/robots.txt"))return {status:404,ok:false,url:href,
      headers:{get:()=>null},text:async()=>""};
    return {status:200,ok:true,url:href,
      headers:{get:()=> "text/html"},
      text:async()=>'<a href="/events/test">Hometown Christmas Parade</a>'};
  };
  for(let day=22;day<=28;day++){
    const report=await auditChamberSources({
      offline:false,now:new Date("2026-11-"+String(day)+"T12:00:00Z"),fetchImpl:fetchStub,
    });
    assert.equal(report.emptyCalendarSourceCount,registry.sources.filter(s => s.sourceKind === "empty-calendar").length);
    assert.equal(report.countiesWithExplicitCalendarSources,
      new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs)).size);
    assert.match(report.eventPublication,/^NO/);
    for(const obs of report.observations.filter(o=>emptyIds.includes(o.sourceId))){
      if(obs.state==="reachable-discovery-only"){
        seenDue.add(obs.sourceId);
        assert.ok(obs.leads.every(lead=>lead.publishable===false&&lead.organizerVerified===false));
      }
    }
  }
  assert.deepEqual([...seenDue].sort(),emptyIds.slice().sort(),
    "Every empty event calendar should be reconsidered by the seven-day source-audit cycle");
  assert.ok(fetched.some(url=>url.includes("quanahchamber.com/community-events")),
    "Submitting an event later must not require a manual switch to re-enable discovery");
});

test("Current community calendars and empty civic inboxes are different evidence tiers, never press subscribers", async () => {
  const calendar = [
    ["hillsboro-chamber-community-calendar","hill","business.hillsborochamber.org"],
    ["visit-longview-texas-community-events","gregg","www.visitlongviewtexas.com"],
    ["downtown-san-angelo-mainstreet-events","tom-green","www.downtownsanangelo.com"],
  ];
  const empty = [
    ["hopkins-county-chamber-calendar","hopkins","hopkinschamber.org"],
    ["city-sulphur-springs-tourism-community-calendar","hopkins","www.visitsulphurspringstx.org"],
    ["gilmer-area-chamber-public-event-calendar","upshur","www.gilmerareachamber.com"],
    ["city-huntsville-wynne-home-tourism-calendar","walker","www.huntsvilletx.gov"],
  ];
  for (const [id,county,host] of calendar) {
    const s=registry.sources.find(x=>x.id===id);
    assert.ok(s,"Missing current first-party public calendar "+id);
    assert.equal(s.sourceKind,"public-calendar");
    assert.ok(s.countySlugs.includes(county));
    assert.equal(new URL(s.calendarUrl).hostname,host);
  }
  for(const [id,county,host] of empty){
    const s=registry.sources.find(x=>x.id===id);
    assert.ok(s,"Missing monitored organizer calendar "+id);
    assert.equal(s.sourceKind,"empty-calendar");
    assert.ok(s.countySlugs.includes(county));
    assert.equal(new URL(s.calendarUrl).hostname,host);
  }
  for(const id of ["huntsville-main-street-christmas-fair-2026","huntsville-city-christmas-movie-park-2026"]){
    const s=registry.sources.find(x=>x.id===id);
    assert.ok(s);
    assert.equal(s.sourceKind,"event-specific");
    assert.deepEqual(s.countySlugs,["walker"]);
  }
  const sourceCalendarCounties=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(sourceCalendarCounties.size>=151);
  assert.ok(sourceCalendarCounties.has("walker"),"Separate original 2026 Chamber dated signature events qualify an active Chamber calendar; the two City holiday notices remain event-specific");
  assert.equal(registry.sources.find(s=>s.id==="city-huntsville-wynne-home-tourism-calendar")?.sourceKind,"empty-calendar");
  assert.ok(sourceCalendarCounties.has("hopkins"),"Independently verified Hopkins County Museum events calendar qualifies even while the Chamber submission form is empty");
  assert.equal(registry.sources.find(s=>s.id==="hopkins-county-chamber-calendar")?.sourceKind,"empty-calendar",
    "The empty Hopkins Chamber calendar itself must never be promoted merely because a different local organizer publishes dates");
  const report=await auditChamberSources({offline:true});
  assert.equal(report.countiesMissingSources,0);
  assert.equal(report.countiesNeedingCalendarEvidence,254-report.countiesWithExplicitCalendarSources);
  assert.equal(report.emptyCalendarSourceCount,registry.sources.filter(s=>s.sourceKind==="empty-calendar").length);
  assert.match(report.eventPublication,/^NO/);
});

test("Rural official 2026 calendar sources are active and distinct from annual Hemphill brochure", () => {
  const current = [
    ["san-saba-chamber-community-event-calendar","san-saba","www.sansabachamber.com"],
    ["san-saba-city-community-calendar","san-saba","sansabatexas.com"],
    ["canton-main-street-events-calendar","van-zandt","www.cantonmainstreet.org"],
    ["uvalde-chamber-community-events","uvalde","chamber.uvalde.org"],
    ["mineral-wells-chamber-calendar","palo-pinto","business.mineralwellstx.com"],
  ];
  for(const [id,county,host]of current){
    const s=registry.sources.find(x=>x.id===id);
    assert.ok(s,"Missing current official community calendar "+id);
    assert.equal(s.sourceKind,"public-calendar");
    assert.deepEqual(s.countySlugs,[county]);
    assert.equal(new URL(s.calendarUrl).hostname,host);
  }
  const sabine = registry.sources.find(s=>s.id==="city-hemphill-community-annual-festival-guide");
  assert.ok(sabine);
  assert.deepEqual(sabine.countySlugs,["sabine"]);
  assert.equal(sabine.sourceKind,"annual-events-list",
    "A monthly general annual guide with no date-qualified current editions cannot certify a live calendar");
  const full=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(full.size>=148);
  assert.ok(full.has("sabine"),"Sabine now has independently published city and Chamber public event-calendar desks; annual overview alone does not suffice");
});

test("City and original event publisher calendars recover Midland, Matagorda and Hopkins while preserving empty Jasper dates",async()=>{
  const active=[
    ["city-midland-community-events-calendar","midland","www.midlandtexas.gov"],
    ["city-bay-city-community-calendar","matagorda","www.baycitytx.gov"],
    ["sulphur-springs-downtown-business-alliance-calendar","hopkins","ssdba.org"],
    ["hopkins-heritage-park-holiday","hopkins","hopkinsmuseum.org"],
  ];
  for(const [id,county,host]of active){
    const s=registry.sources.find(x=>x.id===id);
    assert.ok(s,"Missing first-party full community calendar "+id);
    assert.equal(s.sourceKind,"public-calendar");
    assert.ok(s.countySlugs.includes(county));
    assert.equal(new URL(s.calendarUrl).hostname,host);
  }
  const jasper=registry.sources.find(s=>s.id==="city-jasper-texas-calendar-monitor");
  assert.equal(jasper?.sourceKind,"empty-calendar");
  assert.deepEqual(jasper?.countySlugs,["jasper"]);
  const individual=["city-jasper-christmas-in-park-2026","decatur-chamber-tree-lighting-2026","decatur-chamber-parade-of-lights-2026"];
  for(const id of individual)assert.equal(registry.sources.find(s=>s.id===id)?.sourceKind,"event-specific");
  const reviewed=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(reviewed.size>=151, "Never lose 151 official public-calendar counties");
  assert.ok(reviewed.has("jasper"),"Jasper now has independently reviewed Chamber community calendar; the separate city event remains only event-specific");
  assert.ok(reviewed.has("wise"),"Decatur Chamber independently lists its Community Events Calendar; the two 2026 holiday event pages are separate organizer date evidence");
  const report=await auditChamberSources({offline:true});
  assert.equal(report.countiesTotal,254);
  assert.equal(report.countiesMissingSources,0);
  assert.equal(report.countiesWithExplicitCalendarSources,reviewed.size);
  assert.equal(report.countiesNeedingCalendarEvidence,254-reviewed.size);
  assert.equal(report.sourceCount,registry.sources.length);
  assert.equal(report.emptyCalendarSourceCount,registry.sources.filter(s=>s.sourceKind==="empty-calendar").length);
  assert.match(report.eventPublication,/^NO/);
});

test("contact desks are not automatically counted as full community calendars", async () => {
  const contactOnly=[
    "gladewater-chamber","marshall-chamber","rusk-chamber","wharton-chamber",
    "city-quitaque","linden-cass-chamber",
    "ballinger-runnels-chamber","falfurrias-brooks-city",
  ];
  for (const id of contactOnly){
    assert.equal(registry.sources.find(s=>s.id===id)?.sourceKind,"contact-only",
      "Do not inflate calendar county coverage from a Chamber or city homepage: "+id);
  }
  const empty=registry.sources.find(s=>s.id==="brownfield-terry-chamber");
  assert.ok(empty);
  assert.equal(empty.sourceKind,"empty-calendar",
    "The visible Google Calendar iframe needs current season date verification");
  assert.equal(empty.calendarUrl,"https://brownfieldchamber.com/events/");
  assert.equal(registry.sources.find(s=>s.id==="hondo-medina-chamber")?.sourceKind,"empty-calendar");
  assert.equal(registry.sources.find(s=>s.id==="bay-city-matagorda-events")?.sourceKind,"annual-events-list");
  for(const id of ["visit-alpine-christmas-program"])
    assert.equal(registry.sources.find(s=>s.id===id)?.sourceKind,"event-specific");
  const r=await auditChamberSources({offline:true});
  assert.equal(r.sourceCount,registry.sources.length);
  assert.equal(r.contactOnlySourceCount,registry.sources.filter(s=>s.sourceKind==="contact-only").length);
  assert.equal(r.unclassifiedSourceCount,registry.sources.filter(s=>!s.sourceKind).length);
  assert.ok(r.unclassifiedSourceCount<=20,"Finish original source role review without new unclassified backlog");
  assert.equal(r.countiesWithRegisteredSources,254);
  assert.equal(r.countiesMissingSources,0);
});

test("first-party Longview events and original Gilmer Yulefest preserve correct Texas county",()=>{
  const sources=[
    ["city-longview-texas-community-calendar","gregg","public-calendar","www.longviewtexas.gov"],
    ["east-texas-yamboree-association-yulefest-2026","upshur","event-specific","yamboree.com"],
    ["city-gatesville-texas-community-events","coryell","annual-events-list","www.gatesvilletx.com"],
  ];
  for(const [id,county,kind,hostname] of sources){
    const source=registry.sources.find(s=>s.id===id);
    assert.ok(source,"Missing reviewed primary organizer source "+id);
    assert.deepEqual(source.countySlugs,[county]);
    assert.equal(source.sourceKind,kind);
    assert.equal(new URL(source.calendarUrl).hostname,hostname);
  }
  const calendarCounties=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(calendarCounties.has("gregg"));
  assert.ok(calendarCounties.has("upshur"),"Separate full original 89th Yamboree 2026 scheduled fair activities qualify Upshur; Yulefest remains one event-specific announcement");
  assert.ok(calendarCounties.has("coryell"),"Coryell now has a separate dated Copperas Cove Chamber calendar; Gatesville city overview remains annual-only");
});

test("six formerly blocked official calendars are explicitly reviewed and unclassified source backlog is zero", async () => {
  const formerlyUnclassified = [
    "fredericksburg-chamber", "greater-waco-chamber", "laredo-chamber",
    "mcallen-hidalgo-chamber", "new-braunfels-chamber", "reeves-county-visitor-events",
  ];
  assert.deepEqual(registry.sources.filter(s => !s.sourceKind).map(s => s.id), []);
  for (const id of formerlyUnclassified)
    assert.equal(registry.sources.find(s => s.id === id)?.sourceKind, "public-calendar", "Research source classification " + id);
  const direct = [
    ["gainesville-cooke-chamber", "cooke", "business.gainesvillecofc.com"],
    ["midland-chamber", "midland", "business.midlandtxchamber.com"],
    ["granbury-chamber", "hood", "business.granburychamber.com"],
    ["san-angelo-chamber", "tom-green", "members.sanangelo.org"],
  ];
  for (const [id, county, host] of direct) {
    const s = registry.sources.find(x => x.id === id);
    assert.ok(s);
    assert.equal(s.sourceKind, "public-calendar");
    assert.deepEqual(s.countySlugs, [county]);
    assert.equal(new URL(s.calendarUrl).hostname, host);
  }
  for (const id of ["brownwood-area-chamber", "spearman-hansford-city"])
    assert.equal(registry.sources.find(s => s.id === id)?.sourceKind, "empty-calendar");
  for (const id of ["main-street-texarkana-2026", "denison-city-discover", "seymour-chamber"])
    assert.equal(registry.sources.find(s => s.id === id)?.sourceKind, "annual-events-list");
  const report = await auditChamberSources({ offline: true });
  assert.equal(report.sourceCount, registry.sources.length);
  assert.ok(report.sourceCount >= 345,"All 345 reviewed public-source desks must be retained");
  assert.equal(report.countiesWithRegisteredSources, 254);
  assert.ok(report.countiesWithExplicitCalendarSources >= 165,"No loss of 165 independently identified public-calendar counties");
  assert.ok(report.countiesNeedingCalendarEvidence <= 89,"No reintroduction of a previously closed full-calendar county gap");
  assert.equal(report.unclassifiedSourceCount, 0);
  assert.equal(report.eventPublication.startsWith("NO"), true);
});

test("Archer City and Canadian provide actual public event calendars distinct from earlier contact and annual brochures", () => {
  for (const [id, county, calendar] of [
    ["archer-city-visitor-center", "archer", "https://visitarchercity.com/events/"],
    ["canadian-hemphill-community-calendar", "hemphill", "https://www.canadiantx.com/calendar"],
  ]) {
    const source = registry.sources.find(s => s.id === id);
    assert.ok(source, "Missing first-party public calendar " + id);
    assert.equal(source.sourceKind, "public-calendar");
    assert.deepEqual(source.countySlugs, [county]);
    assert.equal(source.calendarUrl, calendar);
  }
  assert.equal(registry.sources.find(s=>s.id==="visit-canadian-hemphill")?.sourceKind, "annual-events-list",
    "A separate Canadian annual-events page must stay distinct from the active chamber calendar");
  const coverage = new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(coverage.has("archer") && coverage.has("hemphill"));
  assert.ok(coverage.size >= 156, "Do not lose Archer or Hemphill while adding verified sources");
});

test("Coleman city has a distinct public calendar; rural undated city desks are monitored, not inflated", () => {
  const coleman = registry.sources.find(s => s.id === "city-coleman-community-calendar");
  assert.equal(coleman?.sourceKind, "public-calendar");
  assert.deepEqual(coleman.countySlugs, ["coleman"]);
  assert.equal(coleman.calendarUrl, "https://www.cityofcolemantx.us/calendar/index.html");
  assert.equal(registry.sources.find(s=>s.id==="coleman-county-chamber")?.sourceKind, "annual-events-list",
    "Old countywide annual dates stay historical until separately reconfirmed");
  for (const [id, county] of [
    ["city-ralls-community-calendar-monitor","crosby"],
    ["city-daingerfield-community-calendar-monitor","morris"],
    ["city-memphis-community-calendar-monitor","hall"],
  ]) {
    const s = registry.sources.find(v=>v.id===id);
    assert.ok(s, "Missing public city source "+id);
    assert.deepEqual(s.countySlugs,[county]);
    assert.equal(s.sourceKind,"empty-calendar","A city events heading or council session is not a dated tourism-festival calendar");
  }
  const covered = new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(covered.has("coleman"));
  assert.equal(covered.has("crosby"),false,"Crosby original local program dates still unverified");
   assert.equal(covered.has("morris"),true,"Independent TPWD original state park calendar supplies genuine date-specific Morris community VISITOR ranger programs; distinct City/Chamber festival calendar still missing");
  assert.equal(covered.has("hall"),true,"The independently verified Memphis Chamber current 2026 events qualify Hall, though the separate City calendar remains empty");
});

test("Live Oak government and Jasper Chamber host distinct community calendars while four undated desks stay uncounted", () => {
  for(const [id,county,host] of [
    ["live-oak-county-community-calendar","live-oak","www.co.live-oak.tx.us"],
    ["jasper-lake-sam-rayburn-chamber","jasper","www.jasperchamber.com"],
  ]) {
    const s=registry.sources.find(x=>x.id===id);
    assert.ok(s);
    assert.equal(s.sourceKind,"public-calendar");
    assert.deepEqual(s.countySlugs,[county]);
    assert.equal(new URL(s.calendarUrl).hostname,host);
  }
  for(const [id,county] of [
    ["big-spring-cvb-calendar-monitor","howard"],
    ["city-brady-community-calendar-monitor","mcculloch"],
    ["hardin-county-government-events-monitor","hardin"],
    ["city-wheeler-community-calendar-monitor","wheeler"],
  ]) {
    const s=registry.sources.find(x=>x.id===id);
    assert.ok(s);
    assert.equal(s.sourceKind,"empty-calendar","Undated civic calendar must not be counted as current festival coverage");
    assert.deepEqual(s.countySlugs,[county]);
  }
  const publicCounties=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(publicCounties.size >= 163, "Do not lose 163 previous classified calendar-source counties while adding Cameron");
  assert.ok(publicCounties.has("howard"),"Independent first-party symphony season qualifies Howard; empty CVB monitor remains unpromoted");
  assert.ok(publicCounties.has("mcculloch"),"Separate date-bearing 2026 Visit Brady official calendar qualifies without converting empty Chamber or City calendars");
  for(const county of ["hardin","wheeler"])
    assert.ok(publicCounties.has(county),"Independent Silsbee/Shamrock Chamber calendar establishes source access without confirming future festival editions");
  assert.equal(registry.sources.find(s=>s.id==="big-spring-howard-tourism")?.sourceKind,"annual-events-list");
});

test("publisher-verified public community calendars recover Hardin, Wheeler, Hardeman and Sabine without claiming festive dates", () => {
  for (const [id, county, hostname] of [
    ["silsbee-chamber-community-calendar","hardin","www.silsbeecoc.com"],
    ["shamrock-texas-chamber-events","wheeler","shamrocktexaschamber.com"],
    ["city-quanah-community-calendar","hardeman","www.cityofquanah.com"],
    ["city-hemphill-current-events-calendar","sabine","www.cityofhemphill.com"],
    ["sabine-county-chamber-community-calendar","sabine","www.sabinecountychamber.com"]
  ]) {
    const item=registry.sources.find(s=>s.id===id);
    assert.ok(item, "Missing official Texas public source "+id);
    assert.deepEqual(item.countySlugs,[county]);
    assert.equal(new URL(item.calendarUrl).hostname,hostname);
    assert.equal(item.sourceKind,"public-calendar");
  }
  assert.equal(registry.sources.find(s=>s.id==="silsbee-hardin-chamber")?.sourceKind,"annual-events-list",
    "General annual traditions do not themselves establish next-year dates");
  assert.equal(registry.sources.find(s=>s.id==="city-hemphill-community-annual-festival-guide")?.sourceKind,"annual-events-list");
  assert.equal(registry.sources.find(s=>s.id==="quanah-hardeman-chamber")?.sourceKind,"empty-calendar",
    "Chamber submission page remains distinct from City's real Google community calendar");
  assert.equal(registry.sources.find(s=>s.id==="seymour-city-current-events-archive-monitor")?.sourceKind,"empty-calendar",
    "Broken Seymour event archive does not establish current dated festivals");
  assert.equal(registry.sources.find(s=>s.id==="pittsburg-city-camp-festival-guide")?.sourceKind,"annual-events-list",
    "Specific 2026/2027 editions on city guide are not a whole community calendar");
  const counties=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  for (const x of ["hardin","wheeler","hardeman","sabine"])assert.ok(counties.has(x));
  assert.ok(!counties.has("crosby"),"Do not inflate Crosby via broken or unofficial local guide");
  assert.ok(counties.has("baylor"),"Original dated Seymour Helping Hands community program posts independently qualify Baylor, not City of Seymour empty event archive");
  assert.ok(counties.has("camp"),"City of Pittsburg tourism independently supplies active public calendar separate from annual events guide");
  assert.ok(counties.size >= 163, "Do not lose prior 163 verified calendar-source counties");
});

test("Crosbyton Chamber official source never treats an independent local guide as first-party Chamber material", () => {
  const s=registry.sources.find(s=>s.id==="crosbyton-chamber");
  assert.ok(s);
  assert.equal(s.sourceKind,"contact-only");
  assert.equal(new URL(s.homeUrl).hostname,"www.crosbytonchamber.com");
  assert.equal(new URL(s.calendarUrl).hostname,"www.crosbytonchamber.com");
  assert.ok(!registry.sources.some(x=>x.sourceKind==="public-calendar" &&
    /visitcrosbycounty\\.com|visitcrosbyton\\.com/.test(x.calendarUrl)),"Unofficial local blog must not become an official full-calendar source");
  assert.ok(!registry.sources.some(x=>x.countySlugs.includes("newton") &&
    /newtonchamber\\.com/.test(x.calendarUrl)),"Newton Georgia chamber must never be classified as Texas Newton County");
});

test("Cameron EDC is a real Milam County Texas public event-calendar publisher, not Cameron County or an external aggregator",()=>{
  const s=registry.sources.find(x=>x.id==="cameron-edc-2026-milam-events-calendar");
  assert.ok(s);
  assert.deepEqual(s.countySlugs,["milam"]);
  assert.equal(s.sourceKind,"public-calendar");
  assert.equal(new URL(s.calendarUrl).hostname,"www.welcometocameron.com");
  assert.equal(s.calendarUrl,"https://www.welcometocameron.com/events");
  assert.equal(new URL(s.contactPageUrl).pathname,"/list-your-event");
  assert.ok(!s.countySlugs.includes("cameron"),"City of Cameron in Milam County is NOT Cameron County Texas");
  const covered=new Set(registry.sources.filter(x=>x.sourceKind==="public-calendar").flatMap(x=>x.countySlugs));
  assert.ok(covered.has("milam"));
  assert.ok(covered.size >= 164,"Protect previously independently classified calendar geography");
});

test("Rains City confirms individual 2026 Christmas dates but county civic desks do not become full public festival calendars",()=>{
  const emory=registry.sources.find(x=>x.id==="emory-city-christmas-around-park-parade-2026");
  assert.ok(emory);
  assert.equal(emory.sourceKind,"event-specific");
  assert.deepEqual(emory.countySlugs,["rains"]);
  assert.equal(new URL(emory.calendarUrl).hostname,"www.cityofemory.com");
  assert.equal(emory.reviewedAt,"2026-11-22");
  const falls=registry.sources.find(x=>x.id==="falls-county-government-civic-calendar-monitor");
  assert.ok(falls);
  assert.equal(falls.sourceKind,"empty-calendar");
  assert.deepEqual(falls.countySlugs,["falls"]);
  assert.equal(new URL(falls.calendarUrl).hostname,"www.co.falls.tx.us");
  const covered=new Set(registry.sources.filter(x=>x.sourceKind==="public-calendar").flatMap(x=>x.countySlugs));
  assert.equal(covered.has("rains"),true,"The separate Rains County Fair Association publishes an independently dated multi-event 2026 schedule; Emory Christmas remains a distinct event-specific source");
  assert.equal(covered.has("falls"),false,"Falls public holiday and Commissioners' Court calendar does not certify festival programming");
  assert.ok(covered.size >= 164,"Protect previously independently classified calendar geography");
  assert.ok(registry.sources.length >= 339,"Keep previous public-source inventory before further discovery");
});


test("Red River County Chamber's currently dated 2026 public events calendar is independent of its annual festival directory", async()=>{
  const annual=registry.sources.find(s=>s.id==="clarksville-red-river-chamber");
  const live=registry.sources.find(s=>s.id==="clarksville-red-river-chamber-public-calendar");
  assert.equal(annual?.sourceKind,"annual-events-list");
  assert.ok(live);
  assert.deepEqual(live.countySlugs,["red-river"]);
  assert.equal(live.sourceKind,"public-calendar");
  assert.equal(live.calendarUrl,"https://www.redrivercoc.com/calendar");
  assert.equal(new URL(live.calendarUrl).hostname,new URL(annual.homeUrl).hostname);
  const calendarCounties=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(calendarCounties.has("red-river"));
  assert.ok(calendarCounties.size>=165,"Red River community source restores one verified calendar-source county");
});

test("Brady, Linden, Cottle, Rains emergency management and Gatesville official desks do not claim unverified festival editions",()=>{
  for(const [id,county,url] of [
    ["brady-mcculloch-chamber-calendar-monitor","mcculloch","https://www.bradytx.com/chambercalendar"],
    ["linden-cass-chamber-calendar-monitor","cass","https://www.lindentxchamber.org/calendar"],
    ["cottle-county-public-notice-calendar-monitor","cottle","https://www.cottlecountytx.gov/page/Public.Notices"],
    ["rains-county-oem-event-desk-monitor","rains","https://www.rainscountyevents.com/"],
    ["gatesville-city-community-events-calendar-monitor","coryell","https://www.gatesvilletx.com/calendar/index.php"]
  ]){
    const s=registry.sources.find(x=>x.id===id);
    assert.ok(s,"Missing newly discovered authentic organizer/municipal source "+id);
    assert.deepEqual(s.countySlugs,[county]);
    assert.equal(s.sourceKind,"empty-calendar","Calendar category/old 2024 civic notices cannot authorize future tourism dates");
    assert.equal(s.calendarUrl,url);
  }
  const c=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(!c.has("cottle"),"Cottle civic records are NOT a community festival calendar");
  assert.ok(c.has("cass"),"Independent Hughes Springs Chamber original 2026/2027 date-filled calendar qualifies Cass; Linden and Atlanta monitors remain empty");
  assert.ok(c.has("mcculloch"),"Visit Brady publishes July and September 2026 visitor events independently from blank Chamber events shell");
  assert.ok(c.has("rains"),"Rains has a separate real 2026 Fair Association multi-event schedule, not merely an emergency-management notice");
  assert.ok(c.has("coryell"),"Coryell has an independent Copperas Cove Chamber current calendar, not an active Gatesville city calendar");
  assert.ok(c.size>=165);
  assert.equal(registry.rules.sender,"admin@texasdefined.com");
  assert.equal(registry.rules.noGmail,true);
});


test("Pearsall Chamber and City of Pearsall both independently publish dated Frio County events calendars", async()=>{
  const chamber=registry.sources.find(s=>s.id==="pearsall-frio-chamber");
  const city=registry.sources.find(s=>s.id==="pearsall-city-community-events-calendar");
  assert.ok(chamber && city);
  assert.deepEqual(chamber.countySlugs,["frio"]);
  assert.deepEqual(city.countySlugs,["frio"]);
  assert.equal(chamber.sourceKind,"public-calendar");
  assert.equal(city.sourceKind,"public-calendar");
  assert.equal(chamber.calendarUrl,"https://pearsallchamber.org/events/");
  assert.equal(city.calendarUrl,"https://www.cityofpearsall.org/calendar.php");
  assert.notEqual(chamber.homeUrl,city.homeUrl,"Chamber does not operate the city government feed");
  const original=registry.sources.find(s=>s.id==="pearsall-city-christmas-parade-2026-official-announcement");
  assert.ok(original);
  assert.equal(original.sourceKind,"event-specific");
  assert.equal(original.calendarUrl,"https://www.cityofpearsall.org/news_detail_T8_R63.php");
  const covered=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(covered.has("frio"));
  assert.ok(covered.size>=166);
});

test("Crystal City undated special events calendar and Rio Grande City recurring guide do not become invented festival dates",()=>{
  const zavala=registry.sources.find(s=>s.id==="city-crystal-city-zavala-event-calendar-monitor");
  assert.ok(zavala);
  assert.deepEqual(zavala.countySlugs,["zavala"]);
  assert.equal(zavala.sourceKind,"empty-calendar","2022 light-box demo/blank 2026 grid is not an upcoming public festival");
  assert.equal(zavala.calendarUrl,"https://www.crystalcitytx.org/page/calendar");
  const starr=registry.sources.find(s=>s.id==="rio-grande-city-main-street-annual-festivals");
  assert.ok(starr);
  assert.deepEqual(starr.countySlugs,["starr"]);
  assert.equal(starr.sourceKind,"annual-events-list");
  assert.equal(starr.calendarUrl,"https://www.rgcmainstreet.com/eventonmain");
  const fairs=registry.sources.find(s=>s.id==="starr-county-fair-association");
  assert.equal(fairs?.sourceKind,"public-calendar", "Starr County Fair Association has original 2026 dated event calendar; Rio Grande City Main Street guide remains annual-only");
  const covered=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(!covered.has("zavala") && covered.has("starr"),"Original Starr County Fair 2026 dated multi-event organizer calendar is distinct from 2027 pending announcements");
  assert.ok(covered.size>=166);
  assert.equal(registry.rules.sender,"admin@texasdefined.com");
  assert.equal(registry.rules.noGmail,true);
});


test("Copperas Cove Chamber's dated current public events calendar restores independent Coryell festival source coverage",async()=>{
  const chamber=registry.sources.find(s=>s.id==="copperas-cove-chamber-public-events-calendar");
  assert.ok(chamber);
  assert.deepEqual(chamber.countySlugs,["coryell"]);
  assert.equal(chamber.sourceKind,"public-calendar");
  assert.equal(chamber.calendarUrl,"https://copperascove.com/events");
  const original=registry.sources.find(s=>s.id==="copperas-cove-chamber-krist-kindl-markt-2026");
  assert.ok(original);
  assert.equal(original.sourceKind,"event-specific");
  assert.deepEqual(original.countySlugs,["coryell"]);
  assert.equal(original.calendarUrl,"https://copperascove.glueup.com/event/32nd-annual-krist-kindl-markt-189528/");
  assert.equal(registry.sources.find(s=>s.id==="city-gatesville-texas-community-events")?.sourceKind,"annual-events-list");
  assert.equal(registry.sources.find(s=>s.id==="gatesville-city-community-events-calendar-monitor")?.sourceKind,"empty-calendar");
  const calendarCounties=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.ok(calendarCounties.has("coryell"));
  assert.ok(calendarCounties.size>=167,"Coryell genuine public Chamber calendar adds one real county without inflating others");
  assert.ok(registry.sources.length >= 351, "Preserve 351 previously reviewed official source desks when researching more organizers");
  assert.equal(registry.rules.sender,"admin@texasdefined.com");
  assert.equal(registry.rules.noGmail,true);
});


test("Callahan Chamber original 2026 multi-season community programming is a public source while one-off parade stays separate",()=>{
 const c=registry.sources.find(x=>x.id==="cross-plains-chamber-annual-community-events");
 const e=registry.sources.find(x=>x.id==="cross-plains-chamber-sip-shop-christmas-parade-2026");
 assert.ok(c && e);assert.deepEqual(c.countySlugs,["callahan"]);assert.deepEqual(e.countySlugs,["callahan"]);
 assert.equal(c.sourceKind,"public-calendar");assert.equal(e.sourceKind,"event-specific");
 assert.equal(c.calendarUrl,"https://crossplainschamberofcommerce.com/community-events");
 assert.equal(e.calendarUrl,"https://crossplainschamberofcommerce.com/sidewalk-sale");
 const calendars=new Set(registry.sources.filter(x=>x.sourceKind==="public-calendar").flatMap(x=>x.countySlugs));
 assert.ok(calendars.has("callahan"),"Original Chamber 2026 calendar and independently dated May, November and December programs qualify a community source; distinct individual holiday remains event-specific");
 assert.equal(registry.rules.sender,"admin@texasdefined.com");assert.equal(registry.rules.noGmail,true);
});

test("Atlanta Cass public calendar requires organizer confirmation of contradictory December 2026 parade dates",()=>{
 const a=registry.sources.find(x=>x.id==="atlanta-texas-chamber-undated-calendar-monitor");
 assert.ok(a);
 assert.deepEqual(a.countySlugs,["cass"]);
 assert.equal(a.sourceKind,"empty-calendar");
 assert.equal(a.calendarUrl,"https://atlantatexaschamber.com/calendar.php");
 assert.equal(new URL(a.homeUrl).hostname,"atlantatexaschamber.com");
 const calendars=new Set(registry.sources.filter(x=>x.sourceKind==="public-calendar").flatMap(x=>x.countySlugs));
 assert.ok(calendars.has("cass"),"Independent Hughes Springs Chamber original 2026/2027 festival calendar qualifies Cass, without legitimizing undated Atlanta Christmas dates");
 assert.ok(registry.sources.length >= 366, "Verified first-party source roster must not shrink");
});

test("Compromised Marlin Chamber source is quarantined before offline or online HTTP requests", async () => {
  const marlin=registry.sources.find(s=>s.id==="falls-marlin-chamber");
  assert.ok(marlin);
  assert.equal(marlin.sourceKind,"contact-only");
  assert.deepEqual(marlin.countySlugs,["falls"]);
  assert.equal(marlin.sourceTrust,"quarantined");
  assert.match(marlin.riskReview,/adult external link/);
  assert.match(marlin.riskReview,/2018/);
  const offline=await auditChamberSources({offline:true});
  const item=offline.observations.find(o=>o.sourceId===marlin.id);
  assert.equal(item.sourceTrust,"quarantined");
  assert.equal(item.state,"quarantined-source");
  assert.deepEqual(item.leads,[]);
  assert.throws(()=>validateRegistry({...registry,sources:registry.sources.map(x=>
    x.id===marlin.id ? {...x,sourceTrust:"trusted"} : x)},counties),/Unsupported source-trust status/);
  assert.throws(()=>validateRegistry({...registry,sources:registry.sources.map(x=>
    x.id===marlin.id ? {...x,riskReview:""} : x)},counties),/substantive public safety review/);
  const seen=[];
  const fetchStub=async (url)=>{
    seen.push(String(url));
    if (String(url).includes("marlintexas.com"))
      throw new Error("Security regression: quarantined publisher was fetched");
    if (String(url).endsWith("/robots.txt"))
      return new Response("",{status:404});
    return new Response("<html><body>Nonpublishing calendar research</body></html>",
      {status:200,headers:{"content-type":"text/html"}});
  };
  const online=await auditChamberSources({offline:false,
    now:new Date("2026-11-22T12:00:00Z"),fetchImpl:fetchStub});
  assert.equal(online.observations.find(x=>x.sourceId===marlin.id)?.state,"quarantined-source");
  assert.ok(!seen.some(x=>x.includes("marlintexas.com")));
  assert.ok(!online.observations.find(x=>x.sourceId===marlin.id).leads.length);
  assert.match(online.eventPublication,/^NO/);
});

test("Baird and Rockdale official event-calendar shells are monitored, not classified as current festivals", () => {
  for(const [id,county,url] of [
    ["baird-chamber-calendar-undated-monitor","callahan","https://www.bairdchamber.com/events"],
    ["rockdale-chamber-community-calendar-undated-monitor","milam","https://www.rockdalechamber.org/events"]
  ]) {
    const x=registry.sources.find(s=>s.id===id);
    assert.ok(x);
    assert.deepEqual(x.countySlugs,[county]);
    assert.equal(x.calendarUrl,url);
    assert.equal(x.sourceKind,"empty-calendar");
  }
  assert.equal(registry.sources.find(s=>s.id==="baird-chamber-calendar-undated-monitor")?.contactPageUrl,
    "https://www.bairdchamber.com/join-mailing-list");
  const c=new Set(registry.sources.filter(x=>x.sourceKind==="public-calendar").flatMap(x=>x.countySlugs));
  assert.equal(c.has("callahan"),true,"Independent Cross Plains Chamber multi-season 2026 calendar qualifies Callahan, not the undated Baird monitor");
  assert.equal(c.has("milam"),true,"Separate Cameron Economic Development Corporation operates dated events calendar");
  assert.equal(c.size, REVIEWED_CALENDAR_COUNTIES, "Dalhart, Bailey, Henrietta and Pittsburg calendars preserve all county sources; events remain separately verified");
  assert.ok(registry.sources.length >= 366, "Verified first-party source roster must not shrink");
});


test("Muleshoe Chamber official event calendar closes Bailey source gap without unverified Christmas date publication",async()=>{
  const src=registry.sources.find(x=>x.id==="muleshoe-bailey-chamber");
  assert.ok(src);
  assert.deepEqual(src.countySlugs,["bailey"]);
  assert.equal(src.sourceKind,"public-calendar");
  assert.equal(src.calendarUrl,"https://muleshoetxchamber.com/events");
  assert.equal(src.homeUrl,"https://muleshoetxchamber.com/");
  const counties=new Set(registry.sources.filter(x=>x.sourceKind==="public-calendar").flatMap(x=>x.countySlugs));
  assert.ok(counties.has("bailey"));
  assert.equal(counties.size, REVIEWED_CALENDAR_COUNTIES);
  const report=await auditChamberSources({offline:true});
  assert.ok(report.sourceCount >= 366, "Verified first-party source roster must not shrink");
  assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
  assert.equal(report.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
  assert.match(report.eventPublication,/^NO/);
  assert.equal(registry.sources.find(x=>x.id==="falls-marlin-chamber")?.sourceTrust,"quarantined",
    "Do not lose the site-safety quarantine while upgrading another source");
});
test("Dalhart Area Chamber publisher calendar serves both Dallam and Hartley, without losing Bailey or quarantine",async()=>{
 const d=registry.sources.find(s=>s.id==="dalhart-dallam-hartley-chamber");
 assert.ok(d);
 assert.equal(d.sourceKind,"public-calendar");
 assert.deepEqual(d.countySlugs,["dallam","hartley"]);
 assert.equal(d.calendarUrl,"https://cca.dalhart.org/evtlistingmainsearch.aspx?class=B");
 assert.equal(d.homeUrl,"https://dalhart.org/");
 const covered=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
 for(const county of ["dallam","hartley","bailey"]) assert.ok(covered.has(county));
 assert.equal(covered.size, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(registry.sources.find(s=>s.id==="falls-marlin-chamber")?.sourceTrust,"quarantined");
 const audit=await auditChamberSources({offline:true});
 assert.ok(audit.sourceCount >= 366, "Verified first-party source roster must not shrink");
 assert.equal(audit.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(audit.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.match(audit.eventPublication,/^NO/);
});


test("City of Henrietta and City of Pittsburg official public calendars independently cover Clay and Camp", async()=>{
 for(const [id,county,url,home] of [
  ["henrietta-clay-city-public-events-calendar","clay","https://cityofhenrietta.com/events/","https://cityofhenrietta.com/"],
  ["pittsburg-camp-city-current-community-calendar","camp","https://visit.pittsburgtx.gov/events","https://visit.pittsburgtx.gov/"]
 ]) {
  const src=registry.sources.find(s=>s.id===id);
  assert.ok(src,"Official local calendar source missing "+id);
  assert.deepEqual(src.countySlugs,[county]);
  assert.equal(src.sourceKind,"public-calendar");
  assert.equal(src.calendarUrl,url);
  assert.equal(src.homeUrl,home);
  assert.equal(src.sourceRole,"discovery");
  assert.equal(src.contactEmail,undefined);
 }
 const covered=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
 for(const county of ["clay","camp","dallam","hartley","bailey"])assert.ok(covered.has(county));
 assert.equal(covered.size, REVIEWED_CALENDAR_COUNTIES);
 assert.ok(registry.sources.length >= 366, "Verified first-party source roster must not shrink");
 assert.equal(registry.sources.find(s=>s.id==="falls-marlin-chamber")?.sourceTrust,"quarantined");
 const audit=await auditChamberSources({offline:true});
 assert.equal(audit.countiesTotal,254);
 assert.equal(audit.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(audit.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.match(audit.eventPublication,/^NO/,"Source discovery may never auto-publish a future event or image");
});
test("calendar-link discovery on an official Chamber homepage is bounded to same-origin safe HTML links", () => {
 const html=[
   '<a href="/events">Community Events</a>',
   '<a href="/events">Events</a>',
   '<a href="https://other-chamber.example/events">Other County Festivals</a>',
   '<a href="http://example.org/calendar">Outside calendar</a>',
   '<a href="https://example.org/holiday/festival.pdf">Festival PDF</a>',
   '<a href="/#events">Events anchor</a>',
   '<a href="/privacy">Community calendar terms</a>',
   '<a href="/calendar">Calendar of Events</a>',
   '<a href="/contact/">Contact Us</a>',
   '<a href="/community/festivals">Annual Festivals</a>',
   '<a href="/join-mailing-list">Sign up for Event announcements</a>',
 ].join("");
 const c=extractCalendarLinks(html,"https://example.org/");
 assert.deepEqual(c.map(x=>x.sourceUrl),[
   "https://example.org/events","https://example.org/calendar","https://example.org/community/festivals"
 ]);
 assert.ok(c.every(x=>x.publisherVerified===false&&x.organizerVerified===false&&x.publishable===false));
 assert.ok(c.every(x=>new URL(x.sourceUrl).origin==="https://example.org"));
 assert.equal(extractCalendarLinks(Array.from({length:20},(_,i)=>'<a href="/calendar/'+i+'">Events Calendar '+i+'</a>').join(""),
   "https://example.org/").length,8,"Do not expand an editor's one-page audit into large source inventories");
});

test("daily due contact-only publisher gets robots-limited one-hop calendar-link research without promotion",async()=>{
 const fetched=[];
 const fetchStub=async url=>{
   const value=String(url);
   fetched.push(value);
   if(value.includes("marlintexas.com"))throw new Error("Quarantined domain fetched");
   if(value.endsWith("/robots.txt"))return {status:404,ok:false,url:value,
     headers:{get:()=>null},text:async()=>""};
   return {status:200,ok:true,url:value,headers:{get:()=> "text/html"},
     text:async()=>'<a href="/events/">Community Events</a><a href="https://third-party.test/calendar">External events</a><a href="/contact">Contact</a>'};
 };
 const report=await auditChamberSources({offline:false,now:new Date("2026-11-22T12:00:00Z"),fetchImpl:fetchStub});
 const contacts=report.observations.filter(o=>o.sourceKind==="contact-only"&&o.state==="contact-discovery-only");
 assert.ok(contacts.length>0,"Daily sharding must examine eligible original Chamber contact homepages");
 assert.ok(contacts.every(o=>o.leads.length===0));
 for(const o of contacts){
   assert.equal(o.calendarCandidates.length,1);
   assert.equal(o.calendarCandidates[0].sourceUrl,new URL("/events/",o.officialUrl).href);
   assert.equal(o.calendarCandidates[0].publishable,false);
   assert.equal(o.sourceAvailabilityIsNotCalendarVerification,true);
 }
 assert.equal(report.contactCalendarCandidateCount,contacts.length);
 assert.equal(report.countiesWithExplicitCalendarSources,
   new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs)).size);
 assert.match(report.eventPublication,/^NO/);
 assert.ok(!fetched.some(url=>url.includes("marlintexas.com")));
 assert.ok(fetched.filter(x=>!x.endsWith("/robots.txt")).length<=registry.sources.length,
   "At most one eligible content page per source, never automatic links-following");
});

test("robots denial prevents scraping a due contact-only publisher's home page",async()=>{
 const source=registry.sources.find(s=>s.sourceKind==="contact-only" &&
   [...s.id].reduce((n,ch)=>(n*31+ch.charCodeAt(0))>>>0,0)%7===0 &&
   s.sourceTrust!=="quarantined");
 assert.ok(source,"One contact source should be scheduled on Sunday");
 const blockedOrigin=new URL(source.homeUrl).origin;
 const fetched=[];
 const fetchStub=async url=>{
   const href=String(url);fetched.push(href);
   if(href===blockedOrigin+"/robots.txt")
     return {status:200,ok:true,url:href,headers:{get:()=> "text/plain"},
       text:async()=>"User-agent: TexasDefined-Events-Research\nDisallow: /"};
   if(href.endsWith("/robots.txt"))return {status:404,ok:false,url:href,
     headers:{get:()=>null},text:async()=>""};
   return {status:200,ok:true,url:href,headers:{get:()=> "text/html"},
     text:async()=>'<a href="/events">Events</a>'};
 };
 const report=await auditChamberSources({offline:false,now:new Date("2026-11-22T12:00:00Z"),fetchImpl:fetchStub});
 const observation=report.observations.find(o=>o.sourceId===source.id);
 assert.equal(observation.state,"robots-disallowed");
 assert.ok(!fetched.some(href=>href.startsWith(blockedOrigin+"/")&&href!==blockedOrigin+"/robots.txt"),
   "No contact homepage fetch when publisher robots disallows this bot");
 assert.equal(observation.leads.length,0);
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
});

test("Atascosa municipal events and Decatur community calendar are distinct real Texas first-party sources", () => {
  for (const [id, county, host] of [
    ["city-lytle-public-events-calendar", "atascosa", "lytletx.org"],
    ["city-jourdanton-events-calendar", "atascosa", "jourdantontexas.org"],
    ["decatur-wise-chamber", "wise", "cca.decaturtx.com"],
  ]) {
    const s = registry.sources.find(x => x.id === id);
    assert.ok(s, "Missing verified official source " + id);
    assert.deepEqual(s.countySlugs, [county]);
    assert.equal(s.sourceKind, "public-calendar");
    assert.equal(new URL(s.calendarUrl).hostname, host);
    assert.equal(s.contactEmail, undefined);
  }
  assert.equal(registry.sources.find(s => s.id === "seymour-chamber")?.sourceKind, "annual-events-list");
  assert.equal(registry.sources.some(s => s.calendarUrl.includes("business.pleasanton.org")), false,
    "Do not confuse Pleasanton, California with Pleasanton, Texas");
  const calendarCounties = new Set(registry.sources.filter(s => s.sourceKind === "public-calendar").flatMap(s => s.countySlugs));
  for (const county of ["atascosa", "wise", "hidalgo"])
    assert.equal(calendarCounties.has(county), true, "Official active source missing for " + county);
  assert.equal(calendarCounties.has("baylor"),true,"Independent Seymour Helping Hands nonprofit publishes original 2026 and 2027 dated local events; distinct City of Seymour archive stays undated");
  assert.equal(calendarCounties.has("upshur"),true,"Distinct official 2026 Yamboree current edition source qualifies festival programs, not the undated Gilmer Chamber");
  assert.ok(calendarCounties.has("coryell"), "Original Copperas Cove community event calendar establishes independent Coryell source evidence");
});

test("Gatesville ISD 2026 seasonal event evidence is an event-specific source, not an entire Coryell county festival calendar", async () => {
  const src=registry.sources.find(s=>s.id==="gatesville-isd-christmas-on-marshall-2026");
  assert.ok(src,"Missing original Gatesville school-district 2026 community event source");
  assert.deepEqual(src.countySlugs,["coryell"]);
  assert.equal(src.sourceKind,"event-specific");
  assert.equal(new URL(src.calendarUrl).hostname,"www.gatesvilleisd.org");
  const communityCalendars=new Set(registry.sources.filter(s=>s.sourceKind==="public-calendar").flatMap(s=>s.countySlugs));
  assert.equal(communityCalendars.has("coryell"),true,
    "Separate Copperas Cove Chamber events establish a current community source; Gatesville ISD single event remains event-specific");
  const report=await auditChamberSources({offline:true});
  assert.equal(report.sourceCount,registry.sources.length);
  assert.equal(report.countiesWithRegisteredSources,254);
});


test("Crockett 2026 holiday home tour is a dated Houston County event, not evidence for all county dates", () => {
  const organizer = registry.sources.find(s => s.id === "crockett-downtown-holiday-homes-2026");
  assert.ok(organizer);
  assert.deepEqual(organizer.countySlugs, ["houston"]);
  assert.equal(organizer.sourceKind, "event-specific");
  assert.equal(new URL(organizer.calendarUrl).hostname, "www.discovercrocketttx.com");
  const reviewed = new Set(registry.sources.filter(s => s.sourceKind === "public-calendar").flatMap(s => s.countySlugs));
  assert.equal(reviewed.has("houston"), true, "Independent Mission Tejas source now qualifies for park programs only");
  assert.deepEqual(registry.sources.filter(s => s.sourceKind === "public-calendar" && s.countySlugs.includes("houston")).map(s=>s.id), ["houston-mission-tejas-tpwd-ranger-events-2026-2027"], "Crockett single occurrence is still not a general calendar");
});


test("Post Area Chamber original 2026 public community calendar qualifies Garza without inventing future edition dates", async()=>{
 const src=registry.sources.find(s=>s.id==="post-garza-chamber");
 assert.ok(src);
 assert.deepEqual(src.countySlugs,["garza"]);
 assert.equal(src.sourceKind,"public-calendar");
 assert.equal(src.homeUrl,"https://postcitytexas.com/");
 assert.equal(src.calendarUrl,"https://postcitytexas.com/", "HTML publisher landing page links its genuine 2026 PDF annual community calendar; do not fetch PDF as HTML");
 assert.equal(src.contactEmail,undefined);
 const report=await auditChamberSources({offline:true});
 assert.ok(report.sourceCount >= 366, "Verified first-party source roster must not shrink");
 assert.equal(report.countiesWithRegisteredSources,254);
 assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(report.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
});


test("Castro county original City of Dimmitt community calendar adds verified 2026 events while quarantining template-filled Chamber homepage",async()=>{
 const official=registry.sources.find(s=>s.id==="dimmitt-castro-city-public-events-calendar");
 assert.ok(official);
 assert.deepEqual(official.countySlugs,["castro"]);
 assert.equal(official.sourceKind,"public-calendar");
 assert.equal(official.calendarUrl,"https://www.cityofdimmitt.org/Calendar.aspx");
 assert.equal(official.contactEmail,undefined);
 const stale=registry.sources.find(s=>s.id==="dimmitt-castro-chamber");
 assert.equal(stale.sourceTrust,"quarantined");
 assert.match(stale.riskReview,/WordPress demo stock posts/);
 const fetched=[];
 const report=await auditChamberSources({offline:false,now:new Date("2026-11-22T13:00:00Z"),fetchImpl:async url=>{
   const href=String(url);fetched.push(href);
   if(href.includes("dimmittchamber.com"))throw Error("Quarantined demo source must never be fetched");
   return {status:404,ok:false,url:href,headers:{get:()=>null},text:async()=>""};
 }});
 assert.ok(report.sourceCount >= 366, "Verified first-party source roster must not shrink");
 assert.equal(report.countiesWithRegisteredSources,254);
 assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(report.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(report.observations.find(o=>o.sourceId===stale.id)?.state,"quarantined-source");
 assert.equal(fetched.some(x=>x.includes("dimmittchamber.com")),false);
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
});


test("Memphis Hall County official publisher posts real 2026 dated community events without guessed 2026 holiday repeats",async()=>{
 const src=registry.sources.find(s=>s.id==="memphis-hall-chamber-city");
 assert.ok(src);
 assert.deepEqual(src.countySlugs,["hall"]);
 assert.equal(src.sourceKind,"public-calendar");
 assert.equal(src.homeUrl,"https://memphistexaschamber.com/");
 assert.equal(src.calendarUrl,"https://memphistexaschamber.com/", "2026 dated publisher homeposts are HTML; embedded calendar widget cannot be treated as fetched source");
 assert.equal(src.contactEmail,undefined);
 const report=await auditChamberSources({offline:true});
 assert.ok(report.sourceCount >= 366, "Verified first-party source roster must not shrink");
 assert.equal(report.countiesWithRegisteredSources,254);
 assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(report.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
 assert.equal(registry.sources.find(s=>s.id==="falls-marlin-chamber")?.sourceTrust,"quarantined");
 assert.equal(registry.sources.find(s=>s.id==="dimmitt-castro-chamber")?.sourceTrust,"quarantined");
});


test("Oldham County Chamber original 2026 dated multi-event full calendar closes real source gap, without inventing December 2026",async()=>{
 const src=registry.sources.find(s=>s.id==="oldham-vega-chamber");
 assert.ok(src);
 assert.deepEqual(src.countySlugs,["oldham"]);
 assert.equal(src.sourceKind,"public-calendar");
 assert.equal(src.homeUrl,"https://oldhamcofc.org/");
 assert.equal(src.calendarUrl,"https://oldhamcofc.org/events/");
 assert.equal(src.contactEmail,undefined);
 const report=await auditChamberSources({offline:true});
 assert.ok(report.sourceCount >= 366, "Verified first-party source roster must not shrink");
 assert.equal(report.countiesWithRegisteredSources,254);
 assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(report.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
 for(const unsafe of ["dimmitt-castro-chamber","falls-marlin-chamber"])
   assert.equal(registry.sources.find(s=>s.id===unsafe)?.sourceTrust,"quarantined");
});


test("Cross Plains Chamber and Chambers County library calendars qualify separate first-party 2026 organizers without overstating visitor festival coverage",async()=>{
 const cross=registry.sources.find(s=>s.id==="cross-plains-chamber-annual-community-events");
 assert.ok(cross);
 assert.deepEqual(cross.countySlugs,["callahan"]);
 assert.equal(cross.sourceKind,"public-calendar");
 assert.equal(cross.calendarUrl,"https://crossplainschamberofcommerce.com/community-events");
 assert.equal(registry.sources.find(s=>s.id==="cross-plains-chamber-sip-shop-christmas-parade-2026")?.sourceKind,"event-specific");
 assert.equal(registry.sources.find(s=>s.id==="baird-chamber-calendar-undated-monitor")?.sourceKind,"empty-calendar");
 const library=registry.sources.find(s=>s.id==="chambers-library-community");
 assert.ok(library);
 assert.deepEqual(library.countySlugs,["chambers"]);
 assert.equal(library.sourceKind,"public-calendar");
 assert.equal(library.calendarUrl,"https://www.chambers.lib.tx.us/events/upcoming");
 assert.ok(!("contactEmail" in library));
 const report=await auditChamberSources({offline:true});
 assert.ok(report.sourceCount >= 366, "Verified first-party source roster must not shrink");
 assert.equal(report.countiesWithRegisteredSources,254);
 assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(report.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
 assert.equal(report.sender,"admin@texasdefined.com");
 for(const id of ["dimmitt-castro-chamber","falls-marlin-chamber"])
   assert.equal(registry.sources.find(s=>s.id===id)?.sourceTrust,"quarantined");
});

test("Original Chambers Library public event feed remains robot-blocked to our research bot, even when editorially source-qualified",async()=>{
 const source=registry.sources.find(s=>s.id==="chambers-library-community");
 const origin=new URL(source.calendarUrl).origin;
 const requests=[];
 const fetchImpl=async url=>{
   const href=String(url);requests.push(href);
   if(href===origin+"/robots.txt")return {status:200,ok:true,url:href,headers:{get:()=> "text/plain"},
     text:async()=>"User-agent: TexasDefined-Events-Research\nDisallow: /"};
   if(href.endsWith("/robots.txt"))return {status:404,ok:false,url:href,headers:{get:()=>null},text:async()=>""};
   return {status:200,ok:true,url:href,headers:{get:()=> "text/html"},text:async()=>'<a href="/events">Festival</a>'};
 };
 const sourceDay=[...source.id].reduce((n,ch)=>(n*31+ch.charCodeAt(0))>>>0,0)%7;
 const dueDate=new Date("2026-11-22T13:00:00Z");
 dueDate.setUTCDate(dueDate.getUTCDate()+sourceDay);
 const report=await auditChamberSources({offline:false,now:dueDate,fetchImpl});
 const row=report.observations.find(o=>o.sourceId===source.id);
 assert.equal(row.state,"robots-disallowed");
 assert.ok(requests.includes(origin+"/robots.txt"));
 assert.ok(!requests.includes(source.calendarUrl),"Do not bypass source robots block after classification");
 assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.match(report.eventPublication,/^NO/);
});


test("Fairfield Chamber actual original date-indexed 2026 upcoming events qualify Freestone without trusting mismatched holiday data",async()=>{
 const src=registry.sources.find(s=>s.id==="fairfield-freestone-chamber");
 assert.ok(src);
 assert.deepEqual(src.countySlugs,["freestone"]);
 assert.equal(src.sourceKind,"public-calendar");
 assert.equal(src.homeUrl,"https://www.fairfieldtexaschamber.com/");
 assert.equal(src.calendarUrl,"https://www.fairfieldtexaschamber.com/");
 assert.equal(src.contactEmail,undefined);
 const report=await auditChamberSources({offline:true});
 assert.ok(report.sourceCount >= 366, "Verified first-party source roster must not shrink");
 assert.equal(report.countiesWithRegisteredSources,254);
 assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(report.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
 assert.match(report.eventPublication,/^NO/);
 for(const id of ["falls-marlin-chamber","dimmitt-castro-chamber"])
   assert.equal(registry.sources.find(s=>s.id===id)?.sourceTrust,"quarantined");
});


test("Refugio original Fair Association current-year and verified 2027 dated multi-event calendar closes one organizer research-source gap",async()=>{
 const s=registry.sources.find(s=>s.id==="refugio-county-fair-official-events-calendar");
 assert.ok(s);
 assert.deepEqual(s.countySlugs,["refugio"]);
 assert.equal(s.sourceKind,"public-calendar");
 assert.equal(s.calendarType,"html");
 assert.equal(s.calendarUrl,"https://www.refugiocountyfair.com/events/");
 assert.equal(s.sourceRole,"discovery");
 assert.equal(s.contactEmail,undefined);
 const r=await auditChamberSources({offline:true});
 assert.ok(r.sourceCount >= 366, "Verified first-party source roster must not shrink");
 assert.equal(r.countiesWithRegisteredSources,254);
 assert.equal(r.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(r.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(r.sourceAvailabilityIsNotDateVerification,true);
 assert.match(r.eventPublication,/^NO/);
 for(const id of ["dimmitt-castro-chamber","falls-marlin-chamber"])
   assert.equal(registry.sources.find(x=>x.id===id)?.sourceTrust,"quarantined");
});


test("Willacy County Fair organizer confirms multiple original 2027 dated public programs without promoting undated Chamber",async()=>{
 const fair=registry.sources.find(s=>s.id==="willacy-county-livestock-show-original-2027-fair-calendar");
 assert.ok(fair);
 assert.deepEqual(fair.countySlugs,["willacy"]);
 assert.equal(fair.sourceKind,"public-calendar");
 assert.equal(fair.calendarUrl,"https://www.wclsf.com/");
 assert.equal(fair.contactPageUrl,"https://www.wclsf.com/contact");
 assert.equal(fair.contactEmail,undefined);
 const chamber=registry.sources.find(s=>s.id==="raymondville-willacy-chamber");
 assert.equal(chamber.sourceKind,"contact-only", "The old Raymondville Chamber does not become a 2026 dated event calendar");
 const r=await auditChamberSources({offline:true});
 assert.ok(r.sourceCount >= 366, "Verified first-party source roster must not shrink");
 assert.equal(r.countiesWithRegisteredSources,254);
 assert.equal(r.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(r.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(r.sourceAvailabilityIsNotDateVerification,true);
 assert.match(r.eventPublication,/^NO/);
 for(const id of ["falls-marlin-chamber","dimmitt-castro-chamber"])
   assert.equal(registry.sources.find(s=>s.id===id)?.sourceTrust,"quarantined");
});


test("Huntsville Walker County Chamber original two dated 2026 signature events qualify its public community calendar without promoting empty City pages",async()=>{
 const src=registry.sources.find(s=>s.id==="huntsville-walker-chamber");
 assert.ok(src);
 assert.deepEqual(src.countySlugs,["walker"]);
 assert.equal(src.sourceKind,"public-calendar");
 assert.equal(src.homeUrl,"https://www.huntsvillewalkerchamber.com/");
 assert.equal(src.calendarUrl,"https://www.huntsvillewalkerchamber.com/57553-2/");
 assert.equal(src.contactEmail,undefined);
 assert.equal(registry.sources.find(s=>s.id==="huntsville-main-street-christmas-fair-2026")?.sourceKind,"event-specific");
 assert.equal(registry.sources.find(s=>s.id==="huntsville-city-christmas-movie-park-2026")?.sourceKind,"event-specific");
 const report=await auditChamberSources({offline:true});
 assert.ok(report.sourceCount >= 366, "Verified first-party source roster must not shrink");
 assert.equal(report.countiesWithRegisteredSources,254);
 assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(report.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
 assert.equal(report.sender,"admin@texasdefined.com");
 for(const id of ["falls-marlin-chamber","dimmitt-castro-chamber"])
   assert.equal(registry.sources.find(s=>s.id===id)?.sourceTrust,"quarantined");
});


test("Rains, Starr and Tyler original festival organizers provide date-qualified programming without inflating other county sources",async()=>{
 const rains=registry.sources.find(s=>s.id==="rains-county-fair");
 assert.deepEqual(rains.countySlugs,["rains"]);
 assert.equal(rains.sourceKind,"public-calendar");
 assert.equal(rains.calendarUrl,"https://rainscountyfair.com/schedule/");
 assert.equal(registry.sources.find(s=>s.id==="rains-county-oem-event-desk-monitor")?.sourceKind,"empty-calendar");
 assert.equal(registry.sources.find(s=>s.id==="emory-city-christmas-around-park-parade-2026")?.sourceKind,"event-specific");
 const starr=registry.sources.find(s=>s.id==="starr-county-fair-association");
 assert.deepEqual(starr.countySlugs,["starr"]);
 assert.equal(starr.sourceKind,"public-calendar");
 assert.equal(starr.calendarUrl,"https://starrcountyfair.com/events-home");
 assert.equal(registry.sources.find(s=>s.id==="rio-grande-city-main-street-annual-festivals")?.sourceKind,"annual-events-list");
 const tyler=registry.sources.find(s=>s.id==="tyler-county-dogwood-festival-original-calendar");
 assert.deepEqual(tyler.countySlugs,["tyler"]);
 assert.equal(tyler.sourceKind,"public-calendar");
 assert.equal(tyler.calendarUrl,"https://www.tylercountydogwoodfestival.org/");
 assert.equal(tyler.contactEmail,undefined);
 assert.equal(registry.sources.find(s=>s.id==="tyler-county-chamber")?.sourceKind,"contact-only");
 const report=await auditChamberSources({offline:true});
 assert.equal(report.countiesTotal,254);
 assert.equal(report.countiesWithRegisteredSources,254);
 assert.ok(report.sourceCount >= 366, "Verified first-party source roster must not shrink");
 assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(report.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
 assert.match(report.eventPublication,/^NO/);
 assert.equal(registry.rules.sender,"admin@texasdefined.com");
 assert.equal(registry.rules.noGmail,true);
 for(const id of ["falls-marlin-chamber","dimmitt-castro-chamber"])
   assert.equal(registry.sources.find(s=>s.id===id)?.sourceTrust,"quarantined");
});


test("original 2026 Yamboree and Visit Brady multi-program evidence is independent of empty city monitors and old Spinach Festival FAQ",async()=>{
 const yam=registry.sources.find(x=>x.id==="yamboree-upshur-2026-original-festival-schedule");
 assert.ok(yam);
 assert.deepEqual(yam.countySlugs,["upshur"]);
 assert.equal(yam.sourceKind,"public-calendar");
 assert.equal(yam.calendarUrl,"https://yamboree.com/");
 assert.equal(registry.sources.find(x=>x.id==="east-texas-yamboree-association-yulefest-2026")?.sourceKind,"event-specific");
 assert.equal(registry.sources.find(x=>x.id==="gilmer-area-chamber-public-event-calendar")?.sourceKind,"empty-calendar");
 const brady=registry.sources.find(x=>x.id==="visit-brady-2026-original-community-calendar");
 assert.ok(brady);
 assert.deepEqual(brady.countySlugs,["mcculloch"]);
 assert.equal(brady.sourceKind,"public-calendar");
 assert.equal(brady.calendarUrl,"https://www.visitbrady.com/local-events");
 assert.equal(registry.sources.find(x=>x.id==="brady-mcculloch-chamber-calendar-monitor")?.sourceKind,"empty-calendar");
 assert.equal(registry.sources.find(x=>x.id==="city-brady-community-calendar-monitor")?.sourceKind,"empty-calendar");
 const spinach=registry.sources.find(x=>x.id==="crystal-city-zavala-spinach");
 assert.equal(spinach.sourceKind,"event-specific");
 assert.equal(spinach.calendarUrl,"https://www.spinachfestival.org/");
 const r=await auditChamberSources({offline:true});
 assert.ok(r.sourceCount >= 366, "Verified first-party source roster must not shrink");
 assert.equal(r.countiesTotal,254);
 assert.equal(r.countiesWithRegisteredSources,254);
 assert.equal(r.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(r.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(r.sourceAvailabilityIsNotDateVerification,true);
 assert.equal(r.sender,"admin@texasdefined.com");
 assert.match(r.eventPublication,/^NO/);
 for(const id of ["falls-marlin-chamber","dimmitt-castro-chamber"])
   assert.equal(registry.sources.find(x=>x.id===id)?.sourceTrust,"quarantined");
});


test("Comanche and Clarendon 2026 holiday records preserve primary publisher source roles", () => {
  for (const [id, county, url] of [
    ["comanche-chamber-explore-christmas-2026", "comanche", "https://www.comanchechamber.org/explorecomanchechristmas"],
    ["clarendon-small-town-christmas-2026-organizer", "donley", "https://clarendontx.com/2026/11/17/2026-small-town-christmas/"],
  ]) {
    const source = registry.sources.find(row => row.id === id);
    assert.ok(source, id + ": original organizer source missing");
    assert.deepEqual(source.countySlugs, [county]);
    assert.equal(source.calendarUrl, url);
    assert.equal(source.sourceKind, "event-specific", "One festival notice cannot qualify as an annual county event calendar");
    assert.equal(source.reviewedAt, "2026-11-23");
    assert.equal(source.sourceRole, "discovery");
    assert.equal(source.contactEmail, undefined);
  }
  assert.equal(registry.sources.find(row => row.id === "comanche-chamber")?.sourceKind, "public-calendar");
  assert.equal(registry.sources.find(row => row.id === "clarendon-donley-chamber")?.sourceKind, "contact-only");
});


test("Kountze 2026 Chamber parade is a precise event source, not full Hardin county-calendar evidence", () => {
  const source = registry.sources.find(row => row.id === "kountze-chamber-lighted-christmas-parade-2026");
  assert.ok(source);
  assert.deepEqual(source.countySlugs, ["hardin"]);
  assert.equal(source.calendarUrl, "https://www.kountzechamber.com/upcoming-events");
  assert.equal(source.sourceKind, "event-specific");
  assert.equal(source.sourceRole, "discovery");
  assert.equal(source.reviewedAt, "2026-11-23");
  assert.equal(source.contactEmail, undefined);
  const silsbee = registry.sources.find(row => row.id === "silsbee-chamber-community-calendar");
  assert.equal(silsbee?.sourceKind, "public-calendar", "Independent Silsbee calendar remains original and separate");
});


test("Alice Chamber and Rockdale Market original 2026 holiday notices remain event-specific sources", () => {
  const cases=[
    ["alice-hub-city-chamber-87th-christmas-parade-2026", "jim-wells",
      "https://business.alicehubcity.com/ap/Events/Register/eZFObdJsYCWCq"],
    ["rockdale-community-market-chamber-winter-wonderland-2026", "milam",
      "https://www.rockdaletxcm.org/event-details/rockdale-chamber-of-commerce-winter-wonderland"],
  ];
  for (const [id, county, url] of cases) {
    const source=registry.sources.find(s=>s.id===id);
    assert.ok(source,id+": missing first-party organizer source");
    assert.deepEqual(source.countySlugs,[county]);
    assert.equal(source.calendarUrl,url);
    assert.equal(source.sourceKind,"event-specific");
    assert.equal(source.sourceRole,"discovery");
    assert.equal(source.reviewedAt,"2026-11-23");
    assert.equal(source.contactEmail,undefined);
  }
  assert.equal(registry.sources.find(x=>x.id==="alice-jim-wells-chamber")?.sourceKind,"public-calendar");
  assert.equal(registry.sources.find(x=>x.id==="rockdale-chamber-community-calendar-undated-monitor")?.sourceKind,"empty-calendar");
  assert.equal(registry.sources.find(x=>x.id==="cameron-edc-2026-milam-events-calendar")?.sourceKind,"public-calendar");
});


test("Ozona and Seminole current-year Christmas notices preserve source type and historical date caution", () => {
  for (const [id, county, url] of [
    ["ozona-chamber-evening-on-town-2026", "crockett", "https://business.ozona.com/events/details/evening-on-the-town-5487"],
    ["seminole-chamber-jingle-mingle-2026", "gaines", "https://seminoletxchamber.org/event/jingle-mingle-2/"],
  ]) {
    const entry=registry.sources.find(s=>s.id===id);
    assert.ok(entry,id+": first-party 2026 organizer URL required");
    assert.deepEqual(entry.countySlugs,[county]);
    assert.equal(entry.calendarUrl,url);
    assert.equal(entry.sourceKind,"event-specific");
    assert.equal(entry.sourceRole,"discovery");
    assert.equal(entry.reviewedAt,"2026-11-23");
    assert.equal(entry.contactEmail,undefined);
  }
  assert.equal(registry.sources.find(s=>s.id==="ozona-crockett-chamber")?.sourceKind,"public-calendar");
  assert.equal(registry.sources.find(s=>s.id==="seminole-gaines-chamber")?.sourceKind,"public-calendar");
});


test("Hughes Springs Chamber original 2026/2027 dated events, correctly mapped to Cass not Morris County, qualify independent county calendar",async()=>{
 const s=registry.sources.find(x=>x.id==="hughes-springs-cass-chamber-calendar");
 assert.ok(s);
 assert.deepEqual(s.countySlugs,["cass"]);
 assert.equal(s.sourceKind,"public-calendar");
 assert.equal(s.calendarUrl,"https://www.hschamber.org/events");
 assert.equal(s.homeUrl,"https://www.hschamber.org/");
 assert.equal(s.contactPageUrl,"https://www.hschamber.org/contact-us");
 assert.equal(s.contactEmail,undefined,"Never store original Chamber contact email in public source JSON");
 assert.equal(registry.sources.find(x=>x.id==="atlanta-texas-chamber-undated-calendar-monitor")?.sourceKind,"empty-calendar");
 assert.equal(registry.sources.find(x=>x.id==="linden-cass-chamber-calendar-monitor")?.sourceKind,"empty-calendar");
 const report=await auditChamberSources({offline:true});
 assert.equal(report.sourceCount, REVIEWED_SOURCE_COUNT);
 assert.equal(report.countiesWithRegisteredSources,254);
 assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(report.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
 assert.equal(report.sender,"admin@texasdefined.com");
 for(const id of ["falls-marlin-chamber","dimmitt-castro-chamber"])
  assert.equal(registry.sources.find(x=>x.id===id)?.sourceTrust,"quarantined");
});


test("Morris County park community source is dated original state organizer programs, NEVER falsely Daingerfield municipal holiday festivals",async()=>{
 const s=registry.sources.find(x=>x.id==="morris-daingerfield-state-park-tpwd-original-events");
 assert.ok(s,"TPWD independently dated 2026-2027 original park-events source missing");
 assert.deepEqual(s.countySlugs,["morris"]);
 assert.equal(s.sourceKind,"public-calendar");
 assert.equal(s.calendarUrl,"https://tpwd.texas.gov/state-parks/daingerfield/park_events");
 assert.equal(s.homeUrl,"https://tpwd.texas.gov/state-parks/daingerfield");
 assert.equal(s.contactEmail,undefined,"Don't commit confidential recipient addresses");
 assert.match(s.organization,/limited park venue, NOT countywide festivals/);
 assert.equal(registry.sources.find(x=>x.id==="city-daingerfield-community-calendar-monitor")?.sourceKind,"empty-calendar");
 assert.equal(registry.sources.find(x=>x.id==="daingerfield-morris-city-chamber")?.sourceKind,"contact-only");
 const report=await auditChamberSources({offline:true});
 assert.equal(report.sourceCount, REVIEWED_SOURCE_COUNT);
 assert.equal(report.countiesWithRegisteredSources,254);
 assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(report.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
 for(const id of ["falls-marlin-chamber","dimmitt-castro-chamber"])
   assert.equal(registry.sources.find(x=>x.id===id)?.sourceTrust,"quarantined");
});


test("Original Seymour Helping Hands 2026/2027 date-bearing nonprofit community feed qualifies limited Baylor community events, never the City or Chamber festival calendar",async()=>{
 const s=registry.sources.find(x=>x.id==="seymour-helping-hands-baylor-community-program-posts");
 assert.ok(s);
 assert.deepEqual(s.countySlugs,["baylor"]);
 assert.equal(s.sourceKind,"public-calendar");
 assert.equal(s.homeUrl,"https://www.seymourhelpinghands.com/");
 assert.equal(s.calendarUrl,"https://www.seymourhelpinghands.com/stay-informed");
 assert.match(s.organization,/ONLY its own nonprofit events/);
 assert.equal(s.contactEmail,undefined);
 assert.equal(registry.sources.find(x=>x.id==="seymour-chamber")?.sourceKind,"annual-events-list",
  "City Seymour annual guide must not be promoted to current dated Chamber festival calendar");
 assert.equal(registry.sources.find(x=>x.id==="seymour-city-current-events-archive-monitor")?.sourceKind,"empty-calendar",
  "Distinct broken City of Seymour current events archive still has no verified dates");
 const r=await auditChamberSources({offline:true});
 assert.equal(r.sourceCount, REVIEWED_SOURCE_COUNT);
 assert.equal(r.countiesWithRegisteredSources,254);
 assert.equal(r.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(r.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(r.sourceAvailabilityIsNotDateVerification,true);
 for(const id of ["falls-marlin-chamber","dimmitt-castro-chamber"])
  assert.equal(registry.sources.find(x=>x.id===id)?.sourceTrust,"quarantined");
});


test("Four official TPWD 2026/2027 date-bearing state-park calendars qualify ONLY precise park visitor programs across previously uncovered counties",async()=>{
 for(const [id,county,park] of [
  ["briscoe-caprock-canyons-tpwd-ranger-events-2026-2027","briscoe","caprock-canyons"],
  ["limestone-fort-parker-tpwd-ranger-events-2026-2027","limestone","fort-parker"],
  ["leon-fort-boggy-tpwd-ranger-events-2026-2027","leon","fort-boggy"],
  ["jeff-davis-davis-mountains-tpwd-ranger-events-2026-2027","jeff-davis","davis-mountains"],
 ]){
  const src=registry.sources.find(x=>x.id===id);
  assert.ok(src,"Missing original Texas Parks and Wildlife park record "+id);
  assert.deepEqual(src.countySlugs,[county],"Never attribute park activities to neighboring Texas county");
  assert.equal(src.sourceKind,"public-calendar");
  assert.equal(src.sourceRole,"discovery");
  assert.equal(src.calendarType,"html");
  assert.equal(src.calendarUrl,`https://tpwd.texas.gov/state-parks/${park}/park_events`);
  assert.equal(src.homeUrl,`https://tpwd.texas.gov/state-parks/${park}`);
  assert.equal(src.contactEmail,undefined,"Never publish private outreach email");
  assert.match(src.organization,/PARK ONLY/,"State park source cannot imply countywide festivals");
 }
 for(const id of ["city-quitaque","mexia-city-limestone","centerville-leon-chamber","fort-davis-jeff-davis-chamber"])
  assert.equal(registry.sources.find(s=>s.id===id)?.sourceKind,"contact-only",
    "Distinct municipal Chamber contact is not suddenly a verified festival calendar");
 const report=await auditChamberSources({offline:true});
 assert.equal(report.sourceCount, REVIEWED_SOURCE_COUNT);
 assert.equal(report.countiesWithRegisteredSources,254);
 assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(report.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
 assert.equal(report.sender,"admin@texasdefined.com");
 for(const id of ["dimmitt-castro-chamber","falls-marlin-chamber"])
  assert.equal(registry.sources.find(s=>s.id===id)?.sourceTrust,"quarantined");
});


test("Goodnight Ranch Armstrong and Fort Griffin Shackelford officially dated 2026 THC site-only calendars, not municipal festival calendars",async()=>{
 for(const [id,county,link] of [
  ["armstrong-goodnight-ranch-thc-2026-historic-site-events","armstrong","https://thc.texas.gov/historic-sites/goodnight-ranch"],
  ["shackelford-fort-griffin-thc-filtered-2026-site-events","shackelford","https://thc.texas.gov/events?audience=&field_event_start_value=&historic_site%5B74%5D=74&type=All"],
 ]){
  const src=registry.sources.find(s=>s.id===id);
  assert.ok(src);assert.deepEqual(src.countySlugs,[county]);
  assert.equal(src.sourceKind,"public-calendar");assert.equal(src.calendarUrl,link);
  assert.ok(src.organization.includes("NOT ")||src.organization.includes("NOT whole-county"),"Historic-site only sources cannot become claims of a countywide festival feed");
  assert.equal(src.sourceRole,"discovery");assert.equal(src.contactEmail,undefined);
 }
 const t=registry.sources.find(x=>x.id==="albany-shackelford-events");
 assert.equal(t.sourceKind,"annual-events-list","Official Albany Chamber festival guide remains undated, not a second current calendar");
 const a=registry.sources.find(x=>x.id==="claude-armstrong-chamber");
 assert.equal(a.sourceKind,"contact-only","Claude Chamber contact-only status unchanged");
 const report=await auditChamberSources({offline:true});
 assert.equal(report.sourceCount, REVIEWED_SOURCE_COUNT);
 assert.equal(report.countiesWithRegisteredSources,254);
 assert.equal(report.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(report.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
 for(const id of ["falls-marlin-chamber","dimmitt-castro-chamber"])
   assert.equal(registry.sources.find(s=>s.id===id)?.sourceTrust,"quarantined");
});


test("Houston County Mission Tejas dated state park calendar remains park-only, not a Crockett festival calendar", async()=>{
 const s=registry.sources.find(x=>x.id==="houston-mission-tejas-tpwd-ranger-events-2026-2027");
 assert.ok(s);
 assert.deepEqual(s.countySlugs,["houston"]);
 assert.equal(s.sourceKind,"public-calendar");
 assert.equal(s.calendarUrl,"https://tpwd.texas.gov/state-parks/mission-tejas/park_events/");
 assert.match(s.organization,/PARK ONLY/);
 assert.equal(s.contactEmail,undefined);
 assert.equal(registry.sources.find(x=>x.id==="discover-crockett-houston")?.sourceKind,"contact-only");
 assert.equal(registry.sources.find(x=>x.id==="crockett-downtown-holiday-homes-2026")?.sourceKind,"event-specific");
 const r=await auditChamberSources({offline:true});
 assert.equal(r.sourceCount, REVIEWED_SOURCE_COUNT);
 assert.equal(r.countiesWithRegisteredSources,254);
 assert.equal(r.countiesWithExplicitCalendarSources, REVIEWED_CALENDAR_COUNTIES);
 assert.equal(r.countiesNeedingCalendarEvidence, REVIEWED_CALENDAR_GAPS);
 assert.equal(r.sourceAvailabilityIsNotDateVerification,true);
 for(const id of ["falls-marlin-chamber","dimmitt-castro-chamber"])assert.equal(registry.sources.find(x=>x.id===id)?.sourceTrust,"quarantined");
});


test("Howard symphony and Collingsworth Ritz dated venue calendars preserve narrow first-party coverage",async()=>{
 for(const [id,county,url] of [
 ["howard-big-spring-symphony-2026-2027-season","howard","https://bigspringsymphony.org/season-letter/"],
 ["collingsworth-wellington-ritz-2026-2027-programs","collingsworth","https://www.wellingtonritztheatre.com/"],
 ]){
 const src=registry.sources.find(x=>x.id===id);assert.ok(src);assert.deepEqual(src.countySlugs,[county]);assert.equal(src.calendarUrl,url);assert.equal(src.sourceKind,"public-calendar");assert.equal(src.sourceRole,"discovery");assert.match(src.organization,/VENUE ONLY/);assert.equal(src.contactEmail,undefined);
 }
 assert.equal(registry.sources.find(x=>x.id==="collingsworth-chamber")?.sourceKind,"annual-events-list");
 assert.equal(registry.sources.find(x=>x.id==="big-spring-howard-tourism")?.sourceKind,"annual-events-list");
 assert.equal(registry.sources.find(x=>x.id==="big-spring-cvb-calendar-monitor")?.sourceKind,"empty-calendar");
 const r=await auditChamberSources({offline:true});assert.equal(r.sourceCount,REVIEWED_SOURCE_COUNT);assert.equal(r.countiesWithRegisteredSources,254);assert.equal(r.countiesWithExplicitCalendarSources,REVIEWED_CALENDAR_COUNTIES);assert.equal(r.countiesNeedingCalendarEvidence,REVIEWED_CALENDAR_GAPS);assert.equal(r.sourceAvailabilityIsNotDateVerification,true);
});


test("Dawson library and Stephens theatre are dated original program calendars, not countywide festival feeds", async()=>{
 for (const [id,county,url,scope] of [
 ["dawson-lamesa-library-2026-programs","dawson","https://dclib.ploud.net/news-events","LIBRARY ONLY"],
 ["stephens-national-theatre-breckenridge-2026-2027","stephens","https://friendsofhistoricbreckenridge.org/","VENUE ONLY"],
 ]) {
  const src=registry.sources.find(s=>s.id===id);assert.ok(src);assert.deepEqual(src.countySlugs,[county]);assert.equal(src.calendarUrl,url);assert.equal(src.sourceKind,"public-calendar");assert.equal(src.sourceRole,"discovery");assert.ok(src.organization.includes(scope));assert.equal(src.contactEmail,undefined);
 }
 for (const id of ["lamesa-dawson-chamber","breckenridge-stephens-chamber"]) assert.equal(registry.sources.find(s=>s.id===id)?.sourceKind,"contact-only");
 const report=await auditChamberSources({offline:true});
 assert.equal(report.sourceCount,REVIEWED_SOURCE_COUNT);assert.equal(report.countiesWithRegisteredSources,254);assert.equal(report.countiesWithExplicitCalendarSources,REVIEWED_CALENDAR_COUNTIES);assert.equal(report.countiesNeedingCalendarEvidence,REVIEWED_CALENDAR_GAPS);assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
});


test("Cow Country Christmas exact Throckmorton organizer page is not a full county calendar",()=>{
 const src=registry.sources.find(s=>s.id==="throckmorton-chamber-cow-country-christmas-2026");
 assert.ok(src);assert.deepEqual(src.countySlugs,["throckmorton"]);assert.equal(src.sourceKind,"event-specific");assert.equal(src.calendarUrl,"https://www.throckmortonchamber.com/copy-of-cow-country-christmas");assert.match(src.organization,/EVENT ONLY/);assert.equal(registry.sources.find(s=>s.id==="throckmorton-chamber")?.sourceKind,"contact-only");
});


test("Sanderson seasonal distillery program calendar is venue-only in Terrell County, not Terrell city",()=>{
 const src=registry.sources.find(s=>s.id==="terrell-sanderson-tall-texan-distillery-2026-programs");assert.ok(src);assert.deepEqual(src.countySlugs,["terrell"]);assert.equal(src.sourceKind,"public-calendar");assert.equal(src.calendarUrl,"https://talltexandistilling.com/distillery-events");assert.match(src.organization,/VENUE ONLY/);assert.equal(registry.sources.find(s=>s.id==="terrell-county-gov")?.sourceKind,"contact-only");
});


test("Martin County Community Complex is a dated venue calendar, not a countywide chamber festival feed",()=>{
 const src=registry.sources.find(s=>s.id==="martin-county-community-complex-events");assert.ok(src);assert.deepEqual(src.countySlugs,["martin"]);assert.equal(src.sourceKind,"public-calendar");assert.equal(src.calendarUrl,"https://martincountycommunitycomplex.com/events/");assert.match(src.organization,/VENUE ONLY/);assert.equal(registry.sources.find(s=>s.id==="martin-county-chamber")?.sourceKind,"contact-only");assert.equal(src.contactEmail,undefined);
});


test("Schleicher local Extension calendar qualifies only local dated programs; Terry and Perryton individual events do not inflate county coverage",()=>{
 const local=registry.sources.find(s=>s.id==="schleicher-agrilife-local-2026-programs");assert.ok(local);assert.deepEqual(local.countySlugs,["schleicher"]);assert.equal(local.sourceKind,"public-calendar");assert.equal(local.calendarUrl,"https://agrilifeextension.tamu.edu/counties/schleicher-county/");assert.match(local.organization,/LOCAL EXTENSION PROGRAMS ONLY/);assert.equal(registry.sources.find(s=>s.id==="schleicher-county-gov")?.sourceKind,"contact-only");
 for(const [id,county] of [["terry-agrilife-january-2027-stock-show","terry"],["ochiltree-bolerjack-perryton-concert-2026","ochiltree"]]){const src=registry.sources.find(s=>s.id===id);assert.ok(src);assert.deepEqual(src.countySlugs,[county]);assert.equal(src.sourceKind,"event-specific");assert.match(src.organization,/EVENT ONLY/);assert.equal(src.contactEmail,undefined);}
});


test("Wink and Kermit original holiday announcements are event-specific, not a full Winkler calendar",()=>{
 for(const [id,url] of [["winkler-wink-city-christmas-parade-2026","https://cityofwink.com/news-detail?item_id=36162"],["winkler-kermit-elf-run-2026","https://runsignup.com/Race/TX/Kermit/elfrunkermittx"]]){const src=registry.sources.find(s=>s.id===id);assert.ok(src);assert.deepEqual(src.countySlugs,["winkler"]);assert.equal(src.sourceKind,"event-specific");assert.equal(src.calendarUrl,url);assert.match(src.organization,/EVENT ONLY/);assert.equal(src.contactEmail,undefined);}
 assert.equal(registry.sources.find(s=>s.id==="winkler-county-gov")?.sourceKind,"empty-calendar");
 assert.ok(!registry.sources.some(s=>s.sourceKind==="public-calendar"&&s.countySlugs.includes("winkler")));
});


test("Calliham Unit ranger calendar counts for McMullen only, never South Shore",()=>{
 const source=registry.sources.find(s=>s.id==="mcmullen-choke-canyon-calliham-tpwd-ranger-events-2026");
 assert.ok(source);
 assert.deepEqual(source.countySlugs,["mcmullen"]);
 assert.equal(source.calendarUrl,"https://tpwd.texas.gov/state-parks/choke-canyon/park_events");
 assert.equal(source.sourceKind,"public-calendar");
 assert.equal(source.sourceRole,"discovery");
 assert.match(source.organization,/PARK ONLY/);
});


test("December 24 source-monitor reconciliation improves actual endpoints without calendar promotion",async()=>{
  const expectations = [
  [
    "eden-concho-chamber",
    "concho",
    "https://www.edentexas.com/calendar.aspx?CID=22,14,24,23",
    "empty-calendar",
    "https://www.edentexas.com/1247/Eden-Chamber-of-Commerce-Meetings"
  ],
  [
    "van-horn-culberson-visitors",
    "culberson",
    "https://www.vanhorntexas.org/calendar.aspx?CID=34",
    "empty-calendar",
    "https://www.vanhorntexas.org/2159/Things-to-Do"
  ],
  [
    "winkler-county-gov",
    "winkler",
    "https://www.co.winkler.tx.us/calendar.aspx?CID=14",
    "empty-calendar",
    "https://www.co.winkler.tx.us/"
  ],
  [
    "childress-county-heritage-museum-programs",
    "childress",
    "https://www.childresscountymusem.com/programs",
    "annual-events-list",
    "https://www.childresscountymusem.com/contact"
  ]
];
  for(const [id,county,url,kind,contact] of expectations){
    const source=registry.sources.find(s=>s.id===id);
    assert.ok(source,id);
    assert.deepEqual(source.countySlugs,[county]);
    assert.equal(source.calendarUrl,url);
    assert.equal(source.contactPageUrl,contact);
    assert.equal(source.sourceKind,kind);
    assert.equal(source.sourceRole,"discovery");
    assert.ok(source.reviewedAt >= "2026-12-24");
    assert.equal(registry.sources.filter(s=>s.calendarUrl===url).length,1);
    assert.equal(source.contactEmail,undefined);
    assert.ok(!registry.sources.some(s=>s.countySlugs.includes(county)&&s.sourceKind==="public-calendar"));
  }
  const report=await auditChamberSources({offline:true});
  assert.equal(report.countiesWithRegisteredSources,254);
  assert.equal(report.countiesWithExplicitCalendarSources,REVIEWED_CALENDAR_COUNTIES);
  assert.equal(report.countiesNeedingCalendarEvidence,REVIEWED_CALENDAR_GAPS);
  assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
  assert.equal(report.candidateCount,0);
});


test("Edwards and Glasscock dated source reviews preserve narrow discovery, Eden remains empty",async()=>{
 const byId=id=>registry.sources.find(s=>s.id===id);
 for(const [id,county,kind,url] of [
  ["edwards-county-chamber-community-calendar","edwards","public-calendar","https://www.edwardscountychamber.org/services"],
  ["glasscock-county-agrilife","glasscock","public-calendar","https://agrilifeextension.tamu.edu/counties/glasscock-county/"],
  ["eden-edc-public-calendar-monitor","concho","empty-calendar","https://www.edentexasedc.com/event-list"],
 ]){
  const s=byId(id);
  assert.ok(s);assert.deepEqual(s.countySlugs,[county]);assert.equal(s.sourceKind,kind);
  assert.equal(s.calendarUrl,url);assert.equal(s.sourceRole,"discovery");
  assert.equal(s.reviewedAt,"2026-12-26");assert.equal(s.priority,"standard");
  assert.equal(s.contactEmail,undefined);
 }
 assert.match(byId("glasscock-county-agrilife").organization,/LOCAL EXTENSION PROGRAMS ONLY/);
 assert.equal(byId("eden-concho-chamber").sourceKind,"empty-calendar");
 assert.equal(byId("edwards-county-desk").sourceKind,"contact-only");
 const report=await auditChamberSources({offline:true});
 assert.equal(report.sourceCount,REVIEWED_SOURCE_COUNT);
 assert.equal(report.countiesWithExplicitCalendarSources,REVIEWED_CALENDAR_COUNTIES);
 assert.equal(report.countiesNeedingCalendarEvidence,REVIEWED_CALENDAR_GAPS);
 assert.ok(report.countiesNeedingCalendarEvidenceDetails.some(c=>c.slug==="concho"));
 assert.ok(!report.countiesNeedingCalendarEvidenceDetails.some(c=>["edwards","glasscock"].includes(c.slug)));
 assert.equal(report.sourceAvailabilityIsNotDateVerification,true);
 assert.match(report.eventPublication,/^NO/);
});

test("Extension courtesy pacing applies to all same-origin starts without changing other origins or requests",async()=>{
 let ms=0;const starts=[],waits=[],headers={"User-Agent":"research-test"};
 const opts={headers,redirect:"follow",signal:AbortSignal.timeout(12000)};
 const origin="https://agrilifeextension.tamu.edu";
 const paced=createExtensionCourtesyFetch(async(url,options)=>{
  starts.push({url,ms,options});ms+=25;return {ok:true};
 },{nowMs:()=>ms,wait:async duration=>{waits.push(duration);ms+=duration;}});
 await paced(origin+"/robots.txt",opts);
 await paced(origin+"/counties/glasscock-county/",opts);
 await paced("https://example.org/robots.txt",opts);
 await paced(origin+"/robots.txt",opts);
 assert.equal(starts.length,4);assert.deepEqual(waits,[9975,9950]);
 assert.deepEqual(starts.map(x=>x.ms),[0,10000,10025,20000]);
 assert.ok(starts.filter(x=>x.url.startsWith(origin)).every(x=>x.options.signal!==opts.signal&&x.options.headers===headers));
 assert.equal(starts[2].options,opts);
});

// Exact manual redirect controls: record every mock network request, never contact
// an unapproved origin, and preserve ordinary direct/404/403 evidence semantics.
function redirectFixture(routes) {
 const origin="https://source.example.org";
 const calls=[];
 const fetchImpl=async (url,options)=>{
   calls.push([url,options.redirect]);
   assert.equal(options.redirect,"manual");
   assert.ok(url.startsWith(origin+"/"), "unauthorized network request: "+url);
   const r=routes[new URL(url).pathname+new URL(url).search];
   assert.ok(r,"unexpected network request: "+url);
   return {status:r.status,ok:r.status>=200&&r.status<300,url:r.url??url,
     headers:{get:name=>name==="location"?r.location??null:name==="content-type"?"text/html":null},
     text:async()=>r.body??""};
 };
 return {origin,calls,fetchImpl,source:{homeUrl:origin+"/home",calendarUrl:origin+"/events",calendarType:"html"}};
}
const paths=f=>f.calls.map(([url])=>new URL(url).pathname+new URL(url).search);
test("calendar cross-origin redirect is reviewed from 302 without contacting target",async()=>{
 const f=redirectFixture({"/robots.txt":{status:404},"/events":{status:302,location:"https://elsewhere.example.org/events"}});
 const got=await fetchPublicCalendar(f.source,f.fetchImpl);
 assert.equal(got.state,"cross-origin-redirect-review");assert.equal(got.http,302);assert.equal(got.redirectStage,"calendar");assert.deepEqual(got.leads,[]);
 assert.deepEqual(paths(f),["/robots.txt","/events"]);
});
test("robots cross-origin redirect prevents all calendar and target calls",async()=>{
 const f=redirectFixture({"/robots.txt":{status:301,location:"https://elsewhere.example.org/robots.txt"}});
 const got=await fetchPublicCalendar(f.source,f.fetchImpl);
 assert.equal(got.state,"cross-origin-redirect-review");assert.equal(got.redirectStage,"robots");assert.equal(got.http,301);
 assert.deepEqual(paths(f),["/robots.txt"]);
});
test("same-origin robots chain then same-origin calendar chain checks policy at each hop",async()=>{
 const f=redirectFixture({"/robots.txt":{status:308,location:"/rules.txt"},"/rules.txt":{status:200,body:"User-agent: *\nDisallow: /private"},"/events":{status:301,location:"/public"},"/public":{status:307,location:"festival"},"/festival":{status:200,body:'<a href="/fair">Christmas Fair</a>'}});
 const got=await fetchPublicCalendar(f.source,f.fetchImpl);
 assert.equal(got.state,"reachable-discovery-only");assert.equal(got.http,200);assert.equal(got.leads.length,1);assert.equal(got.leads[0].publishable,false);
 assert.deepEqual(paths(f),["/robots.txt","/rules.txt","/events","/public","/festival"]);
});
test("same-origin robots-disallowed redirect target is never requested",async()=>{
 const f=redirectFixture({"/robots.txt":{status:200,body:"User-agent: *\nDisallow: /private"},"/events":{status:302,location:"/private/path?x=1"}});
 const got=await fetchPublicCalendar(f.source,f.fetchImpl);
 assert.equal(got.state,"robots-disallowed");assert.deepEqual(paths(f),["/robots.txt","/events"]);
});
test("invalid/unsafe/missing redirect Location never sends target or leaks it",async()=>{
 for(const location of [undefined,"","http://source.example.org/events","https://source.example.org:8443/events","https://user:secret@source.example.org/events","https://127.0.0.1/private","https://doublemountainchronicle.com/events","javascript:alert(1)"]){
   const f=redirectFixture({"/robots.txt":{status:404},"/events":{status:303,location}});
   const got=await fetchPublicCalendar(f.source,f.fetchImpl);
   assert.equal(got.state,"redirect-review");assert.equal(got.redirectReason,"invalid-location");assert.deepEqual(paths(f),["/robots.txt","/events"]);assert.ok(!JSON.stringify(got).includes("secret"));
 }
});
test("cycle and maximum three follow-ups fail closed before another request",async()=>{
 for(const [routes,reason,expected] of [
  [{"/robots.txt":{status:404},"/events":{status:302,location:"/second"},"/second":{status:302,location:"/events#anchor"}},"cycle",["/robots.txt","/events","/second"]],
  [{"/robots.txt":{status:404},"/events":{status:302,location:"/one"},"/one":{status:302,location:"/two"},"/two":{status:302,location:"/three"},"/three":{status:302,location:"/four"}},"hop-limit",["/robots.txt","/events","/one","/two","/three"]]
 ]){
 const f=redirectFixture(routes);const got=await fetchPublicCalendar(f.source,f.fetchImpl);
 assert.equal(got.state,"redirect-review");assert.equal(got.redirectReason,reason);assert.deepEqual(paths(f),expected);
 }
});
test("ordinary robots404/calendar403/404 and robots403 remain exact fail-closed states",async()=>{
 for(const status of [403,404]){
 const f=redirectFixture({"/robots.txt":{status:404},"/events":{status}});
 const got=await fetchPublicCalendar(f.source,f.fetchImpl);assert.equal(got.state,"http-error");assert.equal(got.http,status);assert.deepEqual(paths(f),["/robots.txt","/events"]);
 }
 const f=redirectFixture({"/robots.txt":{status:403}});
 const got=await fetchPublicCalendar(f.source,f.fetchImpl);assert.equal(got.state,"robots-unavailable");assert.equal(got.http,403);assert.deepEqual(paths(f),["/robots.txt"]);
});
test("unexpected response URL fails closed, no untrusted Location in result",async()=>{
 const f=redirectFixture({"/robots.txt":{status:404},"/events":{status:200,url:"https://elsewhere.example.org/secret"}});
 const got=await fetchPublicCalendar(f.source,f.fetchImpl);assert.equal(got.state,"cross-origin-redirect-review");assert.deepEqual(paths(f),["/robots.txt","/events"]);assert.ok(!JSON.stringify(got).includes("secret"));
});
test("same-origin redirects preserve contact-discovery path and no sending",async()=>{
 const f=redirectFixture({"/robots.txt":{status:404},"/home":{status:302,location:"/welcome"},"/welcome":{status:200,body:'<a href="/events">Events Calendar</a><a href="/contact">Contact</a>'}});
 const got=await fetchPublicCalendar(f.source,f.fetchImpl,{discoverOnly:true});assert.equal(got.state,"contact-discovery-only");assert.deepEqual(got.leads,[]);assert.ok(got.calendarCandidates.every(x=>!x.publishable));assert.ok(got.contactPageCandidates.every(x=>!x.sendable));assert.deepEqual(paths(f),["/robots.txt","/home","/welcome"]);
});
test("extension courtesy wait applies to every allowed redirect hop",async()=>{
 const origin="https://agrilifeextension.tamu.edu";let clock=0;
 const requests=[];
 const fetchImpl=async (href,options)=>{
  assert.equal(options.redirect,"manual");requests.push([href,clock]);
  const path=new URL(href).pathname;
  if(path==="/robots.txt")return {status:302,ok:false,url:href,headers:{get:()=>"/robot-rules"}};
  if(path==="/robot-rules")return {status:200,ok:true,url:href,text:async()=>"User-agent: *"};
  if(path==="/events")return {status:302,ok:false,url:href,headers:{get:()=>"/public"}};
  return {status:200,ok:true,url:href,headers:{get:()=>"text/html"},text:async()=>""};
 };
 const paced=createExtensionCourtesyFetch(fetchImpl,{nowMs:()=>clock,wait:async ms=>{clock+=ms}});
 const got=await fetchPublicCalendar({calendarUrl:origin+"/events",calendarType:"html"},paced);
 assert.equal(got.state,"reachable-discovery-only");assert.deepEqual(requests.map(x=>x[1]),[0,10000,20000,30000]);
});
