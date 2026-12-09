import assert from "node:assert/strict";
import { test } from "node:test";
import { projectLandingCalendarResult, projectLandingGuide } from "../events/landing-payload";
import type { MajorEventGuideDirectoryItem } from "../major-event-directory.server";
import type { TexasEventRecord } from "../events/texas-event-record";
import type { ResolvedEventTicketCta } from "../events/ticketing";

test("event directory retains all rendered links and descriptions in the original order", () => {
  const guides: MajorEventGuideDirectoryItem[] = ["day-one", "day-two"].map(slug => ({
    slug, href: `/event/${slug}`, name: slug, detail: "Verified date · Palestine",
    city: "Palestine", countyName: "Anderson", category: "culture", region: "piney-woods",
    startDate: "2026-12-09", sourceCheckedAt: "2026-12-08",
  }));
  assert.deepEqual(guides.map(projectLandingGuide), guides.map(({ slug, href, name, detail }) => ({ slug, href, name, detail })));
  assert.ok(JSON.stringify(guides.map(projectLandingGuide)).length < JSON.stringify(guides).length);
});

test("calendar result projection preserves date labels, official and related links, and exact ticket CTA", () => {
  const record: TexasEventRecord = {
    id: "test:event", slug: "example", title: "Example", summary: "Verified summary.",
    guidePath: "/event/example", city: "Palestine", countyName: "Anderson", countySlug: "anderson",
    venueName: "Example venue", venuePath: "/sports-venue/example", region: "piney-woods",
    category: "music", officialEventUrl: "https://example.com/event", startDate: "2026-12-09",
    status: "scheduled", lastVerifiedAt: "2026-12-08", lastUpdatedAt: "2026-12-08",
  };
  const ticketCta: ResolvedEventTicketCta = {
    href: "https://example.com/event/tickets", label: "Find Tickets →", provider: "ticketmaster",
    isAffiliate: true, rel: "sponsored nofollow noopener noreferrer", disclosure: "Affiliate link",
    sourceName: "Ticketmaster", lastVerifiedAt: "2026-12-08",
  };
  const result = { ...record, dateLabel: "Dec. 9", additionalDates: ["Dec. 10"], additionalDateCount: 1,
    lastVerifiedLabel: "Dec. 8", statusLabel: "Scheduled", ticketCta };
  const projected = projectLandingCalendarResult(result);
  assert.deepEqual(projected, {
    id: record.id, category: record.category, guidePath: record.guidePath, title: record.title,
    city: record.city, countyName: record.countyName, venueName: record.venueName, venuePath: record.venuePath,
    summary: record.summary, officialEventUrl: record.officialEventUrl, dateLabel: result.dateLabel,
    additionalDates: result.additionalDates, additionalDateCount: 1, lastVerifiedLabel: result.lastVerifiedLabel,
    statusLabel: result.statusLabel, ticketCta,
  });
  assert.strictEqual(projected.ticketCta, ticketCta);
  assert.equal("ticketing" in projected, false);
  assert.ok(JSON.stringify(projected).length < JSON.stringify(result).length);
});
