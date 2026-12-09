import type { Destination } from "./types";

export type CountyHistoricSite = Pick<Destination, "slug" | "name" | "nearestTown" | "summary" | "county">;

export function normalizeHistoricSiteCounty(value: string) {
  return value.replace(/\s+County$/i, "").trim().toLowerCase();
}

/** Select exactly the same county records as the rendered panel, then omit the
 * destination images, editorial bodies and authority metadata it never renders. */
export function projectCountyHistoricSites(destinations: readonly CountyHistoricSite[], countyName: string): CountyHistoricSite[] {
  const county = normalizeHistoricSiteCounty(countyName);
  if (!county) return [];
  return destinations
    .filter(destination => typeof destination.county === "string" && normalizeHistoricSiteCounty(destination.county) === county)
    .map(({ slug, name, nearestTown, summary, county }) => ({ slug, name, nearestTown, summary, county }));
}
