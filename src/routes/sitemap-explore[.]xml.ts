import { createFileRoute } from "@tanstack/react-router";

import { texasDefinedBrand } from "@/brand/texasdefined";
import { CASINO_GUIDE_PATHS } from "@/data/texas-casino-guides";
import { inlandSwimmingBeaches } from "@/data/inland-beach-authority";
import { isPrimaryTripPlannerDestination } from "@/data/destination-availability";
import { zionHillNacogdochesAuthorityDestinations } from "@/data/zion-hill-nacogdoches-authority-destinations";
import { auditDestination } from "@/data/destination-audit";
import { supplementalExploreCategories } from "@/data/explore-categories";
import { isExploreCategoryIndexReady } from "@/data/explore-category-indexability";
import { METRO_PROXIMITY_METROS } from "@/data/metro-proximity";
import type { Destination } from "@/data/types";
import { isExploreSitemapOwnedPath, isIndexablePublicPath, normalizePublicPath } from "@/lib/public-routes";

const BASE_URL = `https://${texasDefinedBrand.identity.domain}`;
// Update only after a substantive Tierra Blanca guide revision; keep XML and Article dateModified in sync.
const TIERRA_BLANCA_EDITORIAL_LASTMOD = "2026-11-16";
const SWIMMING_HOLES_RIVER_TUBING_SLUG = "swimming-holes-river-tubing";
const EXPLORE_CATEGORY_SLUGS = new Set([
  "lakes-rivers", "major-springs", SWIMMING_HOLES_RIVER_TUBING_SLUG, "state-parks", "national-parks", "caverns",
  "beaches-coast", "historic-sites", "road-trips", "small-towns", "food-bbq", "outdoors",
]);
const EXPLORE_CATEGORY_ARTICLE_COUNTS = {
  "lakes-rivers": 3,
  "state-parks": 1,
  "beaches-coast": 1,
  "historic-sites": 1,
  "road-trips": 3,
  "small-towns": 2,
  "food-bbq": 3,
  "outdoors": 3,
} as const;
const EXPLORE_REGION_SLUGS = [
  "hill-country", "gulf-coast", "big-bend", "panhandle", "piney-woods", "prairies-lakes", "south-texas",
];

const PAINTED_CHURCH_STATIC_PATHS = [
  "/explore/painted-churches",
  "/explore/painted-churches-plan",
  "/explore/painted-churches/map",
  "/explore/painted-churches/compare",
  "/explore/painted-churches/how-many",
  "/explore/painted-churches/methodology",
  "/explore/painted-churches/census",
  "/explore/painted-churches/techniques",
  "/explore/painted-churches/symbols",
  "/explore/painted-churches/people",
  "/explore/painted-churches/heritage",
  "/explore/painted-churches/preservation",
  "/explore/painted-churches/knowledge-graph",
  "/explore/painted-churches/harwood-archive",
  "/explore/painted-churches/how-to-read",
  "/explore/painted-churches/glossary",
  "/explore/painted-churches/timeline",
  "/explore/painted-churches/routes",
  "/explore/painted-churches/guides",
  "/explore/painted-churches/print-guide",
  "/explore/painted-churches/media",
  "/explore/painted-churches/cite",
  "/explore/painted-churches/then-and-now",
] as const;

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&apos;");
}

function validLastModified(value?: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
}

// One canonical URL can arise from several independent Explore lists.
// Enforce a whole-sitemap uniqueness invariant, not merely a per-list one.
function dedupeUrlEntries(entries: readonly string[]): string[] {
  const seen = new Set<string>();
  return entries.filter((xml) => {
    const match = xml.match(/<loc>([^<]+)<\/loc>/);
    if (!match || seen.has(match[1])) return false;
    seen.add(match[1]);
    return true;
  });
}

function entry(path: string, lastModified?: string): string | null {
  const normalized = normalizePublicPath(path);
  if (!normalized || !isExploreSitemapOwnedPath(normalized) || !isIndexablePublicPath(normalized)) return null;
  // A source-only check must not advance these dates; the paired authority guides had substantive edits on November 21.
  const martinCreekPage = normalized === "/destination/martin-creek-lake-state-park" || normalized === "/destination/martin-creek-lake-state-park-rv-area";
  const actual = validLastModified(lastModified);
  const editorialFloor = normalized === "/destination/alvin-historical-museum" ? "2026-12-02" : martinCreekPage ? "2026-11-21" : undefined;
  const lastmod = editorialFloor && (!actual || actual < editorialFloor) ? editorialFloor : actual;
  return `  <url>\n    <loc>${escapeXml(`${BASE_URL}${normalized}`)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}\n  </url>`;
}

function mergeDestinationSources(...groups: Destination[][]): Destination[] {
  const merged = new Map<string, Destination>();
  for (const group of groups) {
    for (const destination of group) {
      if (!destination.slug) continue;
      const existing = merged.get(destination.slug);
      if (!existing) {
        merged.set(destination.slug, destination);
        continue;
      }
      merged.set(destination.slug, {
        ...existing,
        ...destination,
        hero: destination.hero ?? existing.hero,
        highlights: destination.highlights?.length ? destination.highlights : existing.highlights,
        body: destination.body?.length ? destination.body : existing.body,
      });
    }
  }
  return [...merged.values()];
}

async function resolveDestinationCatalog(destinations: Destination[]) {
  const { applyAllCuratedDestinations } = await import("@/data/destination-curation-all");
  const [
    { improveDestinationCatalog },
    { reconcileDestinationHeroes },
    { applyExploreHeroAssets },
    { applyStateParkHeroAssets },
    { applyHistoricSiteFactCorrections },
  ] = await Promise.all([
    import("@/data/destination-quality"),
    import("@/data/explore-hero-reconciliation"),
    import("@/data/explore-heroes"),
    import("@/data/state-park-heroes"),
    import("@/data/historic-site-fact-corrections"),
  ]);
  // Keep the sitemap's final quality gate aligned with the *resolved public
  // destination*, including closed-site status and exact-location image rights.
  // Otherwise Lipantitlan and Old Socorro can be noindex on their HTML pages
  // while still appearing in the XML feed with unrelated or misidentified art.
  return improveDestinationCatalog(
    applyAllCuratedDestinations(
      reconcileDestinationHeroes(
        applyExploreHeroAssets(
          applyStateParkHeroAssets(destinations),
        ),
      ),
    ),
  ).map(applyHistoricSiteFactCorrections);
}

// Keep the 91-row research registry out of the eagerly evaluated route module
// and off the initial browser bundle. Uncertified leaves never enter the sitemap.
async function indexReadyWaterParkPaths(): Promise<string[]> {
  try {
    const { texasWaterParks } = await import("@/data/texas-water-parks");
    return texasWaterParks
      .filter((park) => park.authorityReady)
      .map((park) => `/explore/water-parks/${park.slug}`);
  } catch (error) {
    console.error("Explore water-park sitemap source unavailable; omitting unverified leaves", error);
    return [];
  }
}

// Preserve the same reviewed public town guide that the destination route serves.
// Audit the full canonical record: neither a thin remote row nor an emergency
// sitemap fallback may silently drop an already indexable destination.
async function auditedFredericksburgSitemapEntry(): Promise<string | null> {
  try {
    const { smallTownWave1Destinations } = await import("@/data/small-town-destinations-wave1");
    const canonical = smallTownWave1Destinations.find((destination) => destination.slug === "fredericksburg");
    if (!canonical) {
      console.error("Fredericksburg sitemap source missing from reviewed small-town wave1 catalog");
      return null;
    }
    if (!isPrimaryTripPlannerDestination(canonical)) {
      console.error("Fredericksburg sitemap canonical is not an eligible primary trip-planner destination");
      return null;
    }
    const audit = auditDestination(canonical);
    if (!audit.readyForIndexing) {
      // Keep fail-closed publication, but preserve actionable quality codes in
      // Cloudflare logs instead of silently returning an empty sitemap entry.
      console.error("Fredericksburg sitemap canonical failed quality gate", {
        score: audit.score,
        issueCodes: audit.issues.map((issue) => issue.code),
      });
      return null;
    }
    const canonicalEntry = entry(`/destination/${canonical.slug}`, canonical.sourceCheckedAt);
    if (!canonicalEntry) {
      console.error("Fredericksburg audited sitemap canonical rejected by route/indexability policy");
    }
    return canonicalEntry;
  } catch (error) {
    console.error("Fredericksburg audited sitemap source unavailable", error);
    return null;
  }
}

// Keep Magoffin's indexable canonical guide discoverable when an enriched Explore
// row is stale, thin, or absent. Apply the same reviewed restoration authority
// used by the live detail page, then enforce the ordinary indexability gate.
async function auditedMagoffinSitemapEntry(): Promise<string | null> {
  try {
    const [{ preservedExploreDestinations }, { applyMagoffinHomeAuthority }] = await Promise.all([
      import("@/data/destination-preserved-catalog"),
      import("@/data/magoffin-home-authority"),
    ]);
    const source = preservedExploreDestinations.find((destination) => destination.slug === "magoffin-home");
    if (!source) return null;
    const canonical = applyMagoffinHomeAuthority(source);
    if (!isPrimaryTripPlannerDestination(canonical) || !auditDestination(canonical).readyForIndexing) return null;
    return entry(`/destination/${canonical.slug}`, canonical.sourceCheckedAt);
  } catch (error) {
    console.error("Magoffin Home audited sitemap source unavailable", error);
    return null;
  }
}
async function emergencyExploreSitemapResponse(error: unknown) {
  console.error("Explore sitemap generation failed; serving governed static fallback", error);
  const fallbackPaths = [
    "/explore",
    "/explore/tierra-blanca-creek",
    `/explore/${SWIMMING_HOLES_RIVER_TUBING_SLUG}`,
    "/explore/beaches-coast",
    "/explore/trip-planner",
    "/explore/attractions-comparison",
    "/explore/museums",
    "/explore/aquariums",
    "/explore/scenic-trains",
    "/explore/dude-ranches",
    "/explore/spa-retreats",
    "/explore/wildlife-safaris",
    "/explore/botanical-gardens",
    "/explore/water-parks",
    "/explore/inland-beaches",
    ...inlandSwimmingBeaches.filter((beach) => beach.publicationStatus !== "held").map((beach) => `/explore/inland-beaches/${beach.slug}`),
    ...(await indexReadyWaterParkPaths()),
    ...CASINO_GUIDE_PATHS,
    "/explore/rv-parks",
    "/explore/wildlife",
    "/explore/water-towers",
    "/destination/whirlyball-hurst",
    ...PAINTED_CHURCH_STATIC_PATHS,
    "/explore/top-attractions",
    "/explore/top-attractions/methodology",
    "/explore/top-attractions/road-trips",
    "/explore/big-bend-scenic-drives",
    "/explore/route-66/texas-road-trip",
    "/explore/landscapes",
    ...EXPLORE_REGION_SLUGS.map((regionSlug) => `/explore/region/${regionSlug}`),
    ...METRO_PROXIMITY_METROS.map((metro) => `/explore/near/${metro.slug}`),
  ];
  const entries = dedupeUrlEntries([
    ...[...new Set(fallbackPaths)].map((path) => entry(path, path === "/explore/tierra-blanca-creek" ? TIERRA_BLANCA_EDITORIAL_LASTMOD : undefined)),
    await auditedFredericksburgSitemapEntry(),
    await auditedMagoffinSitemapEntry(),
  ].filter((item): item is string => Boolean(item))).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`;
  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-store",
      "X-TexasDefined-Sitemap-Fallback": "1",
    },
  });
}

export const Route = createFileRoute("/sitemap-explore.xml")({
  server: {
    handlers: {
      GET: async () => {
        try {
        const { categories, regions, destinations: originalEditorialDestinations } = await import("@/data/fixtures/texas");
        const { isRoute66StopIndexReady, isTexasLandscapeIndexReady } = await import("@/data/explore-leaf-quality");
        const { enrichedTexasLandscapeGuides } = await import("@/data/texas-landscape-guide-enrichment");
        const { enrichedTexasLandscapeProfiles } = await import("@/data/texas-landscape-profile-enrichment");
        const { TEXAS_ROUTE_66_STOPS } = await import("@/data/texas-route-66");
        const { cityPassDestinationExpansion } = await import("@/data/citypass-destination-expansion");
        const { wacoViatorAttractionDestinations } = await import("@/data/waco-viator-attraction-destinations");
        const { preservedExploreDestinations } = await import("@/data/destination-preserved-catalog");
        const { publicCavernDestinationFallbacks } = await import("@/data/public-cavern-destinations");
        const { whirlyballHurstDestinations } = await import("@/data/whirlyball-hurst-destination");
        const { paintedChurchGlossary } = await import("@/data/painted-church-glossary");
        const { paintedChurchSearchGuides } = await import("@/data/painted-church-search-guides");
        const { loadRvParkDestinationsServer } = await import("@/data/rv-parks/registry.server");
        const { selectSwimmingHoleAndTubingDestinations } = await import("@/data/water-recreation");
        const [
          { paintedChurchHeritage },
          { paintedChurchItineraries },
          { paintedChurchPeople },
          { paintedChurchPreservationTopics },
          { paintedChurchSymbols },
          { paintedChurchTechniques },
          { expandedPaintedChurches },
          { fetchCoreExploreDestinations },
          { fetchExploreDestinations, hasExploreRemoteData },
          { withSitemapRemoteTimeout },
        ] = await Promise.all([
          import("@/data/painted-church-heritage"),
          import("@/data/painted-church-itineraries"),
          import("@/data/painted-church-people"),
          import("@/data/painted-church-preservation"),
          import("@/data/painted-church-symbols"),
          import("@/data/painted-church-techniques"),
          import("@/data/painted-churches-expanded"),
          import("@/data/explore-core-remote"),
          import("@/data/explore-remote"),
          import("@/lib/sitemap-remote-timeout.server"),
        ]);
        let enrichedDestinations: Awaited<ReturnType<typeof fetchExploreDestinations>> = [];
        let coreDestinations: Awaited<ReturnType<typeof fetchCoreExploreDestinations>> = [];
        const remoteConfigured = hasExploreRemoteData();
        let enrichedFailed = !remoteConfigured;
        let coreFailed = !remoteConfigured;

        if (remoteConfigured) {
          try {
            enrichedDestinations = await withSitemapRemoteTimeout(
              "Explore sitemap enriched catalog",
              fetchExploreDestinations({ limit: 5000 }),
            );
          } catch (error) {
            enrichedFailed = true;
            console.error("Explore sitemap enriched catalog unavailable", error);
          }
          // The enriched Explore catalog is authoritative. Only query the
          // core/public view when the enriched request actually fails, avoiding a
          // duplicate 5,000-row Supabase read on healthy sitemap requests.
          if (enrichedFailed) {
            try {
              coreDestinations = await withSitemapRemoteTimeout(
                "Explore sitemap core catalog",
                fetchCoreExploreDestinations({ limit: 5000 }),
              );
            } catch (error) {
              coreFailed = true;
              console.error("Explore sitemap core catalog unavailable", error);
            }
          }
        }

        const remoteDestinations = enrichedFailed ? coreDestinations : enrichedDestinations;
        const usePreservedFallback = (enrichedFailed && coreFailed) || remoteDestinations.length === 0;
        const rawDestinations = usePreservedFallback ? preservedExploreDestinations : remoteDestinations;
        if (!usePreservedFallback) {
          const remoteSlugs = new Set(rawDestinations.map((destination) => destination.slug));
          rawDestinations.push(...preservedExploreDestinations.filter((destination) => destination.slug && !remoteSlugs.has(destination.slug)));
        }
        const resolvedSlugs = new Set(rawDestinations.map((destination) => destination.slug));
        rawDestinations.push(...cityPassDestinationExpansion.filter((destination) => destination.slug && !resolvedSlugs.has(destination.slug)));
        const expandedSlugs = new Set(rawDestinations.map((destination) => destination.slug));
        rawDestinations.push(...publicCavernDestinationFallbacks.filter((destination) => destination.slug && !expandedSlugs.has(destination.slug)));
        const wacoSlugs = new Set(rawDestinations.map((destination) => destination.slug));
        rawDestinations.push(...wacoViatorAttractionDestinations.filter((destination) => destination.slug && !wacoSlugs.has(destination.slug)));

        // The detail resolver falls back to this checked-in authority record when
        // a remote Fredericksburg duplicate is too weak for indexing. Mirror that
        // precedence here so the same indexable canonical page cannot disappear
        // from the Explore sitemap solely because a thinner remote row exists.
        const fredericksburgAuthority = preservedExploreDestinations.find(
          (destination) => destination.slug === "fredericksburg",
        );
        if (fredericksburgAuthority) {
          const position = rawDestinations.findIndex((destination) => destination.slug === fredericksburgAuthority.slug);
          if (position >= 0) rawDestinations[position] = fredericksburgAuthority;
          else rawDestinations.push(fredericksburgAuthority);
        }

        // WhirlyBall Hurst is a hand-curated canonical guide. A stale or thinner
        // remote row with the same slug must not shadow the checked-in record and
        // make the canonical page disappear from the Explore sitemap.
        for (const canonicalDestination of whirlyballHurstDestinations) {
          const existingIndex = rawDestinations.findIndex((destination) => destination.slug === canonicalDestination.slug);
          if (existingIndex >= 0) rawDestinations[existingIndex] = canonicalDestination;
          else rawDestinations.push(canonicalDestination);
        }

        // Two original-source Black heritage guides were merged to the checked-in catalog.
        // A thinner Explore API row with the same slug must not replace the researched
        // authority record and quietly remove its canonical URL from this sitemap.
        // Run the ordinary auditDestination indexability gate on the resolved results.
        for (const canonicalDestination of zionHillNacogdochesAuthorityDestinations) {
          const existingIndex = rawDestinations.findIndex((destination) => destination.slug === canonicalDestination.slug);
          if (existingIndex >= 0) rawDestinations[existingIndex] = canonicalDestination;
          else rawDestinations.push(canonicalDestination);
        }

        // Keep a source-backed historical reference independent of the visit-planner
        // availability rules. A thinner/stale remote Explore record may share this
        // slug and would otherwise displace the curated record before quality audit,
        // incorrectly removing an indexable history page from the Explore sitemap.
        // This does not open the closed First Capitol site for visitor recommendations.
        const firstCapitolReference = preservedExploreDestinations.find(
          (destination) => destination.slug === "first-capitol-of-texas",
        );
        if (firstCapitolReference) {
          const position = rawDestinations.findIndex((destination) => destination.slug === firstCapitolReference.slug);
          if (position >= 0) rawDestinations[position] = firstCapitolReference;
          else rawDestinations.push(firstCapitolReference);
        }

        // A public indexable detail URL must not disappear from the Explore
        // sitemap because the full reviewed record lives outside the remote
        // Explore listing. These are the source records used by the detail page.
        // Keep the ordinary indexability and visitability gates below.
        const { reviewedAttractionDestinations } = await import("@/data/reviewed-attraction-authorities");
        const coreGuideSlugs = new Set(["caddo-lake", "blue-hole-wimberley"]);
        const reviewedAttractionSlugs = new Set([
          "fort-worth-water-gardens",
          "houston-botanic-garden",
          "san-antonio-japanese-tea-garden",
        ]);
        const { mountBonnellAuthority } = await import("@/data/mount-bonnell-authority");
        const { ownerReviewedUrbanDestinations } = await import("@/data/owner-reviewed-urban-authorities");
        const { ownerReviewedAustinDestinations } = await import("@/data/owner-reviewed-austin-authorities");
        const { sutiCraftDistilleryAuthority } = await import("@/data/suti-craft-distillery-authority");
        const editorialCanonicalSources = [
          sutiCraftDistilleryAuthority,
          mountBonnellAuthority,
          ...ownerReviewedUrbanDestinations,
          ...ownerReviewedAustinDestinations,
          ...originalEditorialDestinations.filter((item) => coreGuideSlugs.has(item.slug)),
          ...preservedExploreDestinations.filter((item) => item.slug === "blanco"),
          ...reviewedAttractionDestinations.filter((item) => reviewedAttractionSlugs.has(item.slug)),
        ];
        for (const canonicalDestination of editorialCanonicalSources) {
          const position = rawDestinations.findIndex((item) => item.slug === canonicalDestination.slug);
          if (position >= 0) rawDestinations[position] = canonicalDestination;
          else rawDestinations.push(canonicalDestination);
        }

        const destinations = await resolveDestinationCatalog(rawDestinations);
        // Mirror the full, source-checked records served by the lazy Waco
        // destination resolver, even if the remote catalog has stale summaries.
        for (const canonicalDestination of wacoViatorAttractionDestinations) {
          const position = destinations.findIndex((item) => item.slug === canonicalDestination.slug);
          if (position >= 0) destinations[position] = canonicalDestination;
          else destinations.push(canonicalDestination);
        }
        const { applyWacoMuseumAuthority } = await import("@/data/waco-museum-authority-upgrades");
        for (let index = 0; index < destinations.length; index += 1) {
          if (destinations[index].slug === "dr-pepper-museum-waco" || destinations[index].slug === "texas-ranger-hall-of-fame-museum-waco") {
            destinations[index] = applyWacoMuseumAuthority(destinations[index]);
          }
        }
        // The Explore/search summaries for these authority destinations are deliberately
        // lightweight to stay within the tested client JS bundle budget. The sitemap
        // must audit full researched guides, not summaries, before including URLs.
        // Load the larger authoritative records inside this server-only handler.
        const { coastalHeritageAuthorityDestinations } = await import("@/data/coastal-heritage-authority");
        for (const canonicalDestination of coastalHeritageAuthorityDestinations) {
          const position = destinations.findIndex((item) => item.slug === canonicalDestination.slug);
          if (position >= 0) destinations[position] = canonicalDestination;
          else destinations.push(canonicalDestination);
        }
        // The First Capitol is closed to visits but its historical page is
        // indexable. Resolve the very same researched destination as the detail
        // route: the lightweight sitemap catalog can omit its authority depth
        // or contain a stale remote version of this exact slug.
        const { loadFirstCapitolSitemapReference } = await import("@/data/first-capitol-sitemap.server");
        const resolvedFirstCapitol = await loadFirstCapitolSitemapReference().catch((error) => {
          console.error("First Capitol sitemap detail lookup unavailable", error);
          return undefined;
        });
        const firstCapitolIndex = destinations.findIndex((item) => item.slug === "first-capitol-of-texas");
        if (firstCapitolIndex >= 0) destinations.splice(firstCapitolIndex, 1);
        // A failed detailed resolution must not silently publish a thin
        // fallback in the sitemap. Other destinations retain existing gates.
        if (resolvedFirstCapitol) destinations.push(resolvedFirstCapitol);
        const indexableDestinations = [...new Map(destinations.filter((item) => item.slug).map((item) => [item.slug, item])).values()]
          .filter((destination) => (isPrimaryTripPlannerDestination(destination) || ["1940-air-terminal-museum-houston", "elisabet-ney-museum-austin", "buffalo-soldiers-national-museum-houston", "first-capitol-of-texas", "battleship-texas"].includes(destination.slug)) && auditDestination(destination).readyForIndexing);
        const indexableRvParkDestinations = [...new Map(loadRvParkDestinationsServer().filter((item) => item.slug).map((item) => [item.slug, item])).values()]
          .filter((destination) => isPrimaryTripPlannerDestination(destination) && auditDestination(destination).readyForIndexing);
        const sitemapIndexableDestinations = mergeDestinationSources(indexableDestinations, indexableRvParkDestinations);
        const swimmingHoleAndTubingCount = selectSwimmingHoleAndTubingDestinations(indexableDestinations).length;
        const swimmingHoleAndTubingCategory = supplementalExploreCategories.find((category) => category.slug === SWIMMING_HOLES_RIVER_TUBING_SLUG);
        const swimmingHoleAndTubingIndexReady = Boolean(swimmingHoleAndTubingCategory && isExploreCategoryIndexReady(swimmingHoleAndTubingCategory.slug, swimmingHoleAndTubingCount));

        const categoryCandidates = [...new Set([...categories, ...supplementalExploreCategories]
          .map((category) => category.slug)
          .filter((slug) => EXPLORE_CATEGORY_SLUGS.has(slug)))];
        const categorySlugs = categoryCandidates.filter((slug) => isExploreCategoryIndexReady(
          slug,
          (EXPLORE_CATEGORY_ARTICLE_COUNTS[slug as keyof typeof EXPLORE_CATEGORY_ARTICLE_COUNTS] ?? 0)
            + indexableDestinations.filter((destination) => destination.category === slug).length
            + (slug === "food-bbq" ? 1 : 0),
        ));
        const regionSlugs = [...new Set([
          ...regions.map((region) => region.id),
          ...EXPLORE_REGION_SLUGS,
        ])];
        const route66Paths = [
          "/explore/route-66/texas-road-trip",
          ...TEXAS_ROUTE_66_STOPS
            .filter(isRoute66StopIndexReady)
            .map((stop) => `/explore/route-66/${stop.slug}`),
        ];
        const landscapePaths = [...enrichedTexasLandscapeProfiles, ...enrichedTexasLandscapeGuides]
          .filter(isTexasLandscapeIndexReady)
          .map((item) => `/explore/landscapes/${item.slug}`);
        const staticPaths = [
          "/explore",
          "/explore/tierra-blanca-creek",
          "/explore/beaches-coast",
          "/explore/trip-planner",
          "/explore/attractions-comparison",
          "/explore/museums",
          "/explore/aquariums",
    "/explore/scenic-trains",
    "/explore/dude-ranches",
    "/explore/spa-retreats",
    "/explore/wildlife-safaris",
    "/explore/botanical-gardens",
          "/explore/water-parks",
          "/explore/inland-beaches",
          ...inlandSwimmingBeaches.filter((beach) => beach.publicationStatus !== "held").map((beach) => `/explore/inland-beaches/${beach.slug}`),
          ...(await indexReadyWaterParkPaths()),
          ...CASINO_GUIDE_PATHS,
          "/explore/rv-parks",
          "/explore/wildlife",
          "/explore/water-towers",
          ...PAINTED_CHURCH_STATIC_PATHS,
          "/explore/top-attractions",
          "/explore/top-attractions/methodology",
          "/explore/top-attractions/road-trips",
          "/explore/big-bend-scenic-drives",
          "/explore/lighthouses",
          ...route66Paths,
          "/explore/landscapes",
          ...landscapePaths,
          ...(swimmingHoleAndTubingIndexReady ? [`/explore/${SWIMMING_HOLES_RIVER_TUBING_SLUG}`] : []),
          ...categorySlugs.map((slug) => `/explore/${slug}`),
          ...regionSlugs.map((regionSlug) => `/explore/region/${regionSlug}`),
        ];
        const destinationEntries = sitemapIndexableDestinations
          .map((item) => entry(`/destination/${item.slug}`, item.updatedAt ?? item.sourceCheckedAt))
          .filter((item): item is string => Boolean(item));
        // A remote or curated catalog may omit the canonical town record; do
        // not bypass the destination quality gate or create duplicate XML rows.
        const auditedFredericksburgEntry = await auditedFredericksburgSitemapEntry();
        if (auditedFredericksburgEntry && !destinationEntries.some((item) => item.includes(`<loc>${BASE_URL}/destination/fredericksburg</loc>`))) {
          destinationEntries.push(auditedFredericksburgEntry);
        }
        // Match the detail loader's audited Magoffin overlay without publishing a
        // second XML record when its canonical URL is already in the catalog.
        const auditedMagoffinEntry = await auditedMagoffinSitemapEntry();
        if (auditedMagoffinEntry && !destinationEntries.some((item) => item.includes(`<loc>${BASE_URL}/destination/magoffin-home</loc>`))) {
          destinationEntries.push(auditedMagoffinEntry);
        }
        // The same canonical public detail-resolution pipeline determines
        // eligibility for these source-precedence holdouts. The server-only
        // helper preserves the Metro proximity sitemap's separate readiness
        // owner and keeps the destination audit and availability gates intact.
        const { loadCanonicalDestinationSitemapParity } = await import("@/data/destination-sitemap-detail-parity.server");
        for (const resolved of await loadCanonicalDestinationSitemapParity()) {
          const row = entry(resolved.path, resolved.lastmod);
          const loc = `<loc>${BASE_URL}${resolved.path}</loc>`;
          if (row && !destinationEntries.some((item) => item.includes(loc))) destinationEntries.push(row);
        }
        const { loadMetroProximitySitemapEntriesServer } = await import("@/data/metro-proximity-page-data.server");
        // Proximity sitemap eligibility intentionally resolves through the same
        // canonical destination pipeline as live metro pages. Do not pass the
        // sitemap's separately assembled destination catalog here: that split
        // previously produced sitemap URLs whose own page rendered noindex.
        const proximityEntries = (await loadMetroProximitySitemapEntriesServer())
          .map((item) => entry(item.path, item.lastmod))
          .filter((item): item is string => Boolean(item));
        const paintedChurchEntries = expandedPaintedChurches
          .map((church) => entry(`/explore/painted-churches/${church.slug}`, church.sourceCheckedAt))
          .filter((item): item is string => Boolean(item));
        const techniqueEntries = paintedChurchTechniques.map((item) => entry(`/explore/painted-churches/techniques/${item.slug}`, "2026-08-18")).filter((item): item is string => Boolean(item));
        const symbolEntries = paintedChurchSymbols.map((item) => entry(`/explore/painted-churches/symbols/${item.slug}`, "2026-08-18")).filter((item): item is string => Boolean(item));
        const peopleEntries = paintedChurchPeople.map((item) => entry(`/explore/painted-churches/people/${item.slug}`, item.slug === "gottfried-flury" ? "2026-11-11" : "2026-08-18")).filter((item): item is string => Boolean(item));
        const heritageEntries = paintedChurchHeritage.map((item) => entry(`/explore/painted-churches/heritage/${item.slug}`, "2026-08-18")).filter((item): item is string => Boolean(item));
        const preservationEntries = paintedChurchPreservationTopics.map((item) => entry(`/explore/painted-churches/preservation/${item.slug}`, "2026-08-18")).filter((item): item is string => Boolean(item));
        const glossaryEntries = paintedChurchGlossary.map((item) => entry(`/explore/painted-churches/glossary/${item.slug}`, "2026-08-18")).filter((item): item is string => Boolean(item));
        const itineraryEntries = paintedChurchItineraries.map((item) => entry(`/explore/painted-churches/routes/${item.slug}`, "2026-08-18")).filter((item): item is string => Boolean(item));
        const searchGuideEntries = paintedChurchSearchGuides.map((item) => entry(`/explore/painted-churches/guides/${item.slug}`, "2026-08-18")).filter((item): item is string => Boolean(item));
        const staticEntries = [...new Set(staticPaths)].map((path) => entry(path, path === "/explore/tierra-blanca-creek" ? TIERRA_BLANCA_EDITORIAL_LASTMOD : undefined)).filter((item): item is string => Boolean(item));
        const entries = dedupeUrlEntries([
          ...staticEntries,
          ...destinationEntries,
          ...proximityEntries,
          ...paintedChurchEntries,
          ...techniqueEntries,
          ...symbolEntries,
          ...peopleEntries,
          ...heritageEntries,
          ...preservationEntries,
          ...glossaryEntries,
          ...itineraryEntries,
          ...searchGuideEntries,
        ]).join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`;
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "no-store",
          },
        });
        } catch (error) {
          return emergencyExploreSitemapResponse(error);
        }
      },
    },
  },
});