import assert from "node:assert/strict";
import { test } from "node:test";
import { projectCountyHistoricSites, normalizeHistoricSiteCounty } from "../county-historic-site-payload";

test("county historic site payload retains exact cards, excludes different county/city and unused detail", () => {
  const sample = [
    { slug: "historical-palestine", name: "Palestine", nearestTown: "Palestine", summary: "Exact published summary", county: "Anderson County", body: ["Large editorial data"], hero: { src: "/example.jpg" } },
    { slug: "second-anderson", name: "Second site", nearestTown: "Frankston", summary: "Second exact summary", county: "ANDERSON", body: ["Large data"] },
    { slug: "fanthorp-inn", name: "Fanthorp Inn", nearestTown: "Anderson", summary: "Grimes County site", county: "Grimes County" },
    { slug: "unknown", name: "Unknown county", nearestTown: "Palestine", summary: "Unassigned" },
  ];
  const before = sample.filter(d => d.county?.replace(/\s+County$/i, "").trim().toLowerCase() === "anderson")
    .map(({ slug, name, nearestTown, summary, county }) => ({ slug, name, nearestTown, summary, county }));
  assert.deepEqual(projectCountyHistoricSites(sample, "Anderson County"), before);
  assert.deepEqual(projectCountyHistoricSites(sample, "  ANDERSON "), before);
  assert.deepEqual(projectCountyHistoricSites(sample, "Grimes"), [{ slug: "fanthorp-inn", name: "Fanthorp Inn", nearestTown: "Anderson", summary: "Grimes County site", county: "Grimes County" }]);
  assert.deepEqual(projectCountyHistoricSites(sample, "Brazoria"), []);
  assert.deepEqual(projectCountyHistoricSites(sample, ""), []);
  assert.equal(normalizeHistoricSiteCounty("Anderson County"), "anderson");
  assert.ok(JSON.stringify(projectCountyHistoricSites(sample,"Anderson")).length < JSON.stringify(sample).length);
});
