import { createFileRoute } from "@tanstack/react-router";

import { texasDefinedBrand } from "@/brand/texasdefined";
import { ACREAGE_EDITORIAL_REVISION } from "@/data/fixtures/texas-first-year-acreage-stub";
import outdoorAdmission from "@/data/outdoor-guide-admission.json";
import { ARTICLE_ORIGINAL_VALUE_HOLD_SLUGS } from "@/data/fixtures/texas-gateway-index-readiness";
import { CAMPING_OPERATIONAL_ALERTS } from "@/data/camping/official-alerts.generated";
import { TEXAS_DEER_AUTHORITY_TOPIC } from "@/data/hunting/authority-deer";
import { FISHING_TECHNIQUES_DIRECTORY_EDITORIAL_UPDATED_AT, FISHING_TECHNIQUE_EDITORIAL_UPDATED_AT, FISHING_TECHNIQUE_RESEARCH_UPDATED_AT } from "@/data/fishing/technique-routing";

const origin = `https://${texasDefinedBrand.identity.domain}`;
// Five guides underwent substantive source-backed editorial revisions on Nov 20 and Nov 21.
// This date must not advance for automated source checks or non-editorial deploys.
const OUTDOOR_GUIDES_LASTMOD = "2026-11-24";
// Actual 2026-11-21 substantive food and brand editorial revision (no automated date restamps).
const FOOD_BRAND_LASTMOD = "2026-11-21";
const BRAND_ORIGINS_LASTMOD = "2026-11-24";
const MADE_IN_TEXAS_LASTMOD = "2026-11-24";
// Substantive source-backed population, railway chronology and county image rights edits.
const VAN_CITY_COUNTY_LASTMOD = "2026-12-07";
// Only a material, independently verified admission-price change updates its own guide.
const MTB_GUIDE_LASTMOD = [OUTDOOR_GUIDES_LASTMOD, outdoorAdmission.huntsville.evidenceDate, outdoorAdmission.rayRoberts.evidenceDate].sort().at(-1)!;
const STARGAZING_GUIDE_LASTMOD = [OUTDOOR_GUIDES_LASTMOD, outdoorAdmission.caprock.evidenceDate].sort().at(-1)!;
type SitemapEntry = { path: string; lastmod?: string };

type EdgeCache = {
  match(request: Request): Promise<Response | undefined>;
  put(request: Request, response: Response): Promise<void>;
};

function getPrimarySitemapEdgeCache(): EdgeCache | null {
  return (globalThis as unknown as { caches?: { default?: EdgeCache } }).caches?.default ?? null;
}

function primarySitemapCacheRequest(request: Request, canIndexEmergency: boolean): Request {
  const cacheUrl = new URL(request.url);
  // Use a content-versioned *internal* cache key: otherwise a Worker deploy can
  // serve a previous sitemap edge-cache object with an obsolete deer lastmod.
  // Query strings on the public request are still stripped. A real editorial
  // date change automatically moves to a new key; monitoring checks do not.
  cacheUrl.search = "";
  cacheUrl.searchParams.set("deer-editorial-lastmod", TEXAS_DEER_AUTHORITY_TOPIC.reviewedOn);
  // The six researched fishing authority URLs had correct page edits in November
  // but the public sitemap still advertised August and old XML is edge-cached.
  // Version only the actual material edit dates, never the deploy/crawl clock.
  cacheUrl.searchParams.set("fishing-techniques-lastmod", [FISHING_TECHNIQUES_DIRECTORY_EDITORIAL_UPDATED_AT, FISHING_TECHNIQUE_RESEARCH_UPDATED_AT, FISHING_TECHNIQUE_EDITORIAL_UPDATED_AT].join(":"));
  // Substantive source revisions to five chapter pages must not reuse pre-Nov17 edge XML.
  cacheUrl.searchParams.set("culture-editorial-lastmod", "2026-11-17");
  // One-time key bump for two newly sitemap-submitted GSC tax recovery URLs:
  // do not serve obsolete cached XML after the protected release.
  // This is not a fabricated editorial <lastmod> date.
  cacheUrl.searchParams.set("gsc-tax-5xx-recovery", "two-source-verified-tax-units-v1");
  // New substantive municipal-rate authority was published 2026-12-24 UTC.
  // Prevent an old primary sitemap edge object from hiding its canonical URL.
  cacheUrl.searchParams.set("city-property-tax-authority", "2026-12-24-v1");
  cacheUrl.searchParams.set("texas-flag-20261119", "archive-and-flag-day-authority-v2");
  cacheUrl.searchParams.set("dallas-editorial-lastmod", "2026-11-22");
  // Rusk county source-backed syrup designation, museum and archived event all changed on November 22.
  cacheUrl.searchParams.set("rusk-syrup-20261122", "county-museum-festival-v1");
  cacheUrl.searchParams.set("comanche-county-editorial-lastmod", "2026-11-26");
  cacheUrl.searchParams.set("alvin-brazoria-editorial-lastmod", "2026-11-30");
  cacheUrl.searchParams.set("vernon-city-authority", "2026-12-06");
  cacheUrl.searchParams.set("van-city-museum-authority", VAN_CITY_COUNTY_LASTMOD);
  cacheUrl.searchParams.set("anderson-county-editorial-lastmod", "2026-12-06");
  cacheUrl.searchParams.set("san-augustine-county-editorial-lastmod", "2026-12-09");
  // Substantive Cass and statewide music editorial revisions reviewed Nov 24.
  // Separate cache key ensures the sitemap cannot retain August county lastmod.
  cacheUrl.searchParams.set("linden-music-editorial-lastmod", "2026-11-24");
  cacheUrl.searchParams.set("outdoor-guides-editorial-lastmod", [OUTDOOR_GUIDES_LASTMOD, MTB_GUIDE_LASTMOD, STARGAZING_GUIDE_LASTMOD, outdoorAdmission.huntsville.adult, outdoorAdmission.rayRoberts.adult, outdoorAdmission.caprock.adult].join(":"));
  cacheUrl.searchParams.set("food-brand-editorial-lastmod", [FOOD_BRAND_LASTMOD, BRAND_ORIGINS_LASTMOD, MADE_IN_TEXAS_LASTMOD].join(":"));
  // Supersede XML cached before the acreage article and its material same-day revision.
  cacheUrl.searchParams.set("texas-acreage-editorial", ACREAGE_EDITORIAL_REVISION);
  // Both origins can retain independent old XML; every exact hold or restoration
  // must produce a fresh key without changing public lastmod dates or purging caches.
  cacheUrl.searchParams.set("article-original-value-holds", JSON.stringify([...ARTICLE_ORIGINAL_VALUE_HOLD_SLUGS].sort()));
  // Scope cache invalidation to this explicit reader hold/restoration on each origin.
  cacheUrl.searchParams.set("emergency-original-value-hold", canIndexEmergency ? "eligible" : "held");
  cacheUrl.hash = "";
  return new Request(cacheUrl.toString(), { method: "GET" });
}


const PRIORITY_SEO_LASTMOD = "2026-08-20";
// Independently source-checked campground operations are page edits, not a
// blanket restamping of the underlying campground research.
const CAMPING_GUIDE_LASTMOD = CAMPING_OPERATIONAL_ALERTS.map((alert) => alert.checkedAt).sort().at(-1) ?? "2026-09-02";
const AUTHORITY_LASTMOD = "2026-09-01";
const AUTHORITY_STATIC_PATHS = [
  "/track-texas-drivers-license",
  "/texas-by-texas-txt",
  "/replace-texas-registration-receipt",
  "/texas-toll-tags",
  "/start-a-business-in-texas",
  "/everything-bigger-in-texas",
] as const;
const STATIC_LASTMOD_BY_PATH: Readonly<Record<string, string>> = {
  "/texas-city-property-tax-rates": "2026-12-24", // Actual protected publication, not the crawl clock.
  "/texas-brand-origin-stories": BRAND_ORIGINS_LASTMOD,
  "/made-in-texas": MADE_IN_TEXAS_LASTMOD,
  "/texas-chili-con-carne-history": FOOD_BRAND_LASTMOD,
  "/texas-chicken-fried-steak-guide": FOOD_BRAND_LASTMOD,
  "/texas-breakfast-taco-guide": FOOD_BRAND_LASTMOD,
  // Source-backed changes to all five guides merged Nov 20: route/permit/access updates, media rights, original comparisons and internal links.
  "/texas-mountain-biking-guide": MTB_GUIDE_LASTMOD,
  "/texas-horseback-riding-guide": OUTDOOR_GUIDES_LASTMOD,
  "/texas-ohv-guide": OUTDOOR_GUIDES_LASTMOD,
  "/texas-paddling-guide": OUTDOOR_GUIDES_LASTMOD,
  "/texas-stargazing-guide": STARGAZING_GUIDE_LASTMOD,
  "/county/dallas": "2026-11-22", // November 22 Old Red, Allen Brooks and Trinity history; verified Nov 15 Institute of Letters context retained.
  "/county/rusk": "2026-11-22", // Substantive H.C.R. 83 syrup, 1989 festival and Depot Museum history revision.
  "/county/brazoria": "2026-11-30", // National Register depot chronology corrected.
  "/city/vernon": "2026-12-06",
  "/county/wilbarger": "2026-12-06",
  "/city/van": VAN_CITY_COUNTY_LASTMOD,
  "/county/van-zandt": VAN_CITY_COUNTY_LASTMOD,
  "/county/san-augustine": "2026-12-09", // New section-level sources, community services and historical chronology.
  "/county/anderson": "2026-12-06", // Source-backed Fort Houston, Palestine railroad chronology and notable people.
  "/city/alvin": "2026-11-30", // National Register depot chronology and source discrepancy corrected.
  "/county/comanche": "2026-11-26", // Independently sourced Nov 24 depot chronology, NPS listing and preservation evidence.
  "/county/cass": "2026-11-24", // Cass/Linden sourced theater, Barn, biographies and county history updated Nov 24.
  "/texas-music-venues": "2026-11-24", // Researched Music Barn, citations and licensed editorial photograph.
  "/texas-music-cities": "2026-11-24", // Researched Linden scene, reciprocal links and documentary photo.
  // Actual November 17 editorial source revision for these five individual culture chapters.
  "/things-unique-to-texas/landmarks": "2026-11-17",
  "/things-unique-to-texas/roadside-small-towns": "2026-11-17",
  "/things-unique-to-texas/culture-music": "2026-11-17",
  "/things-unique-to-texas/wildlife-landscape": "2026-11-17",
  "/things-unique-to-texas/slang-folklore": "2026-11-17",
  "/texas-jobs-without-four-year-degree": "2026-11-10",
  "/texas-career-training-options": "2026-11-10",
  "/texas-government-jobs": "2026-11-10",
  "/texas-cities-nature-jobs": "2026-11-10",
  "/best-places-to-go-camping-in-texas": CAMPING_GUIDE_LASTMOD,
  "/texas-state-fair": "2026-12-30",
  "/texas-two-step": PRIORITY_SEO_LASTMOD,
  "/texas-fishing-license": PRIORITY_SEO_LASTMOD,
  "/texas-drivers-license": PRIORITY_SEO_LASTMOD,
  "/texas-dmv": PRIORITY_SEO_LASTMOD,
  "/texas-vehicle-registration": PRIORITY_SEO_LASTMOD,
  "/texas-flag": "2026-11-19",
  "/texas-vs-every-state": PRIORITY_SEO_LASTMOD,
  "/texas-history": "2026-08-20",
  "/dallas-black-history": "2026-10-13",
  "/holiday/magical-winter-lights": "2026-11-27",
  "/holiday/enchant-christmas-arlington": "2026-10-21",
  "/texas-historic-landmarks": "2026-10-12",
  "/texas-symbols": "2026-08-20",
  "/editorial-policy": "2026-09-01",
  "/corrections-policy": "2026-09-01",
  "/sourcing-methodology": "2026-09-01",
};
const ARTICLE_LASTMOD_BY_SLUG: Readonly<Record<string, string>> = {
  "texas-high-school-football-playoffs-explained": "2026-10-25",
  "history-of-the-texas-flag": "2026-11-19",
  "texas-flag-etiquette-display-guide": "2026-08-20",
  "texas-rivers-explained": "2026-10-18",
};

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        // Resolve the small pure registry before cache lookup; keep the full data graph lazy on cache misses.
        const { isIndexablePublicPath } = await import("@/lib/public-routes");
        const edgeCache = getPrimarySitemapEdgeCache();
        const cacheRequest = primarySitemapCacheRequest(request, isIndexablePublicPath("/find-my-emergency-services"));
        if (edgeCache) {
          try {
            const cached = await edgeCache.match(cacheRequest);
            if (cached) return cached;
          } catch (error) {
            console.warn("Primary sitemap edge cache read skipped", error);
          }
        }

        const {
          getTexasCountyHousingCosts,
          fetchPublishedTexasDefinedEvergreenArticlesForSitemap,
          fetchPublishedTexasDefinedNewsArticlesForSitemap,
          loadTexasCountyGrowth,
          isLegacyCountySeriesArticle,
          isEvergreenEventCollectionPath,
          loadEvergreenEventSitemapEntriesServer,
          loadTemporalEventSitemapEntriesServer,
          isArticleDiscoveryReady,
          isArticleIndexReady,
          loadFishingGuideSitemapEntriesServer,
          loadFishingLocalSitemapEntriesServer,
          loadFishingReportSitemapEntriesServer,
          FISHING_SITEMAP_ENTRIES,
          HUNTING_SITEMAP_ENTRIES,
          canonicalEntityPath,
          isIndexableEntityPage,
          majorEventIndexRecords,
          hasCompliantMajorEventImageServer,
          loadSupplementalMajorEventSitemapEntriesServer,
          isCountyPropertyIndexReady,
          fetchAssignedShopProducts,
          TEXAS_DATASETS,
          loadTexasDogSitemapEntriesServer,
          isTexasVsStateSitemapReady,
          TEXAS_VS_STATES,
          texasVsStateSlug,
          isTexasDefinedOwnedEntity,
          isTexasDefinedOwnedStaticPath,
          INDEXABLE_STATIC_PATHS,
          isExploreSitemapOwnedPath,
          normalizePublicPath,
        } = await import("@/data/sitemap-dependencies.server");
        const { platform, scope } = await import("@/data");
        const { loadTexasKnowledgeGraph } = await import("@/data/knowledge-graph");
        const { relocationCityPairSitemapEntries } = await import("@/data/relocation-city-pairs");
        const { getSportsVenuePhoto } = await import("@/data/sports-venue-images-all");
        const { footballProgramSitemapEntries, privateFootballProgramSitemapEntries, footballDistrictSitemapEntries, footballGameSitemapEntries } = await import("@/data/high-school-football/football-sitemap.server");
        const footballProfileEntries = footballProgramSitemapEntries();
        const privateFootballProfileEntries = privateFootballProgramSitemapEntries();
        const footballDistrictEntries = footballDistrictSitemapEntries();
        const footballGameEntries = footballGameSitemapEntries();
        // Do not hydrate the live TEA-backed football ISD directory on the public
        // sitemap request path. A cold Worker would otherwise fetch and parse the
        // statewide AskTED CSV and fuzzy-match all 1,268 UIL programs before it
        // could return XML. The indexable ISD hub remains in INDEXABLE_STATIC_PATHS;
        // detail ISD routes remain discoverable through that hub until their
        // precomputed sitemap snapshot is published.
        const coreResults = await Promise.allSettled([
          platform.articles.list(scope),
          platform.collections.list(scope),
          platform.taxonomy.authors(scope),
          loadTexasKnowledgeGraph(),
          fetchPublishedTexasDefinedNewsArticlesForSitemap(),
          fetchPublishedTexasDefinedEvergreenArticlesForSitemap(),
          getTexasCountyHousingCosts(),
          loadFishingGuideSitemapEntriesServer(),
          loadFishingReportSitemapEntriesServer(),
          loadFishingLocalSitemapEntriesServer(),
        ]);
        const failures = coreResults.filter((result) => result.status === "rejected");
        if (failures.length > 0) {
          for (const failure of failures) console.error("Primary sitemap core data unavailable", failure.reason);
          return new Response("Sitemap data temporarily unavailable", {
            status: 503,
            headers: {
              "content-type": "text/plain; charset=utf-8",
              "cache-control": "no-store",
              "retry-after": "300",
            },
          });
        }

        const [articlesResult, collectionsResult, authorsResult, graphResult, remoteNewsResult, remoteEvergreenResult, countyHousingResult, fishingGuideSitemapResult, fishingReportSitemapResult, fishingLocalSitemapResult] = coreResults;
        const articles = articlesResult.status === "fulfilled" ? articlesResult.value : [];
        const collections = collectionsResult.status === "fulfilled" ? collectionsResult.value : [];
        const authors = authorsResult.status === "fulfilled" ? authorsResult.value : [];
        const graph = graphResult.status === "fulfilled" ? graphResult.value : [];
        const remoteNews = remoteNewsResult.status === "fulfilled" ? remoteNewsResult.value : [];
        const remoteEvergreen = remoteEvergreenResult.status === "fulfilled" ? remoteEvergreenResult.value : [];
        const indexableRemoteNews = remoteNews.filter(isArticleIndexReady);
        const indexableRemoteEvergreen = remoteEvergreen.filter(isArticleIndexReady);
        const indexableLocalArticles = articles.filter((article) => !isLegacyCountySeriesArticle(article.slug) && isArticleIndexReady(article));
        const indexableLocalArticleSlugs = new Set(indexableLocalArticles.map((article) => article.slug));
        const protectedLocalArticles = (await Promise.all(
          Object.keys(ARTICLE_LASTMOD_BY_SLUG)
            .filter((slug) => !indexableLocalArticleSlugs.has(slug))
            .map(async (slug) => {
              const catalogArticle = articles.find((article) => article.slug === slug);
              if (!catalogArticle || !isArticleDiscoveryReady(catalogArticle)) return null;
              const fullArticle = await platform.articles.getBySlug(scope, slug);
              return fullArticle && isArticleIndexReady(fullArticle) ? fullArticle : null;
            }),
        )).flatMap((article) => article ? [article] : []);
        indexableLocalArticles.push(...protectedLocalArticles);

        // Listing/search repositories intentionally expose lightweight lazy article stubs. Keep
        // discovery readiness as a candidate boundary only: resolve the full article server-side
        // and require the unchanged strict full-page gate before adding any candidate to the sitemap.
        const hydratedLocalArticleSlugs = new Set(indexableLocalArticles.map((article) => article.slug));
        const unresolvedDiscoveryLocalArticles = articles.filter(
          (article) => !isLegacyCountySeriesArticle(article.slug)
            && isArticleDiscoveryReady(article)
            && !hydratedLocalArticleSlugs.has(article.slug),
        );
        const hydratedDiscoveryLocalArticles = (await Promise.all(
          unresolvedDiscoveryLocalArticles.map((article) => platform.articles.getBySlug(scope, article.slug)),
        )).flatMap((article) => article && isArticleIndexReady(article) ? [article] : []);
        indexableLocalArticles.push(...hydratedDiscoveryLocalArticles);

        const indexableLocalArticlePaths = new Set(indexableLocalArticles.map((article) => `/article/${article.slug}`));
        const discoveryOnlyLocalArticlePaths = [
          ...articles
            .filter((article) => !isLegacyCountySeriesArticle(article.slug) && isArticleDiscoveryReady(article))
            .map((article) => ({ path: `/article/${article.slug}`, lastmod: toDate(article.updatedAt ?? ARTICLE_LASTMOD_BY_SLUG[article.slug] ?? article.publishedAt) })),
        ].filter((entry) => !indexableLocalArticlePaths.has(entry.path));
        if (discoveryOnlyLocalArticlePaths.length > 0) {
          console.info(`Primary sitemap omitted ${discoveryOnlyLocalArticlePaths.length} discovery-only article URLs that are not fully index-ready.`);
        }
        const countyHousingCosts = countyHousingResult.status === "fulfilled" ? countyHousingResult.value : null;
        const fishingGuideSitemapEntries = fishingGuideSitemapResult.status === "fulfilled" ? fishingGuideSitemapResult.value : [];
        const fishingReportSitemapEntries = fishingReportSitemapResult.status === "fulfilled" ? fishingReportSitemapResult.value : [];
        const fishingLocalSitemapEntries = fishingLocalSitemapResult.status === "fulfilled" ? fishingLocalSitemapResult.value : [];
        const countyGrowth = await loadTexasCountyGrowth();
        const liveShopProducts = await fetchAssignedShopProducts();
        const activeCollectionSlugs = new Set(liveShopProducts.flatMap((product) => product.collectionSlugs));
        const { COUNTY_PROPERTY_RECORDS } = await import("@/data/property/county-property-data");
        const countyPages = COUNTY_PROPERTY_RECORDS.filter(isCountyPropertyIndexReady);
        // The county route withholds indexing until a substantive county-series
        // editorial profile exists. Apply the same gate to the sitemap: a
        // source-ready graph record alone does not make its county page ready.
        const { hasCountySeriesProfileServer } = await import("@/data/county-series.server");
        const entityPages = graph.filter(isIndexableEntityPage)
          .filter((entity) => entity.kind !== "county" || hasCountySeriesProfileServer(entity.slug))
          .filter(isTexasDefinedOwnedEntity)
          .filter((entity) => entity.kind !== "sports-venue" || Boolean(getSportsVenuePhoto(entity.slug)));
        // Major-event authority routes are permanent guides, even between annual editions.
        // Date freshness controls scheduled Event schema and live calendar surfaces, not
        // sitemap discovery. The existing image-compliance gate still protects indexability.
        const majorEventSitemapEntries = majorEventIndexRecords
          .filter((event) => hasCompliantMajorEventImageServer(event.slug))
          .map((event) => ({ path: `/event/${event.slug}`, lastmod: toDate(event.sourceCheckedAt) }));
        const supplementalMajorEventSitemapEntries = loadSupplementalMajorEventSitemapEntriesServer().filter((entry) => {
          const slug = entry.path.match(/^\/event\/([^/?#]+)/)?.[1];
          return slug ? hasCompliantMajorEventImageServer(slug) : true;
        });
        const evergreenEventSitemapEntries = loadEvergreenEventSitemapEntriesServer();
        const temporalEventSitemapEntries = loadTemporalEventSitemapEntriesServer();
        const texasDogSitemapEntries = loadTexasDogSitemapEntriesServer();
        const { FOOD_DESTINATIONS } = await import("@/data/food-destinations");
        const [
          { LOCAL_PROPERTY_TAX_PROFILES },
          { LOCAL_HOME_AFFORDABILITY_PROFILES },
          { LOCAL_HOMEOWNERSHIP_COST_PROFILES },
          { LOCAL_HOME_INSURANCE_PROFILES },
          { LOCAL_MORTGAGE_PROFILES },
          { LOCAL_COST_OF_LIVING_PROFILES },
          { LOCAL_SALARY_NEEDED_PROFILES },
        ] = await Promise.all([
          import("@/data/local-property-tax-calculators"),
          import("@/data/local-home-affordability"),
          import("@/data/local-homeownership-cost"),
          import("@/data/local-home-insurance"),
          import("@/data/local-mortgage"),
          import("@/data/local-cost-of-living"),
          import("@/data/local-salary-needed"),
        ]);

        const { default: proTeams } = await import("@/data/pro-teams.json");
        const entries: SitemapEntry[] = [
          ...proTeams.map((team) => ({ path: `/sports/teams/${team.slug}`, lastmod: "2026-10-21" })),
          { path: "/destination/davis-hill-state-park", lastmod: "2026-12-03" },
          // Precisely two GSC Oct 6 5xx examples are now independently verified
          // as 200, self-canonical and indexable with 2021–2025 source history.
          // Submit their clean URLs for recrawl; do not bulk-index every
          // unreviewed taxing unit or invent a content-modification date.
          { path: "/property-tax/taxing-unit/edna" },
          { path: "/property-tax/taxing-unit/jackson-county-esd-1" },
          // Manually sourced hospital-district authority: unique analysis, verified 2025 source history.
          { path: "/property-tax/taxing-unit/west-wharton-county-hospital-district", lastmod: "2026-11-20" },
          ...INDEXABLE_STATIC_PATHS.filter((path) => !isExploreSitemapOwnedPath(path)).filter((path) => !isEvergreenEventCollectionPath(path)).filter((path) => isTexasDefinedOwnedStaticPath(path)).map((path) => ({ path, lastmod: STATIC_LASTMOD_BY_PATH[path] })),
          ...AUTHORITY_STATIC_PATHS.map((path) => ({ path, lastmod: AUTHORITY_LASTMOD })),
          ...texasDogSitemapEntries,
          ...HUNTING_SITEMAP_ENTRIES,
          ...LOCAL_PROPERTY_TAX_PROFILES.map((profile) => ({ path: profile.path, lastmod: "2026-08-30" })),
          ...LOCAL_HOME_AFFORDABILITY_PROFILES.map((profile) => ({ path: profile.path, lastmod: "2026-08-30" })),
          ...LOCAL_HOMEOWNERSHIP_COST_PROFILES.map((profile) => ({ path: profile.ownershipPath, lastmod: "2026-08-30" })),
          ...LOCAL_HOME_INSURANCE_PROFILES.map((profile) => ({ path: profile.insurancePath, lastmod: "2026-08-30" })),
          ...LOCAL_MORTGAGE_PROFILES.map((profile) => ({ path: profile.mortgagePath, lastmod: "2026-08-30" })),
          ...LOCAL_COST_OF_LIVING_PROFILES.map((profile) => ({ path: profile.path, lastmod: "2026-09-01" })),
          ...LOCAL_SALARY_NEEDED_PROFILES.map((profile) => ({ path: profile.salaryPath, lastmod: "2026-09-01" })),
          ...FOOD_DESTINATIONS.map((destination) => ({ path: `/food/${destination.slug}`, lastmod: destination.verifiedAt })),
          ...majorEventSitemapEntries,
          ...supplementalMajorEventSitemapEntries,
          ...evergreenEventSitemapEntries,
          ...temporalEventSitemapEntries,
          ...TEXAS_VS_STATES.filter((state) => isTexasVsStateSitemapReady(texasVsStateSlug(state))).map((state) => ({ path: `/texas-vs/${texasVsStateSlug(state)}`, lastmod: PRIORITY_SEO_LASTMOD })),
          ...relocationCityPairSitemapEntries(),
          ...FISHING_SITEMAP_ENTRIES,
          ...fishingGuideSitemapEntries,
          ...fishingReportSitemapEntries,
          ...fishingLocalSitemapEntries,
          ...(indexableRemoteNews.length ? [{ path: "/news" }] : []),
          ...indexableRemoteNews.map((article) => ({ path: `/news/${article.slug}`, lastmod: toDate(article.updatedAt ?? article.publishedAt) })),
          ...indexableRemoteEvergreen.map((article) => ({ path: `/article/${article.slug}`, lastmod: toDate(article.updatedAt ?? ARTICLE_LASTMOD_BY_SLUG[article.slug] ?? article.publishedAt) })),
          ...(countyGrowth.available ? [{ path: "/texas-data/county-growth", lastmod: countyGrowth.verifiedAt }] : []),
          ...(countyHousingCosts?.available ? [{ path: "/texas-data/county-housing-costs", lastmod: toDate(countyHousingCosts.generatedAt ?? undefined) }] : []),
          ...collections.filter((collection) => activeCollectionSlugs.has(collection.slug)).map((collection) => ({ path: `/shop/${collection.slug}` })),
          ...authors.map((author) => ({ path: `/authors/${author.id}` })),
          ...indexableLocalArticles.map((article) => ({ path: `/article/${article.slug}`, lastmod: toDate(article.updatedAt ?? ARTICLE_LASTMOD_BY_SLUG[article.slug] ?? article.publishedAt) })),
          ...countyPages.map((county) => ({ path: `/property-tax/county/${county.slug}`, lastmod: toDate(county.lastVerifiedAt ?? undefined) })),
          ...entityPages.map((entity) => {
            const path = canonicalEntityPath(entity);
            const editorialDate = STATIC_LASTMOD_BY_PATH[path];
            // Use only a verified source or editorial revision, never deploy/request time.
            const lastmod = editorialDate && editorialDate > (entity.sourceCheckedAt ?? "")
              ? editorialDate : entity.sourceCheckedAt;
            return { path, lastmod: toDate(lastmod) };
          }),
          ...TEXAS_DATASETS.map((dataset) => ({ path: `/texas-data/${dataset.slug}`, lastmod: toDate(dataset.updated) })),
          ...footballProfileEntries,
          ...privateFootballProfileEntries,
          ...footballDistrictEntries,
          ...footballGameEntries,
        ];

        const uniqueEntries = [...new Map(entries.map((entry) => {
          const path = normalizePublicPath(entry.path);
          return path ? { ...entry, path } : null;
        }).filter((entry): entry is SitemapEntry => Boolean(entry) && isIndexablePublicPath(entry.path) && isTexasDefinedOwnedStaticPath(entry.path)).map((entry) => [entry.path, entry])).values()];

        const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${uniqueEntries.map(({ path, lastmod }) => `  <url><loc>${escapeXml(`${origin}${path}`)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>`;
        const response = new Response(body, {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
          },
        });
        if (edgeCache) {
          try {
            await edgeCache.put(cacheRequest, response.clone());
          } catch (error) {
            console.warn("Primary sitemap edge cache write skipped", error);
          }
        }
        return response;
      },
    },
  },
});

function toDate(value?: string) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
}

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '\"': "&quot;", "'": "&apos;" })[character] ?? character);
}
