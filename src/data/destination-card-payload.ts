import type { Destination } from "./types";

/** Only data consumed by the related cards, distances and related-place schema. */
export type DestinationRelationshipCard = Pick<Destination,
  "id" | "slug" | "name" | "summary" | "nearestTown" | "county" | "region" |
  "coordinates" | "hero" | "bestSeason" | "highlights" | "sourceCheckedAt" | "editorialDisplay"
>;

/** Keep only the fields used by destination cards and structured data. */
export function projectDestinationRelationshipCard({
  id, slug, name, summary, nearestTown, county, region, coordinates,
  hero, bestSeason, highlights, sourceCheckedAt, editorialDisplay,
}: Destination): DestinationRelationshipCard {
  return {
    id, slug, name, summary, nearestTown, county, region, coordinates,
    hero, bestSeason, highlights, sourceCheckedAt, editorialDisplay,
  };
}
