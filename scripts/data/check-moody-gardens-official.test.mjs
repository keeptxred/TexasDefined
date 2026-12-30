import { normalizeMoodyGardensTextEntities } from "../production/moody-gardens-html-entities.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  operatorVisibleText,
  validateOperatorEvidence,
  validateEditorialReview,
  validateOperatorEarlyClosureNotice,
  targetSources,
} from "./check-moody-gardens-official.mjs";

const discovery = targetSources[0];
const html = (content) => `<!doctype html><head><title>Moody Gardens</title><script>const hidden="now open";</script></head><body><main>${content}</main></body>`;

test("normalizes public HTML entities and removes script false positives", () => {
  const text = operatorVisibleText(html("<h2>Galveston Children&#39;s Museum</h2><p>Now open daily</p>"));
  assert.match(text, /Galveston Children's Museum/);
  assert.match(text, /Now open daily/);
  assert.doesNotMatch(text, /const hidden/);
});

test("accepts a current museum statement in rendered operator copy", () => {
  const content = "<h2>Galveston Children&#8217;s Museum</h2><p>Now open daily during attraction hours, with 9 to 10 AM reserved for museum members.</p><p>Audience Recognition Theater downstairs</p><p>Guests age 2 and older need a museum admission ticket, or a ticket that includes Galveston Children&#39;s Museum admission.</p>";
  assert.deepEqual(validateOperatorEvidence(discovery, html(content)), []);
});

test("a new members-only time must be rechecked if the operator no longer publishes it", () => {
  const content = "<h2>Galveston Children's Museum</h2><p>Now open daily during attraction hours.</p><p>Audience Recognition Theater downstairs</p>";
  const errors = validateOperatorEvidence(discovery, html(content));
  assert.ok(errors.some((message) => message.includes("9 to 10 AM reserved for museum members")));
});

test("museum inclusion must be reviewed when the operator no longer confirms it", () => {
  const content = "<h2>Galveston Children's Museum</h2><p>Now open daily during attraction hours, with 9 to 10 AM reserved for museum members.</p><p>Audience Recognition Theater downstairs</p><p>Guests age 2 and older must buy separate admission.</p>";
  const errors = validateOperatorEvidence(discovery, html(content));
  assert.ok(errors.some((message) => message.includes("ticket that includes Galveston Children's Museum admission")));
});

test("GCM's own admission page must preserve separate holiday closures and 9–10 member hour", () => {
  const admission = targetSources.find((source) => source.url === "https://www.galvestoncm.org/general-info-admission");
  assert.ok(admission, "dedicated GCM admission source must remain registered");
  const page = html("<h2>New Hours at Moody Gardens</h2><p>GCM Members Only 9 to 10 AM; 10:00 AM – 5:00 PM General Admission (Ages 2+) $15 per person. Special Event Hours 10:00 AM to 8:00 PM; parking procedures change after 4:00 PM.</p><p>Everybody Plays: $5 per person for up to 5 guests with SNAP or Medicaid benefits. Does not include special events.</p><p>Closed Christmas Day and the day of and the day after our Fairytale Ball. Guests can park behind the Discovery Pyramid.</p>");
  assert.deepEqual(validateOperatorEvidence(admission, page), []);
  const changed = page.replace("Fairytale Ball", "event omitted");
  assert.ok(validateOperatorEvidence(admission, changed).some((error) => error.includes("Fairytale Ball")));
  const faq = targetSources.find(source => source.url === "https://www.galvestoncm.org/faq");
  assert.ok(faq);
  const faqPage = html("<p>" + faq.markers.join(" / ") + "</p>");
  assert.deepEqual(validateOperatorEvidence(faq, faqPage), []);
  assert.ok(validateOperatorEvidence(faq, faqPage.replace("Christmas Eve", "withdrawn")).some(error => error.includes("Christmas Eve")));
  assert.ok(validateOperatorEvidence(admission, page.replace("$15 per person", "$18 per person")).some((error) => error.includes("$15 per person")));
  assert.ok(validateOperatorEvidence(admission, page.replace("$5 per person for up to 5 guests", "$8 per person for up to 5 guests")).some((error) => error.includes("$5 per person")));
  assert.ok(validateOperatorEvidence(admission, page.replace("SNAP or Medicaid benefits", "other eligibility")).some((error) => error.includes("SNAP or Medicaid benefits")));
});

test("four first-party exhibit and theater claims have bounded regression evidence", () => {
  for (const [url, visible, withdrawn] of [
    ["https://www.moodygardens.com/attractions/aquarium-pyramid", "Jellyfish Gallery Coral Reef Lab Flower Garden Banks Public Penguin Encounter Public Jelly Lab Tour Feed the Stingrays", "Flower Garden Banks"],
    ["https://www.moodygardens.com/attractions/rainforest-pyramid", "Giant River Otters Nightfall Sunrise Gallery", "Nightfall"],
    ["https://www.galvestoncm.org/exhibits", "Our Town Room to Grow Tinker Workshop", "Room to Grow"],
  ]) {
    const source = targetSources.find((item) => item.url === url);
    assert.ok(source, "missing exhibit source " + url);
    assert.deepEqual(validateOperatorEvidence(source, html("<p>" + visible + "</p>")), []);
    const changed = visible.replace(withdrawn, "");
    assert.ok(validateOperatorEvidence(source, html("<p>" + changed + "</p>")).some(e => e.includes(withdrawn)), url);
    if (url.endsWith("/aquarium-pyramid")) {
      for (const marker of ["Public Penguin Encounter", "Public Jelly Lab Tour", "Feed the Stingrays"]) {
        const absent = visible.replace(marker, "");
        assert.ok(validateOperatorEvidence(source, html("<p>" + absent + "</p>")).some(e => e.includes(marker)), marker);
        const scriptOnly = html("<p>" + absent + "</p>") + "<script>" + marker + "</script>";
        assert.ok(validateOperatorEvidence(source, scriptOnly).some(e => e.includes(marker)), marker + " script-only");
      }
    }
  }
});

test("split editorial review and modification dates preserve historical proof and actual renewed guide review", () => {
  const curation = readFileSync("src/data/destination-curation-moody-gardens.ts", "utf8");
  assert.deepEqual(validateEditorialReview(curation, Date.parse("2026-12-30T12:00:00Z")), []);
  assert.ok(validateEditorialReview(curation, Date.parse("2027-02-01T12:00:00Z")).some(e => e.includes("days old")));
  assert.match(curation, /originalFullGuideReviewed: "2026-11-09"/);
  assert.match(curation, /fullGuideReviewed: "2026-12-30"/);
  assert.match(curation, /museumFactsReviewed: "2026-11-14"/);
  assert.match(curation, /holidayFactsReviewed: "2026-12-22"/);
  assert.match(curation, /ticketAndMuseumFollowupReviewed: "2026-12-30"/);
  assert.match(curation, /lastSubstantiveEdit: "2026-12-30"/);
});

test("holiday source controls fail on changed current price or separate-ticket scope", () => {
  for (const source of targetSources.filter(s => s.seasonalUntil)) {
    const current = html(source.markers.join(" . "));
    assert.deepEqual(validateOperatorEvidence(source, current), []);
    for (const marker of source.markers) assert.ok(validateOperatorEvidence(source, current.replace(marker, "withdrawn")).length > 0, marker);
  }
  const currentGuide = readFileSync("src/data/destination-curation-moody-gardens.ts", "utf8");
  assert.ok(!validateEditorialReview(currentGuide, Date.parse("2027-01-03T06:00:00Z")).some(e => e.includes("seasonal copy")), "historically dated season should not be represented as currently active");
  const ticket = targetSources.find(source => source.url === "https://www.moodygardens.com/attractions/tickets");
  assert.ok(ticket);
  const current = html(ticket.markers.join(" / "));
  assert.deepEqual(validateOperatorEvidence(ticket, current), []);
  assert.deepEqual(validateOperatorEvidence(ticket, current.replaceAll("Adult $", "Adult$")), []);
  assert.ok(validateOperatorEvidence(ticket, current.replace("$2 processing fee", "$5 processing fee")).some(e => e.includes("$2 processing fee")));
  assert.equal(2*60 + 2*49 + 4*2, 226);
  assert.equal(2*70 + 2*62 + 4*2, 272);
  assert.equal(272-226, 46);
  assert.ok(!validateEditorialReview(currentGuide, Date.parse("2027-01-03T05:59:00Z")).some(e => e.includes("seasonal copy")));
});

test("a generic navigation 'now open' cannot hide a museum closure", () => {
  const content = "<nav>Now open today</nav><h2>Galveston Children's Museum</h2><p>Temporarily closed during renovation; check for reopening.</p><p>Audience Recognition Theater downstairs</p>";
  assert.ok(validateOperatorEvidence(discovery, html(content)).some((error) => error.includes("no longer clearly")));
  assert.ok(validateOperatorEvidence(discovery, html(content)).some((error) => error.includes("conflicting closure")));
});

test("a source losing museum context fails even if the theater survives", () => {
  const content = "<h2>Galveston Children's Museum</h2><p>Renovation dates to be announced</p><p>Audience Recognition Theater remains open</p>";
  assert.ok(validateOperatorEvidence(discovery, html(content)).some((error) => error.includes("clearly identifies")));
});

test("age, future-dated review and expired holiday copy are independently gated", () => {
  const curation = 'sourceCheckedAt: "2026-11-09"\nHoliday in the Gardens is scheduled from November 21, 2026';
  assert.deepEqual(validateEditorialReview(curation, Date.parse("2026-11-11T12:00:00Z")), []);
  assert.ok(validateEditorialReview(curation, Date.parse("2027-01-04T12:00:00Z")).some((e) => e.includes("seasonal copy")));
  assert.ok(validateEditorialReview(curation, Date.parse("2026-12-15T12:00:00Z")).some((e) => e.includes("days old")));
  assert.ok(validateEditorialReview(curation, Date.parse("2026-11-06T00:00:00Z")).some((e) => e.includes("days old")));
  assert.ok(validateEditorialReview('sourceCheckedAt: "2026-99-99"', Date.parse("2026-11-11T12:00:00Z")).some((e) => e.includes("invalid")));
});

const sourceNotice = readFileSync("src/data/moody-gardens-visit-notice.ts", "utf8");
const closingHtml = (entry = "1:00 PM", date = "Monday, November 16, 2026") =>
  html(`<div role="status"><h2>Early Closure Notice: Monday, November 16</h2>
  <p>Moody Gardens has scheduled maintenance beginning at 2:00 PM on ${date}.
  Attractions close early (last entry at ${entry}).</p></div>`);

test("official early closing is reflected in a matching, time-limited editorial notice", () => {
  assert.deepEqual(
    validateOperatorEarlyClosureNotice(closingHtml(), sourceNotice, Date.parse("2026-11-14T00:00:00Z")), [],
  );
});

test("official last-entry time change triggers an editor review", () => {
  const issues = validateOperatorEarlyClosureNotice(closingHtml("12:00 PM"), sourceNotice, Date.parse("2026-11-14T00:00:00Z"));
  assert.ok(issues.some((issue) => issue.includes("last-entry time changed")));
});

test("operator date change triggers review, even when the attraction names remain", () => {
  const issues = validateOperatorEarlyClosureNotice(
    closingHtml("1:00 PM", "Tuesday, November 17, 2026"),
    sourceNotice,
    Date.parse("2026-11-14T00:00:00Z"),
  );
  assert.ok(issues.some((issue) => issue.includes("different date")));
});

test("the operator's stale notice is ignored after it expires, without resurrecting old copy", () => {
  assert.deepEqual(validateOperatorEarlyClosureNotice(closingHtml(), "", Date.parse("2026-11-19T00:00:00Z")), []);
  assert.deepEqual(validateOperatorEarlyClosureNotice(html("<p>Regular daily hours</p>"), "", Date.now()), []);
});

test("an undated operator closure notice fails closed", () => {
  const issues = validateOperatorEarlyClosureNotice(
    html("<h2>Early Closure Notice: Please check before visiting</h2><p>Last entry 1:00 PM.</p>"),
    sourceNotice,
    Date.parse("2026-11-14T00:00:00Z"),
  );
  assert.ok(issues.some((issue) => issue.includes("could not be verified")));
});

test("an operator cancellation/removal must fail while a timed editorial alert remains visible", () => {
  const officialHtml = html("<h2>Daily hours</h2><p>Regular attraction admission hours. Aquarium and Rainforest Pyramids.</p>");
  const noticeCode = [
    'heading: "Monday, Nov. 16: attractions close early"',
    'startsAt: "2026-11-13T00:00:00Z"',
    'expiresAt: "2026-11-17T06:00:00Z"',
  ].join("\n");
  const errors = validateOperatorEarlyClosureNotice(
    officialHtml, noticeCode, Date.parse("2026-11-14T17:00:00Z"),
  );
  assert.ok(errors.some((message) => message.includes("removed its early-closure announcement")));
});

test("the operator removal no longer triggers an alert after the announcement expires", () => {
  const officialHtml = html("<h2>Daily hours</h2><p>Regular admission hours.</p>");
  const noticeCode = 'startsAt: "2026-11-13T00:00:00Z"\nexpiresAt: "2026-11-17T06:00:00Z"';
  assert.deepEqual(
    validateOperatorEarlyClosureNotice(officialHtml, noticeCode, Date.parse("2026-11-17T06:00:00Z")), [],
  );
  assert.deepEqual(
    validateOperatorEarlyClosureNotice(officialHtml, noticeCode, Date.parse("2026-11-12T18:00:00Z")), [],
  );
});

test("missing or invalid alert dates cannot invent a currently displayed notice", () => {
  const officialHtml = html("<h2>Daily hours</h2>");
  assert.deepEqual(validateOperatorEarlyClosureNotice(officialHtml, "", Date.now()), []);
  assert.deepEqual(validateOperatorEarlyClosureNotice(officialHtml, 'startsAt: "2026-99-99"', Date.now()), []);
});


test("Moody Gardens editorial consolidates museum tickets into one sourced decision", () => {
  const guide = readFileSync("src/components/editorial/MoodyGardensSpotlights.tsx", "utf8");
  const curation = readFileSync("src/data/destination-curation-moody-gardens.ts", "utf8");
  const route = readFileSync("src/routes/destination.$slug.tsx", "utf8");
  const relationships = readFileSync("src/components/editorial/DestinationRelationships.tsx", "utf8");
  const booking = readFileSync("src/components/editorial/DestinationViatorBooking.tsx", "utf8");
  const comparison = readFileSync("docs/editorial/moody-gardens-comparative-authority-review-20261114.md", "utf8");
  assert.equal((guide.match(/Museum-only cost example/g) ?? []).length, 1);
  assert.equal((guide.match(/a ticket that includes Galveston Children's Museum admission/g) ?? []).length, 1);
  assert.match(guide, /9 to 10 AM is reserved for museum members/);
  assert.match(guide, /Two adults and two children ages 4–12 would pay \$60 before discounts/);
  assert.match(guide, /Thanksgiving Day/);
  assert.match(guide, /\$226 and the Value Pass totals \$272, a \$46 difference/);
  assert.match(guide, /\$2 processing fee per ticket/);
  assert.match(guide, /the museum charges from age 2/);
  assert.match(guide, /https:\/\/www\.galvestoncm\.org\/faq/);
  assert.match(guide, /https:\/\/www\.moodygardens\.com\/attractions\/tickets/);
  assert.doesNotMatch(guide, /December 18–25 calendar/);
  assert.match(guide, /Aquarium admission or an animal encounter\?/);
  assert.match(guide, /Do not assume an attraction pass reserves an encounter/);
  const aquarium = targetSources.find(row=>row.url.includes("/attractions/aquarium-pyramid"));
  assert.ok(aquarium);
  for (const marker of ["Public Penguin Encounter","Public Jelly Lab Tour","Feed the Stingrays"]) assert.ok(aquarium.markers.includes(marker));
  assert.doesNotMatch(guide, /const currentNotes/);
  assert.doesNotMatch(curation, /According to Moody Gardens, guests age 2 and older need/);
  assert.match(route, /showEntryPlanning && destination.slug !== "moody-gardens"/);
  assert.match(route, /destination.slug !== "moody-gardens" && relatedArticles.length/);
  assert.match(relationships, /!isMoodyGardens && <Container><TexasExplainedContextLinks/);
  assert.match(booking, /"moody-gardens"\].includes\(destination.slug\)/);
  for (const source of ["www.moodygardens.com/visitor-info/faq", "www.visitgalveston.com/directory/moody-gardens/", "www.galvestoncm.org/general-info-admission"]) {
    assert.ok(comparison.includes(source), "missing independently compared source: " + source);
  }
});


test("production acceptance handles the apostrophes in rendered museum admissions", () => {
  const original = "a ticket that includes Galveston Children's Museum admission";
  for (const encoded of [
    "Children&#x27;s",
    "Children&#39;s",
    "Children&#8217;s",
    "Children&#x2019;s",
    "Children&apos;s",
    "Children&rsquo;s",
    "Children’s",
    "Children's",
  ]) {
    const html = `<p>a ticket that includes Galveston ${encoded} Museum admission</p>`;
    assert.equal(normalizeMoodyGardensTextEntities(html).includes(original), true, encoded);
  }
  const incorrect = "<p>a ticket that does not cover the Galveston Children&#x27;s Museum</p>";
  assert.equal(normalizeMoodyGardensTextEntities(incorrect).includes(original), false);
  assert.throws(() => normalizeMoodyGardensTextEntities(null), /Expected serialized HTML/);
});


test("production museum extended-hours marker matches actual qualified visitor copy", () => {
  const guide = readFileSync("src/components/editorial/MoodyGardensSpotlights.tsx", "utf8");
  const verifier = readFileSync("scripts/production/verify-moody-gardens-production.mjs", "utf8");
  const marker = "Extended general admission to 8 p.m. applies only on selected events or seasonal dates";
  const publishedParagraph = guide.split("\n").find((line) => line.includes(marker));
  assert.ok(publishedParagraph, "actual paragraph lost the qualified extended-hours statement");
  const list = verifier.match(/const requiredFreshnessMarkers = \[([\s\S]*?)\];/)?.[1];
  assert.ok(list, "production required markers missing");
  assert.ok(list.includes(JSON.stringify(marker)), "production must require the exact qualified statement");
  assert.ok(!list.includes('"extended general admission to 8 p.m."'), "old false-positive lowercase marker remains");
  const accepted = normalizeMoodyGardensTextEntities(publishedParagraph);
  assert.equal(accepted.includes(marker), true);
  for (const bad of [
    accepted.replace(marker, ""),
    accepted.replace(marker, "Extended general admission to 8 p.m."),
    accepted.replace(marker, "Extended general admission to 8 p.m. applies every day"),
    accepted.replace(marker, "Extended general admission to 9 p.m. applies only on selected events or seasonal dates"),
  ]) assert.equal(bad.includes(marker), false);
});
