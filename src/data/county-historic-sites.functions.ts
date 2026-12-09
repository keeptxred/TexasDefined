import { createServerFn } from "@tanstack/react-start";

import { normalizeHistoricSiteCounty, projectCountyHistoricSites } from "./county-historic-site-payload";

export const getCountyHistoricSites = createServerFn({ method: "GET" })
  .inputValidator((data: { countyName: string }) => ({
    countyName: normalizeHistoricSiteCounty(String(data?.countyName ?? "").trim().slice(0, 100)),
  }))
  .handler(async ({ data }) => {
    if (!data.countyName) return [];
    // Use the same quality- and category-filtered resolved catalog that the old
    // browser query used, but keep that statewide runtime on the server.
    const { listResolvedDestinations } = await import("./destination-query-runtime");
    return projectCountyHistoricSites(await listResolvedDestinations({ category: "historic-sites" }), data.countyName);
  });
