import { createServerFn } from "@tanstack/react-start";
import type { DestinationPlannerLocation } from "./destination-planner-links.runtime";

export const getDestinationPlannerLinks = createServerFn({ method: "POST" })
  .inputValidator((data: DestinationPlannerLocation): DestinationPlannerLocation => {
    if (!data || typeof data.slug !== "string" || typeof data.nearestTown !== "string" ||
        data.slug.length > 180 || data.nearestTown.length > 300 ||
        (data.county !== undefined && (typeof data.county !== "string" || data.county.length > 300)) ||
        typeof data.region !== "string" || data.region.length > 40 || !data.coordinates ||
        typeof data.coordinates.lat !== "number" || typeof data.coordinates.lng !== "number") {
      throw new Error("Invalid destination planner location");
    }
    return { slug: data.slug, nearestTown: data.nearestTown, county: data.county,
      coordinates: { lat: data.coordinates.lat, lng: data.coordinates.lng }, region: data.region };
  })
  .handler(async ({ data }) => {
    // Only exact reviewed source locations qualify; noncanonical requests
    // and all other guides still use the original statewide resolver.
    if (data.nearestTown === "Austin" && data.county === "Travis" && data.region === "hill-country") {
      const { reviewedAustinPlannerProjection } = await import("./austin-reviewed-planner-projection");
      const projected = reviewedAustinPlannerProjection(data);
      if (projected !== undefined) return projected;
    }
    // The statewide historic-site graph evaluates reciprocal edges at module
    // initialization; never ship that source/runtime merely to render a few links.
    const { resolveDestinationPlannerLinks } = await import("./destination-planner-links.runtime");
    return resolveDestinationPlannerLinks(data);
  });
