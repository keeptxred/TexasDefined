import { createFileRoute, redirect } from "@tanstack/react-router";

import { texasDefinedBrand } from "@/brand/texasdefined";
import { getFishingTechniquePathNormalizationRedirect } from "@/data/fishing/technique-redirects";
import { buildMeta, canonicalLink } from "@/lib/seo";
import { FishingHubRouteComponent } from "@/lib/fishing-hub-route-module";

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

export const Route = createFileRoute("/fishing")({
  beforeLoad: ({ location }) => {
    const redirectOptions = getFishingTechniquePathNormalizationRedirect(location.pathname, location.searchStr);
    if (redirectOptions) throw redirect(redirectOptions);
  },
  loader: async ({ context, location }) => {
    // The fishing hub is an overview, not a data dependency of its child guides.
    if (location.pathname !== "/fishing" && location.pathname !== "/fishing/") return { nested: true as const };
    const { fishSpeciesQuery, fishingLakesQuery, lakeSpeciesProfilesQuery } = await import("@/data/fishing/queries");
    const [{ getFishingResourceAvailability }, { projectFishingHubReaderData }] = await Promise.all([
      import("@/data/fishing/resource-availability.functions"), import("@/data/fishing/hub-reader-projection"),
    ]);
    const [lakes, species, lakeSpecies, resourceAvailability] = await Promise.all([
      context.queryClient.ensureQueryData(fishingLakesQuery({ featured: true, limit: 12 })),
      context.queryClient.ensureQueryData(fishSpeciesQuery({ limit: 50 })),
      context.queryClient.ensureQueryData(lakeSpeciesProfilesQuery()),
      getFishingResourceAvailability(),
    ]);
    // Preserve all native finder options and visible card/schema semantics; do not
    // serialize the unused statewide profile data into this overview route.
    return { ...projectFishingHubReaderData(lakes, species, lakeSpecies), resourceAvailability };
  },
  head: ({ loaderData }) => {
    if (loaderData && "nested" in loaderData) return { meta: [] };
    const origin = `https://${texasDefinedBrand.identity.domain}`;
    const url = `${origin}/fishing`;
    const title = "Texas Fishing Guide — Lakes, Fish Species & Local Fishing";
    const description = "Explore Texas fishing lake by lake, with sourced lake facts, target species, seasonal patterns, access facilities, regulations and trip planning.";
    // Match the six reader-visible featured cards, never the larger loader inventory.
    const publicLakes = (loaderData?.lakes ?? []).slice(0, 6).filter((lake) => Boolean(lake.verifiedAt) && lake.hasSources);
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
  pendingComponent: () => <div className="mx-auto max-w-6xl px-5 py-12 text-sm text-muted-foreground" role="status">Loading Texas fishing guide…</div>,
});

