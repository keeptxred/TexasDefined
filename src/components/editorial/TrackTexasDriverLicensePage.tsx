import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PrioritySearchPage } from "@/components/editorial/PrioritySearchPage";

const routeApi = getRouteApi("/track-texas-drivers-license");

export function TrackTexasDriverLicensePage() {
  const data = routeApi.useLoaderData();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return (
    <div data-driver-license-reader="true" data-driver-license-hydrated={hydrated ? "true" : "false"}>
      <PrioritySearchPage data={data} afterQuickAnswer={<section aria-label="Official DPS card tracking" className="border-b border-border bg-background px-5 py-5"><div className="mx-auto max-w-6xl"><a href="https://www.dps.texas.gov/section/driver-license/wheres-my-driver-license-or-id-card" className="inline-flex min-h-11 items-center rounded-sm border border-primary px-4 py-2 font-semibold text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" rel="noopener noreferrer" target="_blank">Open official Texas DPS card-status service ↗</a><p className="mt-2 text-sm text-muted-foreground">Enter your license number and date of birth only on the government website. TexasDefined never requests them.</p></div></section>} />
    </div>
  );
}
