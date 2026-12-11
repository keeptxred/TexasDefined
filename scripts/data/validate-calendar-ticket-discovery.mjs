/** Exercise the actual server projection, not a parallel implementation. */
import assert from "node:assert/strict";
import { build } from "esbuild";
const bundle = await build({ entryPoints: ["src/data/events/texas-event-calendar.server.ts"], bundle: true, write: false, platform: "node", format: "esm", logLevel: "silent" });
const { buildGlobalEventCalendarServer } = await import("data:text/javascript;base64," + Buffer.from(bundle.outputFiles[0].contents).toString("base64"));
const day = "2035-12-12";
const search = { featured: "", location: "", start: "", end: "", category: "", venue: "" };
const event = (id, extra = {}) => ({
  id, slug: id, title: id, summary: "", guidePath: "/events", startDate: day,
  city: "Houston", region: "gulf-coast", category: "culture", officialEventUrl: "https://www.ticketmaster.com/event/123",
  status: "scheduled", lastVerifiedAt: "2035-12-01", lastUpdatedAt: "2035-12-01", ...extra,
});
const ticketing = (saleStatus = "on-sale", extra = {}) => ({
  offers: [], links: [{ provider: "ticketmaster", officialTicketUrl: "https://www.ticketmaster.com/event/123",
    saleStatus, source: { kind: "provider", name: "Ticketmaster" }, lastVerifiedAt: "2035-12-01", ...extra }],
});
const community = Array.from({ length: 48 }, (_, i) => event("community-" + String(i).padStart(2, "0")));
const rows = [
  ...community,
  event("later-01-sold-out", { ticketing: ticketing("sold-out") }),
  event("later-02-cancelled", { status: "cancelled", ticketing: ticketing() }),
  event("later-03-expired", { ticketing: ticketing("on-sale", { officialExpiresAt: "2000-01-01" }) }),
  event("later-04-homepage", { ticketing: ticketing("on-sale", { officialTicketUrl: "https://www.ticketmaster.com/" }) }),
  ...Array.from({ length: 8 }, (_, i) => event("ticket-" + i, { ticketing: ticketing(), city: i === 7 ? "Dallas" : "Houston" })),
];
const view = buildGlobalEventCalendarServer(rows, search);
assert.equal(view.totalCount, rows.length);
assert.equal(view.occurrenceCount, rows.length);
assert.deepEqual(view.results.map(x => x.id), community.map(x => x.id));
assert.equal(view.ticketDiscovery.length, 6);
assert.deepEqual(view.ticketDiscovery.map(x => x.id), Array.from({ length: 6 }, (_, i) => "ticket-" + i));
assert.ok(view.ticketDiscovery.every(x => x.ticketCta.href === "https://www.ticketmaster.com/event/123"));
assert.equal(new Set([...view.results, ...view.ticketDiscovery].map(x => x.id)).size, 54);
const filtered = buildGlobalEventCalendarServer(rows, { ...search, category: "tickets", location: "city:Houston", start: day, end: day });
assert.equal(filtered.totalCount, 7);
assert.ok(filtered.results.every(x => x.city === "Houston" && x.ticketCta));
assert.equal(filtered.ticketDiscovery.length, 0);
const wrongDate = buildGlobalEventCalendarServer(rows, { ...search, start: "2035-12-13", end: "2035-12-13" });
assert.equal(wrongDate.ticketDiscovery.length, 0);
assert.equal(wrongDate.results.length, 0);
const empty = buildGlobalEventCalendarServer(community, search);
assert.equal(empty.ticketDiscovery.length, 0);
const visible = buildGlobalEventCalendarServer([event("aaa", { ticketing: ticketing() }), ...rows], search);
assert.ok(visible.results.some(x => x.ticketCta));
assert.equal(visible.ticketDiscovery.length, 0);
console.log("PASS: chronological rows/counts preserved; bounded exact-ticket discovery and ticket-only filter honor existing eligibility, dates and location");


// Calendar civil-date labels must retain the exact UTC presentation even when
// the formatter objects are reused across requests and Texas-day boundaries.
const december = buildGlobalEventCalendarServer(rows, { ...search, start: day, end: day });
assert.equal(december.monthLabel, "December 2035");
assert.equal(december.dateSummary, "Selected December 12, 2035.");
assert.equal(december.resultsHeading, "Events on December 12, 2035");
assert.equal(december.calendarDays.find(x => x.date === day)?.selected, true);
assert.ok(december.calendarDays.find(x => x.date === day)?.ariaLabel.endsWith("December 12, 2035"));
assert.equal(december.results[0].dateLabel, "December 12, 2035");
assert.equal(december.results[0].lastVerifiedLabel, "December 1, 2035");
const leap = buildGlobalEventCalendarServer([], { ...search, start: "2028-02-29", end: "2028-02-29" });
assert.equal(leap.monthLabel, "February 2028");
assert.equal(leap.calendarDays.find(x => x.date === "2028-02-29")?.ariaLabel, "29, February 29, 2028, no events");
assert.equal(leap.totalCount, 0);
assert.deepEqual(buildGlobalEventCalendarServer(rows, { ...search, start: day, end: day }), december);


// Independently compare every day cell against the original occurrence predicate,
// including events that span the grid edge and same-day / multi-day records.
const dateAt = (offset) => new Date(Date.UTC(2028, 1, 1 + offset)).toISOString().slice(0, 10);
const inventory = Array.from({ length: 420 }, (_, index) => {
  const start = (index * 17 % 120) - 45;
  const end = start + index % 22;
  return event("interval-" + index, {
    startDate: dateAt(start),
    endDate: index % 5 ? dateAt(end) : undefined,
    venueId: index % 2 ? "venue-a" : "venue-b",
  });
});
for (const venue of ["", "venue-a", "venue-b", "missing"]) {
  const projection = buildGlobalEventCalendarServer(inventory, { ...search, venue, start: "2028-02-29", end: "2028-02-29" });
  const matching = inventory.filter(record => !venue || record.venueId === venue);
  for (const cell of projection.calendarDays) {
    assert.equal(cell.count, matching.filter(record => record.startDate <= cell.date && (record.endDate ?? record.startDate) >= cell.date).length, cell.date + " " + venue);
  }
}
console.log("PASS: exact day-cell counts and UTC date labels retained across venue filters and overlapping date ranges");
