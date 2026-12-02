import test from "node:test";
import assert from "node:assert/strict";
import { parseTpwdCalendar, assertNoDiscoveryCollapse } from "./sync-tpwd-calendar.mjs";

const NOW = new Date("2026-10-21T18:00:00Z");
const link = (title, path) => '<h3><a href="' + path + '">' + title + "</a></h3>";
const listing = (date, title, path) => '<div class="vevent event"><div class="event_details"><abbr class="dtstart">' + date + '</abbr><div>9:00a</div><abbr class="dtend">End Date</abbr></div><div class="event_body">' + link(title, path) + '</div></div>';

test("imports dated park activity facts without copying prose", () => {
  const html = [
    link("Forest Trail Hike", "/calendar/martin-dies-jr/forest-trail-hike/2026-10-22"),
    "<p>Copyrighted description must not be stored</p>",
    link("Tiny Trailblazers", "/calendar/lake-somerville-birch-creek/tiny-trailblazers-1/2026-10-22"),
  ].join("");
  const events = parseTpwdCalendar(html, NOW);
  assert.equal(events.length, 2);
  assert.equal(events[0].startDate, "2026-10-22");
  assert.ok(events.every(e => !JSON.stringify(e).includes("Copyrighted")));
  assert.equal(events[0].parkKey, "martin-dies-jr");
});
test("excludes routine, admin, malformed, expired and far future listings", () => {
  const html = [
    link("Visitor Center Hours", "/calendar/some-park/visitor-center/2026-10-22"),
    link("TPWD Job Fair", "/calendar/some-park/job-fair/2026-10-22"),
    link("Nature Walk", "/calendar/some-park/nature-walk/2026-10-20"),
    link("Stargazing", "/calendar/some-park/stargazing/2027-03-03"),
    link("Birding Walk", "/calendar/some-park/birding/2026-10-23"),
    link("Birding Walk", "https://scam.example/calendar/some-park/birding/2026-10-23"),
    link("Birding Walk", "/calendar/some-park/birding/not-a-date"),
  ].join("");
  assert.deepEqual(parseTpwdCalendar(html, NOW).map(e => e.title), ["Birding Walk"]);
});
test("includes unique festivals and interpretive programs that lack generic keywords", () => {
  const html = [
    link("TRAIL OF TERROR", "/calendar/lockhart/trail-of-terror/2026-10-22"),
    link("Pirates of the Canyon", "/calendar/palo-duro-canyon/pirates-of-the-canyon/2026-10-23"),
    link("Picnic in the Park", "/calendar/buescher/picnic-in-the-park/2026-10-22"),
    link("Texas A&M Galveston Career Fair", "/calendar/galveston/career/2026-10-22"),
    link("Education Center Open", "/calendar/martin-dies-jr/education-center-open/2026-10-22"),
    link("*Canceled* Taylor Site Guided Hike", "/calendar/guadalupe-river/taylor-site-guided-hike/2026-10-22"),
  ].join("");
  assert.deepEqual(parseTpwdCalendar(html, NOW).map(item => item.title), [
    "Picnic in the Park", "TRAIL OF TERROR", "Pirates of the Canyon",
  ]);
});
test("accepts nested dated program URL paths and rejects bad days", () => {
  const html = [
    link("Kids Golf Club", "/calendar/lockhart/not-my-programs/copy_of_kids2019-golf-club/2026-10-22"),
    link("Bad nested day", "/calendar/lockhart/not-my-programs/copy_of_kids2019-golf-club/2026-02-30"),
  ].join("");
  const events = parseTpwdCalendar(html, NOW);
  assert.equal(events.length, 1);
  assert.equal(events[0].parkKey, "lockhart");
});

test("recurring program links inherit only explicit calendar month and vevent day", () => {
  const html = [
    "<h2>December 2026</h2>",
    listing("Dec 2", "Whooper Walk (Registration Required)", "/calendar/goose-island/whooper-walk-registration-required"),
    "<p>Unrelated descriptive text. No copied content.</p>",
    listing("Dec 3", "Kids Golf Club", "/calendar/lockhart/not-my-programs/copy_of_kids2019-golf-club"),
    "<h2>January 2027</h2>",
    listing("Jan 5", "Bird Walk", "/calendar/some-park/bird-walk"),
  ].join("");
  const events = parseTpwdCalendar(html, new Date("2026-12-01T15:00:00Z"));
  assert.equal(events.length, 3);
  assert.deepEqual(events.map(e => e.startDate), ["2026-12-02", "2026-12-03", "2027-01-05"]);
  assert.equal(events[0].officialUrl, "https://tpwd.texas.gov/calendar/goose-island/whooper-walk-registration-required/2026-12-02");
  assert.equal(events[1].officialUrl, "https://tpwd.texas.gov/calendar/lockhart/not-my-programs/copy_of_kids2019-golf-club/2026-12-03");
});

test("undated program paths never receive guessed years, distant prose dates or routine programs", () => {
  const items = [
    link("Program without month header", "/calendar/park/undated-program"),
    "<h2>December 2026</h2>",
    "<p>Dec 3 is referenced in general prose.</p>",
    "<p>" + "unrelated words ".repeat(40) + "</p>",
    link("Distant reference is not an event date", "/calendar/park/distant-program"),
    listing("Dec 4", "Nature Center Open", "/calendar/park/nature-center-open"),
    listing("Dec 5", "Hike Cancelled", "/calendar/park/hike-cancelled"),
    "<h2>February 2027</h2>",
    listing("Feb 30", "Invalid calendar date", "/calendar/park/invalid-day"),
  ].join("");
  assert.deepEqual(parseTpwdCalendar(items, new Date("2026-12-01T15:00:00Z")), []);
});

test("deduplicates calendar links across repeated source sections", () => {
  const same = link("Night Sky Tour", "/calendar/park/night-sky/2026-10-25");
  assert.equal(parseTpwdCalendar(same + same, NOW).length, 1);
});

test("Texas-local today and short visitor program titles survive source parsing", () => {
  const html = [
    link("Yoga", "/calendar/buescher/yoga/2026-12-01"),
    link("Walk", "/calendar/buescher/walk/2026-11-30"),
  ].join("");
  const events = parseTpwdCalendar(html, new Date("2026-12-02T01:00:00Z"));
  assert.deepEqual(events.map(e => e.title), ["Yoga"]);
});

test("unexpected source coverage collapse leaves older published data intact", () => {
  const now = new Date("2026-12-01T15:00:00Z");
  const previous = { events: Array.from({ length: 100 }, (_, id) => ({
    title: "Program " + id, startDate: "2026-12-05",
    officialUrl: "https://tpwd.texas.gov/calendar/park/program-" + id + "/2026-12-05",
  })) };
  assert.throws(() => assertNoDiscoveryCollapse(Array.from({length: 30}), previous, now), /source parsed only/);
  assert.doesNotThrow(() => assertNoDiscoveryCollapse(Array.from({length: 80}), previous, now));
  assert.doesNotThrow(() => assertNoDiscoveryCollapse(Array.from({length: 30}), {events: []}, now));
  assert.throws(() => assertNoDiscoveryCollapse(Array.from({length: 2501}), previous, now), /2,500/);
});

test("excludes official agency recruiting and professional-training events from visitor catalog", () => {
  const html = [
    link("Angler Education Instructor Training Workshop", "/calendar/education/angler-ed/training/2026-12-05"),
    link("Project WILD Workshop", "/calendar/education/project-wild/2026-12-05"),
    link("Wildlife Tax Valuation Workshop", "/calendar/wildlife/valuation/2026-12-05"),
    link("JBSA Ft. Sam Houston Job & Resource Fair", "/calendar/recruiting/resource-fair/2026-12-05"),
    link("Fly Fishing at the Buda Trout Stocking", "/calendar/education/fly-fishing-buda/2026-12-05"),
  ].join("");
  const rows = parseTpwdCalendar(html, new Date("2026-12-01T15:00:00Z"));
  assert.deepEqual(rows.map(e => e.title), ["Fly Fishing at the Buda Trout Stocking"]);
});
