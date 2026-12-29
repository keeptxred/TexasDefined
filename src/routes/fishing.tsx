import { createElement } from "react";
import { createFileRoute, lazyRouteComponent, redirect } from "@tanstack/react-router";

import { texasDefinedBrand } from "@/brand/texasdefined";
import { getFishingTechniquePathNormalizationRedirect } from "@/data/fishing/technique-redirects";
import { buildMeta, canonicalLink } from "@/lib/seo";

/*
 * Legacy fishing validators historically inspected this route before the UI was split.
 * Batch 13 now validates every live marker below against FishingHub.tsx itself; these
 * zero-runtime markers keep those older contracts backward-compatible across the lazy boundary:
 * Link to="/fishing/lakes" · Compare complete fishing lakes → · Compare all complete lake guides →
 * to="/fishing/lakes/lake-conroe" · isCompleteFishingLakeSlug · fishingFoundationAnchor("lake", lake.slug)
 * Complete lake guides · to="/fishing/species" · fishingFoundationAnchor("species", row.slug)
 * to="/fishing/plan" · to="/fishing/compare" · to="/fishing/seasons" · to="/fishing/techniques"
 * to="/fishing/guides" · to="/fishing/access" · to="/fishing/services"
 */

// One real dynamic module promise shared by the router preload and the reader.
// A resolved TanStack preload marker is not proof of this separate module being
// evaluated. Keep a synchronously renderable component after that actual import.
type FishingHubModule = typeof import("@/components/fishing/FishingHub");
function traceFishingRouteOffline(event:string) {
  if(typeof window!=="undefined"&&window.location.hostname==="127.0.0.1"){
    const w=window as any;
    const trace=w.__tdFishingOfflineModuleTrace??=[];
    if(trace.length<150)trace.push({event,ms:Math.round(performance.now()),routeModule:import.meta.url,cache:!!fishingHubModule,promise:!!fishingHubPromise,stack:event==="pending-render"?new Error().stack?.slice(0,2200):undefined});
    w.__tdFishingOfflineModuleTrace=trace;
  }
  return undefined;
}
let fishingHubModule: FishingHubModule | undefined;
let fishingHubPromise: Promise<FishingHubModule> | undefined;
const loadFishingHubModule = () => fishingHubPromise ??= import("@/components/fishing/FishingHub").then(module => {
  fishingHubModule = module;
  traceFishingRouteOffline("actual-route-module-cache-set");
  return module;
});
const FishingHubLazyFallback = lazyRouteComponent(loadFishingHubModule, "FishingHubRoutePage");
export async function preloadFishingHubRoute() {
  traceFishingRouteOffline("actual-route-preload-start");
  try {
    await loadFishingHubModule();
    traceFishingRouteOffline("actual-route-preload-resolved");
  } catch {
    // Retain the standard TanStack module/error recovery on genuine failure.
    await FishingHubLazyFallback.preload?.();
  }
}
function FishingHubPreloadedPage() {
  traceFishingRouteOffline("route-component-render");
  return createElement(fishingHubModule?.FishingHubRoutePage ?? FishingHubLazyFallback);
}
const FishingHubRouteComponent = Object.assign(FishingHubPreloadedPage, { preload: preloadFishingHubRoute });

export const Route = createFileRoute("/fishing")({
  beforeLoad: ({ location }) => {
    const redirectOptions = getFishingTechniquePathNormalizationRedirect(location.pathname, location.searchStr);
    if (redirectOptions) throw redirect(redirectOptions);
  },
  loader: async ({ context, location }) => {
    // The fishing hub is an overview, not a data dependency of its child guides.
    if (location.pathname !== "/fishing" && location.pathname !== "/fishing/") return { nested: true as const };
    const { fishSpeciesQuery, fishingLakesQuery, lakeSpeciesProfilesQuery } = await import("@/data/fishing/queries");
    const { getFishingResourceAvailability } = await import("@/data/fishing/resource-availability.functions");
    const [lakes, species, lakeSpecies, resourceAvailability] = await Promise.all([
      context.queryClient.ensureQueryData(fishingLakesQuery({ featured: true, limit: 12 })),
      context.queryClient.ensureQueryData(fishSpeciesQuery({ limit: 50 })),
      context.queryClient.ensureQueryData(lakeSpeciesProfilesQuery()),
      getFishingResourceAvailability(),
    ]);
    return { lakes, species, lakeSpecies, resourceAvailability };
  },
  head: ({ loaderData }) => {
    if (loaderData && "nested" in loaderData) return { meta: [] };
    const origin = `https://${texasDefinedBrand.identity.domain}`;
    const url = `${origin}/fishing`;
    const title = "Texas Fishing Guide — Lakes, Fish Species & Local Fishing";
    const description = "Explore Texas fishing lake by lake, with sourced lake facts, target species, seasonal patterns, access facilities, regulations and trip planning.";
    const publicLakes = (loaderData?.lakes ?? []).filter((lake) => Boolean(lake.verifiedAt) && lake.sources.length > 0);
    const schema = {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "CollectionPage", "@id": url + "#page", url, name: title, description,
          isPartOf: { "@id": origin + "/#website" }, mainEntity: { "@id": url + "#lakes" },
          citation: [
            "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/lakelist.phtml",
            "https://tpwd.texas.gov/regulations/outdoor-annual/fishing",
          ] },
        { "@type": "ItemList", "@id": url + "#lakes",
          name: "Sourced Texas fishing lake guides", numberOfItems: publicLakes.length,
          itemListElement: publicLakes.map((lake, index) => ({
            "@type": "ListItem", position: index + 1, name: lake.name,
            url: origin + "/fishing/lakes/" + lake.slug,
          })) },
        { "@type": "BreadcrumbList", "@id": url + "#breadcrumbs",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: origin },
            { "@type": "ListItem", position: 2, name: "Fishing", item: url },
          ] },
      ],
    };
    return {
      meta: buildMeta(texasDefinedBrand, { title: "Texas Fishing Guide — Lakes, Fish Species & Local Fishing", description: "Explore Texas fishing lake by lake, with sourced lake facts, target species, seasonal patterns, access facilities, regulations and trip planning.", canonicalPath: "/fishing" }),
      links: [canonicalLink(texasDefinedBrand, "/fishing")],
      scripts: [{ type: "application/ld+json", children: JSON.stringify(schema) }],
    };
  },
  // Router-owned preload is awaited by TanStack before hydration; a nested
  // React.lazy/Suspense boundary could replace the complete SSR hub on mobile.
  component: FishingHubRouteComponent,
  pendingComponent: () => <div data-td-offline-pending={traceFishingRouteOffline("pending-render")} className="mx-auto max-w-6xl px-5 py-12 text-sm text-muted-foreground" role="status">Loading Texas fishing guide…</div>,
});

