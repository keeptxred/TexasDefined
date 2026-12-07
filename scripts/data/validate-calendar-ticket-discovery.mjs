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
