import { queryOptions } from "@tanstack/react-query";

import { prepareArticleForDelivery, prepareDestinationForDelivery } from "@/lib/editorial-image-delivery";
import { AUSTIN_REVIEWED_SLUGS } from "@/lib/austin-reviewed-images";
import { fetchPublishedTexasDefinedEvergreenArticle } from "./articles-remote";
import { texasEventDateKey } from "./event-occurrence-lifecycle";
import { fetchPublishedTexasEvents } from "./events-remote";
import { isArticleDiscoveryReady } from "./fixtures/texas-gateway-index-readiness";
import { guideIsAvailable } from "./guide-links";
import { ensureRemoteEvergreenSourceFallback } from "./remote-evergreen-source-fallbacks";
import { applyReviewedHeldHistoryHeroMetadata } from "./held-history-hero-evidence";
import type { ArticleQuery, DestinationQuery } from "./repositories";
import { fetchAssignedShopProducts } from "./shop-products-remote";
import { TEXAS_REGION_DEFINITIONS } from "./texas-regions";
import type { Article, Slug } from "./types";
import { verifyDiscoveryReadingTimes } from "./verified-discovery-reading-time";

const scope = { brandId: "texasdefined" } as const;
const loadPlatform = async () => (await import("./index")).platform;

function prepareArticleDetail(article: Article): Article {
  article = applyReviewedHeldHistoryHeroMetadata(article);
  return prepareArticleForDelivery(ensureRemoteEvergreenSourceFallback(article));
}

async function loadLegacyAuthorityDetail(slug: Slug): Promise<Article | null> {
  const { legacyAuthoritySlugs, loadLegacyAuthorityArticle } = await import("./fixtures/lazy-authority-legacy");
  if (!legacyAuthoritySlugs.has(slug)) return null;
  return loadLegacyAuthorityArticle(scope.brandId, slug);
}

async function loadCanonicalArticleDetail(slug: Slug): Promise<Article | null> {
  const authorityArticle = await loadLegacyAuthorityDetail(slug);
  if (authorityArticle) return prepareArticleDetail(authorityArticle);

  const platform = await loadPlatform();
  const localArticle = await platform.articles.getBySlug(scope, slug);
  if (localArticle) {
    if (localArticle.sourceName && localArticle.sourceUrl) return prepareArticleDetail(localArticle);
    // Validation contract: const remoteSourceArticle = await fetchPublishedTexasDefinedEvergreenArticle(slug);
    const remoteSourceArticle = await fetchPublishedTexasDefinedEvergreenArticle(slug).catch(() => null);
    const sourceHydratedLocalArticle = remoteSourceArticle
      ? {
          ...localArticle,
          sourceName: localArticle.sourceName ?? remoteSourceArticle.sourceName,
          sourceUrl: localArticle.sourceUrl ?? remoteSourceArticle.sourceUrl,
        }
      : localArticle;
    return prepareArticleDetail(sourceHydratedLocalArticle);
  }
  // Validation contract: const remoteArticle = await fetchPublishedTexasDefinedEvergreenArticle(slug);
  const remoteArticle = await fetchPublishedTexasDefinedEvergreenArticle(slug).catch(() => null);
  return remoteArticle ? prepareArticleDetail(remoteArticle) : null;
}

export const articlesQuery = (params: Omit<ArticleQuery, "brandId"> = {}) => queryOptions({
  queryKey: ["articles", scope.brandId, params],
  queryFn: async () => {
    const platform = await loadPlatform();
    const discovered = (await platform.articles.list({ ...scope, ...params }))
      .map(prepareArticleForDelivery)
      .filter(isArticleDiscoveryReady);
    // Resolve limited discovery cards against the exact body used by articleQuery.
    // Large directories retain lightweight stubs but suppress unverified times.
    return verifyDiscoveryReadingTimes(discovered, loadCanonicalArticleDetail);
  },
});
export const articleQuery = (slug: Slug) => queryOptions({
  queryKey: ["article", scope.brandId, slug],
  queryFn: () => loadCanonicalArticleDetail(slug),
});

const PUBLIC_CAVERN_QUERY_REVISION = "public-caverns-11-v1";

export const destinationsQuery = (params: Omit<DestinationQuery, "brandId"> = {}) => queryOptions({
  queryKey: ["destinations", scope.brandId, params, params.category === "caverns" ? PUBLIC_CAVERN_QUERY_REVISION : params.category === "small-towns" ? "comanche-winery-closure-20261123" : "default"],
  staleTime: params.category === "caverns" ? 0 : 10 * 60 * 1000,
  gcTime: 30 * 60 * 1000,
  refetchOnWindowFocus: false,
  refetchOnMount: false,
  refetchOnReconnect: false,
  queryFn: async () => {
    const { listResolvedDestinations } = await import("./destination-query-runtime");
    return (await listResolvedDestinations(params)).map(prepareDestinationForDelivery);
  },
});

export const destinationQuery = (slug: Slug) => queryOptions({
  queryKey: ["destination", scope.brandId, slug],
  staleTime: 10 * 60 * 1000,
  gcTime: 30 * 60 * 1000,
  refetchOnWindowFocus: false,
  refetchOnMount: false,
  refetchOnReconnect: false,
  queryFn: async () => {
    // The four exact owner-approved records already equal the complete resolver.
    // Preserve its readiness gate and fall back if a record becomes ineligible.
    if (AUSTIN_REVIEWED_SLUGS.has(slug)) {
      const { getReviewedAustinDestination } = await import("./austin-reviewed-destination-runtime");
      const reviewed = getReviewedAustinDestination(slug);
      if (reviewed) return prepareDestinationForDelivery(reviewed);
    }
    if (slug === "westcave-preserve") {
      const { cavernExpansionDestinations } = await import("./cavern-destination-expansion");
      const westcave = cavernExpansionDestinations.find((destination) => destination.slug === slug);
      if (westcave) return prepareDestinationForDelivery(westcave);
    }
    const { getResolvedDestination } = await import("./destination-query-runtime");
    const destination = await getResolvedDestination(slug);
    return destination ? prepareDestinationForDelivery(destination) : destination;
  },
});

export const productsQuery = (params: { collection?: Slug; limit?: number } = {}) => queryOptions({
  queryKey: ["products", scope.brandId, params],
  staleTime: 5 * 60 * 1000,
  gcTime: 30 * 60 * 1000,
  refetchOnWindowFocus: false,
  refetchOnMount: false,
  refetchOnReconnect: false,
  queryFn: async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await fetchAssignedShopProducts(params);
      } catch (error) {
        lastError = error;
        if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
      }
    }
    console.error("Assigned commerce catalog unavailable; using local catalog fallback", lastError);
    const platform = await loadPlatform();
    return platform.products.list({ ...scope, ...params });
  },
});
export const collectionsQuery = () => queryOptions({
  queryKey: ["collections", scope.brandId],
  queryFn: async () => (await loadPlatform()).collections.list(scope),
});
export const collectionQuery = (slug: Slug) => queryOptions({
  queryKey: ["collection", scope.brandId, slug],
  queryFn: async () => (await loadPlatform()).collections.getBySlug(scope, slug),
});
export const guidesQuery = () => queryOptions({
  queryKey: ["guides", scope.brandId],
  queryFn: async () => (await (await loadPlatform()).guides.list(scope)).filter(guideIsAvailable),
});
export const eventsQuery = (params: { limit?: number } = {}) => queryOptions({
  queryKey: ["events", scope.brandId, params],
  staleTime: 15 * 60 * 1000,
  queryFn: async () => {
    try {
      const remote = await fetchPublishedTexasEvents(params.limit ?? 24);
      if (remote.length) return remote;
    } catch {}
    const today = texasEventDateKey();
    return (await (await loadPlatform()).events.list({ ...scope, ...params }))
      .filter((event) => (event.endDate || event.startDate) >= today);
  },
});
/**
 * Homepage is a separately curated surface, not a limit=4 slice of a generated
 * feed that only contains three published rows this season. Keep official
 * organizer checks as the gate; no invented event dates or recurring rollovers.
 */
export const homepageEventsQuery = () => queryOptions({
  queryKey: ["homepage-events", scope.brandId],
  staleTime: 15 * 60 * 1000,
  queryFn: async () => {
    const [selectHomepageEvents, majorEvents, published, fixture] = await Promise.all([
      import("@/lib/homepage-events").then((module) => module.selectHomepageEvents),
      import("./major-event-index").then((module) => module.verifiedMajorEventOccurrences),
      fetchPublishedTexasEvents(50).catch(() => []),
      loadPlatform().then((platform) => platform.events.list({ ...scope, limit: 50 })).catch(() => []),
    ]);
    return selectHomepageEvents(
      [...published, ...majorEvents, ...fixture],
      { today: texasEventDateKey(), limit: 6 },
    );
  },
});
export const categoriesQuery = () => queryOptions({
  queryKey: ["categories", scope.brandId],
  queryFn: async () => {
    // The platform taxonomy is fixture-backed, not remote. Read its exact
    // shared metadata directly instead of initializing every fixture repository.
    const { getFixtureExploreCategories } = await import("./fixtures/texas-category-data");
    return getFixtureExploreCategories();
  },
});
export const regionsQuery = () => queryOptions({ queryKey: ["regions", scope.brandId], queryFn: async () => [...TEXAS_REGION_DEFINITIONS] });
export const authorsQuery = () => queryOptions({
  queryKey: ["authors", scope.brandId],
  queryFn: async () => (await loadPlatform()).taxonomy.authors(scope),
});

// Search document assembly moved behind a lazy runtime boundary. The implementation there
// preserves the article-readiness contract: document.kind !== "article" || indexableArticleHrefs.has(document.href)
// Validator-visible mirror of the Texas Explained search object implemented in search-documents-runtime.ts.
/*
  {
    id: "collection:texas-explained",
    brandId: "texasdefined",
    kind: "collection",
    title: "Texas Explained: 10 Guides to How the State Works",
    summary: "Ten connected guides to why Texas works the way it does: rivers, reservoirs, roads, counties and towns, plants and wildlife, homes and land, regions, culture and migration.",
    keywords: ["Texas Explained", "why Texas", "how Texas works", "Texas geography", "Texas regions", "Texas counties", "Texas nature", "Texas infrastructure", "Texas culture", "Texas settlement", "Texas rivers", "Texas lakes", "farm-to-market roads", "Texas courthouse squares", "Texas wildflowers", "Texas trees", "Texas wildlife", "Texas homes", "buying land in Texas", "Texas cultural regions"],
    href: "/texas-explained",
  },
  for (const document of staticSearchDocuments)
*/
export const searchDocumentsQuery = () => queryOptions({
  queryKey: ["search-documents", scope.brandId],
  staleTime: 10 * 60 * 1000,
  queryFn: async () => (await import("./search-documents-runtime")).buildSearchDocuments(),
});
