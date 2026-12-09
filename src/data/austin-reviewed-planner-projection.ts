import records from "./austin-reviewed-planner-projection.json";
import type { DestinationPlannerLocation } from "./destination-planner-links.runtime";
import type { DestinationEditorialLink } from "./destination-editorial-links";

/**
 * Compact projection of the canonical, already-approved Austin planner cards.
 * Regenerate with node scripts/data/validate-destination-planner-payload.mjs --write-austin-projection.
 * The protected parity gate compares all fields and all ordered cards with the
 * full statewide resolver for the actual approved source records.
 */
export function reviewedAustinPlannerProjection(destination: DestinationPlannerLocation): DestinationEditorialLink[] | undefined {
  const match = records.find(({ destination: source }) =>
    source.slug === destination.slug &&
    source.nearestTown === destination.nearestTown &&
    source.county === destination.county &&
    source.region === destination.region &&
    source.coordinates.lat === destination.coordinates.lat &&
    source.coordinates.lng === destination.coordinates.lng);
  return match?.links;
}
