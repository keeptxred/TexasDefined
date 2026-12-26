import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  readVerifiedChristmasOccurrenceSources,
  parseChristmasOccurrenceLiteral,
  activeVerifiedChristmasOccurrences,
} from "./christmas-community-source-manifest.mjs";

test("production Christmas source count includes the full separately published county backfill, never just the old manifest", () => {
  const { primary, countyBackfill, combined } = readVerifiedChristmasOccurrenceSources();
  assert.ok(primary.length >= 264);
  assert.ok(countyBackfill.length >= 95, "At least 95 original 2026 source-qualified county holiday occurrences must be counted");
  assert.equal(combined.length, primary.length + countyBackfill.length);
  const date = "2026-11-23";
  const active = activeVerifiedChristmasOccurrences(date);
  assert.equal(active.length,
    combined.filter((x) => (x.endDate ?? x.startDate) >= date).length);
  assert.equal(active.length,
    primary.filter(x => (x.endDate ?? x.startDate) >= date).length +
    countyBackfill.filter(x => (x.endDate ?? x.startDate) >= date).length);
  assert.ok(active.length > primary.filter(x => (x.endDate ?? x.startDate) >= date).length,
    "Historical regression: the Nov 23 production gate ignored 95 current county additions and expected 240 instead of 335");
  for (const slug of ["gilmer-upshur-yulefest-2026", "post-lighted-christmas-parade-light-up-post-2026"])
    assert.ok(active.some(x => x.slug === slug), "New source-qualified county holiday missing: " + slug);
  assert.equal(new Set(combined.map(x=>x.slug + ":" + x.startDate)).size, combined.length);
});

test("production verifier is aligned to the actual live two-manifest renderer and includes both county-source witnesses", () => {
  const renderer = readFileSync("src/data/events/christmas-community-2026.server.ts", "utf8");
  const verifier = readFileSync("scripts/ci/verify-christmas-hub-production.mjs", "utf8");
  assert.match(renderer, /return \[\.\.\.verifiedOccurrences, \.\.\.verifiedCountyChristmasEvents2026\]/);
  assert.match(verifier, /const remainingCommunityEvents = activeVerifiedChristmasOccurrences\(date\);/);
  assert.match(verifier, /"gilmer-upshur-yulefest-2026"/);
  assert.match(verifier, /"post-lighted-christmas-parade-light-up-post-2026"/);
  assert.doesNotMatch(verifier, /const allCommunityEvents = JSON\.parse\(literal\)/,
    "Single-manifest production count caused a false GitHub postdeploy failure");
});

test("source parser fails closed on absent backfill, malformed date ranges and collisions", () => {
  assert.throws(() => parseChristmasOccurrenceLiteral("const verifiedOccurrences=[]", "wrong marker"), /marker not found/);
  assert.throws(() => parseChristmasOccurrenceLiteral("const verifiedOccurrences = [];",
    "const verifiedOccurrences"), /array boundaries missing|literal must contain events/);
  const invalid = 'const verifiedOccurrences = [\n{"slug":"bad-date","title":"Bad event","startDate":"2026-12-10","endDate":"2026-12-05"}\n];';
  assert.throws(() => parseChristmasOccurrenceLiteral(invalid, "const verifiedOccurrences"), /Invalid dated/);
  assert.throws(() => activeVerifiedChristmasOccurrences("Nov 23, 2026"), /YYYY-MM-DD/);
});

test("date-scoped Christmas count removes expired original and backfill events without projecting a future year", () => {
  const { combined } = readVerifiedChristmasOccurrenceSources();
  let previous = Number.POSITIVE_INFINITY;
  for(const day of ["2026-10-23","2026-11-22","2026-11-23","2026-12-01","2026-12-25","2027-01-05"]){
    const active = activeVerifiedChristmasOccurrences(day);
    assert.equal(active.length, combined.filter(e=>(e.endDate??e.startDate)>=day).length);
    assert.ok(active.length <= previous, "Dates must stop appearing after last verified day");
    previous = active.length;
  }
});


test("Hughes Springs Chamber original 2026 two consecutive Cass County Christmas programs are date-gated and never misattributed to Morris",()=>{
 const { countyBackfill, combined }=readVerifiedChristmasOccurrenceSources();
 const e=countyBackfill.find(x=>x.slug==="hughes-springs-christmas-parade-and-christmas-in-park-2026");
 assert.ok(e,"Original Hughes Springs Chamber Dec 5 2026 holiday visitor itinerary missing");
 assert.equal(e.title,"Hughes Springs Christmas Parade & Christmas in the Park");
 assert.equal(e.countySlug,"cass","Hughes Springs specific downtown original Chamber events are Cass County, not Morris");
 assert.equal(e.startDate,"2026-12-05");
 assert.equal(e.endDate,undefined,"Do not invent a multi-day Christmas celebration");
 assert.equal(e.city,"Hughes Springs");
 assert.equal(e.officialEventUrl,"https://www.hschamber.org/events");
 assert.match(e.summary,/5–6 p\.m\./);
 assert.match(e.summary,/6–7 p\.m\./);
 assert.match(e.summary,/HSISD parking lot/);
 assert.match(e.summary,/Spring Park/);
 assert.ok(activeVerifiedChristmasOccurrences("2026-12-05").some(x=>x.slug===e.slug));
 assert.ok(!activeVerifiedChristmasOccurrences("2026-12-06").some(x=>x.slug===e.slug));
 assert.ok(!combined.some(x=>x.slug===e.slug&&x!==e));
 assert.equal(new Set(combined.map(x=>x.slug+":"+x.startDate)).size,combined.length);
});


test("Dec 11 downtown Canton Sip & Shop and Dec 12 Christmas Parade are separate organizer-confirmed 2026 county dates",()=>{
 const {countyBackfill,combined}=readVerifiedChristmasOccurrenceSources();
 const sip=countyBackfill.find(e=>e.slug==="canton-main-street-december-2026-sip-shop");
 const parade=countyBackfill.find(e=>e.slug==="canton-main-street-storybook-christmas-parade-2026");
 assert.ok(sip&&parade);
 assert.equal(sip.startDate,"2026-12-11");
 assert.equal(parade.startDate,"2026-12-12");
 assert.equal(sip.countySlug,"van-zandt");
 assert.equal(parade.countySlug,"van-zandt");
 assert.match(sip.summary,/from 5 to 8 p\.m\./);
 assert.ok(activeVerifiedChristmasOccurrences("2026-12-11").some(e=>e.slug===sip.slug));
 assert.ok(!activeVerifiedChristmasOccurrences("2026-12-12").some(e=>e.slug===sip.slug),
   "Do not inflate the Dec 11 evening into the following Dec 12 Christmas parade");
 assert.equal(combined.filter(x=>x.slug===sip.slug).length,1);
});


test("Goodnight Ranch November workshop and December free open house are first-party confirmed 2026 Armstrong holiday occurrences",()=>{
 const {countyBackfill,combined}=readVerifiedChristmasOccurrenceSources();
 const rows=["goodnight-ranch-edwardian-ornament-workshop-2026","goodnight-ranch-pioneer-christmas-open-house-2026"]
  .map(slug=>countyBackfill.find(x=>x.slug===slug));
 assert.ok(rows.every(Boolean));
 assert.equal(rows[0].startDate,"2026-11-28");assert.equal(rows[1].startDate,"2026-12-05");
 for(const e of rows){assert.equal(e.countySlug,"armstrong");assert.equal(e.endDate,undefined);
  assert.equal(combined.filter(x=>x.slug===e.slug).length,1);
  assert.ok(activeVerifiedChristmasOccurrences(e.startDate).some(x=>x.slug===e.slug));
 }
 assert.ok(!activeVerifiedChristmasOccurrences("2026-11-29").some(x=>x.slug===rows[0].slug));
 assert.ok(!activeVerifiedChristmasOccurrences("2026-12-06").some(x=>x.slug===rows[1].slug));
});


test("Mission Tejas December 2026 park holiday programs use original dated detail URLs and expire independently",()=>{
 const {countyBackfill,combined}=readVerifiedChristmasOccurrenceSources();
 const cases=[["mission-tejas-holiday-hot-chocolate-ranger-2026","2026-12-12","holiday-hot-chocolate-with-a-ranger",/7–8 p\.m\./],["mission-tejas-christmas-ornaments-2026","2026-12-19","tejas-christmas-ornaments",/1:30–3:30 p\.m\./]];
 for(const [slug,date,urlSuffix,time] of cases){
  const e=countyBackfill.find(x=>x.slug===slug);
  assert.ok(e); assert.equal(e.countySlug,"houston"); assert.equal(e.city,"Grapeland"); assert.equal(e.startDate,date); assert.equal(e.endDate,undefined);
  assert.equal(e.sourceName,"Texas Parks and Wildlife Department");
  assert.equal(e.officialEventUrl,"https://tpwd.texas.gov/calendar/mission-tejas/"+urlSuffix);
  assert.match(e.summary,time); assert.match(e.summary,/\$4 per person/); assert.match(e.summary,/12 and younger/);
  assert.equal(combined.filter(x=>x.slug===slug).length,1);
  assert.ok(activeVerifiedChristmasOccurrences(date).some(x=>x.slug===slug));
  const next=new Date(date+"T12:00:00Z");next.setUTCDate(next.getUTCDate()+1);
  assert.ok(!activeVerifiedChristmasOccurrences(next.toISOString().slice(0,10)).some(x=>x.slug===slug));
 }
 const adapter=readFileSync("src/data/events/texas-event-records.server.ts","utf8");
 assert.match(adapter,/alreadyCoveredByOfficialPark/);
 assert.match(adapter,/record\.sourceName === "Texas Parks and Wildlife Department"/);
});


test("2026 state historic-site holiday programs and Big Spring ballet retain source-specific geography, dates and expiry", () => {
 const {countyBackfill,combined}=readVerifiedChristmasOccurrenceSources();
 const cases=[
  ["fort-lancaster-frontier-ornament-workshop-2026","crockett","Sheffield","2026-12-19","https://thc.texas.gov/holidays-state-historic-sites",/1 to 3 p\.m\./],
  ["fort-mckavett-victorian-christmas-2026","menard","Fort McKavett","2026-12-12","https://thc.texas.gov/events/victorian-christmas-1",/10 a\.m\. to 4 p\.m\./],
  ["big-spring-symphony-nutcracker-2026","howard","Big Spring","2026-12-19","https://bigspringsymphony.org/season-letter/",/5:30 p\.m\./],
 ];
 for (const [slug,county,city,date,url,time] of cases) {
  const e=countyBackfill.find(x=>x.slug===slug);
  assert.ok(e,slug);
  assert.equal(e.countySlug,county);
  assert.equal(e.city,city);
  assert.equal(e.startDate,date);
  assert.equal(e.endDate,undefined);
  assert.equal(e.officialEventUrl,url);
  assert.equal(e.sourceVerifiedAt,"2026-11-24");
  assert.match(e.summary,time);
  assert.equal(combined.filter(x=>x.slug===slug).length,1);
  assert.ok(activeVerifiedChristmasOccurrences(date).some(x=>x.slug===slug));
  assert.ok(!activeVerifiedChristmasOccurrences(date==="2026-12-12"?"2026-12-13":"2026-12-20").some(x=>x.slug===slug));
 }
});


test("2026 Throckmorton Cow Country Christmas is a single verified courthouse-square occurrence with vendor charges distinguished from spectator fees",()=>{
 const {countyBackfill,combined}=readVerifiedChristmasOccurrenceSources();
 const slug="throckmorton-cow-country-christmas-2026";
 const e=countyBackfill.find(x=>x.slug===slug);assert.ok(e);assert.equal(e.countySlug,"throckmorton");assert.equal(e.startDate,"2026-12-12");assert.equal(e.endDate,undefined);assert.equal(e.sourceVerifiedAt,"2026-11-24");assert.equal(e.officialEventUrl,"https://www.throckmortonchamber.com/copy-of-cow-country-christmas");assert.match(e.summary,/2 to 6 p\.m\./);assert.match(e.summary,/vendor charges, not spectator admission/);assert.equal(combined.filter(x=>x.slug===slug).length,1);assert.ok(activeVerifiedChristmasOccurrences("2026-12-12").some(x=>x.slug===slug));assert.ok(!activeVerifiedChristmasOccurrences("2026-12-13").some(x=>x.slug===slug));
});


test("Winkler County has two independently verified 2026 holiday occurrences without inferred parade or race start times",()=>{
 const {countyBackfill,combined}=readVerifiedChristmasOccurrenceSources();
 const cases=[["wink-christmas-parade-2026","Wink","2026-12-04","https://cityofwink.com/news-detail?item_id=36162",/does not establish a parade time or route/],["kermit-elf-run-2026","Kermit","2026-12-12","https://runsignup.com/Race/TX/Kermit/elfrunkermittx",/packet pickup from 7:30 to 8:15 a\.m\./]];
 for(const [slug,city,date,url,detail] of cases){const e=countyBackfill.find(x=>x.slug===slug);assert.ok(e);assert.equal(e.countySlug,"winkler");assert.equal(e.region,"big-bend");assert.equal(e.city,city);assert.equal(e.startDate,date);assert.equal(e.endDate,undefined);assert.equal(e.sourceVerifiedAt,"2026-11-24");assert.equal(e.officialEventUrl,url);assert.match(e.summary,detail);assert.equal(combined.filter(x=>x.slug===slug).length,1);assert.ok(activeVerifiedChristmasOccurrences(date).some(x=>x.slug===slug));assert.ok(!activeVerifiedChristmasOccurrences(date==="2026-12-04"?"2026-12-05":"2026-12-13").some(x=>x.slug===slug));}
});


test("indexed TPWD coverage preserves exact prefix/date and sequential deduplication decisions", () => {
  const source = readFileSync("src/data/events/texas-event-records.server.ts", "utf8");
  const start = source.indexOf("  const knownActivities = new Set(records.map(record =>");
  const end = source.indexOf("  // Preserve the reviewed editorial record when Ticketmaster", start);
  assert.ok(start >= 0 && end > start);
  const block = source.slice(start, end)
    .replace("new Map<string, TexasEventRecord[]>()", "new Map()")
    .replace("(record: TexasEventRecord)", "(record)");
  const indexed = new Function("records", "loadTpwdEventRecordsServer", "eventIdentity", block + "\nreturn records;");
  const identity = (title, city) => title.trim().toLowerCase() + ":" + city.trim().toLowerCase();
  const base = "https://tpwd.texas.gov/calendar/";
  const make = (id, suffix, startDate, endDate, sourceName = "Texas Parks and Wildlife Department") => ({
    id, title: id, city: "Town", venueId: "park", officialEventUrl: base + suffix, startDate, endDate, sourceName,
  });
  const original = (rows, activities) => {
    const keyOf = row => identity(row.title, row.city) + ":" + row.startDate + ":" + (row.venueId ?? "");
    const known = new Set(rows.map(keyOf));
    for (const activity of activities) {
      const covered = rows.some(record =>
        record.sourceName === "Texas Parks and Wildlife Department"
        && record.officialEventUrl.startsWith(base)
        && activity.officialEventUrl.startsWith(record.officialEventUrl.replace(/\/$/, "") + "/")
        && record.startDate <= activity.startDate
        && (record.endDate ?? record.startDate) >= activity.startDate);
      if (known.has(keyOf(activity)) || covered) continue;
      rows.push(activity);
      known.add(keyOf(activity));
    }
    return rows;
  };
  const rows = [
    make("source", "park/holiday/", "2026-12-10", "2026-12-12"),
    make("other-source", "park/other", "2026-12-10", "2026-12-12", "Other organizer"),
  ];
  const activities = [
    make("before", "park/holiday/2026-12-09", "2026-12-09"),
    make("start", "park/holiday/2026-12-10", "2026-12-10"),
    make("end", "park/holiday/2026-12-12", "2026-12-12"),
    make("after", "park/holiday/2026-12-13", "2026-12-13"),
    make("similar", "park/holiday-extra/2026-12-11", "2026-12-11"),
    make("other", "park/other/2026-12-11", "2026-12-11"),
    make("parent", "park/new", "2026-12-10", "2026-12-12"),
    make("child", "park/new/2026-12-11", "2026-12-11"),
    make("child-after", "park/new/2026-12-13", "2026-12-13"),
    make("parent", "park/duplicate", "2026-12-10"),
  ];
  const expected = original(rows.slice(), activities);
  assert.deepEqual(indexed(rows.slice(), () => activities, identity), expected);
  assert.deepEqual(expected.slice(rows.length).map(row => row.id),
    ["before", "after", "similar", "other", "parent", "child-after"]);
});

test("eight reviewed First Day activities enrich existing exact generated identities without adding or extending occurrences", () => {
  const loader = readFileSync("src/data/events/tpwd-event-records.server.ts", "utf8")
    .replace(/^import .*$/gm, "")
    .replace(/^type TpwdItem = .*$/m, "")
    .replace(" as const;", ";").replaceAll(" as const", "")
    .replace("(item: TpwdItem): string | undefined", "(item)")
    .replace("function matchPark(key: string)", "function matchPark(key)")
    .replace("key as keyof typeof verifiedTpwdVisitorCenters", "key")
    .replace("export function loadTpwdEventRecordsServer(now = new Date()): TexasEventRecord[]", "function loadTpwdEventRecordsServer(now = new Date())")
    .replace("const result: TexasEventRecord[]", "const result")
    .replace("catalog.events as TpwdItem[]", "catalog.events");
  const dates = readFileSync("src/data/tpwd-calendar.ts", "utf8");
  const matchPark = dates.slice(dates.indexOf("export function matchesTpwdPark("), dates.indexOf("export function getTpwdActivitiesForDestination("))
    .replace("export function", "function").replace("destination: ParkIdentity, eventParkKey: string", "destination, eventParkKey");
  const texasDay = dates.slice(dates.indexOf("export function texasLocalDate("), dates.indexOf("export function isTpwdCalendarFresh("))
    .replace("export function", "function").replace("type: \"year\" | \"month\" | \"day\"", "type");
  const url = readFileSync("src/data/tpwd-calendar-url.ts", "utf8").replace("export function", "function")
    .replace("(occurrenceUrl: string): string | undefined", "(occurrenceUrl)");
  const compile = new Function("catalog", "preservedExploreDestinations", matchPark + texasDay + url + loader + "\nreturn loadTpwdEventRecordsServer;");
  const rows = [
  [
    "caprock-canyons",
    "First Day Hikes",
    "2027-01-01",
    "https://tpwd.texas.gov/calendar/caprock-canyons/first-day-hikes/2027-01-01",
    "Briscoe",
    "9 and 11"
  ],
  [
    "davis-mountains",
    "Mile-High First Day Hike",
    "2027-01-01",
    "https://tpwd.texas.gov/calendar/davis-mountains/mile-high-1st-day-hike/2027-01-01",
    "Jeff Davis",
    "9 a.m."
  ],
  [
    "fort-boggy",
    "First Day Hikes",
    "2027-01-01",
    "https://tpwd.texas.gov/calendar/fort-boggy/first-day-hikes/2027-01-01",
    "Leon",
    "1.17-mile"
  ],
  [
    "falcon",
    "First Day Bird Walk",
    "2027-01-01",
    "https://tpwd.texas.gov/calendar/falcon/copy4_of_first-day-nature-hike/2027-01-01",
    "Starr",
    "1.5-mile"
  ],
  [
    "south-llano-river",
    "First Day Educational Hike!",
    "2027-01-01",
    "https://tpwd.texas.gov/calendar/south-llano-river/copy_of_first-day-hike-at-south-llano-river-state-park/2027-01-01",
    "Kimble",
    "1.6-mile"
  ],
  [
    "lake-casa-blanca",
    "First Day Hike - Osprey Hill",
    "2027-01-01",
    "https://tpwd.texas.gov/calendar/lake-casa-blanca/first-day-hikes/2027-01-01",
    "Webb",
    "10–11"
  ],
  [
    "palo-duro-canyon",
    "First Day Hike - Self Guided",
    "2027-01-01",
    "https://tpwd.texas.gov/calendar/palo-duro-canyon/copy2_of_first-day-hike-self-guided/2027-01-01",
    "Randall",
    "6 a.m."
  ],
  [
    "seminole-canyon",
    "First Day Hike 2027 (Self-Guided)",
    "2027-01-01",
    "https://tpwd.texas.gov/calendar/seminole-canyon/first-day-hike-2027-1/2027-01-01",
    "Val Verde",
    "0.75-mile"
  ]
];
  const events = rows.map(([parkKey,title,startDate,officialUrl])=>({parkKey,title,startDate,officialUrl}));
  const parks = rows.map(([park,,,,county])=>({slug:park+"-state-park", name:park, county:county+" County", officialUrl:"https://tpwd.texas.gov/state-parks/"+park, nearestTown:park==="seminole-canyon"?"Comstock":"Fixture town"}));
  const now = new Date("2027-01-01T12:00:00Z");
  const catalog = {generatedAt:"2027-01-01T08:00:00Z",events};
  const actual = compile(catalog, parks)(now);
  assert.equal(actual.length, rows.length);
  assert.equal(new Set(actual.map(x=>x.id)).size, rows.length);
  for (const [i, row] of rows.entries()) {
    const e = actual[i];
    assert.equal(e.id, "tpwd:"+row[3]);
    assert.equal(e.startDate,row[2]);
    assert.equal(e.countySlug,row[4].toLowerCase().replace(/ /g,"-"));
    assert.ok(e.summary.includes(row[5]), e.title);
    assert.equal(e.officialEventUrl,row[3].replace(/\/2027-01-01$/,""));
    assert.equal(e.lastVerifiedAt,catalog.generatedAt);
    const changed = {...events[i],title:"Different program"};
    assert.match(compile({...catalog,events:[changed]},parks)(now)[0].summary,/Check the official TPWD listing/);
    const nextDay={...events[i],startDate:"2027-01-02",officialUrl:events[i].officialUrl.replace(/2027-01-01$/,"2027-01-02")};
    assert.match(compile({...catalog,events:[nextDay]},parks)(now)[0].summary,/Check the official TPWD listing/);
    const otherUrl={...events[i],officialUrl:events[i].officialUrl.replace(/\/2027-01-01$/,"-different/2027-01-01")};
    assert.match(compile({...catalog,events:[otherUrl]},parks)(now)[0].summary,/Check the official TPWD listing/);
    assert.equal(compile({...catalog,events:[events[i]]},[...parks,{...parks[i],slug:parks[i].slug+"-other-unit"}])(now).length,0,
      "Ambiguous park aliases cannot be published");
  }
  // Actual preserved catalog retains the long-form curated source and short
  // published primary as separate slug keys sharing one official TPWD park.
  const redirectFile = readFileSync("src/lib/legacy-editorial-redirects.ts", "utf8");
  assert.ok(redirectFile.includes('"seminole-canyon-state-park-and-historic-site": "seminole-canyon-state-park"'));
  const primary = parks[7];
  const aliases = ["seminole-canyon-state-park-and-historic-site","seminole-canyon-state-park-state-historic-site","seminole-canyon-state-park-historic-site"].map(slug=>({...primary,slug}));
  const one = {...catalog,events:[events[7]]};
  for (const variants of [[primary,aliases[0]],[aliases[0],primary], [primary,...aliases]]) {
    const resolved = compile(one,variants)(now);
    assert.equal(resolved.length,1);
    assert.equal(resolved[0].venuePath,"/destination/seminole-canyon-state-park");
    assert.equal(resolved[0].countySlug,"val-verde");
    assert.equal(resolved[0].id,"tpwd:"+rows[7][3]);
    assert.match(resolved[0].summary,/0.75-mile/);
  }
  for (const variants of [[aliases[0]],[primary,{...aliases[0],county:"Other"}],[primary,{...aliases[0],nearestTown:"Other"}],[primary,{...aliases[0],slug:"unreviewed-seminole-campus"}]]) {
    assert.equal(compile(one,variants)(now).length,0);
  }
  assert.equal(compile({...catalog,generatedAt:"2026-12-23T08:00:00Z"},parks)(now).length,0);
  assert.equal(compile(catalog,parks)(new Date("2027-01-02T12:00:00Z")).length,0);
  assert.equal(compile({...catalog,events:[]},parks)(now).length,0);
});
