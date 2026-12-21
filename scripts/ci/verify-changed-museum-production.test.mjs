import test from "node:test";
import assert from "node:assert/strict";
import { isMuseumProductionChange, isTransientMuseumTransportError, museumHttpFailure } from "./verify-changed-museum-production.mjs";

test("museum destination/catalog/template/photo sources trigger complete postdeploy acceptance", () => {
  for (const path of [
    "public/museum-verification-manifest.json",
    "src/data/alvin-museum-hero-local.json",
    "public/images/editorial/optimized/alvin-museum-v1/former-alvin-tx-post-office-640.webp",
    "scripts/ci/museum-primary-hero.mjs",
    "src/data/museum-visitor-faqs.ts",
    "src/data/museum-authority-network.ts",
    "src/data/museum-authority-heroes.ts",
    "src/data/museum-expansion-statewide-wave2.ts",
    "src/data/destination-query-runtime.ts",
    "src/routes/destination.$slug.tsx",
    "src/lib/commons-hero-attribution.ts",
    "scripts/ci/verify-museum-production.mjs",
  ]) {
    assert.equal(isMuseumProductionChange([path]), true, path);
  }
});
test("unrelated pages and the editorial-only museum execution ledger do not create unnecessary HTTP crawls", () => {
  for (const path of ["src/data/tax-calculator.ts", "src/routes/football.tsx", "docs/museums/STATEWIDE_IMPLEMENTATION_LEDGER_20261013.json", "src/data/museum-owner-inventory-parser.mjs"]) {
    assert.equal(isMuseumProductionChange([path]), false, path);
  }
});
test("the change plan must contain a real path list", () => {
  assert.throws(() => isMuseumProductionChange(undefined));
  assert.throws(() => isMuseumProductionChange({}));
});

test("only bounded museum transport failures qualify for retry, not content or HTTP failures", () => {
  for (const error of [
    Object.assign(new Error("The operation was aborted"), { name: "AbortError" }),
    Object.assign(new Error("Timed out"), { name: "TimeoutError" }),
    new TypeError("fetch failed"),
  ]) assert.equal(isTransientMuseumTransportError(error), true, error.name);
  for (const error of [
    new Error("HTTP 500"),
    new TypeError("Invalid URL"),
    new Error("Image license mismatch"),
    new Error("Wrong canonical"),
    null,
  ]) assert.equal(isTransientMuseumTransportError(error), false);
});


test("non-200 museum responses remain blocking without fabricated content conclusions", () => {
  const path = "/destination/texas-country-music-hall-of-fame-carthage";
  assert.equal(museumHttpFailure(path, 200), null);
  for (const status of [404, 429, 500, 503]) {
    assert.deepEqual(museumHttpFailure(path, status), {
      path, status, canonical: null, robots: null, primaryHero: null,
      primaryAlt: null, missingPhoto: null, issues: ["HTTP " + status],
    });
  }
});
