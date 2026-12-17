import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  BUSINESS_PLANNING_REVIEWED_ON, BUSINESS_PLANNING_REVIEW_DUE,
  BUSINESS_PLANNING_URLS, BUSINESS_SITE_SELECTION,
  EVENT_PLANNING_SOURCES, BUSINESS_STARTUP_PLANNING_SOURCES, BUSINESS_RELOCATION_PLANNING_SOURCES,
} from "../../src/data/corporate-business-authority.ts";

const expected = [
  "/corporate-events",
  "/article/corporate-relocation-to-texas",
  "/start-a-business-in-texas",
  "/texas-industries/corporate-professional-services",
  "/texas-industries/advanced-manufacturing",
  "/texas-industries/trade-transportation-logistics",
  "/texas-industries/technology-semiconductors",
  "/texas-industries/aerospace-aviation-defense",
  "/texas-industries/hospitality-tourism-culture",
  "/texas-industries/financial-services",
];
assert.deepEqual([...BUSINESS_PLANNING_URLS].sort(), expected.sort());
const industry = readFileSync("src/data/texas-industries.ts", "utf8");
const detail = readFileSync("src/routes/texas-industries_.$slug.lazy.tsx", "utf8");
const event = readFileSync("src/components/events/CorporateEventPlanningEvidence.tsx", "utf8");
const eventRoute = readFileSync("src/routes/corporate-events.lazy.tsx", "utf8");
const startup = readFileSync("src/components/business/StartBusinessTexasGuide.tsx", "utf8");
const article = readFileSync("src/data/fixtures/relocation-authority-expansion.ts", "utf8")
  .split("const corporateRelocation = base({")[1].split("const employeeRelocation = base({")[0];
const seenAnswers = new Set();
for (const [slug, guide] of Object.entries(BUSINESS_SITE_SELECTION)) {
  assert(industry.includes(slug), "A sector must already exist: " + slug);
  assert(guide.title.endsWith("?"));
  assert(guide.answer.length >= 150);
  assert(!seenAnswers.has(guide.answer), "Every sector needs distinct original guidance");
  seenAnswers.add(guide.answer);
  assert.equal(guide.scenarios.length, 2);
  for (const scenario of guide.scenarios) assert(scenario.evidence.length >= 180);
  assert(guide.decision.length >= 150);
  assert(guide.sources.length >= 3);
}
assert(detail.includes("BUSINESS_SITE_SELECTION[industry.slug]"));
assert(detail.includes("planning.sources.map"));
assert(detail.includes("Site-selection source review:"));
assert(eventRoute.includes("<CorporateEventPlanningEvidence />"));
assert(event.includes("not venue prices") && event.includes("not to estimate what these venues charge"));
assert(event.includes("No") || event.includes("does not hold bookings"));
assert(event.includes("construction-phase changes"));
assert(event.includes("<th scope=\"col\"") && event.includes("<th scope=\"row\""));
assert(!startup.includes("www.sos.state.tx.us"), "Legacy SOS migration redirect is not an official instructions page");
assert(startup.includes("https://www.sos.texas.gov/business/form-205-instructions"));
assert(startup.includes("Home-based consulting business") && startup.includes("Retail storefront") && startup.includes("Food-service operation"));
assert(article.includes("Illustrative arithmetic, not Texas market pricing"));
for (const source of BUSINESS_RELOCATION_PLANNING_SOURCES) assert(article.includes(source.url));
const sources = [...EVENT_PLANNING_SOURCES, ...BUSINESS_STARTUP_PLANNING_SOURCES, ...BUSINESS_RELOCATION_PLANNING_SOURCES,
  ...Object.values(BUSINESS_SITE_SELECTION).flatMap((guide) => guide.sources)];
for (const {url, label} of sources) {
  assert.equal(new URL(url).protocol, "https:");
  assert(label.length > 10);
}
const date = (date) => Date.parse(date + "T12:00:00Z");
assert.match(BUSINESS_PLANNING_REVIEWED_ON, /^\d{4}-\d{2}-\d{2}$/);
assert.match(BUSINESS_PLANNING_REVIEW_DUE, /^\d{4}-\d{2}-\d{2}$/);
assert.equal((date(BUSINESS_PLANNING_REVIEW_DUE) - date(BUSINESS_PLANNING_REVIEWED_ON)) / 86400000, 90);
assert(date(BUSINESS_PLANNING_REVIEWED_ON) <= Date.now() + 86400000, "Do not future-date source evidence");
console.log("10 existing corporate/business authority routes: scoped evidence, distinct use cases, source links, review cadence, disclosure checks passed");
