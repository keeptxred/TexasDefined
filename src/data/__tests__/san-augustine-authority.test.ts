import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { auditDestination } from "../destination-audit";
import { imageRightsFor } from "../image-rights";
import { nacogdochesSanAugustineAuthorityDestinations as destinations } from "../nacogdoches-san-augustine-authority-destinations";
import { nacogdochesSanAugustineHistoricRoadTripArticle as roadTrip } from "../fixtures/nacogdoches-san-augustine-historic-road-trip";
import { sanAugustineCountySanAugustineMissionDoloresElCaminoPineyWoodsArticle as county } from "../fixtures/san-augustine-county-san-augustine-mission-dolores-el-camino-piney-woods-texas";
import { SAN_AUGUSTINE_HISTORY_REFERENCES as countyRefs } from "../san-augustine-history-references";
import { SAN_AUGUSTINE_ROAD_TRIP_REFERENCES as tripRefs } from "../san-augustine-road-trip-references";

test("all three San Augustine destination dossiers pass structural indexing and section provenance", () => {
  for (const slug of ["san-augustine", "san-augustine-county-courthouse", "mission-dolores"]) {
    const d = destinations.find((item) => item.slug === slug);
    assert.ok(d, slug);
    assert.ok(auditDestination(d).readyForIndexing, slug);
    assert.ok(d.summary.length <= 160, slug);
    assert.ok(d.body.every((_, i) => d.bodyReferences?.[i]?.length), slug);
    assert.ok(d.visitorFaqs && d.visitorFaqs.length >= 5, slug);
    assert.ok(imageRightsFor(d.hero.src)?.license, slug);
    assert.equal(d.updatedAt, "2026-12-09");
  }
  const courthouse = destinations.find((item) => item.slug === "san-augustine-county-courthouse")!;
  assert.ok(courthouse.gallery?.some((entry) => entry.sourceUrl.includes("loc.gov/item/2017783016") && existsSync("public" + entry.image.src)));
  const mission = destinations.find((item) => item.slug === "mission-dolores")!;
  assert.match(mission.body.join(" "), /1717.*1721.*1722/);
  assert.match(mission.accessibilityNotes!, /not ADA accessible/);
  assert.ok(mission.visitorFacts?.length);
  assert.match(readFileSync("src/data/destination-sitemap-detail-parity.server.ts", "utf8"), /"mission-dolores"/);
});

test("county and road trip preserve clickable section references, reviewed photos and substantive dates", () => {
  assert.ok(county.sources && county.sources.length >= 10);
  assert.ok(county.body.filter((b) => b.type === "heading").every((b) => Object.hasOwn(countyRefs, b.text)));
  assert.ok(roadTrip.sources && roadTrip.sources.length >= 10);
  assert.ok(Object.keys(tripRefs).length >= 5);
  assert.ok(imageRightsFor(roadTrip.hero.src)?.license);
  assert.ok(roadTrip.dek.length <= 160);
  assert.equal(county.updatedAt, "2026-12-09");
  assert.equal(roadTrip.updatedAt, "2026-12-09");
});


test("county guide exposes its actual editorial date separately from the older registry check and licenses its featured image", () => {
  const route = readFileSync("src/routes/$kind.$slug.lazy.tsx", "utf8");
  assert.ok(imageRightsFor(county.hero.src)?.license);
  assert.match(route, /'anderson', 'san-augustine'\]\.includes\(entity\.slug\).*County registry checked/);
  assert.match(route, /'anderson', 'san-augustine'\]\.includes\(entity\.slug\).*Guide updated/);
  assert.match(route, /entity\.slug === 'san-augustine' && verifiedEntityHeroRights/);
});
