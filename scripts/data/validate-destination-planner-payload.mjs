import assert from "node:assert/strict";
import fs from "node:fs";
import { build } from "esbuild";

const runtime = fs.readFileSync("src/data/destination-planner-links.runtime.ts", "utf8");
const server = fs.readFileSync("src/data/destination-planner-links.functions.ts", "utf8");
const planner = fs.readFileSync("src/components/editorial/DestinationVisitPlanner.tsx", "utf8");
const route = fs.readFileSync("src/routes/destination.$slug.tsx", "utf8");
assert.ok(runtime.includes("destinationEditorialLinks(destination.slug)") && runtime.includes("townAuthorityContextualLinks(destination)"));
assert.ok(server.includes('createServerFn({ method: "POST" })') && server.includes('await import("./destination-planner-links.runtime")'));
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
    contents: 'export { resolveDestinationPlannerLinks } from "./src/data/destination-planner-links.runtime";',
    resolveDir: process.cwd(),
    loader: "ts",
  },
  platform: "node",
  format: "esm",
  bundle: true,
  write: false,
  loader: { ".jpg": "empty", ".jpeg": "empty", ".png": "empty", ".webp": "empty", ".svg": "empty" },
});
const { resolveDestinationPlannerLinks } = await import("data:text/javascript;base64," + Buffer.from(bundle.outputFiles[0].text).toString("base64"));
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
