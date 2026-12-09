import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildDestinationRelationshipGroups, distanceMiles, featuredDestinationRelationships, projectDestinationRelationshipGroups,
} from "../destination-relationships";
import { showSeasonDecision } from "../destination-editorial-relevance";
import type { Destination } from "../types";

function destination(slug: string, category: Destination["category"], offset = 0): Destination {
  return {
    id: slug, brandId: "texasdefined", slug, name: slug, category, region: "piney-woods",
    nearestTown: "Palestine", county: "Anderson", coordinates: { lat: 31.76 + offset, lng: -95.63 },
    summary: "A substantive related-place summary.", hero: { src: "/test.jpg", alt: "Test image", width: 800, height: 600 },
    bestSeason: "Spring", sourceCheckedAt: "2026-12-06", editorialDisplay: { showSeason: false }, highlights: ["Test"],
    entryNote: "Check current visitor information.", body: ["Long editorial body. ".repeat(500)],
  };
}

test("related-place projection preserves every card, schema candidate, pairing and distance", () => {
  const origin = destination("palestine", "small-towns");
  const catalog = [origin, ...Array.from({ length: 9 }, (_, i) =>
    destination(`nearby-${i}`, i % 2 === 0 ? "historic-sites" : "state-parks", (i + 1) * 0.01))];
  const groups = buildDestinationRelationshipGroups(origin, catalog);
  assert.ok(groups.length);
  const projected = projectDestinationRelationshipGroups(groups);
  const card = ({ id, slug, name, summary, nearestTown, county, region, coordinates, hero, bestSeason, highlights, sourceCheckedAt, editorialDisplay }: Destination) =>
    ({ id, slug, name, summary, nearestTown, county, region, coordinates, hero, bestSeason, highlights, sourceCheckedAt, editorialDisplay });
  assert.deepEqual(projected, groups.map(group => ({ ...group, destinations: group.destinations.map(card) })));
  const before = featuredDestinationRelationships(origin, groups);
  const after = featuredDestinationRelationships(origin, projected);
  assert.equal(after.length, 6);
  assert.deepEqual(after, before.map(card));
  assert.deepEqual(after.map(item => distanceMiles(origin, item)), before.map(item => distanceMiles(origin, item)));
  assert.deepEqual(after.map(showSeasonDecision), before.map(showSeasonDecision));
  assert.ok(JSON.stringify(projected).length < JSON.stringify(groups).length / 5);
  assert.ok(!JSON.stringify(projected).includes("Long editorial body."));
});
