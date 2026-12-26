export type EntityMapLookup = { kind: string; slug: string; coordinates?: { latitude: number; longitude: number } | null };

/** Preserve coordinate searches. For the one verified county lacking coordinates,
 * use its exact name as a search query, not a fabricated centroid. */
export function entityMapSearchHref(entity: EntityMapLookup): string | null {
  const query = entity.coordinates
    ? `${entity.coordinates.latitude},${entity.coordinates.longitude}`
    : entity.kind === "county" && entity.slug === "van-zandt"
      ? encodeURIComponent("Van Zandt County, Texas")
      : null;
  return query === null ? null : `https://www.google.com/maps/search/?api=1&query=${query}`;
}
