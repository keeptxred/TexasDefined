import { createServerFn } from "@tanstack/react-start";

import { AUSTIN_REVIEWED_SLUGS } from "@/lib/austin-reviewed-images";
import type { DestinationRelationshipCard, DestinationRelationshipGroup } from "./destination-relationships";

export const getDestinationRelationshipGroups = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => ({
    slug: String(data.slug ?? "").trim().slice(0, 180),
  }))
  .handler(async ({ data }): Promise<DestinationRelationshipGroup<DestinationRelationshipCard>[]> => {
    if (!data.slug) return [];

    // Only the four reviewed guides have a build-verified exact projection.
    // Give all other slugs the unchanged statewide resolver below.
    if (AUSTIN_REVIEWED_SLUGS.has(data.slug)) {
      const { reviewedAustinRelationshipProjection } = await import("./austin-reviewed-relationship-projection");
      const projected = reviewedAustinRelationshipProjection(data.slug);
      if (projected !== undefined) return projected;
    }

    const { preservedExploreDestinations } = await import("./destination-preserved-catalog");

    const [
      { buildDestinationRelationshipGroups, featuredDestinationRelationships, projectDestinationRelationshipGroups },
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
      // Keep only card/schema fields; full related editorial records are unused.
      const displayed = featuredDestinationRelationships(origin, groups);
      return displayed.length ? projectDestinationRelationshipGroups([{ id: "curated-pairings", title: "Related places", eyebrow: "Plan the route", description: "Editorial pairings and nearby destinations", destinations: displayed }]) : [];
    }
    return data.slug === "palestine" ? projectDestinationRelationshipGroups(groups) : groups;
  });
