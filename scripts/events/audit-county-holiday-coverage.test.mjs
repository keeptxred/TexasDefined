import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { auditCountyHolidayCoverage, formatCountyHolidayIssue } from "./audit-county-holiday-coverage.mjs";

test("all counties receive holiday research status and past events do not become upcoming", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "td-county-holidays-"));
  const put = (p, content) => {
    fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true });
    fs.writeFileSync(path.join(root, p), content);
  };
  try {
    put("src/data/texas-places.ts", "const COUNTY_NAMES = `Gregg|Rusk|Upshur`.split('|');");
    put("src/data/major-event-index.ts", [
      "export const majorEventIndexRecords = [",
      '  { slug: "summer-music", name: "Summer Music", countySlug: "rusk",',
      '    startDate: "2026-12-10", category: "music", officialUrl: "https://example.org/music" }',
      "];",
    ].join("\n"));
    put("src/data/major-event-expanded-authority-tranche59.server.ts", [
      "const records = [",
      '  { slug: "christmas-in-gusherville", name: "Christmas in Gusherville",',
      '    countySlug: "gregg", startDate: "2026-11-14", category: "seasonal",',
      '    officialUrl: "https://gladewaterchamber.org/" }',
      "];",
    ].join("\n"));
    put("src/data/events/christmas-community-2026.server.ts", [
      "const verifiedOccurrences = [",
      '  { slug: "upshur-santa", title: "Upshur Santa",',
      '    countySlug: "upshur", startDate: "2026-12-08",',
      '    officialEventUrl: "https://example.org/upshur" }',
      "];",
    ].join("\n"));
    put("src/data/events/christmas-community-2026-county-backfill.server.ts", "export const records = [];");
    put("ops/editorial/chamber-event-sources.json", JSON.stringify({sources: [
      {organization:"Rusk Chamber",countySlugs:["rusk"],calendarUrl:"https://rusk.example.org/calendar",sourceKind:"public-calendar",priority:"holiday"},
      {organization:"Rusk City",countySlugs:["rusk"],calendarUrl:"https://city.example.org/events",sourceKind:"contact-only",priority:"standard"},
      {organization:"Upshur Future Contact",countySlugs:["upshur"],calendarUrl:"https://upshur.example.org",sourceKind:"empty-calendar",priority:"holiday"},
    ]}));
    const report = auditCountyHolidayCoverage(root, new Date("2026-11-22T12:00:00Z"), 3);
    assert.equal(report.summary.counties, 3);
    const gregg = report.counties.find(c => c.slug === "gregg");
    const upshur = report.counties.find(c => c.slug === "upshur");
    const rusk = report.counties.find(c => c.slug === "rusk");
    assert.equal(gregg.status, "historical-next-date-pending");
    assert.equal(gregg.lastConfirmed[0].slug, "christmas-in-gusherville");
    assert.equal(upshur.status, "upcoming-verified");
    assert.ok(upshur.lastConfirmed.some(e => e.slug === "christmas-in-gusherville"));
    assert.equal(rusk.status, "holiday-source-discovery-needed");
    const issue = formatCountyHolidayIssue(report);
    assert.match(issue, /Rusk County/);
    assert.match(issue, /Christmas in Gusherville/);
    assert.match(issue, /https:\/\/rusk.example.org\/calendar/);
    assert.match(issue, /public calendar/);
    assert.match(issue, /contact\/landing page only/);
    assert.equal(report.counties.find(c => c.slug === "rusk").sourceLeads.length, 2);
    assert.equal(report.counties.find(c => c.slug === "rusk").upcoming.length, 0,
      "A listed source is not a verified holiday date");
    assert.ok(!issue.includes("upshur.example.org"),
      "Only counties needing source discovery should show their source leads");

    // A future independently sourced holiday edition must join the inventory
    // without replacing the prior year's history or guessing another date.
    put("src/data/events/christmas-community-2027.server.ts", [
      "const verifiedOccurrences2027 = [",
      '  { slug: "rusk-christmas-parade-2027", title: "Rusk Christmas Parade",',
      '    countySlug: "rusk", startDate: "2027-12-04",',
      '    officialEventUrl: "https://example.org/rusk-parade-2027" }',
      "];",
     ].join("\n"));
    const followingYear = auditCountyHolidayCoverage(root, new Date("2027-11-22T12:00:00Z"), 3);
    assert.equal(followingYear.counties.find(c => c.slug === "rusk").status, "upcoming-verified");
    assert.equal(followingYear.counties.find(c => c.slug === "rusk").upcoming[0].lastConfirmedStart, "2027-12-04");
    assert.equal(followingYear.counties.find(c => c.slug === "upshur").status, "historical-next-date-pending");
    assert.equal(followingYear.counties.find(c => c.slug === "gregg").status, "historical-next-date-pending");
    const expiredYear = auditCountyHolidayCoverage(root, new Date("2028-01-05T12:00:00Z"), 3);
    assert.equal(expiredYear.counties.find(c => c.slug === "rusk").status, "historical-next-date-pending");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("statewide issue stays within the existing byte cap without dropping county work or source links", () => {
  const counties = Array.from({ length: 254 }, (_, i) => ({
    name: "Fixture " + i, slug: "fixture-" + i,
    status: i < 103 ? "holiday-source-discovery-needed"
      : i < 226 ? "historical-next-date-pending" : "upcoming-verified",
    sourceLeads: i < 103 ? [{
      organization: "Fixture " + i + " Chamber",
      calendarUrl: "https://example.org/calendar/" + i + "/" + "a".repeat(65),
      sourceKind: "public-calendar",
    }, ...(i < 37 ? [{
      organization: "Fixture " + i + " City",
      calendarUrl: "https://example.org/city/" + i + "/" + "b".repeat(65),
      sourceKind: "contact-only",
    }] : [])] : [],
    lastConfirmed: i >= 103 && i < 226 ? [{
      name: "Fixture " + i + " Historical Holiday Celebration",
      lastConfirmedStart: "2026-12-01",
    }, {
      name: "Fixture " + i + " Historical Community Festival",
      lastConfirmedStart: "2026-11-30",
    }] : [],
    upcoming: i >= 226 ? [{ lastConfirmedStart: "2027-01-01" }] : [],
  }));
  const report = { generatedAt: "2026-12-27T10:30:51.973Z", texasDate: "2026-12-27",
    summary: { counties: 254, withUpcomingVerified: 28, withHistoricalOnly: 123,
      withoutVerifiedHolidayEvidence: 103 }, counties };
  const before = JSON.stringify(report);
  const output = formatCountyHolidayIssue(report);
  assert.equal(JSON.stringify(report), before);
  assert.ok(Buffer.byteLength(output) <= 60000);
  assert.match(output, /Counties: 254; with upcoming verified events: 28; with only past editions: 123; without holiday evidence: 103/);
  const rows = output.split("\n").filter(line => /^- \[[ x]\]/.test(line));
  assert.equal(rows.length, 254);
  for (const county of counties) {
    const matches = rows.filter(row => row.includes("https://texasdefined.com/county/" + county.slug + ")"));
    assert.equal(matches.length, 1, county.slug);
    const row = matches[0];
    assert.ok(row.startsWith(county.status === "upcoming-verified" ? "- [x]" : "- [ ]"));
    for (const lead of county.sourceLeads) {
      assert.ok(row.includes(lead.organization));
      assert.ok(row.includes(lead.calendarUrl));
    }
    for (const edition of county.lastConfirmed) {
      assert.ok(row.includes(edition.name + " (" + edition.lastConfirmedStart + ")"));
    }
  }
  assert.match(output, /not date evidence/);
  assert.match(output, /Do not close until every county/);
  // An unbounded future source entry must still fail closed, not silently disappear.
  counties[0].sourceLeads[0].calendarUrl += "é".repeat(31000);
  assert.throws(() => formatCountyHolidayIssue(report), /exceed GitHub body size/);
});
