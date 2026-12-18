import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  BUSINESS_SITE_SELECTION, BUSINESS_PLANNING_URLS,
  EVENT_PLANNING_SOURCES, BUSINESS_STARTUP_PLANNING_SOURCES, BUSINESS_RELOCATION_PLANNING_SOURCES,
} from "../../src/data/corporate-business-authority.ts";

const origin = process.env.PRODUCTION_ORIGIN ?? "https://texasdefined.com";
const evidence = {
  "/corporate-events": {
    markers: ["How do you compare corporate event venues in Texas?", "Illustrative budget comparison", "construction-phase changes"],
    sources: EVENT_PLANNING_SOURCES,
  },
  "/article/corporate-relocation-to-texas": {
    markers: ["How to build a defensible Texas site decision", "Illustrative arithmetic, not Texas market pricing"],
    sources: BUSINESS_RELOCATION_PLANNING_SOURCES,
  },
  "/start-a-business-in-texas": {
    markers: ["Which checks should happen before you sign a lease?", "Home-based consulting business", "Retail storefront", "Food-service operation"],
    sources: BUSINESS_STARTUP_PLANNING_SOURCES,
  },
  ...Object.fromEntries(Object.entries(BUSINESS_SITE_SELECTION).map(([slug, guide]) => [
    "/texas-industries/" + slug, {
      markers: ["site-selection-heading", "Site-selection source review:", ...guide.scenarios.map((scenario) => scenario.title)],
      sources: guide.sources,
    },
  ])),
};
const results = [];
for (const path of BUSINESS_PLANNING_URLS) {
  try {
    const response = await fetch(origin + path + "?corporate_authority_verify=" + encodeURIComponent(process.env.GITHUB_SHA ?? Date.now()), {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(25_000),
      headers: { "user-agent": "TexasDefined Corporate Business Authority GET verifier", "cache-control": "no-cache" },
    });
    const html = await response.text();
    const canonical = (html.match(/<link\b[^>]*>/gi) ?? []).filter((tag) => /\brel=["']canonical["']/i.test(tag));
    assert.equal(response.status, 200);
    assert.equal(canonical.length, 1);
    assert(canonical[0].includes('href="' + origin + path + '"'), "canonical mismatch");
    assert(!(html.match(/<meta\b[^>]*>/gi) ?? []).some((tag) => /name=["']robots["']/i.test(tag) && /content=["'][^"']*noindex/i.test(tag)), "unexpected noindex");
    assert((html.match(/<h1\b/gi) ?? []).length === 1, "expected single H1");
    assert(html.includes("application/ld+json"), "JSON-LD missing");
    for (const marker of evidence[path].markers) assert(html.includes(marker), "missing authority section: " + marker);
    for (const source of evidence[path].sources) assert(html.includes('href="' + source.url + '"'), "missing official source link: " + source.url);
    results.push({ path, pass: true, status: response.status, canonical: origin + path, markerCount: evidence[path].markers.length, sourceCount: evidence[path].sources.length });
    console.log("PASS", path);
  } catch (error) {
    results.push({ path, pass: false, message: error.message });
    console.error("FAIL", path, error.message);
  }
}
try {
  const sitemap = await fetch(origin + "/sitemap.xml", { method: "GET", signal: AbortSignal.timeout(25_000) });
  assert.equal(sitemap.status, 200);
  const body = await sitemap.text();
  for (const path of BUSINESS_PLANNING_URLS) assert(body.includes("<loc>" + origin + path + "</loc>"), "sitemap missing " + path);
  results.push({ path: "/sitemap.xml", pass: true, count: BUSINESS_PLANNING_URLS.length });
} catch (error) {
  results.push({ path: "/sitemap.xml", pass: false, message: error.message });
}
mkdirSync(".artifacts", { recursive: true });
writeFileSync(".artifacts/corporate-business-authority-production.json", JSON.stringify({ origin, checkedAt: new Date().toISOString(), results }, null, 2) + "\n");
if (results.some((result) => !result.pass)) process.exitCode = 1;
