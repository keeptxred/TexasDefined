import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync(new URL("../../docs/fishing/read-fish-guide-2-acceptance-898721ec.json", import.meta.url), "utf8"));
assert.equal(d.exactSource, "898721ece18529618744fc2a8e6e5529f9b6abe7");
const urls = d.rows.map(r => r.path);
assert.equal(urls.length, 38);
assert.equal(new Set(urls).size, urls.length);
assert.equal(urls.filter(url => url.startsWith("/fishing/species/")).length, 28);
assert.equal(urls.filter(url => url === "/fishing/species").length, 1);
for (const row of d.rows) {
  assert.match(row.path, /^\/(?:fishing|article|county)\/[a-z0-9/-]+$/);
  for (const key of ["sourceAuthority","directAnswer","seo","googlePolicy","inbound","outbound","a11yBrowser","gscHistorical","gscCurrent","exactLive"])
    assert.ok(row[key]?.length, row.path + " missing " + key);
  assert.equal(row.a11yBrowser, "not_run_at_exact_head");
  assert.equal(row.gscCurrent, "unknown_not_queried");
  assert.equal(row.exactLive, "not_run_at_exact_head");
  assert.ok(!row.outbound.includes(row.path), row.path + " self-link");
}
for (const alias of d.alias) {
  assert.equal(alias.expectedStatus, 301);
  assert.ok(!urls.includes(alias.path) && urls.includes(alias.target));
}
console.log("PASS: 38 unique candidate/companion routes, 28 fish guides, exact evidence guards and one non-counted alias");
