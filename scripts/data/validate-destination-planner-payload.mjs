import assert from "node:assert/strict";
import fs from "node:fs";
import { build } from "esbuild";

const runtime = fs.readFileSync("src/data/destination-planner-links.runtime.ts", "utf8");
const server = fs.readFileSync("src/data/destination-planner-links.functions.ts", "utf8");
const planner = fs.readFileSync("src/components/editorial/DestinationVisitPlanner.tsx", "utf8");
const route = fs.readFileSync("src/routes/destination.$slug.tsx", "utf8");
assert.ok(runtime.includes("destinationEditorialLinks(destination.slug)") && runtime.includes("townAuthorityContextualLinks(destination)"));
assert.ok(server.includes('createServerFn({ method: "POST" })') && server.includes('await import("./destination-planner-links.runtime")'));
assert.ok(server.includes('await import("./austin-reviewed-planner-projection")') &&
  server.indexOf('await import("./austin-reviewed-planner-projection")') < server.indexOf('await import("./destination-planner-links.runtime")'));
assert.ok(server.includes("if (projected !== undefined) return projected;"));
assert.ok(planner.includes("useSuspenseQuery(destinationPlannerLinksQuery(destination))"));
assert.ok(planner.includes("getDestinationPlannerLinks({ data })"));
assert.ok(!planner.includes('from "@/data/destination-editorial-links"') && !planner.includes('from "@/data/town-authority-links"'));
assert.ok(planner.includes("isTexasStateParkDestination(destination) ?") && planner.includes('import("./StateParkVisitorEssentials")'));
// The exact approved Austin roster receives server-resolved links as loader
// data, and renders the same cards without a nested deferred query.
assert.ok(/AUSTIN_REVIEWED_SLUGS\.has\(destination\.slug\)\s*\? getDestinationPlannerLinks\(\{ data:/.test(route));
assert.ok(route.includes("audit, approvedPlannerLinks };") && route.includes("approvedPlannerLinks={approvedPlannerLinks}"));
assert.ok(planner.includes("approvedPlannerLinks !== undefined ?") && planner.includes("editorialLinks={approvedPlannerLinks}"));
assert.ok(planner.includes("<Suspense fallback={null}><DeferredDestinationPlannerEditorialLinks destination={destination} /></Suspense>"));

// Bundle the real resolver with Vite-compatible asset stubs. The original
// full statewide graph and editorial link rules are evaluated unchanged.
const bundle = await build({
  stdin: {
    contents: [
      'export { resolveDestinationPlannerLinks } from "./src/data/destination-planner-links.runtime";',
      'export { mountBonnellAuthority } from "./src/data/mount-bonnell-authority";',
      'export { ownerReviewedAustinDestinations } from "./src/data/owner-reviewed-austin-authorities";',
      'export { reviewedAustinPlannerProjection } from "./src/data/austin-reviewed-planner-projection";',
    ].join("\n"),
    resolveDir: process.cwd(),
    loader: "ts",
  },
  platform: "node",
  format: "esm",
  bundle: true,
  write: false,
  loader: { ".jpg": "empty", ".jpeg": "empty", ".png": "empty", ".webp": "empty", ".svg": "empty" },
});
const { resolveDestinationPlannerLinks, mountBonnellAuthority, ownerReviewedAustinDestinations, reviewedAustinPlannerProjection } = await import("data:text/javascript;base64," + Buffer.from(bundle.outputFiles[0].text).toString("base64"));
const fixtures = JSON.parse(fs.readFileSync("scripts/data/fixtures/destination-planner-links-parity.json", "utf8"));
for (const { destination, links } of fixtures) {
  const actual = resolveDestinationPlannerLinks(destination);
  assert.deepEqual(actual, links, "Exact pre-change public planner cards: " + destination.slug);
  assert.equal(new Set(actual.map(x => x.href)).size, actual.length);
  assert.ok(actual.every(x => Object.keys(x).sort().join(",") === "description,href,label"));
}
const mount = fixtures.find(({ destination }) => destination.slug === "mount-bonnell");
assert.ok(mount?.links.some(({ href }) => href === "/explore/near/austin"), "Mount Bonnell must retain the required Austin-area link");
console.log("Destination planner payload: exact 20 public link cards and empty park case preserved; browser server boundary protected.");

// Exact authoritative source records, never candidate or generated destination rosters.
const approved = [mountBonnellAuthority, ...ownerReviewedAustinDestinations];
assert.deepEqual(approved.map(({ slug }) => slug).sort(), [
  "congress-avenue-bridge-bats", "historic-driskill-hotel", "mount-bonnell", "texas-governors-mansion",
]);
const expectedProjection = approved.map(({ slug, nearestTown, county, coordinates, region }) => {
  const destination = { slug, nearestTown, county, coordinates, region };
  return { destination, links: resolveDestinationPlannerLinks(destination) };
});
const projectionPath = "src/data/austin-reviewed-planner-projection.json";
if (process.argv.includes("--write-austin-projection")) {
  fs.writeFileSync(projectionPath, JSON.stringify(expectedProjection, null, 2) + "\n");
} else {
  assert.deepEqual(JSON.parse(fs.readFileSync(projectionPath, "utf8")), expectedProjection,
    "Reviewed Austin compact projection must match the full resolver, including ordering and labels");
  for (const { destination, links } of expectedProjection) {
    assert.deepEqual(reviewedAustinPlannerProjection(destination), links);
    for (const altered of [
      { ...destination, slug: "not-an-approved-guide" },
      { ...destination, nearestTown: "Other" },
      { ...destination, county: "Other" },
      { ...destination, region: "other" },
      { ...destination, coordinates: { ...destination.coordinates, lat: destination.coordinates.lat + 0.01 } },
      { ...destination, coordinates: { ...destination.coordinates, lng: destination.coordinates.lng + 0.01 } },
    ]) {
      assert.equal(reviewedAustinPlannerProjection(altered), undefined, "Noncanonical location must fall back to the full resolver");
    }
  }
  console.log("Reviewed Austin projection: exact full-resolver parity for " +
    expectedProjection.reduce((total, item) => total + item.links.length, 0) + " cards across four approved guides; noncanonical inputs fall back.");
}
