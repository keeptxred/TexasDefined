import { createServerFn } from "@tanstack/react-start";

import { preservedExploreDestinations } from "./destination-preserved-catalog";
import { AUSTIN_REVIEWED_SLUGS } from "@/lib/austin-reviewed-images";
import type { DestinationRelationshipGroup } from "./destination-relationships";

export const getDestinationRelationshipGroups = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => ({
    slug: String(data.slug ?? "").trim().slice(0, 180),
  }))
  .handler(async ({ data }): Promise<DestinationRelationshipGroup[]> => {
    if (!data.slug) return [];

    const [
      { buildDestinationRelationshipGroups, featuredDestinationRelationships },
      { prepareDestinationForDelivery },
    ] = await Promise.all([
      import("./destination-relationships"),
      import("@/lib/editorial-image-delivery"),
    ]);

    // Relationship discovery must never fan one destination pageview into a
    // statewide remote-catalog scan. Prefer the preserved catalog for both the
    // origin and related-place candidates; only resolve the origin remotely when
    // it is not present in the preserved catalog.
    const preservedDestination = preservedExploreDestinations.find((destination) => destination.slug === data.slug);
    const approvedAustinDestination = !preservedDestination && AUSTIN_REVIEWED_SLUGS.has(data.slug)
      ? await import("./austin-reviewed-destination-runtime").then(({ getReviewedAustinDestination }) => getReviewedAustinDestination(data.slug))
      : undefined;
    const destination = preservedDestination ?? approvedAustinDestination
      ?? await import("./destination-query-runtime").then(({ getResolvedDestination }) => getResolvedDestination(data.slug));
    if (!destination) return [];

    const catalog = preservedExploreDestinations.map(prepareDestinationForDelivery);

    const origin = prepareDestinationForDelivery(destination);
    const groups = buildDestinationRelationshipGroups(origin, catalog);
    if (AUSTIN_REVIEWED_SLUGS.has(data.slug)) {
      // Both visible related cards and the matching schema use these same six.
      // Do not serialize dozens of unused full destination records into SSR.
      const displayed = featuredDestinationRelationships(origin, groups);
      return displayed.length ? [{ id: "curated-pairings", title: "Related places", eyebrow: "Plan the route", description: "Editorial pairings and nearby destinations", destinations: displayed }] : [];
    }
    return groups;
  });
