import type { FishingLake, FishSpecies, LakeSpeciesProfile } from "./types";

/** Keep the route payload limited to fields observed by the existing hub reader.
 * The full catalog and public verification predicates remain in the existing queries.
 * This projection is not a new data source, status filter or refresh policy.
 */
export function projectFishingHubReaderData(
  lakes: FishingLake[], species: FishSpecies[], lakeSpecies: LakeSpeciesProfile[],
) {
  const readerLakes = lakes.slice(0, 6).map(({ id, slug, name, summary, region, verifiedAt, sources }) => ({
    id, slug, name, summary, region, verifiedAt, hasSources: sources.length > 0,
  }));
  // Every published option remains available to the native multi-select finder.
  const readerSpecies = species.map(({ id, slug, commonName, featured, taxonKind, summary }) => ({
    id, slug, commonName, featured, taxonKind, summary,
  }));
  const selectedLakes = new Set(readerLakes.map(({ id }) => id));
  const knownSpecies = new Set(readerSpecies.map(({ id }) => id));
  const counts = new Map<string, number>();
  const readerLakeSpecies = lakeSpecies
    .filter(({ lakeId, speciesId }) => {
      // Reproduce the reader's old filter-then-resolve-then-take-four order.
      // An unlisted species must not consume one of the four visible targets.
      if (!selectedLakes.has(lakeId) || !knownSpecies.has(speciesId)) return false;
      const count = counts.get(lakeId) ?? 0;
      if (count >= 4) return false;
      counts.set(lakeId, count + 1);
      return true;
    })
    .map(({ id, lakeId, speciesId, quality }) => ({ id, lakeId, speciesId, quality }));
  return { lakes: readerLakes, species: readerSpecies, lakeSpecies: readerLakeSpecies };
}

export type FishingHubReaderData = ReturnType<typeof projectFishingHubReaderData>;
