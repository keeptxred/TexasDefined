import assert from "node:assert/strict";
import { test } from "node:test";
import { shouldRunMardiGrasAcceptance as run } from "./scope-mardi-gras-acceptance.mjs";

const head = "bc7b89297280256a934cacff70fac2eeb60ab344";
const baseline = "be735813dc25c7554e06f6b06511f4b59fd211be";
const exact = { head, baseline, shared: false, groups: { events: false }, changedFiles: ["src/data/high-school-football/football-registry.json"] };
const event = "workflow_run";

test("run both manual events and only skip a complete unrelated production plan", () => {
  assert.equal(run(exact, head, event), false);
  assert.equal(run(exact, head, "workflow_dispatch"), true);
  assert.equal(run(exact, head, "issue_comment"), true);
});
test("retain deployed changes across multiple merged commits and shared routes", () => {
  const deployed = { ...exact, shared: true, groups: { events: true }, changedFiles: [".github/workflows/mardi-gras-production-browser.yml",".github/workflows/validate-hunting-authority.yml",".github/workflows/verify-seguin-production-browser.yml",".github/workflows/verify-texas-deer-all-counties.yml","ops/editorial/five-authority-refresh-groups.json","public/expedia-travel.js","public/images/editorial/optimized/alvin-museum-v1/our-band-alvin-26147334682-1000.webp","public/images/hunting/rio-grande-wild-turkey-buffalo-lake.webp","scripts/ci/monitor-five-authority-refresh.mjs","scripts/ci/van-zandt-html-contract.mjs","scripts/ci/van-zandt-html-contract.test.mjs","scripts/ci/verify-authority-canonical-freshness.mjs","scripts/ci/verify-bing-football-sitemap-production.mjs","scripts/ci/verify-changed-museum-production.mjs","scripts/ci/verify-changed-museum-production.test.mjs","scripts/ci/verify-football-b007-targeted-production.mjs","scripts/ci/verify-museum-production.mjs","scripts/ci/verify-seguin-production-browser.mjs","scripts/ci/verify-turkey-hunting-browser.mjs","scripts/data/recover-texas-deer-8358.mjs","scripts/data/recover-texas-deer-8358.node-test.mjs","scripts/data/refresh-camping-alerts.mjs","scripts/data/validate-high-school-football-platform.mjs","scripts/data/validate-hunting-authority.mjs","scripts/data/validate-sports-editorial-authority.mjs","scripts/data/verify-alvin-brazoria-authority.mjs","scripts/data/verify-texas-deer-all-counties.mjs","src/assets/texas-december-bowl-trips-2026-hero.svg","src/components/dogs/DogsHubPage.tsx","src/components/editorial/AlvinHistoricalPhotographs.tsx","src/components/editorial/CategoryPage.tsx","src/components/hunting/HuntingAuthority.tsx","src/components/hunting/HuntingSchema.tsx","src/components/hunting/TurkeySeasonGuide.tsx","src/data/coastal-heritage-authority.ts","src/data/fixtures/lazy-standalone-evergreen.ts","src/data/fixtures/texas-december-bowl-trips-2026.ts","src/data/fixtures/texas-high-school-football-2026-calendar.ts","src/data/museum-expansion-statewide-wave4.ts","src/lib/seo.ts","src/routes/$kind.$slug.tsx","src/routes/destination.$slug.tsx","src/routes/sports.friday-night-lights.lazy.tsx","src/routes/sports.lazy.tsx","src/routes/texas-tailgating-guide.lazy.tsx","src/routes/texas-tailgating-guide.tsx"] };
  assert.equal(run(deployed, head, event), true);
  assert.equal(run({ ...exact, shared: true }, head, event), true);
  assert.equal(run({ ...exact, groups: { events: true } }, head, event), true);
  for (const path of ["src/data/major-event-expanded-authority-tranche25.server.ts","src/data/major-event-expanded-authority-tranche52.server.ts","src/data/major-event-schema-enrichment-batch6.server.ts","src/data/major-event-schema-enrichment-batch27.server.ts","src/data/major-event-schema-enrichment-batch32.server.ts","src/routes/events.mardi-gras.lazy.tsx","src/routes/event.$slug.tsx","src/routes/event.$slug.lazy.tsx","src/data/events/mardi-gras-new-festivals-2027.server.ts","src/data/events/mardi-gras-companion-events-2027.server.ts","scripts/events/check-mardi-gras-official-sources.mjs","scripts/events/parse-mardi-gras-official-facts.mjs","scripts/events/sync-mardi-gras-protected-2027.mjs","src/data/events/mardi-gras-verified-source-updates.json","src/data/events/mardi-gras-auto-published.server.ts","src/data/major-event-page.server.ts","scripts/ci/verify-authority-canonical-freshness.mjs","scripts/ci/verify-mardi-gras-browser.mjs",".github/workflows/mardi-gras-production-browser.yml","scripts/ci/scope-mardi-gras-acceptance.mjs","scripts/ci/scope-mardi-gras-acceptance.test.mjs"]) {
    assert.equal(run({ ...exact, changedFiles: [path] }, head, event), true, path);
  }
});
test("cannot skip when protected release artifact is missing, inconsistent or incomplete", () => {
  for (const plan of [null, {}, { ...exact, head: baseline }, { ...exact, baseline: "" },
    { ...exact, shared: undefined }, { ...exact, groups: {} },
    { ...exact, changedFiles: [] }, { ...exact, changedFiles: [null] }]) {
    assert.equal(run(plan, head, event), true);
  }
});
