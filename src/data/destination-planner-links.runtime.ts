import { destinationEditorialLinks, type DestinationEditorialLink } from "./destination-editorial-links";
import { townAuthorityContextualLinks } from "./town-authority-links";
import type { Destination } from "./types";

export type DestinationPlannerLocation = Pick<Destination, "slug" | "nearestTown" | "county" | "coordinates" | "region">;

/** Preserve the planner's original ordered deduplication, but resolve it on the server. */
export function resolveDestinationPlannerLinks(destination: DestinationPlannerLocation): DestinationEditorialLink[] {
  return [...new Map(
    [...destinationEditorialLinks(destination.slug), ...townAuthorityContextualLinks(destination)]
      .map((item) => [item.href, item]),
  ).values()];
}
