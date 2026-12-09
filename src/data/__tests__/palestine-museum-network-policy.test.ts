import assert from "node:assert/strict";
import { test } from "node:test";
import { isReviewedEmptyCountyCityMuseumNetwork, PALESTINE_WITHOUT_MUSEUM_NETWORK } from "../palestine-museum-network-policy";
import { registerHooks } from "node:module";
import { unavailableDestinationSlugs } from "../destination-availability";

test("Palestine can omit the museum network only while it has no dossier or nearby open network entries", async () => {
  // The browser-only photo asset imports are irrelevant to this data assertion.
  const hook = registerHooks({ load(url, context, nextLoad) {
    if (/\.(?:jpg|jpeg|png|webp|svg)$/.test(url)) return { format: "module", source: "export default \"test-image\";", shortCircuit: true };
    return nextLoad(url, context);
  }});
  const { museumAuthorityDirectory, museumDossierFor } = await import("../museum-authority-network").finally(() => hook.deregister());
  assert.equal(PALESTINE_WITHOUT_MUSEUM_NETWORK, "palestine");
  assert.equal(museumDossierFor(PALESTINE_WITHOUT_MUSEUM_NETWORK), undefined);
  const closed = new Set(unavailableDestinationSlugs());
  const relevant = museumAuthorityDirectory.filter(entry =>
    entry.slug !== PALESTINE_WITHOUT_MUSEUM_NETWORK && !closed.has(entry.slug) &&
    (entry.city.toLowerCase() === "palestine" || entry.county.toLowerCase() === "anderson"));
  assert.deepEqual(relevant, [], "Restore the network on Palestine when local coverage is added.");
  const slugify = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/-$/, "");
  assert.deepEqual(museumAuthorityDirectory.filter(entry => slugify(entry.county) === "anderson" || slugify(entry.city) === "palestine"), [],
    "Restore the county/city museum panels when any local reference is added.");
  assert.equal(isReviewedEmptyCountyCityMuseumNetwork("county", "anderson"), true);
  assert.equal(isReviewedEmptyCountyCityMuseumNetwork("city", "palestine"), true);
  assert.equal(isReviewedEmptyCountyCityMuseumNetwork("county", "travis"), false);
  assert.equal(isReviewedEmptyCountyCityMuseumNetwork("city", "rusk"), false);
});
