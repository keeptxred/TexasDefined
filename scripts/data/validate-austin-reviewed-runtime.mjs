import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

// Use actual asset-file imports (not text or empty placeholders). The exact
// values from both resolver paths must agree, including nested source/media
// records; no request to a catalog may be necessary for these approved URLs.
const directory = await mkdtemp(join(tmpdir(), 'austin-reviewed-runtime-'));
try {
  const output = join(directory, 'test.mjs');
  await build({
    stdin: {
      resolveDir: process.cwd(),
      contents: `
        import assert from "node:assert/strict";
        let fetches = 0;
        const originalFetch = globalThis.fetch;
        globalThis.fetch = async () => { fetches++; throw new Error("Unexpected network request in approved Austin resolver"); };
        try {
          const [{ getResolvedDestination }, { getReviewedAustinDestination }, { AUSTIN_REVIEWED_SLUGS }, { prepareDestinationForDelivery }, { destinationQuery, categoriesQuery }, { platform }, { buildDestinationRelationshipGroups, featuredDestinationRelationships, projectDestinationRelationshipGroups, distanceMiles }, { preservedExploreDestinations }, { reviewedAustinRelationshipProjection }] = await Promise.all([
            import("./src/data/destination-query-runtime"),
            import("./src/data/austin-reviewed-destination-runtime"),
            import("./src/lib/austin-reviewed-images"),
            import("./src/lib/editorial-image-delivery"),
            import("./src/data/queries"),
            import("./src/data/index"),
            import("./src/data/destination-relationships"),
            import("./src/data/destination-preserved-catalog"),
            import("./src/data/austin-reviewed-relationship-projection"),
          ]);
          const approved = ["mount-bonnell", "congress-avenue-bridge-bats", "texas-governors-mansion", "historic-driskill-hotel"];
          assert.deepEqual([...AUSTIN_REVIEWED_SLUGS].sort(), [...approved].sort());
          const catalog = preservedExploreDestinations.map(prepareDestinationForDelivery);
          const categoryRows = await categoriesQuery().queryFn();
          assert.deepEqual(categoryRows, await platform.taxonomy.categories({ brandId: "texasdefined" }));
          assert.equal(categoryRows.length, 13);
          for (const slug of approved) {
            const direct = getReviewedAustinDestination(slug);
            const full = await getResolvedDestination(slug);
            assert.ok(direct && full, slug + " must remain SEO-ready");
            assert.equal(direct.slug, slug);
            assert.deepEqual(direct, full, slug + ": full resolver drift");
            const delivered = prepareDestinationForDelivery(full);
            assert.deepEqual(prepareDestinationForDelivery(direct), delivered, slug + ": delivered resolver drift");
            assert.deepEqual(await destinationQuery(slug).queryFn(), delivered, slug + ": shared query drift");
            const preserved = preservedExploreDestinations.find(record => record.slug === slug);
            const oldOrigin = prepareDestinationForDelivery(preserved ?? full);
            const newOrigin = prepareDestinationForDelivery(preserved ?? direct);
            const oldDisplayed = featuredDestinationRelationships(oldOrigin, buildDestinationRelationshipGroups(oldOrigin, catalog));
            const newDisplayed = featuredDestinationRelationships(newOrigin, buildDestinationRelationshipGroups(newOrigin, catalog));
            assert.deepEqual(newDisplayed, oldDisplayed, slug + ": exact displayed relationship drift");
            const group = { id: "curated-pairings", title: "Related places", eyebrow: "Plan the route", description: "Editorial pairings and nearby destinations", destinations: newDisplayed };
            const projected = projectDestinationRelationshipGroups([group]);
            const compact = reviewedAustinRelationshipProjection(slug);
            // Compare the exact browser transport payload (omitted undefined
            // properties are equivalent on serialization). Real file-loader
            // URLs are included, as are ordering, credit and coordinates.
            assert.deepEqual(JSON.parse(JSON.stringify(compact)), JSON.parse(JSON.stringify(projected)), slug + ": compact cold-path projection drift");
            const projectedDisplayed = featuredDestinationRelationships(newOrigin, projected);
            assert.deepEqual(projectedDisplayed, oldDisplayed.map(({ id,slug,name,summary,nearestTown,county,region,coordinates,hero,bestSeason,highlights,sourceCheckedAt,editorialDisplay }) => ({ id,slug,name,summary,nearestTown,county,region,coordinates,hero,bestSeason,highlights,sourceCheckedAt,editorialDisplay })));
            assert.deepEqual(projectedDisplayed.map(d => distanceMiles(newOrigin,d)), oldDisplayed.map(d => distanceMiles(oldOrigin,d)));
            const priorBytes = Buffer.byteLength(JSON.stringify([group]));
            const nextBytes = Buffer.byteLength(JSON.stringify(projected));
            assert.ok(nextBytes < priorBytes, slug + ": relationship payload must shrink");
            console.log(slug + ": related group raw JSON " + priorBytes + " -> " + nextBytes + " bytes");
          }
          assert.equal(getReviewedAustinDestination("unapproved-candidate"), undefined);
          for (const slug of ["unapproved-candidate", "", "__proto__", "constructor", "palestine"]) {
            assert.equal(reviewedAustinRelationshipProjection(slug), undefined);
          }
          assert.equal(fetches, 0);
        } finally {
          globalThis.fetch = originalFetch;
        }
      `,
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: output,
    loader: { '.jpg': 'file', '.jpeg': 'file', '.png': 'file', '.webp': 'file', '.svg': 'file' },
    define: { 'import.meta.env': JSON.stringify({ VITE_TEXASDEFINED_REMOTE_EXPLORE_ENABLED: 'true' }) },
    logLevel: 'silent',
  });
  await import(pathToFileURL(output).href);
  console.log('Exact Austin approved-runtime parity: 4/4 full nested delivery and displayed related records, 13 identical taxonomy records, zero remote requests, unknown candidate rejected.');
} finally {
  await rm(directory, { recursive: true, force: true });
}
