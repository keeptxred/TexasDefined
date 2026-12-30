import { reviewedPalestineRailroadImage } from "@/lib/palestine-railroad-reviewed-images";
import { formatEditorialReviewDate } from "@/lib/editorial-review-date";
import { LEGACY_EDITORIAL_REDIRECTS } from "@/lib/legacy-editorial-redirects";
import { DESTINATION_LAKE_GUIDE_LINKS } from "@/data/fishing/destination-lake-crosslinks";
import { Fragment, lazy, Suspense } from "react";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";

import caddoLake from "@/assets/caddo-lake.jpg";
import { texasDefinedBrand } from "@/brand/texasdefined";
import { heritagePhotoRightsForPath } from "@/data/heritage-photo-license-links";
import { verifiedLocalParkCredit } from "@/data/verified-local-state-park-photo-credits";
import { commonsHeroAttribution } from "@/lib/commons-hero-attribution";
import { verifiedDevilsRiverPhotoRights } from "@/data/verified-devils-river-landscape";
import { relatedDestinationHeroSrc } from "@/data/related-destination-hero";
import { AutoEntityLinks } from "@/components/content/AutoEntityLinks";
import { AnswerSummary } from "@/components/content/AnswerSummary";
import { isHoustonBotanicRecyclingOfferActive } from "@/lib/houston-botanic-recycles";
import { SOMERVILLE_GATE_ANSWER, SOMERVILLE_ALERT_URL, SOMERVILLE_MAP_URL, somervilleClosureNotices } from "@/data/lake-somerville-closure-notices";
import { verifiedReviewedAttractionGalleryRights } from "@/lib/reviewed-attraction-gallery-rights";
import { reviewedBroadcastArchiveRights } from "@/data/broadcast-museum-archive";
import { broadcastMuseumEditorialIllustration, broadcastMuseumBuildingRendering } from "@/data/broadcast-museum-editorial-illustration";
import { vanMuseumEditorialIllustration } from "@/data/van-museum-editorial-illustration";
import { ArticleCard } from "@/components/editorial/ArticleCard";
import { DestinationCard } from "@/components/editorial/DestinationCard";
import { MuseumDossierContent } from "@/components/editorial/MuseumDossierContent";
import { DestinationRelationships } from "@/components/editorial/DestinationRelationships";
import { SutiEditorialIllustrations } from "@/components/editorial/SutiEditorialIllustrations";
import { MoodyGardensSpotlights } from "@/components/editorial/MoodyGardensSpotlights";
import { moodyGardensEditorialDates } from "@/data/destination-curation-moody-gardens";
import { ElPasoAreaCrossLinks } from "@/components/content/ElPasoAreaAuthority";
import { MapPreview } from "@/components/editorial/MapPreview";
import { Section, SectionHeader } from "@/components/editorial/SectionHeader";
import { Container } from "@/components/layout/Container";
import YsletaDelSurMuseumAuthority from "@/components/editorial/YsletaDelSurMuseumAuthority";
import { isPrimaryTripPlannerDestination, isEditoriallyIndexablePreopeningDestination } from "@/data/destination-availability";
import { riverAuthorityLinksForDestination } from "@/data/river-authority-relations";
import { destinationLocationAnswer } from "@/data/destination-location-answer";
import type { DestinationAuditResult } from "@/data/destination-audit";
import { showSeasonDecision, showAdvancePlanningDecision } from "@/data/destination-editorial-relevance";
import { distanceMiles, featuredDestinationRelationships } from "@/data/destination-relationships";
import { getDestinationRelationshipGroups } from "@/data/destination-relationships.functions";
import { getDestinationPlannerLinks } from "@/data/destination-planner-links.functions";
import type { loadTexasKnowledgeGraph } from "@/data/knowledge-graph";
import { articlesQuery, categoriesQuery, destinationQuery, regionsQuery } from "@/data/queries";
import { isTopTexasAttraction } from "@/data/top-texas-attractions";
import { museumAuthoritySlugs } from "@/data/museum-authority-slugs";
import { coastalHeritageAuthoritySlugs } from "@/data/coastal-heritage-discovery";
import { hideImageFallbackLabel, recoverOrHideImage } from "@/lib/image-fallback";
import { editorialImageSrc } from "@/lib/editorial-image-delivery";
import { AUSTIN_REVIEWED_SLUGS, reviewedAustinImage } from "@/lib/austin-reviewed-images";
import alvinMuseumHero from "@/data/alvin-museum-hero-local.json";

import { absoluteUrl, buildMeta, canonicalLink } from "@/lib/seo";
import { INTERNAL_LINK_POLICIES, policyForSurface } from "@/platform/internal-link-policies";

function reviewedAlvinMuseumHero(slug: string, src: string, credit?: string | null) {
  if (slug !== alvinMuseumHero.slug || credit !== alvinMuseumHero.credit ||
      (src !== alvinMuseumHero.sourceUrl && src !== editorialImageSrc(alvinMuseumHero.sourceUrl))) return undefined;
  const largest = alvinMuseumHero.derivatives[alvinMuseumHero.derivatives.length - 1];
  return { src: largest.path, srcSet: alvinMuseumHero.derivatives.map(asset => `${asset.path} ${asset.width}w`).join(", "), sizes: "100vw", width: largest.width, height: largest.height };
}

const CoastalBeachFieldGuide = lazy(() => import("@/components/content/CoastalBeachFieldGuide"));

const DestinationVerifiedVisitorFacts = lazy(() =>
  import("@/components/editorial/DestinationVerifiedVisitorFacts").then((module) => ({ default: module.DestinationVerifiedVisitorFacts })),
);

const MartinCreekRvAuthority = lazy(() => import("@/components/editorial/MartinCreekRvAuthority"));
const MartinCreekParkAuthority = lazy(() => import("@/components/editorial/MartinCreekParkAuthority"));


// This substantial below-the-fold visitor guide streams on demand rather than
// inflating the site-wide client entry bundle with destination-only logic.
const DestinationVisitPlanner = lazy(() =>
  import("@/components/editorial/DestinationVisitPlanner").then((module) => ({ default: module.DestinationVisitPlanner })),
);
// Source-linked FAQs for approved attractions render through the ordinary
// DestinationVisitPlanner. Do not duplicate them in a draft-only surface.
const FranklinMountainsAuthority = lazy(() => import("@/components/editorial/FranklinMountainsAuthority"));

const DestinationViatorBooking = lazy(() =>
  import("@/components/editorial/DestinationViatorBooking").then((module) => ({
    default: module.DestinationViatorBooking,
  })),
);

const CityPassContextualCallout = lazy(() =>
  import("@/components/monetization/CityPassContextualCallout").then((module) => ({
    default: module.CityPassContextualCallout,
  })),
);

const ShinerBreweryAuthority = lazy(() =>
  import("@/components/editorial/ShinerBreweryAuthority")
);

const MaybornMuseumAuthority = lazy(() =>
  import("@/components/editorial/MaybornMuseumAuthority")
);

const ZapataCountyMuseumAuthority = lazy(() =>
  import("@/components/editorial/ZapataCountyMuseumAuthority")
);

const YoungCountyMuseumAuthority = lazy(() =>
  import("@/components/editorial/YoungCountyMuseumAuthority")
);
const YoakumHeritageMuseumAuthority = lazy(() => import("@/components/editorial/YoakumHeritageMuseumAuthority"));
// This protected archaeological site is not an open historic church.
// Load its research guide separately and preserve exact-site photo noindex.
const OldSocorroMissionAuthority = lazy(() => import("@/components/editorial/OldSocorroMissionAuthority"));

const DallasBlackHistoryAuthority = lazy(() => import("@/components/editorial/DallasBlackHistoryAuthority").then((m) => ({ default: m.DallasBlackHistoryAuthority })));
const DavisHillAuthority = lazy(() => import("@/components/editorial/DavisHillAuthority"));
const siteUrl = `https://${texasDefinedBrand.identity.domain}`;

function hasValidCoordinates(lat: number, lng: number) {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180 && !(lat === 0 && lng === 0);
}

function validExternalUrl(value?: string) {
  return Boolean(value && /^https?:\/\//i.test(value));
}

function checkedDate(value?: string) {
  return formatEditorialReviewDate(value) ?? "";
}


function destinationAutoLinkGraph(
  destination: { nearestTown: string; body: string[] },
  graph: Awaited<ReturnType<typeof loadTexasKnowledgeGraph>>,
) {
  const text = [destination.nearestTown, ...destination.body].join("\n");
  if (!text.trim()) return [];

  return graph.filter((entity) =>
    [entity.name, ...entity.aliases].some((rawLabel) => {
      const label = rawLabel.trim();
      if (label.length < 4) return false;
      const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`\\b${escaped}\\b`, "i").test(text);
    }),
  );
}

function countyDisplayName(value: string) {
  const trimmed = value.trim();
  return /\bcount(?:y|ies)\b/i.test(trimmed) ? trimmed : `${trimmed} County`;
}

function countyRouteSlug(value?: string) {
  if (!value) return "";
  const label = countyDisplayName(value);
  if (/\bcounties\b|[,;&]|\band\b/i.test(label)) return "";
  return label.replace(/\s+County$/i, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function destinationExperienceTitle(name: string, categoryName: string) {
  const category = categoryName.toLowerCase();
  if (category.includes("outdoors") || category.includes("wildlife")) return `Exploring ${name}`;
  if (category.includes("state park") || category.includes("natural area")) return `Visiting ${name}`;
  if (category.includes("lake") || category.includes("river")) return `On the water at ${name}`;
  if (category.includes("historic")) return `The story of ${name}`;
  return `What to know about ${name}`;
}

// Exact topic-specific metadata for long museum/historic names that previously
// exceeded the internal 90-character live audit limit after brand suffixing.
// Preserve the full institutional names in H1, schema and body copy.
const DESTINATION_EDITORIAL_SEO_TITLES: Readonly<Record<string,string>> = {
  "ocean-star-offshore-drilling-rig-museum-galveston": "Ocean Star Museum, Galveston: Rig Tour & Visitor Guide",
  "battleship-texas": "Battleship Texas in Galveston: Closure, Viewing & Restoration",
  "red-river-valley-museum-vernon": "Red River Valley Museum, Vernon: Hours & Exhibits",
  "wilbarger-county-historical-museum-vernon": "Wilbarger County Historical Museum, Vernon: Visit Guide",
  "texas-broadcast-museum-kilgore": "Texas Broadcast Museum Kilgore: Hours, Admission & Exhibits",
  "mount-bonnell": "Mount Bonnell Austin: Hours, Parking, Hike & Lake Views",
  "south-congress-avenue-austin": "South Congress Austin: Shops, Parking, Music & Visitor Guide",
  "log-cabin-village-fort-worth": "Log Cabin Village Fort Worth: Hours, Admission & History",
  "el-paso-scenic-drive": "El Paso Scenic Drive: Overlook, Sunday Closures & Access",
  "san-antonio-historic-market-square": "Historic Market Square San Antonio: Shops, Hours & Parking",
  "dallas-arts-district": "Dallas Arts District: Museums, Tickets & Visitor Guide",
  "houston-market-square-park": "Market Square Park Houston: History, Hours & Events",
  "congress-avenue-bridge-bats": "Austin Congress Avenue Bridge Bats: When & Where to Watch",
  "texas-governors-mansion": "Texas Governor’s Mansion: Free Tours, Reservations & History",
  "historic-driskill-hotel": "Historic Driskill Hotel Austin: History, Architecture & Visits",
  "heritage-center-cherokee-county-rusk": "Heritage Center of Cherokee County, Rusk TX: Hours & Exhibits",
  "palestine": "Palestine Texas: Railroad, Historic Downtown & Dogwood Trails",
  "comanche": "Comanche Texas: Old Cora Courthouse, Historic Square & Museum",
  "van-area-oil-and-historical-museum": "Van Area Oil and Historical Museum: Hours & 1929 Oil History",
  "comanche-county-historical-museum": "Comanche County Historical Museum: Free Admission & Hours",
  "texas-freshwater-fisheries-center": "Texas Freshwater Fisheries Center: Hours, Fishing & Exhibits",
  "texas-forestry-museum-lufkin": "Texas Forestry Museum Lufkin: Free Admission & Exhibits",
  "national-ranching-heritage-center-lubbock": "National Ranching Heritage Center: Lubbock Visitor Guide",
  "galveston-bay": "Galveston Bay Texas: Estuary, Fishing & Access Guide",
  "moody-gardens": "Moody Gardens Galveston: Aquarium, Rainforest & Visitor Guide",
  "babe-didrikson-zaharias-museum-beaumont": "Babe Didrikson Zaharias Museum: Hours & Exhibits",
  "booker-t-washington-high-school-dallas": "Booker T. Washington Arts High School: Dallas History",
  "crow-museum-asian-art-dallas": "Crow Museum of Asian Art: Dallas Exhibits & Visit",
  "tenth-street-historic-district-oak-cliff": "Tenth Street Freedmen's Town: Dallas History & Heritage",
  "hotel-paso-del-norte": "Hotel Paso del Norte El Paso: History & Stay Guide",
  "franklin-mountains-state-park": "Franklin Mountains State Park: Trails, Fees & Camping",
  "albert-bessie-kronkosky-state-natural-area": "Kronkosky State Natural Area: Trails, Camping & Fees",
};

/* Keep these three approved attraction descriptions identical during SSR and hydration without importing the full SSR-only recovery registry. */
const DESTINATION_ATTRACTION_META_DESCRIPTIONS: Readonly<Record<string,string>> = {
  "texas-freshwater-fisheries-center": "Visit the Texas Freshwater Fisheries Center in Athens for aquariums, beginner fishing and a wetland trail. Check seasonal hours and hatchery tours.",
  "texas-forestry-museum-lufkin": "Visit Lufkin’s free Texas Forestry Museum for sawmill, logging railroad, paper-mill and conservation exhibits, plus an outdoor interpretive trail.",
  "national-ranching-heritage-center-lubbock": "Visit Lubbock’s National Ranching Heritage Center for the free ranching museum and outdoor historic ranch buildings. Check hours and photo rules."
};

function destinationSeoTitle(name: string, categoryName: string) {
  const category = categoryName.toLowerCase();
  if (category.includes("state park") || category.includes("natural area")) return `${name} | Texas State Park Guide`;
  if (category.includes("lake") || category.includes("river")) return `${name} | Texas Lake & River Guide`;
  if (category.includes("historic")) return `${name} | Texas Historic Site Guide`;
  if (name.toLowerCase().includes("brewery")) return `${name}: Tours, Beers & Visitor Guide`;
  return `${name} | Texas Travel Guide`;
}

const HISTORIC_DUPLICATE_SLUGS: Record<string, string> = {
  "lyndon-b-johnson-state-park-and-historic-site": "lyndon-b-johnson-state-park-historic-site",
  "lyndon-b-johnson-state-park-state-historic-site": "lyndon-b-johnson-state-park-historic-site",
  "goliad-state-park-and-historic-site": "goliad-state-park",
  "san-jacinto-battleground-state-historic-site": "san-jacinto-battleground",
  "washington-on-the-brazos-state-historic-site": "washington-on-the-brazos",
  "battleship-texas-state-historic-site": "battleship-texas",
};

export const Route = createFileRoute("/destination/$slug")({
  beforeLoad: ({ params, location }) => {
    const legacy = LEGACY_EDITORIAL_REDIRECTS[`/destination/${params.slug}`];
    if (legacy) throw redirect({ href: `${legacy}${location.searchStr || ""}`, statusCode: 301 });
    const primary = HISTORIC_DUPLICATE_SLUGS[params.slug];
    if (primary) throw redirect({ to: "/destination/$slug", params: { slug: primary }, statusCode: 301 });
  },
  loader: async ({ context, params }) => {
    let destination = await context.queryClient.ensureQueryData(destinationQuery(params.slug));
    if (!destination) throw notFound();
    if (isTopTexasAttraction(destination.slug)) {
      const { resolveTopAttractionAuthority } = await import("@/data/top-attraction-authority-resolver");
      destination = resolveTopAttractionAuthority(destination);
    }
    if (museumAuthoritySlugs.has(destination.slug)) {
      const { enrichMuseumAuthority } = await import("@/data/museum-authority-network");
      destination = enrichMuseumAuthority(destination);
    }
    if (coastalHeritageAuthoritySlugs.has(destination.slug)) {
      const { resolveCoastalHeritageAuthority } = await import("@/data/coastal-heritage-authority");
      destination = resolveCoastalHeritageAuthority(destination);
    }
    // Always apply the authoritative closure and visitor-center overlay last.
    // This also protects direct destination fallback reads that fail the general
    // search-readiness gate before the runtime can apply the local override.
    if (destination.slug === "magoffin-home") {
      const { applyMagoffinHomeAuthority } = await import("@/data/magoffin-home-authority");
      destination = applyMagoffinHomeAuthority(destination);
    }
    // These three historic places have primary published URLs in older
    // state-park and destination collections. A specialized curator or remote
    // fallback can replace part of their record after normal enrichment; apply
    // the place-specific research and schedules on the final detail page too.
    if (["washington-on-the-brazos", "san-jacinto-battleground", "goliad-state-park"].includes(destination.slug)) {
      const { enrichTexasHistoricSiteAuthority } = await import("@/data/historic-site-authority-2026");
      destination = enrichTexasHistoricSiteAuthority(destination);
    }
    // Site-specific closed-property cleanup must survive remote enrichment
    // and must not suggest visiting the protected 1680 Socorro site.
    if (destination.slug === "old-socorro-mission") {
      const { enrichResearchedHistoricSiteDepth } = await import("@/data/historic-site-depth-all");
      destination = enrichResearchedHistoricSiteDepth(destination);
    }
    const loadImageRights = async () => {
      const imageRights = /South_Congress_Avenue_-_Austin_|LCCN2015630832[.]tif|El_Paso_Scenic_Drive_Overlook[.]jpg|San_Antonio(?:'|%27)s_Historic_Market_Square_in_2024|Dallas_Skyline_with_Arts_District|Market_Square_Park[.]jpg|Retail_Stores_San_Augustine|Mission_Nuestra_Senora_de_los_Dolores_de_los_Ais_Site|San_augustine_county_tx_courthouse_2015|Red_River_Valley_Museum|Congress_Avenue_Bats|Texas_Governors_Mansion_Highsmith|Driskill_Hotel_|Mount_Bonnell_2008|South_Padre_Island_beach_panorama|San_Antonio_Japanese_Tea_Garden_2022|Fort_Worth_Water_Gardens_01|Houston_Botanic_Garden|heritage-center-cherokee-county-rusk-station-2004[.]jpg|vernon-county-jail-sanborn-1920[.]webp/.test(destination.hero.src)
        ? (await import("@/data/image-rights")).imageRightsFor(destination.hero.src) : null;
      return imageRights;
    };
    const loadDestinationAudit = async () => {
      const { auditDestination } = await import("@/data/destination-audit");
      const audit: DestinationAuditResult = auditDestination(destination);
      return audit;
    };
    // Start local rights and indexability work alongside the planner links.
    const reviewedAustin = AUSTIN_REVIEWED_SLUGS.has(destination.slug);
    const loadReviewedAustinAuthority = async () => {
      const [imageRights, audit] = await Promise.all([loadImageRights(), loadDestinationAudit()]);
      return { imageRights, audit };
    };
    const reviewedAustinAuthorityPromise = reviewedAustin ? loadReviewedAustinAuthority() : Promise.resolve(undefined);
    const [completeGraph, categories, relationshipGroups, regions, relatedArticles, approvedPlannerLinks] = await Promise.all([
      // This researched guide's only live automatic entity targets are the
      // Alvin city mentions. County and museum-neighbor links are explicit.
      // Avoid statewide remote graph pagination and enrichment of every county
      // solely to resolve those mentions. The same authority gate still
      // applies to the city record, and retain a fallback if it disappears.
      (AUSTIN_REVIEWED_SLUGS.has(destination.slug) || (destination.slug === "palestine" && destination.bodyReferences))
        ? Promise.resolve([])
        : import("@/data/knowledge-graph").then(({ findCompleteTexasEntity, loadTexasKnowledgeGraph }) =>
          destination.slug === "alvin-historical-museum"
            ? findCompleteTexasEntity("city:alvin").then((entity) => entity?.id === "city:alvin" ? [entity] : loadTexasKnowledgeGraph())
            : loadTexasKnowledgeGraph(),
        ),
      context.queryClient.ensureQueryData(categoriesQuery()),
      getDestinationRelationshipGroups({ data: { slug: params.slug } }),
      context.queryClient.ensureQueryData(regionsQuery()),
      // These four reviewed guides already have verified, contextual related-place
      // links and reciprocal city/county discovery. Do not delay their first
      // byte on unrelated remote article search and per-card reading-time queries.
      AUSTIN_REVIEWED_SLUGS.has(destination.slug)
        ? Promise.resolve([])
        : context.queryClient.ensureQueryData(articlesQuery({ category: destination.category, limit: 3 })),
      // These four approved guides require their reciprocal links on the initial
      // SSR and hydrated document, not a later mobile Suspense query.
      AUSTIN_REVIEWED_SLUGS.has(destination.slug)
        ? getDestinationPlannerLinks({ data: { slug: destination.slug, nearestTown: destination.nearestTown, county: destination.county, coordinates: destination.coordinates, region: destination.region } })
        : Promise.resolve(undefined),
      reviewedAustinAuthorityPromise,
    ]);
    const reviewedAustinAuthority = await reviewedAustinAuthorityPromise;
    const graph = destinationAutoLinkGraph(destination, completeGraph);
    const dallasHeritage = destination.nearestTown === "Dallas" && destination.category === "historic-sites" ? (await import("@/data/dallas-black-history-research")).dallasBlackHistoryFor(destination.slug) : undefined;
    // The RV campground is within this park, not a separate nearby attraction.
    // Keep the park crosslink in the researched RV guide without misleading distance cards or schema.
    const relevantRelationshipGroups = destination.slug === "martin-creek-lake-state-park-rv-area"
      ? relationshipGroups.map((group) => ({ ...group, destinations: group.destinations.filter((item) => item.slug !== "martin-creek-lake-state-park") }))
        .filter((group) => group.destinations.length > 0)
      : relationshipGroups;
    // Source-specific rights stay in the lazily loaded route data, not the
    // shared main-client bundle (which has a strict byte budget).
    // These three canonical reviewed Commons heroes have exact-source licenses
    // in image-rights.ts. Lazy-load the registry only for those real photos,
    // retaining the bounded main-client performance budget.
    const imageRights = reviewedAustinAuthority ? reviewedAustinAuthority.imageRights : await loadImageRights();
    // Exact-file image rights are destination-only. Do not import the photo
    // registry into the critical site-wide main client bundle.
    const rights = /(state-capitol|presidential-library-austin|mission-san-jose)/.test(destination.slug)
      ? (await import("@/data/three-heritage-hero-image-rights")).verifiedHeritageHeroImageRights(destination.slug, destination.hero)
      : null;
    const ruskMuseum = ["heritage-center-cherokee-county-rusk", "van-area-oil-and-historical-museum"].includes(destination.slug) ? await Promise.all([import("@/data/museum-authority-network"), import("@/data/museum-visitor-faqs")]).then(([network, faq]) => ({ dossier: network.museumDossierFor(destination.slug), faqs: faq.museumVisitorFaqFor(destination.slug) })) : null;
    // Preserve the full indexing audit, including the RV curation overlays, but
    // do not load unrelated statewide datasets into every initial client bundle.
    const audit: DestinationAuditResult = reviewedAustinAuthority
      ? reviewedAustinAuthority.audit
      : await loadDestinationAudit();
    return { destination, graph, categories, regions, relatedArticles, relationshipGroups: relevantRelationshipGroups, dallasHeritage, imageRights, rights, ruskMuseum, somervilleNotices: destination.slug === "lake-somerville-state-park" ? somervilleClosureNotices() : null, audit, approvedPlannerLinks };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Unavailable" }, { name: "robots", content: "noindex, nofollow" }] };
    const { destination, categories, relationshipGroups, dallasHeritage, imageRights, rights, ruskMuseum } = loaderData;
    const isZapataMuseum = destination.slug === "zapata-county-museum-history";
    const isAuthorityMuseum = museumAuthoritySlugs.has(destination.slug) || destination.slug === 'van-area-oil-and-historical-museum';
    const isGainesvilleMedalMuseum = destination.slug === "medal-of-honor-host-city-museum-gainesville";
    const isYsletaMuseum = destination.slug === "ysleta-del-sur-pueblo-cultural-center-museum-el-paso";
    const isYoungCountyMuseum = destination.slug === "young-county-museum-of-history-and-culture";
    const isYoakumMuseum = destination.slug === "yoakum-heritage-museum";
    const isHotelPasoDelNorte = destination.slug === "hotel-paso-del-norte";
    const isOldSocorro = destination.slug === "old-socorro-mission";
    const isDavisHill = destination.slug === "davis-hill-state-park";
    const authorityGuide = destination.authorityGuide;
    const authorityCitations = [...new Set([...(authorityGuide?.sources.map((source) => source.url) ?? []), ...(ruskMuseum?.dossier?.sources.map((source) => source.url) ?? []), ...(dallasHeritage?.sources.map((source) => source.url) ?? []), ...(destination.slug === "texas-broadcast-museum-kilgore" ? ["https://texasbroadcastmuseum.com/","https://texasbroadcastmuseum.com/lee-harvey-oswald-camera/","https://texasbroadcastmuseum.com/radio-studio/","https://texasbroadcastmuseum.com/espn-mobile-unit/","https://cityofkilgore.com/293/Kilgore-Cultural-District","https://tabshow.org/texas-broadcast-museum/","https://www.kltv.com/2026/08/21/texas-broadcast-museum-buys-second-building-next-door/?outputType=amp","https://nexusbroadcast.com/news/texas-broadcast-museum-opens-its-second-kilgore-building-dec-5-roughly-doubling","https://www.trhof.net/texas-radio-hall-of-fame-announces-2026-inductees/","https://www.radioworld.com/columns-and-views/workbench/kilgore-museum-gets-a-facelift","https://broadcastingmagazine.com/story/the-museum-that-ran-out-of-room-kilgore-s-collection-of-cameras-consoles-and-pre", ...Object.values(destination.bodyReferences ?? {}).flat().map(reference => reference.href)] : []), ...(destination.slug === "martin-creek-lake-state-park" && destination.officialUrl ? [destination.officialUrl, destination.officialUrl + "/trails-info", destination.officialUrl + "/history/", "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/martin_creek/", ...(destination.visitorFacts?.map(fact => fact.sourceUrl) ?? [])] : [])].filter(validExternalUrl))];
    const audit = loaderData.audit;
    const isHistoricalMuseumReference = ["1940-air-terminal-museum-houston", "elisabet-ney-museum-austin", "buffalo-soldiers-national-museum-houston", "first-capitol-of-texas", "battleship-texas", "davis-hill-state-park"].includes(destination.slug);
// This closed museum's researched historical guide is indexable even though the
// institution must remain excluded from visit planning and attraction recommendations.
// The normal editorial quality gate still applies; this is NOT a trip-planner override.
const indexable = audit.readyForIndexing && (isPrimaryTripPlannerDestination(destination) || isHistoricalMuseumReference || isEditoriallyIndexablePreopeningDestination(destination));
    const hasUsableHero = !audit.issues.some((issue) => issue.code === "hero-placeholder");
    const canonicalPath = `/destination/${params.slug}`;
    const url = `${siteUrl}${canonicalPath}`;
    const alvinLocalHero = reviewedAlvinMuseumHero(destination.slug, destination.hero.src, destination.hero.credit);
    const palestineLocalHero = destination.slug === "palestine" ? reviewedPalestineRailroadImage(destination.hero.src) : undefined;
    const reviewedHero = reviewedAustinImage(destination.slug, destination.hero.src, "hero") ?? alvinLocalHero ?? palestineLocalHero;
    const deliveredHeroSrc = reviewedHero?.src ?? destination.hero.src;
    const imageUrl = hasUsableHero ? absoluteUrl(texasDefinedBrand, deliveredHeroSrc) : undefined;
    // Exact local photo/photographer/license triple is vetted in the source
    // registry. Never infer rights from a page slug or generic Commons credit.
    const verifiedParkPhoto = verifiedLocalParkCredit(destination.hero);
    const localParkImageRights = verifiedParkPhoto ? {
      creator: { "@type": "Person" as const, name: verifiedParkPhoto.author },
      copyrightNotice: `© ${verifiedParkPhoto.author}`,
      license: verifiedParkPhoto.licenseUrl,
      acquireLicensePage: verifiedParkPhoto.fileUrl,
    } : {};
    const categoryName = destination.category === "sports" ? "Texas Sports" : categories.find((category) => category.slug === destination.category)?.name ?? destination.category.replace(/-/g, " ");
    const categoryPath = destination.category === "sports" ? "/sports" : destination.category === "guides" ? "/guides" : `/explore/${destination.category}`;
    const validGeo = hasValidCoordinates(destination.coordinates.lat, destination.coordinates.lng);
    const isSuti = destination.slug === "suti-craft-distillery";
    // Match the actual visible recommendation cards, not the full discovery candidate pool.
    const relatedPlaces = isSuti || AUSTIN_REVIEWED_SLUGS.has(destination.slug) ? featuredDestinationRelationships(destination, relationshipGroups) : [...new Map(relationshipGroups.flatMap((group) => group.destinations).map((item) => [item.slug, item])).values()];
    const sutiContextImage = isSuti && imageUrl ? { "@type": "ImageObject", "@id": `${url}#primaryimage`, url: imageUrl, contentUrl: imageUrl, caption: destination.hero.alt, width: destination.hero.width, height: destination.hero.height, creditText: destination.hero.credit, creator: { "@type": "Person", name: "Lance Cheung" }, license: "https://creativecommons.org/publicdomain/mark/1.0/", acquireLicensePage: "https://commons.wikimedia.org/wiki/File:20200724-NRCS-LSC-0038-Rice_Harvesting.jpg" } : null;
    const broadcastContextImage = destination.slug === "texas-broadcast-museum-kilgore" && imageUrl && destination.hero.credit?.includes("RCA") && destination.hero.src.includes("RCA_Indian_Head_test_pattern.png") ? { "@type": "ImageObject", "@id": `${url}#primaryimage`, url: imageUrl, contentUrl: imageUrl, caption: destination.hero.alt, width: destination.hero.width, height: destination.hero.height, creditText: destination.hero.credit, creator: { "@type": "Organization", name: "RCA" }, copyrightNotice: "Public domain in the United States; originally published without a copyright notice.", license: "https://creativecommons.org/publicdomain/mark/1.0/", acquireLicensePage: "https://commons.wikimedia.org/wiki/File:RCA_Indian_Head_test_pattern.png" } : null;
    const broadcastArchiveImages = destination.slug === "texas-broadcast-museum-kilgore" ? (destination.gallery ?? []).flatMap((item, index) => {
      const duMont = item.sourceUrl === "https://commons.wikimedia.org/wiki/File:DuMont_Telecruiser_-_Early_TV_production_truck.jpg" && item.image.src.includes("DuMont_Telecruiser");
      const annex = item.sourceUrl === "https://commons.wikimedia.org/wiki/File:Kilgore,_TX,_News_Herald_building_IMG_5919.JPG" && item.image.src.includes("News_Herald_building");
      const reviewed = reviewedBroadcastArchiveRights(item);
      if (!duMont && !annex && !reviewed) return [];
      const assetUrl = absoluteUrl(texasDefinedBrand, item.image.src);
      return [{ "@type": "ImageObject", "@id": `${url}#archive-image-${index + 1}`, url: assetUrl, contentUrl: assetUrl, caption: item.caption, width: item.image.width, height: item.image.height, creditText: item.image.credit, ...(reviewed ? (reviewed.creator ? { creator: reviewed.creator } : {}) : { creator: duMont ? { "@type": "Organization", name: "Grant Pulley and Hardware Co." } : { "@type": "Person", name: "Billy Hathorn" } }), copyrightNotice: duMont ? "Public domain in the United States; originally published without a copyright notice." : annex ? "© 2012 Billy Hathorn" : reviewed?.license === "https://creativecommons.org/licenses/by-sa/4.0/" && reviewed.creator ? `© ${reviewed.creator.name}` : "Public domain in the United States; no current U.S. copyright claimed.", license: reviewed?.license ?? (duMont ? item.sourceUrl : "https://creativecommons.org/licenses/by-sa/3.0/"), acquireLicensePage: item.sourceUrl }];
    }) : [];
    // Source-review date and substantive page modification are distinct events.
    // The reviewed Comanche museum record can retain an older source-check date
    // even after a substantive editorial revision. Its sitemap already uses updatedAt;
    // WebPage.dateModified must use that same verified revision date, never stale review metadata.
    const substantiveModifiedAt = ["comanche-county-historical-museum", "heritage-center-cherokee-county-rusk", "alvin-historical-museum"].includes(destination.slug) || isSuti || Boolean(destination.bodyReferences)
      ? (destination.updatedAt && destination.updatedAt > (destination.sourceCheckedAt ?? "")
        ? destination.updatedAt : destination.sourceCheckedAt)
      : destination.slug === "moody-gardens"
      ? moodyGardensEditorialDates.lastSubstantiveEdit : ["martin-creek-lake-state-park", "martin-creek-lake-state-park-rv-area"].includes(destination.slug) ? destination.updatedAt ?? "2026-11-21" : destination.sourceCheckedAt;
    const webPageSchema = { "@type": "WebPage", "@id": url, url, name: destination.name, description: destination.summary, isPartOf: { "@id": `${siteUrl}/#website` }, ...(hasUsableHero ? { primaryImageOfPage: { "@id": `${url}#primaryimage` } } : {}), mainEntity: { "@id": `${url}#attraction` }, breadcrumb: { "@id": `${url}#breadcrumbs` }, ...(relatedPlaces.length > 0 ? { hasPart: { "@id": `${url}#related-places` } } : {}), ...(authorityCitations.length > 0 ? { citation: authorityCitations } : validExternalUrl(destination.officialUrl) ? { citation: destination.officialUrl } : {}), ...((authorityGuide || ruskMuseum?.dossier || destination.slug === "texas-broadcast-museum-kilgore") ? { author: { "@type": "Organization", "@id": `${siteUrl}/authors/a-hollis#desk`, name: "Texas Defined Editorial Desk", url: `${siteUrl}/authors/a-hollis` }, ...(isTopTexasAttraction(destination.slug) ? { isBasedOn: `${siteUrl}/explore/top-attractions/methodology` } : {}) } : {}), ...(substantiveModifiedAt ? { dateModified: substantiveModifiedAt } : {}) };
    // The licensed exact-site Magoffin hero has verified Wikimedia provenance.
    // Attribute it only when that photographer's image is actually being served.
    const magoffinImageRights = destination.slug === "magoffin-home" && destination.hero.credit?.includes("Larry D. Moore")
      ? {
          creator: { "@type": "Person", name: "Larry D. Moore" },
          copyrightNotice: "© 2009 Larry D. Moore",
          license: "https://creativecommons.org/licenses/by/4.0/",
          acquireLicensePage: "https://commons.wikimedia.org/wiki/File:Magoffin_home_2009.jpg",
        }
      : {};
    // This photo's author, copyright year and CC BY 4.0 rights are verified
    // against the exact Wikimedia Commons file description, not inferred from
    // unrelated destination photos or a generic photographer credit.
    const moodyGardensImageRights = destination.slug === "moody-gardens"
      // destinationQuery calls prepareDestinationForDelivery(), which proxies Wikimedia
      // URLs before this loader builds JSON-LD. Match the precise delivered URL,
      // not the raw source URL, so photo rights survive that transformation.
      && destination.hero.src === editorialImageSrc("https://commons.wikimedia.org/wiki/Special:Redirect/file/Moody_Gardens_Pyramids_Galveston_Texas_2026.jpg?width=1600")
      && destination.hero.credit === "Larry D. Moore · CC BY 4.0 · Wikimedia Commons"
      ? {
          creator: { "@type": "Person", name: "Larry D. Moore" },
          copyrightNotice: "© 2026 Larry D. Moore",
          license: "https://creativecommons.org/licenses/by/4.0/",
          acquireLicensePage: "https://commons.wikimedia.org/wiki/File:Moody_Gardens_Pyramids_Galveston_Texas_2026.jpg",
        }
      : {};
    // Kronkosky entrance image rights require the same delivered-URL, photographer
    // and license match used for other verified destination photographs.
    const kronkoskyImageRights = destination.slug === "albert-bessie-kronkosky-state-natural-area"
      && destination.hero.src === editorialImageSrc("https://commons.wikimedia.org/wiki/Special:Redirect/file/ABK_SNA_Entrance_2026.jpg?width=1600")
      && destination.hero.credit === "Larry D. Moore · CC BY 4.0 · Wikimedia Commons"
      ? {
          creator: { "@type": "Person", name: "Larry D. Moore" },
          copyrightNotice: "© 2026 Larry D. Moore",
          license: "https://creativecommons.org/licenses/by/4.0/",
          acquireLicensePage: "https://commons.wikimedia.org/wiki/File:ABK_SNA_Entrance_2026.jpg",
        } : {};
    // Three independently verified Commons photographs: exact file, author and
    // license are checked together before ImageObject rights are asserted.
    const verifiedAttractionPhoto = [
      { slug: "texas-freshwater-fisheries-center", file: "Lake_Zebco_Texas_Freshwater_Fisheries_Center_2025.jpg", author: "Larry D. Moore", license: "https://creativecommons.org/licenses/by/4.0/" },
      { slug: "texas-forestry-museum-lufkin", file: "Texas_Forestry_Museum%2C_Lufkin%2C_TX_IMG_8594.JPG", author: "Billy Hathorn", license: "https://creativecommons.org/licenses/by-sa/3.0/" },
      { slug: "national-ranching-heritage-center-lubbock", file: "Longhorn_cattle_grazing._%2825111309555%29.jpg", author: "USDA NRCS Texas", license: "https://creativecommons.org/licenses/by/2.0/" },
    ].find((photo) => destination.slug === photo.slug
      && commonsHeroAttribution(destination.hero.src, destination.hero.credit)?.sourceUrl.endsWith(photo.file)
      && destination.hero.credit?.includes(photo.author)
      && commonsHeroAttribution(destination.hero.src, destination.hero.credit)?.licenseUrl === photo.license);
    const verifiedAttractionPhotoRights = verifiedAttractionPhoto ? {
      creator: { "@type": "Person", name: verifiedAttractionPhoto.author },
      license: verifiedAttractionPhoto.license,
      acquireLicensePage: "https://commons.wikimedia.org/wiki/File:" + verifiedAttractionPhoto.file,
    } : {};
    // Verified exact courthouse photograph: Commons uploader and CC BY-SA 4.0.
    const palestineImageRights = destination.slug === "palestine"
      && [ "https://commons.wikimedia.org/wiki/Special:Redirect/file/Anderson%20County%20Courthouse%20Palestine%20Wiki%20%281%20of%201%29.jpg?width=1600", editorialImageSrc("https://commons.wikimedia.org/wiki/Special:Redirect/file/Anderson%20County%20Courthouse%20Palestine%20Wiki%20%281%20of%201%29.jpg?width=1600") ].includes(destination.hero.src)
      && destination.hero.credit === "Renelibrary · CC BY-SA 4.0 · Wikimedia Commons"
      ? { creator: { "@type": "Person", name: "Renelibrary" }, copyrightNotice: "© 2023 Renelibrary", license: "https://creativecommons.org/licenses/by-sa/4.0/", acquireLicensePage: "https://commons.wikimedia.org/wiki/File:Anderson_County_Courthouse_Palestine_Wiki_(1_of_1).jpg" } : {};
    const attractionSchema = { "@type": destination.slug === "martin-creek-lake-state-park-rv-area" ? ["Campground", "TouristAttraction"] : isOldSocorro ? "Place" : isHotelPasoDelNorte ? ["Hotel", "TouristAttraction"] : destination.slug === "historic-driskill-hotel" ? ["Hotel", "TouristAttraction"] : (isZapataMuseum || isYsletaMuseum || isYoungCountyMuseum || isAuthorityMuseum ? ["Museum", "TouristAttraction"] : "TouristAttraction"), "@id": `${url}#attraction`, url, mainEntityOfPage: { "@id": url }, name: destination.name, description: destination.summary, ...(isOldSocorro ? { publicAccess: false } : {}), ...(isHotelPasoDelNorte ? { telephone: "+1-915-534-3000" } : {}), ...(destination.slug === "historic-driskill-hotel" ? { telephone: "+1-512-439-1234" } : {}), ...(destination.slug === "van-area-oil-and-historical-museum" ? { telephone: "+1-903-216-1765" } : {}), ...(isSuti ? { telephone: "+1-817-330-3976" } : {}), ...(destination.slug === "texas-broadcast-museum-kilgore" ? { telephone: "+1-903-985-8115", openingHoursSpecification: ["Friday", "Saturday"].map((dayOfWeek) => ({ "@type": "OpeningHoursSpecification", dayOfWeek, opens: "10:00", closes: "17:00" })) } : {}), ...(isGainesvilleMedalMuseum ? { telephone: "+1-940-668-3330", sameAs: "https://www.nctc.edu/museum/" } : {}), ...(isZapataMuseum ? { telephone: "+1-956-765-8983", openingHoursSpecification: ["Tuesday", "Wednesday", "Thursday", "Friday"].map((dayOfWeek) => ({ "@type": "OpeningHoursSpecification", dayOfWeek, opens: "10:00", closes: "16:00" })) } : {}), ...(isYoungCountyMuseum ? { telephone: "+1-940-282-2887", openingHoursSpecification: ["Wednesday", "Thursday", "Friday", "Saturday"].map((dayOfWeek) => ({ "@type": "OpeningHoursSpecification", dayOfWeek, opens: "10:00", closes: "16:00" })) } : {}), ...(hasUsableHero && imageUrl && !isSuti && destination.slug !== "van-area-oil-and-historical-museum" && destination.slug !== "texas-broadcast-museum-kilgore" ? { image: [{ "@type": "ImageObject", "@id": `${url}#primaryimage`, url: imageUrl, contentUrl: imageUrl, caption: destination.hero.alt, width: alvinLocalHero?.width ?? palestineLocalHero?.width ?? destination.hero.width, height: alvinLocalHero?.height ?? palestineLocalHero?.height ?? destination.hero.height, ...(destination.hero.credit ? { creditText: destination.hero.credit } : {}), ...(imageRights ?? {}), ...localParkImageRights, ...magoffinImageRights, ...moodyGardensImageRights, ...kronkoskyImageRights, ...verifiedAttractionPhotoRights, ...palestineImageRights, ...(rights ?? {}), ...(alvinLocalHero ? { creator: { "@type": "Person", name: alvinMuseumHero.author }, copyrightNotice: "© 2015 Larry D. Moore", license: alvinMuseumHero.licenseUrl, acquireLicensePage: alvinMuseumHero.fileUrl } : {}) }] } : {}), ...(validGeo && !isYoakumMuseum && destination.slug !== "van-area-oil-and-historical-museum" ? { geo: { "@type": "GeoCoordinates", latitude: destination.coordinates.lat, longitude: destination.coordinates.lng } } : {}), address: { "@type": "PostalAddress", addressRegion: "TX", addressLocality: destination.nearestTown, addressCountry: "US", ...(destination.address ? { streetAddress: destination.slug === "texas-broadcast-museum-kilgore" ? "416 E Main St" : isZapataMuseum ? "805 N U.S. Highway 83" : isHotelPasoDelNorte ? "10 Henry Trost Ct" : destination.address, ...(destination.slug === "texas-broadcast-museum-kilgore" ? { postalCode: "75662" } : isHotelPasoDelNorte ? { postalCode: "79901" } : isZapataMuseum ? { postalCode: "78076" } : {}) } : {}) }, containedInPlace: { "@type": "State", name: "Texas" }, touristType: categoryName, ...(destination.managingAuthority ? { provider: { "@type": "Organization", name: destination.managingAuthority } } : {}), ...(validExternalUrl(destination.officialUrl) ? { sameAs: destination.officialUrl } : {}) };
    const relatedSchema = {
      "@type": "ItemList",
      "@id": `${url}#related-places`,
      name: `Places related to ${destination.name}`,
      numberOfItems: relatedPlaces.length,
      itemListElement: relatedPlaces.map((item, index) => {
        const sourceImage = relatedDestinationHeroSrc(item.slug, item.hero.src);
        return {
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "TouristAttraction",
            name: item.name,
            description: item.summary,
            url: `${siteUrl}/destination/${item.slug}`,
            ...(sourceImage ? { image: absoluteUrl(texasDefinedBrand, sourceImage) } : {}),
          },
        };
      }),
    };
    const breadcrumbSchema = { "@type": "BreadcrumbList", "@id": `${url}#breadcrumbs`, itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` }, { "@type": "ListItem", position: 2, name: "Explore", item: `${siteUrl}/explore` }, { "@type": "ListItem", position: 3, name: categoryName, item: `${siteUrl}${categoryPath}` }, { "@type": "ListItem", position: 4, name: destination.name, item: url }] };
    return {
      meta: buildMeta(texasDefinedBrand, {
        title: isDavisHill ? "Davis Hill State Natural Area: Access & History" : destination.slug === "martin-creek-lake-state-park-rv-area" ? "Martin Creek Lake State Park RV Camping: Sites, Hookups & Rules" : destination.slug === "martin-creek-lake-state-park" ? "Martin Creek Lake State Park: Trails, Fishing & Camping" : isGainesvilleMedalMuseum ? "Medal of Honor Host City Museum, Gainesville: Hours & Visitor Guide" : isOldSocorro ? "Old Socorro Mission, Texas: Archaeology, History & Closure" : destination.slug === "mayborn-museum-waco" ? "Mayborn Museum Waco: Hours, Tickets & Exhibits" : isZapataMuseum ? "Zapata County Museum of History: Exhibits, Hours & Admission" : isYsletaMuseum ? "Ysleta del Sur Pueblo Museum: Exhibits, Hours & Tigua History" : isYoungCountyMuseum ? "Young County Museum Graham: Exhibits, Hours & History" : (DESTINATION_EDITORIAL_SEO_TITLES[destination.slug] ?? destinationSeoTitle(destination.name, categoryName)),
        description: destination.slug === "ocean-star-offshore-drilling-rig-museum-galveston"
          ? "Visit Galveston’s Ocean Star Museum at Pier 19: tour a retired offshore drilling rig, with ticket cutoff, parking and wheelchair access tips."
          : destination.slug === "battleship-texas"
          ? "Battleship Texas is closed for regular tours. Learn where to see the ship in Galveston, follow restoration and check plans for its Pier 15 berth."
          : isDavisHill
          ? "Davis Hill State Natural Area in Liberty County is not open for ordinary visits. Learn about its salt dome, Trinity River habitats, history and TPWD plans."
          : destination.slug === "texas-broadcast-museum-kilgore"
          ? "Visit Kilgore’s Texas Broadcast Museum: Friday–Saturday hours, admission, vintage TV cameras, working studios and the 1949 DuMont Telecruiser."
          : destination.slug === "comanche-county-historical-museum"
          ? "Visit Comanche County Historical Museum: free admission, Thursday–Saturday hours, fourteen exhibit rooms, original saloon mirror, blacksmith tools and audio walking tour."
          : destination.slug === "comanche"
          ? "Explore Comanche, Texas: Old Cora Courthouse, Fleming Oak, the Bull Durham mural, Frisco depot, county museum and practical walking tips."
          : destination.slug === "albert-bessie-kronkosky-state-natural-area"
          ? "Plan Kronkosky State Natural Area: opening dates, 26 miles of trails, cabin and camping choices, $6 day use, accessible exhibits and TPWD alerts."
          : destination.slug === "cooper-lake-state-park"
          ? "Plan Cooper Lake State Park visits: choose Doctors Creek or South Sulphur, compare camping and boat ramps, and check TPWD closures and fire rules."
          : destination.slug === "lake-mineral-wells-state-park"
          ? "Plan Lake Mineral Wells State Park and Trailway: explore climbing, camping and trails, and check TPWD access notices and primitive fire restrictions."
          : destination.slug === "martin-creek-lake-state-park-rv-area"
          ? "Compare 56 Martin Creek Lake State Park RV sites, 30/50-amp hookups, $17–$20 rates, park rules, campsite photos and reservations."
          : isGainesvilleMedalMuseum
          ? "Plan a free visit to Gainesville’s Medal of Honor Host City Museum at NCTC: current hours, campus closures, exhibit context, school trips, parking and sources."
          : isOldSocorro
          ? "Old Socorro Mission is a closed, protected archaeology site in El Paso County. Read the Piro Pueblo and Pueblo Revolt history, floods and the separate modern Socorro church."
          : destination.slug === "moody-gardens"
          ? "Plan Moody Gardens in Galveston: Aquarium and Rainforest Pyramids, ticket packages, parking, accessibility, seasonal attractions and practical visitor tips."
          : destination.slug === "galveston-bay"
          ? "Galveston Bay is Texas’s largest estuary. See fishing, boating, paddling, wildlife and shoreline access guidance for Galveston, Kemah, Seabrook and Texas City."
          : destination.slug === "fort-mckavett"
          ? "Explore Fort McKavett State Historic Site in Menard County: Buffalo Soldier history, restored barracks, admission, accessibility and tour tips."
          : (DESTINATION_ATTRACTION_META_DESCRIPTIONS[destination.slug] ?? destination.summary),
        canonicalPath,
        robots: indexable ? undefined : "noindex, follow",
        ...(hasUsableHero ? { image: deliveredHeroSrc, imageAlt: destination.hero.alt, ...(palestineLocalHero ? { imageWidth: palestineLocalHero.width, imageHeight: palestineLocalHero.height, imageType: "image/webp" } : {}) } : {}),
      }),
      links: [canonicalLink(texasDefinedBrand, canonicalPath)],
      scripts: isDavisHill ? [] : [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@graph": [webPageSchema, attractionSchema, ...(sutiContextImage ? [sutiContextImage] : []), ...(broadcastContextImage ? [broadcastContextImage] : []), ...broadcastArchiveImages, ...(relatedPlaces.length > 0 ? [relatedSchema] : []), ...(dallasHeritage ? [{ "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: dallasHeritage.faqs.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) }] : []), ...(destination.slug === "franklin-mountains-state-park" && destination.visitorFaqs?.length ? [{ "@type": "FAQPage", "@id": `${url}#franklin-faq`, mainEntity: destination.visitorFaqs.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) }] : []), ...(destination.slug === "magoffin-home" && destination.visitorFaqs?.length ? [{ "@type": "FAQPage", "@id": `${url}#visitor-faq`, mainEntity: destination.visitorFaqs.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) }] : []), breadcrumbSchema] }) }],
    };
  },
  notFoundComponent: () => <Container className="py-24"><p className="eyebrow text-primary">Destination guide</p><h1 className="mt-3 font-display text-4xl">This place isn’t in our guide yet</h1><p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">Browse the places we have mapped in <Link to="/explore" className="border-b border-primary text-primary">Explore Texas</Link>.</p></Container>,
  component: DestinationPage,
});

function DestinationPage() {
  const { destination, graph, categories, regions, relatedArticles, relationshipGroups, dallasHeritage, imageRights, ruskMuseum, approvedPlannerLinks, somervilleNotices } = Route.useLoaderData();
  if (destination.slug === "old-socorro-mission") return <Suspense fallback={null}><OldSocorroMissionAuthority /></Suspense>;
  if (destination.slug === "davis-hill-state-park") return <Suspense fallback={null}><DavisHillAuthority /></Suspense>;

  if (destination.slug === "mayborn-museum-waco") return <Suspense fallback={null}><MaybornMuseumAuthority /></Suspense>;
  if (destination.slug === "zapata-county-museum-history") return <Suspense fallback={null}><ZapataCountyMuseumAuthority /></Suspense>;
  if (destination.slug === "ysleta-del-sur-pueblo-cultural-center-museum-el-paso") return <YsletaDelSurMuseumAuthority />;
  if (destination.slug === "young-county-museum-of-history-and-culture") return <Suspense fallback={null}><YoungCountyMuseumAuthority /></Suspense>;
  if (destination.slug === "yoakum-heritage-museum") return <Suspense fallback={null}><YoakumHeritageMuseumAuthority destination={destination} /></Suspense>;

  const region = regions.find((item) => item.id === destination.region);
  const categoryName = destination.category === "sports" ? "Texas Sports" : categories.find((category) => category.slug === destination.category)?.name ?? destination.category.replace(/-/g, " ");
  const excludedEntityIds = [`${destination.category}:${destination.slug}`, `attraction:${destination.slug}`];
  const surfacePolicy = INTERNAL_LINK_POLICIES.destination;
  const destinationPolicy = policyForSurface("destination", { excludedEntityIds, region: destination.region });
  let remainingLinks = surfacePolicy.pageBudget;
  const limit = (requested: number) => Math.max(0, Math.min(requested, surfacePolicy.blockBudget, remainingLinks));
  const spend = (requested: number) => { const value = limit(requested); remainingLinks -= value; return value; };
  const showSeason = showSeasonDecision(destination);
  const showEntryPlanning = showAdvancePlanningDecision(destination);
  const verifiedLabel = checkedDate(destination.sourceCheckedAt);
  const authoritySourceLinks = [...new Map((destination.authorityGuide?.sources ?? [])
    .filter((source) => validExternalUrl(source.url))
    .map((source) => [source.url, source] as const)).values()];
  const documentaryPhotoSource = authoritySourceLinks.find((source) => source.label === "Historic-site photo: source, original creator and usage rights");
  const corridorHeroRights = heritagePhotoRightsForPath(`/destination/${destination.slug}`);
  const devilsRiverPhotoRights = verifiedDevilsRiverPhotoRights(destination.hero);
  const localStateParkPhotoRights = verifiedLocalParkCredit(destination.hero);
  const commonsHeroRights = commonsHeroAttribution(destination.hero.src, destination.hero.credit);
  // Use the same exact-source rights returned to JSON-LD, never infer a
  // photographer or license merely from the attraction's name.
  const isReviewedAttraction = [
    "south-congress-avenue-austin",
    "log-cabin-village-fort-worth",
    "el-paso-scenic-drive",
    "san-antonio-historic-market-square",
    "dallas-arts-district",
    "houston-market-square-park",
    "san-antonio-japanese-tea-garden",
    "fort-worth-water-gardens",
    "houston-botanic-garden",
    "congress-avenue-bridge-bats",
    "texas-governors-mansion",
    "historic-driskill-hotel",
  ].includes(destination.slug);
  const reviewedAttractionFacts = ["san-antonio-historic-market-square","dallas-arts-district","houston-market-square-park","south-congress-avenue-austin","log-cabin-village-fort-worth","el-paso-scenic-drive"].includes(destination.slug) ? (destination.visitorFacts ?? []).map(f => ({ question: f.label, answer: f.detail })) : destination.slug === "texas-broadcast-museum-kilgore" ? [
    { question: "Hours and address", answer: "Friday–Saturday, 10 a.m.–5 p.m.; 416 E Main Street, Kilgore, TX 75662. Groups by appointment: 903-985-8115." },
    { question: "Admission", answer: "$10 adults; $8 seniors, military, students and first responders; $5 ages 3–11; free under 3." },
    { question: "How long and what to see?", answer: "Allow 1–2 hours (editorial estimate) for the historic TV trucks, cameras, and radio and TV studios." },
    { question: "Family and accessibility", answer: "Children under 12 need adult supervision at all times. Call ahead about step-free routes, accessible parking and vehicle interiors." },
    { question: "Is the expansion open?", answer: "An open house was announced for December 5 at 500 E Main Street. Regular access is not confirmed; use the main museum entrance at 416 E Main." },
  ] : destination.slug === "san-antonio-japanese-tea-garden" ? [
    { question: "Free admission and hours", answer: "Free daily admission, 7 a.m.–5 p.m. Allow about 30–60 minutes." },
    { question: "Upper and lower garden access", answer: "The upper pavilion and Jingu House have a ramped approach; the lower ponds and waterfall routes require stairs." },
    { question: "Entrance and parking", answer: "3853 N. St. Mary's Street beside the zoo. Accessible parking is available in the garden lot; spaces are not guaranteed." },
    { question: "Pets and nearby stops", answer: "Leashed dogs are welcome. Brackenridge Park is next door; San Antonio Zoo has separate ticketing." },
  ] : destination.slug === "fort-worth-water-gardens" ? [
    { question: "Free admission and hours", answer: "Free general admission (Visit Fort Worth); city park hours 6 a.m.–10 p.m. daily. Swimming and wading are prohibited." },
    { question: "What is there to see?", answer: "The cascading Active Pool, still Quiet Pool and fountain-driven Aerated Pool offer three different experiences." },
    { question: "Stairs and viewing", answer: "View the Active Pool from upper paths without descending. Ask Fort Worth Parks about current step-free routes and construction notices." },
    { question: "Time and location", answer: "Allow 30–60 minutes at 1502 Commerce Street, near the downtown convention-center district." },
  ] : destination.slug === "congress-avenue-bridge-bats" ? [
    { question: "Where can I watch the bats?", answer: "At the Ann W. Richards Congress Avenue Bridge over Lady Bird Lake in downtown Austin, from public sidewalks or the designated south-bank viewing area." },
    { question: "When is bat-watching season?", answer: destination.bestSeason },
    { question: "Admission, parking and timing", answer: destination.entryNote },
    { question: "Bridge access and wildlife information", answer: destination.managingAuthority ?? "City of Austin; wildlife information from TPWD and Austin Bat Refuge" },
  ] : destination.slug === "houston-botanic-garden" ? [
    { question: "Daytime tickets and reservations", answer: "Adults $12; ages 3–17, students with ID, seniors and active military $8; under age 3 free but every visitor needs a ticket or member reservation." },
    { question: "Opening and last entry", answer: "Normally 9 a.m.–5 p.m. with last entry at 4:30 p.m. The Visit page lists Thanksgiving and Christmas closures; the About page also lists New Year's Day. Confirm January 1 hours through the official ticket calendar." },
    { question: "What to explore?", answer: "Global and Culinary gardens, Coastal Prairie, Stormwater Wetlands and the Susan Garver Family Discovery Garden." },
    { question: "Arrival and access", answer: "Enter One Botanic Lane from Park Place Boulevard. Free daytime parking; bring your own wheelchair or stroller if needed. Allow 1.5–2 hours." },
  ] : null;

  const oliveCompanyOwnerPhoto = destination.slug === "texas-hill-country-olive-co"
    && destination.hero.src === "/images/destinations/texas-hill-country-olive-co-bistro.webp";
  const museumArchivePhotoRights = destination.hero.src === "/images/heritage-center-cherokee-county-rusk-station-2004.jpg" ? imageRights : null;
  const vernonMuseumPhotoRights = ["red-river-valley-museum-vernon", "wilbarger-county-historical-museum-vernon"].includes(destination.slug) ? imageRights : null;
  const primaryPhotoSourceUrl = vernonMuseumPhotoRights?.acquireLicensePage ?? documentaryPhotoSource?.url ?? corridorHeroRights?.sourceUrl ?? devilsRiverPhotoRights?.sourceUrl ?? localStateParkPhotoRights?.fileUrl ?? commonsHeroRights?.sourceUrl ?? museumArchivePhotoRights?.acquireLicensePage ?? (destination.slug === "mount-bonnell" ? imageRights?.acquireLicensePage : undefined) ?? (oliveCompanyOwnerPhoto ? "https://texashillcountryoliveco.com/" : undefined);
  const countySlug = countyRouteSlug(destination.county);
  const countyLabel = destination.county ? countyDisplayName(destination.county) : "";
  const isChokeCanyon = destination.slug === "choke-canyon-state-park";
  const relatedRiverGuides = riverAuthorityLinksForDestination(destination.slug);
  const isHotelPasoDelNorte = destination.slug === "hotel-paso-del-norte";

  const locationAnswer = destination.slug === "lake-somerville-state-park" ? SOMERVILLE_GATE_ANSWER : isChokeCanyon
    ? `${destination.name} has two public units west of Three Rivers: Calliham in McMullen County and South Shore in Live Oak County.`
    : destinationLocationAnswer({
        name: destination.name,
        nearestTown: destination.nearestTown,
        countyLabel,
        regionName: region?.name,
        address: destination.address,
      });
  const relationshipGroupsForPage = isChokeCanyon
    ? relationshipGroups
      .map((group) => ({
        ...group,
        destinations: group.destinations.filter((item) => {
          const miles = distanceMiles(destination, item);
          return miles !== null && miles <= 60;
        }).slice(0, 3),
      }))
      .filter((group) => group.destinations.length > 0)
      .slice(0, 3)
    : destination.slug === "magoffin-home"
      ? relationshipGroups.map((group) => ({ ...group, destinations: group.destinations.filter((item) => { const miles = distanceMiles(destination, item); return miles !== null && miles <= 40; }) })).filter((group) => group.destinations.length > 0)
      : relationshipGroups;
  const mapMarkers = isChokeCanyon
    ? [
      { id: `${destination.id}-calliham`, label: "Calliham Unit — headquarters, camping and full-service facilities", point: destination.coordinates },
      { id: `${destination.id}-south-shore`, label: "South Shore Unit — day use, fishing and boating", point: { lat: 28.467458, lng: -98.246528 } },
    ]
    : [{ id: destination.id, label: destination.name, point: destination.coordinates }];
  const compactNearby = isChokeCanyon
    ? [...new Map(
      relationshipGroupsForPage
        .flatMap((group) => group.destinations)
        .map((item) => [item.slug, item]),
    ).values()]
      .sort((left, right) => (distanceMiles(destination, left) ?? Number.POSITIVE_INFINITY) - (distanceMiles(destination, right) ?? Number.POSITIVE_INFINITY))
      .slice(0, 3)
    : [];

  // Use exact licensed local derivatives without a first-render remote fetch; preserve the original fallback and attribution.
  const alvinMuseumResponsive = reviewedAlvinMuseumHero(destination.slug, destination.hero.src, destination.hero.credit);
  const palestineResponsiveHero = destination.slug === "palestine" ? reviewedPalestineRailroadImage(destination.hero.src) : undefined;
  const responsiveHero = alvinMuseumResponsive ?? reviewedAustinImage(destination.slug, destination.hero.src, "hero") ?? palestineResponsiveHero;
  const heroFallback = destination.slug === "caddo-lake-national-wildlife-refuge"
    ? { src: caddoLake, alt: "Bald cypress trees draped in Spanish moss across the Caddo Lake ecosystem in East Texas" }
    : undefined;

  return <>
    <Container className="pt-10 sm:pt-14"><nav aria-label="Breadcrumb" className="text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground"><ol className="flex flex-wrap items-center gap-2"><li><Link to="/" className="hover:text-foreground">Front page</Link></li><li aria-hidden>·</li><li><Link to="/explore" className="hover:text-foreground">Explore</Link></li><li aria-hidden>·</li><li>{destination.category === "sports" ? <Link to="/sports" className="hover:text-foreground">{categoryName}</Link> : destination.category === "guides" ? <Link to="/guides" className="hover:text-foreground">{categoryName}</Link> : <Link to="/explore/$category" params={{ category: destination.category }} className="hover:text-foreground">{categoryName}</Link>}</li></ol></nav></Container>

    <section className="relative isolate mt-5 overflow-hidden bg-ink text-ink-foreground">
      <div data-image-fallback-label aria-hidden className="absolute inset-0 bg-ink" />
      <img src={responsiveHero?.src ?? destination.hero.src} srcSet={responsiveHero?.srcSet} sizes={responsiveHero?.sizes} alt={destination.hero.alt} width={alvinMuseumResponsive?.width ?? palestineResponsiveHero?.width ?? destination.hero.width} height={alvinMuseumResponsive?.height ?? palestineResponsiveHero?.height ?? destination.hero.height} fetchPriority="high" decoding="async" className="absolute inset-0 size-full object-cover opacity-65" onLoad={(event) => hideImageFallbackLabel(event.currentTarget)} onError={(event) => { if (responsiveHero) event.currentTarget.removeAttribute("srcset"); recoverOrHideImage(event.currentTarget, responsiveHero ? { src: destination.hero.src, alt: destination.hero.alt } : heroFallback); }} />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/65 to-ink/15" />
      <Container className="relative flex flex-col justify-end" style={{ minHeight: "clamp(24rem, 52vw, 32rem)", paddingTop: "6rem", paddingBottom: "3rem" }}>
        <div className={destination.slug === "downtown-bryan-historic-district" ? "w-fit max-w-full bg-ink p-4 sm:p-6" : destination.slug === "alvin-historical-museum" ? "w-fit max-w-full bg-ink p-4 sm:p-6" : "contents"} data-bryan-hero-contrast={destination.slug === "downtown-bryan-historic-district" ? "solid" : undefined} data-alvin-hero-contrast={destination.slug === "alvin-historical-museum" ? "solid" : undefined}>
        <p className="eyebrow text-ink-foreground/80">{region?.name ?? "Texas"} · {categoryName}</p>
        <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[0.98] sm:text-7xl">{destination.slug === "palestine" ? "Palestine, Texas" : destination.name}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-ink-foreground/85">{destination.summary}</p>
        {destination.slug === "heritage-center-cherokee-county-rusk" && <p className="mt-2 max-w-2xl text-sm text-ink-foreground/85">Context photograph of the separate Rusk railroad station, not the museum building.</p>}
        {destination.slug === "suti-craft-distillery" && <p className="mt-2 max-w-2xl text-xs leading-5 text-ink-foreground/80">Context photo: Texas rice harvest near El Campo, not the SuTi property or a verified supplier. <a href="https://commons.wikimedia.org/wiki/File:20200724-NRCS-LSC-0038-Rice_Harvesting.jpg" className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">USDA public-domain original</a>.</p>}
        {destination.slug === "national-ranching-heritage-center-lubbock" && <p className="mt-2 max-w-2xl text-xs leading-5 text-ink-foreground/80">Illustrative Texas ranching photograph; not taken at the National Ranching Heritage Center.</p>}
       {!isReviewedAttraction && destination.hero.credit && <p className={destination.slug === "alvin-historical-museum" ? "mt-6 text-[0.7rem] uppercase tracking-[0.12em] text-ink-foreground" : "mt-6 text-[0.7rem] uppercase tracking-[0.12em] text-ink-foreground/60"}>{destination.hero.src === "/images/heritage-center-cherokee-county-museum-illustration.jpg" ? "" : destination.slug === "comanche-county-historical-museum" && destination.hero.src.includes("comanche-museum-hero.avif") ? "Illustration: " : destination.slug === "texas-broadcast-museum-kilgore" ? "Archival image: " : destination.slug === "wilbarger-county-historical-museum-vernon" ? "Archival map: " : oliveCompanyOwnerPhoto ? "Photo: " : "Photography: "}{primaryPhotoSourceUrl ? <a href={primaryPhotoSourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink-foreground">{destination.hero.credit}</a> : destination.hero.credit}{localStateParkPhotoRights && <> · <a href={localStateParkPhotoRights.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink-foreground">Creative Commons license</a></>}{devilsRiverPhotoRights && <> · <a href={devilsRiverPhotoRights.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink-foreground">CC BY-SA license and credit terms</a></>}{corridorHeroRights && <> · <a href={corridorHeroRights.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink-foreground">License terms</a></>}{vernonMuseumPhotoRights && <> · <a href={vernonMuseumPhotoRights.license} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{destination.slug === "red-river-valley-museum-vernon" ? "CC BY-SA 3.0 license" : "Public domain mark"}</a></>}{museumArchivePhotoRights && <> · <a href={museumArchivePhotoRights.license} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">CC BY 2.0 license ↗</a></>}{commonsHeroRights?.licenseUrl && !corridorHeroRights && !devilsRiverPhotoRights && <> · <a href={commonsHeroRights.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink-foreground">{commonsHeroRights.licenseCode} license ↗</a></>}{(alvinMuseumResponsive || palestineResponsiveHero) && " · Resized WebP; displayed cropped"}</p>}
        </div>
      </Container>

    </section>

    {isReviewedAttraction && imageRights && (
      <div data-attraction-photo-credit className="border-b border-border bg-surface py-3 text-sm leading-6 text-muted-foreground">
        <Container>
          <span>Photo: {imageRights.creator.name} · resized for web. </span>
          <a href={imageRights.acquireLicensePage} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 break-words">Original photograph and attribution</a>
          <span aria-hidden="true"> · </span>
          <a href={imageRights.license} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            {imageRights.license.includes("/zero/") ? "CC0 1.0 dedication" : imageRights.license.includes("/licenses/by-sa/4.0/") ? "CC BY-SA 4.0 license" : imageRights.license.includes("/licenses/by-sa/3.0/") ? "CC BY-SA 3.0 license" : imageRights.license.includes("/licenses/by/4.0/") ? "CC BY 4.0 license" : imageRights.license.includes("/licenses/by-sa/2.0/") ? "CC BY-SA 2.0 license" : imageRights.license.includes("/licenses/by/2.0/") ? "CC BY 2.0 license" : "Public domain and reuse terms"}
          </a>
        </Container>
      </div>
    )}

    {destination.slug === "magoffin-home" && (
      <section role="status" aria-label="Magoffin Home restoration and visitor access" className="border-b border-border bg-surface py-6 text-foreground">
        <Container>
          <p className="text-xs font-bold uppercase tracking-[0.14em]">Restoration alert · Verified October 19, 2026</p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl">Historic home closed through 2027 · Visitor center open</h2>
          <p className="mt-3 max-w-4xl text-sm leading-7">Do not plan an ordinary interior tour of the house at 1120 Magoffin Avenue. The visitor center across the street at 1117 Magoffin Avenue is open Tuesday–Saturday, 9 a.m.–4 p.m. Contact the Texas Historical Commission at <a href="tel:+19155335147" className="font-semibold underline">915-533-5147</a> for current programs, admission during restoration and special-event reservations.</p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
            <a href="https://thc.texas.gov/historic-sites/magoffin-home" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Official closure notice and virtual tour ↗</a>
            <a href="https://thc.texas.gov/sites/default/files/2025-01/Magoffin_walking_tour_new.pdf" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Historic district walking tour ↗</a>
            <Link to="/$kind/$slug" params={{ kind: "county", slug: "el-paso" }} className="underline underline-offset-4">Explore El Paso County →</Link>
          </div>
        </Container>
      </section>
    )}

    {destination.slug === "houston-botanic-garden" && isHoustonBotanicRecyclingOfferActive() && (
      <section data-hbg-recycles-offer role="status" aria-label="Temporary Houston Botanic Garden admission offer" className="border-b border-border bg-surface py-5">
        <Container>
          <p className="text-sm font-semibold text-foreground">Nov. 13–15, 2026 only · H-E-B Texas Recycles</p>
          <p className="mt-2 max-w-4xl text-sm leading-7 text-muted-foreground">Houston-area residents can receive free <strong>daytime general admission</strong> by bringing one plastic bag or bottle <strong>per person</strong> to exchange at the garden ticket window. Redeem during the 9 a.m.–5 p.m. daytime window; this does not establish free admission to separately ticketed evening events. Normal ticket rates and reservations are listed below.</p>
          <a href="https://hbg.org/visit/texas-recycles/" target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-semibold underline underline-offset-2">Official eligibility and redemption details</a>
        </Container>
      </section>
    )}

    {reviewedAttractionFacts ? (
      <AnswerSummary eyebrow="Plan your visit" title={`${destination.name}: visitor essentials`} items={reviewedAttractionFacts} />
    ) : (
      <AnswerSummary
        eyebrow={destination.slug === "moody-gardens" ? "Start with the essentials" : "Quick trip facts"}
        title={destination.slug === "moody-gardens" ? "Moody Gardens: address, admission and timing" : `${destination.name} at a glance`}
        items={[
          { question: `Where is ${destination.name}?`, answer: locationAnswer },
          ...(showSeason && destination.slug !== "moody-gardens" ? [{ question: `When is the best time to visit ${destination.name}?`, answer: destination.bestSeason }] : []),
          ...(showEntryPlanning ? [{ question: `Do I need to plan ahead for ${destination.name}?`, answer: destination.entryNote }] : []),
          ...(destination.managingAuthority ? [{ question: `Who manages ${destination.name}?`, answer: destination.managingAuthority }] : []),
        ]}
      />
    )}

    {somervilleNotices && (
      <section className="bg-surface py-8 sm:py-10" aria-label="Lake Somerville unit and Trailway planning" data-somerville-closure-status={somervilleNotices.status}>
        <Container>
          <h2 className="font-display text-2xl">Check unit-specific hunting closures before visiting</h2>
          <p className="mt-3 text-sm leading-7">Birch Creek in <Link to="/$kind/$slug" params={{ kind: "county", slug: "burleson" }} className="underline">Burleson County</Link> and Nails Creek in <Link to="/$kind/$slug" params={{ kind: "county", slug: "lee" }} className="underline">Lee County</Link> have separate entrances. <a href={SOMERVILLE_MAP_URL} className="underline">Official directions and maps</a>.</p>
          {somervilleNotices.status === "needs-review" ? <p className="mt-3 text-sm leading-7">The previously reviewed dated notices need renewed official verification. Check the current TPWD alert and call the relevant headquarters; no reopening is assumed.</p> :
            somervilleNotices.status === "elapsed" ? <p className="mt-3 text-sm leading-7">The reviewed January 2027 windows have elapsed. That does not establish current access; check the official alert before traveling.</p> :
            <ul className="mt-4 space-y-4">{somervilleNotices.windows.map(notice => <li key={notice.id} className="border-t border-border pt-3" data-somerville-window={notice.id} data-closure-phase={notice.phase}><h3 className="font-semibold">{notice.title}</h3><p className="mt-2 text-sm leading-7">{notice.detail}</p><a href={notice.sourceUrl} className="text-sm underline">Official dated event notice</a></li>)}</ul>}
          <p className="mt-4 text-sm leading-7"><a href={SOMERVILLE_ALERT_URL} className="underline">Current TPWD park alerts</a> · No listed window guarantees open access afterward. Recurring waterfowl-season morning restrictions, washed-out bridges and other park rules are separate.</p>
        </Container>
      </section>
    )}
    <Suspense fallback={null}><DestinationVerifiedVisitorFacts destination={destination} /></Suspense>

    {/* Public attraction FAQs must be in the initial server HTML, not only a
        lazy client-side planner. One canonical visible FAQ per guide. */}
    {["texas-freshwater-fisheries-center", "national-ranching-heritage-center-lubbock"].includes(destination.slug) && Boolean(destination.visitorFaqs?.length) && (
      <section className="bg-surface py-10 sm:py-12" aria-label={`${destination.name} visitor questions`}>
        <Container>
          <p className="eyebrow text-primary">Official-source visitor answers</p>
          <h2 className="mt-2 font-display text-3xl">{`Frequently asked questions about ${destination.name}`}</h2>
          <dl className="mt-6 grid gap-6 md:grid-cols-2">
            {destination.visitorFaqs?.map((item) => <div key={item.question} className="border-t border-border pt-5">
              <dt className="font-semibold">{item.question}</dt>
              <dd className="mt-3 text-sm leading-7 text-muted-foreground">{item.answer}</dd>
              {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs font-semibold text-primary underline">Official operator source</a>}
            </div>)}
          </dl>
        </Container>
      </section>
    )}

    {destination.slug === "martin-creek-lake-state-park-rv-area" && <Suspense fallback={null}><MartinCreekRvAuthority /></Suspense>}
    {destination.slug === "martin-creek-lake-state-park" && <Suspense fallback={null}><MartinCreekParkAuthority /></Suspense>}


    {destination.slug === "magoffin-home" && destination.visitorFaqs?.length ? (
      <section id="visitor-faq" className="bg-surface py-10 sm:py-12" aria-labelledby="magoffin-visitor-faq-title">
        <Container>
          <p className="eyebrow text-primary">Restoration-aware questions</p>
          <h2 id="magoffin-visitor-faq-title" className="mt-2 font-display text-3xl">Magoffin Home visitor FAQ</h2>
          <dl className="mt-6 grid gap-6 md:grid-cols-2">
            {destination.visitorFaqs.map((item) => <div key={item.question} className="border-t border-border pt-5">
              <dt className="font-semibold">{item.question}</dt>
              <dd className="mt-3 text-sm leading-7 text-muted-foreground">{item.answer}</dd>
              {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs font-semibold text-primary underline">Official source ↗</a>}
            </div>)}
          </dl>
        </Container>
      </section>
    ) : null}

    {isHotelPasoDelNorte && destination.gallery?.[0] && (
      <section aria-labelledby="hotel-paso-dome-photos" className="border-b border-border bg-surface">
        <Container className="grid gap-8 py-12 lg:grid-cols-[minmax(0,1.65fr)_minmax(260px,.75fr)] lg:items-center">
          <figure className="min-w-0">
            <img
              src={editorialImageSrc(destination.gallery[0].image.src)}
              alt={destination.gallery[0].image.alt}
              width={destination.gallery[0].image.width}
              height={destination.gallery[0].image.height}
              loading="eager"
              decoding="async"
              className="h-auto w-full bg-background object-contain"
              onError={(event) => recoverOrHideImage(event.currentTarget)}
            />
            <figcaption className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
              <p>{destination.gallery[0].caption}</p>
              <a href={destination.gallery[0].sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">
                Library of Congress original, photographer credit and reuse information — {destination.gallery[0].image.credit}
              </a>
            </figcaption>
          </figure>
          <div className="min-w-0">
            <p className="eyebrow text-primary">Inside the Dome Bar</p>
            <h2 id="hotel-paso-dome-photos" className="mt-3 font-display text-3xl leading-tight md:text-4xl">Two views of the historic stained-glass dome</h2>
            <p className="mt-4 text-base leading-7 text-foreground/90">
              The opening photo is a 2015 CC0 overhead view. This wider Library of Congress photograph, taken by Carol M. Highsmith in 2014, shows how the dome relates to the room's ornate interior. Both predate the hotel's 2020 restoration and should not be confused with current booking photographs.
            </p>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              The El Paso Public Library also preserves an older black-and-white Ponsford/Trost dome-room image. Because its publication rights have not been independently established, we link to the archival record instead of copying the photo.
            </p>
            <a href="https://texashistory.unt.edu/ark:/67531/metapth613579/" target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-2">
              View the historic dome-room photograph at the Portal to Texas History ↗
            </a>
          </div>
        </Container>
      </section>
    )}

    {isChokeCanyon && <span data-stay-nearby-disabled="true" className="hidden" aria-hidden="true" />}
    <Container className={isChokeCanyon ? "grid gap-8 py-12 lg:grid-cols-[minmax(0,1.65fr)_minmax(260px,.75fr)] lg:py-16" : "grid gap-10 py-12 lg:grid-cols-[minmax(0,1.65fr)_minmax(260px,.75fr)] lg:gap-12 lg:py-16"}>
      <div className="min-w-0">
        <section aria-labelledby="why-go" className="border-t border-border pt-8">
          <p className="eyebrow text-primary">{destination.slug === "moody-gardens" ? "Inside the pyramids" : "The experience"}</p>
          <h2 id="why-go" className="mt-3 font-display text-4xl leading-tight">{destination.slug === "moody-gardens" ? "Aquarium, Rainforest or Discovery: how to choose" : destinationExperienceTitle(destination.name, categoryName)}</h2>
          {destination.bodyReferences && <p className="mt-4 text-sm leading-6 text-muted-foreground" data-reviewed-editorial-byline>Researched by the <a href="/authors/a-hollis" className="underline underline-offset-4">Texas Defined Editorial Desk</a> · Updated <time dateTime={destination.updatedAt}>{destination.updatedAt}</time> · <a href="/editorial-policy" className="underline underline-offset-4">Editorial methodology</a> · <a href="/corrections-policy" className="underline underline-offset-4">Corrections</a>. Based on official records and {destination.slug === "wilbarger-county-historical-museum-vernon" ? "an archival map" : "documented photographs"}, not an on-site inspection.</p>}
          {destination.slug === "van-area-oil-and-historical-museum" && (
            <figure data-van-museum-editorial-illustration="true" className="mt-7 min-w-0 overflow-hidden border border-border bg-surface">
              <p className="border-b border-border px-4 py-3 text-sm font-semibold text-foreground">AI-generated illustration — not an actual museum photograph</p>
              <img src={vanMuseumEditorialIllustration.src} alt={vanMuseumEditorialIllustration.alt} width={vanMuseumEditorialIllustration.width} height={vanMuseumEditorialIllustration.height} loading="lazy" decoding="async" className="h-auto w-full object-contain" onError={(event) => recoverOrHideImage(event.currentTarget)} />
              <figcaption className="space-y-2 p-4 text-sm leading-6">
                <p>{vanMuseumEditorialIllustration.caption}</p>
                <p className="text-xs text-muted-foreground">{vanMuseumEditorialIllustration.credit}</p>
                <p className="text-xs"><a href={vanMuseumEditorialIllustration.referenceUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">{vanMuseumEditorialIllustration.referenceLabel}</a></p>
                <p className="text-xs"><a href={vanMuseumEditorialIllustration.operatorUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">{vanMuseumEditorialIllustration.operatorLabel}</a></p>
              </figcaption>
            </figure>
          )}
          <div className="editorial-body mt-7 text-foreground/90">{destination.body.map((paragraph, index) => <Fragment key={paragraph}>{destination.bodyHeadings?.[index] && <h3 className="mt-8 first:mt-0 font-display text-2xl leading-snug" data-reviewed-body-heading>{destination.bodyHeadings[index]}</h3>}<p className={destination.bodyHeadings?.[index] ? "mt-3" : "mt-6 first:mt-0"}>{destination.bodyReferences ? paragraph : <AutoEntityLinks text={paragraph} entities={graph} maxLinks={spend(4)} policy={destinationPolicy} />}{destination.slug === "la-salle-odyssey-texas-coast" && paragraph.startsWith("Austin is separate from the seven coastal stops.") && <> <a href="/destination/bullock-texas-state-history-museum" className="text-primary underline underline-offset-4">Plan a separate Bullock Museum visit for the original hull.</a></>}{destination.slug === "bullock-texas-state-history-museum" && paragraph.includes("Artifacts from La Belle, the ship lost during La Salle") && <> <a href="/destination/la-salle-odyssey-texas-coast" className="text-primary underline underline-offset-4">Follow the seven coastal museums in our La Salle Odyssey guide.</a></>}{destination.slug === "big-bend-ranch-state-park" && paragraph.includes("Dogs are permitted on only certain park trails;") && <> <a href="https://tpwd.texas.gov/state-parks/big-bend-ranch/dog-policies/" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Check TPWD’s pet-trail policy</a>. <a href="/dogs" className="text-primary underline underline-offset-4">Plan your dog’s heat, rabies and trail safety before this visit</a>.</>}{destination.bodyReferences?.[index]?.length ? <span data-reviewed-paragraph-references className="mt-2 block text-sm leading-6 text-muted-foreground">{destination.bodyReferences[index].map((reference, refIndex) => <span key={reference.href}>{refIndex > 0 && " · "}<a href={reference.href} className="text-primary underline underline-offset-4" {...(reference.href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{reference.label}</a></span>)}</span> : null}</p></Fragment>)}</div>
          {destination.slug === "heritage-center-cherokee-county-rusk" && <aside aria-label="Rusk prison ironworks and Texas State Railroad historical guide" className="mt-8 rounded-xl border border-border bg-surface p-6">
            <h3 className="font-display text-2xl">Explore Rusk's prison, ironworks and railroad history</h3>
            <p className="mt-3 leading-7 text-muted-foreground">The railroad began as an industrial line built with prison labor. Rusk's foundry produced cast iron for the Texas Capitol in the 1880s, decades before the route reached Palestine in 1909. The former penitentiary later became part of the Rusk State Hospital campus, which is not an open-air prison museum.</p>
            <p className="mt-4"><Link to="/article/$slug" params={{ slug: "texas-state-railroad-rusk-palestine-history-guide" }} className="font-semibold text-primary underline underline-offset-4">Read the Texas State Railroad, Rusk penitentiary and Capitol iron guide</Link></p>
            <p className="mt-3 text-sm text-muted-foreground">For historic context, also see <Link to="/$kind/$slug" params={{ kind: "county", slug: "cherokee" }} className="underline underline-offset-4">Cherokee County</Link> and <Link to="/$kind/$slug" params={{ kind: "county", slug: "anderson" }} className="underline underline-offset-4">Anderson County</Link>. Confirm museum access before visiting; hospital and working rail facilities are not unrestricted attractions.</p>
          </aside>}
          {["texas-state-capitol", "caddo-mounds-state-historic-site"].includes(destination.slug) && <aside className="mt-8 border-l-4 border-primary p-5" aria-label="Related Rusk and East Texas heritage research"><h3 className="font-display text-xl">{destination.slug === "texas-state-capitol" ? "The Rusk iron behind the Capitol" : "Continue exploring Cherokee County history"}</h3><p className="mt-2 text-sm leading-6">{destination.slug === "texas-state-capitol" ? "Prison labor at the Rusk ironworks produced iron for the Texas Capitol before the railroad reached Palestine in 1909." : "The Heritage Center in downtown Rusk interprets local Caddo, timber, railroad and county history; its exhibits and operating hours are separate from this historic site."}</p><a href={destination.slug === "texas-state-capitol" ? "/article/texas-state-railroad-rusk-palestine-history-guide" : "/destination/heritage-center-cherokee-county-rusk"} className="mt-3 inline-block font-semibold text-primary underline">{destination.slug === "texas-state-capitol" ? "Read the Texas State Railroad and Capitol iron history" : "Explore the Heritage Center of Cherokee County"}</a></aside>}
          {destination.slug === "rusk-county-depot-museum-history-center-henderson" && <aside aria-label="Henderson syrup festival and county history" className="mt-8 rounded-xl border border-border bg-surface p-6">
            <h3 className="font-display text-2xl">Henderson's syrup heritage starts here</h3>
            <p className="mt-3 leading-7 text-muted-foreground">The museum's historic syrup mill is central to the annual Heritage Syrup Festival. The 37th edition took place November 14, 2026, and has ended. Rusk County, not Henderson County, is the officially designated Syrup Capital of Texas. Consult the organizers for the next confirmed festival dates.</p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm">
              <a href="/event/heritage-syrup-festival" className="font-semibold text-primary underline">Heritage Syrup Festival history and visitor guide</a>
              <a href="/county/rusk" className="font-semibold text-primary underline">Rusk County history and itinerary</a>
              <a href="/texas-capital-designations" className="font-semibold text-primary underline">Official Syrup Capital designation</a>
            </div>
          </aside>}
          {destination.slug === "palo-duro-canyon-state-park" && <aside className="mt-7 border-l-4 border-primary bg-surface p-6" aria-label="Palo Duro Canyon upstream watershed">
            <h3 className="font-display text-2xl">Where does Palo Duro's river begin?</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">Tierra Blanca Creek and Palo Duro Creek meet east of Canyon to form the Prairie Dog Town Fork of the Red River. Their upstream history and refuge access are separate from this state park's managed entrances. The new guide explains the watercourse, Indigenous archaeology, ranching and Georgia O'Keeffe's documented Canyon-area art without presenting private creek banks as park trails.</p>
            <a href="/explore/tierra-blanca-creek" className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">Explore the Tierra Blanca Creek authority guide</a>
          </aside>}
          {destination.slug === "buffalo-lake-national-wildlife-refuge" && <aside className="mt-7 border-l-4 border-primary bg-surface p-6" aria-label="Tierra Blanca Creek hydrology and regional road trips">
            <h3 className="font-display text-2xl">Why is Buffalo Lake usually dry?</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">The U.S. Fish and Wildlife Service says the lake was impounded on Tierra Blanca Creek in 1938, but groundwater withdrawals and reduced spring and creek flows left it typically dry by the 1970s. This is a protected refuge for wildlife viewing, hiking and designated camping—not an open lake for swimming or boating. The Tierra Blanca Creek guide follows the waterway toward its junction with Palo Duro Creek near Canyon and connects an Amarillo road trip with the separate state park.</p>
            <a href="/explore/tierra-blanca-creek" className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">Explore Tierra Blanca Creek and Canyon's historic watershed</a>
          </aside>}
        </section>
        {destination.slug === "suti-craft-distillery" && <SutiEditorialIllustrations />}
        {destination.slug === "texas-broadcast-museum-kilgore" && (
          <figure data-broadcast-editorial-illustration="true" className="mt-10 min-w-0 overflow-hidden border border-border bg-surface">
            <img src={broadcastMuseumEditorialIllustration.src} alt={broadcastMuseumEditorialIllustration.alt} width={broadcastMuseumEditorialIllustration.width} height={broadcastMuseumEditorialIllustration.height} loading="lazy" decoding="async" className="h-auto w-full object-contain" onError={(event) => recoverOrHideImage(event.currentTarget)} />
            <figcaption className="space-y-2 p-4 text-sm leading-6">
              <p>{broadcastMuseumEditorialIllustration.caption}</p>
              <p className="text-xs text-muted-foreground">{broadcastMuseumEditorialIllustration.credit}</p>
            </figcaption>
          </figure>
        )}
        {destination.slug === "texas-broadcast-museum-kilgore" && (
          <figure data-broadcast-building-rendering="true" className="mt-6 min-w-0 overflow-hidden border border-border bg-surface">
            <img src={broadcastMuseumBuildingRendering.src} alt={broadcastMuseumBuildingRendering.alt} width={broadcastMuseumBuildingRendering.width} height={broadcastMuseumBuildingRendering.height} loading="lazy" decoding="async" className="h-auto w-full object-contain" onError={(event) => recoverOrHideImage(event.currentTarget)} />
            <figcaption className="space-y-2 p-4 text-sm leading-6">
              <p>{broadcastMuseumBuildingRendering.caption}</p>
              <p className="text-xs text-muted-foreground">{broadcastMuseumBuildingRendering.credit}</p>
              <p className="text-xs"><a href={broadcastMuseumBuildingRendering.referenceUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">{broadcastMuseumBuildingRendering.referenceLabel}</a></p>
            </figcaption>
          </figure>
        )}
        {destination.gallery && destination.gallery.length > 0 && (
          <section aria-labelledby="destination-photo-archive" className="mt-12 border-t border-border pt-8">
            <p className="eyebrow text-primary">{oliveCompanyOwnerPhoto ? "Photos supplied by the business" : destination.slug === "texas-broadcast-museum-kilgore" ? "Broadcast history archive" : "Documentary photographs"}</p>
            <h2 id="destination-photo-archive" className="mt-3 font-display text-3xl">{isHotelPasoDelNorte ? "Hotel Paso del Norte: historic exterior and postcard" : destination.slug === "magoffin-home" ? "Magoffin family: historical portraits" : destination.slug === "fort-mckavett" ? "Fort McKavett: buildings, exhibits and historical interpretation" : oliveCompanyOwnerPhoto ? "A closer look at the bistro exterior" : destination.slug === "medal-of-honor-host-city-museum-gainesville" ? "Gainesville’s separate Medal of Honor Park: 2017 photos" : destination.slug === "texas-broadcast-museum-kilgore" ? "Broadcasting technology and Kilgore archival images" : isReviewedAttraction ? `Additional documentary views of ${destination.name}` : `Historical photographs of ${destination.name}`}</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{destination.slug === "magoffin-home" ? "These public-domain nineteenth-century portraits document the family behind the adobe house. They do not depict current rooms or visitor access." : destination.slug === "fort-mckavett" ? "Six exact-site photographs from 2013–2017, each linked to its individual Wikimedia Commons source, photographer and Creative Commons license. They document the site at the time of photography, not the condition or exhibitions available today." : oliveCompanyOwnerPhoto ? "This additional exact-property exterior image was supplied directly by Texas Hill Country Olive Co. for noncommercial editorial presentation. Exterior photographs do not establish current menus, tour availability or operating hours." : destination.slug === "medal-of-honor-host-city-museum-gainesville" ? "These 2017 Creative Commons–licensed photographs by Michael Barera document Gainesville’s separate Medal of Honor Park, not the museum that opened on the NCTC campus in 2025. Neither image shows the college museum building or its exhibitions." : destination.slug === "texas-broadcast-museum-kilgore" ? "These historical materials illustrate the museum’s collection and local context. They are not photographs of the current public visitor galleries." : isReviewedAttraction ? "Each image documents a named feature at the actual attraction, with its own photographer, original Commons source, and verified license or public-domain status. Photo dates are not proof of current access or operations." : "Images are individually dated and licensed. Archival views do not establish current amenities, renovations or visitor access."}</p>
            <div className="mt-7 grid gap-6 sm:grid-cols-2">
              {destination.gallery.filter((_, index) => !isHotelPasoDelNorte || index > 0).map((item) => {
                const palestineGallery = destination.slug === "palestine" ? reviewedPalestineRailroadImage(item.image.src, "(min-width: 1024px) 550px, (min-width: 640px) 45vw, calc(100vw - 32px)") : undefined;
                const responsiveGallery = reviewedAustinImage(destination.slug, item.image.src, "gallery") ?? palestineGallery;
                const broadcastRights = destination.slug === "texas-broadcast-museum-kilgore" ? reviewedBroadcastArchiveRights(item) : undefined;
                return <figure key={item.image.src} className="min-w-0 overflow-hidden border border-border">
                  <img src={responsiveGallery?.src ?? editorialImageSrc(item.image.src)} srcSet={responsiveGallery?.srcSet} sizes={responsiveGallery?.sizes} alt={item.image.alt} width={palestineGallery?.width ?? item.image.width} height={palestineGallery?.height ?? item.image.height} loading="lazy" decoding="async" className="aspect-[4/3] w-full bg-surface object-contain" onError={(event) => { if (responsiveGallery) event.currentTarget.removeAttribute("srcset"); recoverOrHideImage(event.currentTarget, responsiveGallery ? { src: editorialImageSrc(item.image.src), alt: item.image.alt } : undefined); }} />
                  <figcaption className="space-y-2 p-4 text-sm leading-6">
                    <p>{item.caption}</p>
                    {destination.slug === "texas-broadcast-museum-kilgore" && item.sourceUrl.includes("News_Herald") && <p className="text-xs"><a href="https://cityofkilgore.civicweb.net/document/19830/Main%20Street%20Advisory%20Board%20Application%20-Chuck%20Conr.pdf?handle=B9C48B07FBFC45148F1501111F5F6C1A#page=4" target="_blank" rel="noopener noreferrer" className="text-primary underline">City of Kilgore — storage annex identification</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer" className="text-primary underline">CC BY-SA 3.0 license</a></p>}
                    {broadcastRights ? (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-primary">
                        <span>{item.image.credit}</span>
                        <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Original image and reuse terms</a>
                        <a href={broadcastRights.license} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{broadcastRights.licenseLabel}</a>
                        {broadcastRights.catalog && <a href={broadcastRights.catalog} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Library of Congress catalog</a>}
                      </div>
                    ) : (isReviewedAttraction || destination.slug === "mount-bonnell") && verifiedReviewedAttractionGalleryRights(item.sourceUrl) ? (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-primary">
                        <span>Photo: {verifiedReviewedAttractionGalleryRights(item.sourceUrl)!.creator} · resized for web</span>
                        <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Original image</a>
                        <span aria-hidden="true">·</span>
                        <a href={verifiedReviewedAttractionGalleryRights(item.sourceUrl)!.license} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{verifiedReviewedAttractionGalleryRights(item.sourceUrl)!.licenseLabel === "Public domain" ? "Public domain and reuse terms" : `${verifiedReviewedAttractionGalleryRights(item.sourceUrl)!.licenseLabel} license`}</a>
                      </div>
                    ) : (
                      <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary underline underline-offset-2">{oliveCompanyOwnerPhoto ? "Photo: Texas Hill Country Olive Co." : `Image source and reuse terms — ${item.image.credit}`}</a>
                    )}
                  </figcaption>
                </figure>;
              })}
            </div>
          </section>
        )}
        {dallasHeritage && <Suspense fallback={null}><DallasBlackHistoryAuthority slug={destination.slug} /></Suspense>}
        {(destination.category === "beaches-coast" || destination.slug === "galveston-island-state-park" || destination.slug === "goose-island-state-park") && <Suspense fallback={null}><CoastalBeachFieldGuide destinationSlug={destination.slug} /></Suspense>}
        {destination.slug === "padre-balli-park-rv-area" && <section className="mt-10 border-t border-border pt-6" aria-labelledby="padre-balli-beach-related"><h2 id="padre-balli-beach-related" className="font-display text-3xl">Padre Balli Beach visits</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">The RV area is part of the county's larger Gulf beach park. For day-use beach access, parking and local shoreline rules, compare the linked beach reference and official operator before traveling.</p><div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold"><a href="/explore/beaches-coast#padre-balli-beach-reference" className="underline underline-offset-4">Padre Balli Beach reference</a><a href="/county/nueces" className="underline underline-offset-4">Nueces County guide</a><a href="https://www.corpuschristitx.gov/department-directory/parks-and-recreation/beaches/gulf-beaches/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">City beach directions and facilities</a></div></section>}
        <section aria-labelledby="before-you-go" className={isChokeCanyon ? "mt-10 border-t border-border pt-6" : "mt-16 border-t border-border pt-8"}>
          <p className="eyebrow text-primary">{destination.slug === "moody-gardens" ? "Getting there" : "The details"}</p>
          <h2 id="before-you-go" className="mt-3 font-display text-3xl">{destination.slug === "moody-gardens" ? "Address, access and arrival" : "Planning your visit"}</h2>
          <dl className="mt-8 grid border-y border-border sm:grid-cols-2">
            <div className="border-b border-border py-5 sm:border-r sm:pr-6"><dt className="eyebrow text-muted-foreground">Area</dt><dd className="mt-2 text-base">{AUSTIN_REVIEWED_SLUGS.has(destination.slug) ? <Link to="/$kind/$slug" params={{ kind: "city", slug: "austin" }} className="underline decoration-primary/40 underline-offset-4 hover:text-primary">Austin</Link> : <AutoEntityLinks text={destination.nearestTown} entities={graph} maxLinks={spend(1)} policy={destinationPolicy} />}, Texas</dd></div>
            {showSeason && destination.slug !== "moody-gardens" && <div className="border-b border-border py-5 sm:pl-6"><dt className="eyebrow text-muted-foreground">Best season</dt><dd className="mt-2 text-base">{destination.bestSeason}</dd></div>}
            {destination.county && <div className="border-b border-border py-5 sm:border-r sm:pr-6"><dt className="eyebrow text-muted-foreground">{isChokeCanyon ? "Counties" : "County"}</dt><dd className="mt-2 text-base">{isChokeCanyon ? "McMullen County (Calliham) · Live Oak County (South Shore)" : countySlug ? <Link to="/$kind/$slug" params={{ kind: "county", slug: countySlug }} className="underline decoration-primary/40 underline-offset-4 hover:text-primary">{countyLabel}</Link> : countyLabel}</dd></div>}
            {destination.address && <div className="border-b border-border py-5 sm:pl-6"><dt className="eyebrow text-muted-foreground">Address</dt><dd className="mt-2 text-base">{destination.address}</dd></div>}
            {showEntryPlanning && destination.slug !== "moody-gardens" && <div className="py-5 sm:col-span-2"><dt className="eyebrow text-muted-foreground">Entry & reservations</dt><dd className="mt-2 text-base leading-7">{destination.entryNote}</dd></div>}
            {destination.accessibilityNotes && destination.slug !== "moody-gardens" && <div className="border-t border-border py-5 sm:col-span-2"><dt className="eyebrow text-muted-foreground">Accessibility</dt><dd className="mt-2 text-base leading-7">{destination.accessibilityNotes}</dd></div>}
            {destination.directions && <div className="border-t border-border py-5 sm:col-span-2"><dt className="eyebrow text-muted-foreground">Getting there</dt><dd className="mt-2 text-base leading-7">{destination.directions}</dd></div>}
          </dl>
          {["san-antonio-historic-market-square","dallas-arts-district","houston-market-square-park","south-congress-avenue-austin","log-cabin-village-fort-worth","el-paso-scenic-drive"].includes(destination.slug) && <nav aria-label="Continue planning your city visit" className="mt-6 border-t border-border pt-5"><p className="text-sm leading-6 text-muted-foreground">Make this stop part of a longer city visit: compare other destinations and plan a practical route.</p><a data-urban-metro-return-link href={`/explore/near/${destination.nearestTown.toLowerCase().replaceAll(" ", "-")}`} className="mt-3 inline-block font-semibold text-primary underline underline-offset-4">Explore more near {destination.nearestTown} →</a></nav>}
          <div className="mt-7 flex flex-wrap gap-6">{destination.slug === "van-area-oil-and-historical-museum" && <a href="tel:+19032161765" className="font-semibold text-primary underline underline-offset-4">Call the museum: 903-216-1765</a>}{destination.slug === "suti-craft-distillery" && <a href="tel:+18173303976" className="font-semibold text-primary underline underline-offset-4">Call SuTi: 817-330-3976</a>}{validExternalUrl(destination.reservationUrl) && <a href={destination.reservationUrl} target="_blank" rel="noreferrer noopener" className="eyebrow border-b border-primary pb-1 text-primary">Reservations</a>}{validExternalUrl(destination.officialUrl) && <a href={destination.officialUrl} target="_blank" rel="noreferrer noopener" className="eyebrow border-b border-primary pb-1 text-primary">Official visitor information</a>}{isChokeCanyon && <a href="https://tpwd.texas.gov/state-parks/choke-canyon/alert" target="_blank" rel="noreferrer noopener" className="eyebrow border-b border-primary pb-1 text-primary">Current park alerts</a>}</div>
        </section>
        {/* Keep this contextual hotel module with the visitor planning information;
            without a dedicated slot both commercial layers fall to the guide footer. */}
        {destination.slug === "van-area-oil-and-historical-museum" && <div data-stay-nearby-slot role="group" aria-label="Optional hotel planning for a Van museum visit" />}
        {destination.slug === "fort-mckavett" && <div data-stay-nearby-slot aria-label="Places to stay when visiting Fort McKavett" />}
        {authoritySourceLinks.length > 0 && destination.slug !== "magoffin-home" && !isReviewedAttraction && destination.slug !== "mount-bonnell" && <section aria-labelledby="destination-research-sources" className="mt-10 border-t border-border pt-8">
          <p className="eyebrow text-primary">{documentaryPhotoSource ? "Evidence and photo credits" : "Evidence and citations"}</p>
          <h2 id="destination-research-sources" className="mt-3 font-display text-3xl">{documentaryPhotoSource ? "Research sources and image rights" : "Research sources"}</h2>
          {["suti-craft-distillery", "van-area-oil-and-historical-museum"].includes(destination.slug) && <p className="mt-3 text-sm leading-6 text-muted-foreground">Researched by the <a href="/authors/a-hollis" className="underline underline-offset-4">Texas Defined Editorial Desk</a> · Source review: <time dateTime={destination.sourceCheckedAt}>{destination.sourceCheckedAt}</time> · <a href="/editorial-policy" className="underline underline-offset-4">Editorial policy</a> · <a href="/corrections-policy" className="underline underline-offset-4">Corrections</a></p>}
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{documentaryPhotoSource ? "Read the original operator records, preservation research and documentary photography license for this guide." : destination.slug === "palestine" ? "Read the original historical records and visitor sources. Trip suggestions are independent editorial judgments; confirm operating hours, reservations and access with the official operator before travel." : "Read the original operator records and supporting research for this guide."}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {authoritySourceLinks.map((source) => <li key={source.url} className="border-l-2 border-border pl-4">
              <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold underline decoration-primary/40 underline-offset-4 hover:text-primary">{source.label}</a>
              {source.scope && <p className="mt-1 text-xs leading-5 text-muted-foreground">{source.scope}</p>}
            </li>)}
          </ul>
        </section>}
        {destination.slug === "magnolia-market-at-the-silos" && <section className="mt-10 border-t border-border pt-8" aria-label="Chip and Joanna Gaines history and Magnolia visitor guide">
          <p className="text-sm leading-7">Official visitor references: <a className="text-primary underline" href="https://help.magnolia.com/hc/en-us/articles/31170877634324-Parking-at-the-Silos" target="_blank" rel="noopener noreferrer">Parking at the Silos</a> · <a className="text-primary underline" href="https://help.magnolia.com/hc/en-us/articles/31142916012308-About-the-Magnolia-Silos-Interactive-Map" target="_blank" rel="noopener noreferrer">Interactive Silos map</a>.</p>
          <p className="eyebrow text-primary">The people behind Magnolia</p>
          <h2 className="mt-2 font-display text-3xl">Chip and Joanna Gaines: from Fixer Upper to the Silos</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">Learn how the Baylor graduates built a Waco-based renovation, television, home and hospitality company, then plan the other Magnolia-related stops across town.</p>
          <Link to="/article/$slug" params={{ slug: "chip-and-joanna-gaines-magnolia-waco" }} className="mt-5 inline-block border-b border-primary pb-1 font-semibold text-primary">Read our Chip and Joanna Gaines authority guide →</Link>
        </section>}
        {destination.slug === "franklin-mountains-state-park" && <Suspense fallback={null}><FranklinMountainsAuthority /></Suspense>}
        {destination.slug === "moody-gardens" ? <MoodyGardensSpotlights /> : null}
        {!isChokeCanyon && destination.slug !== "van-area-oil-and-historical-museum" && destination.slug !== "franklin-mountains-state-park" && destination.slug !== "magoffin-home" && <Suspense fallback={null}><DestinationViatorBooking destination={destination} /></Suspense>}
        {DESTINATION_LAKE_GUIDE_LINKS[destination.slug] ? <section className="mt-10 border-t border-border pt-8" aria-label="Related lake fishing and recreation guide"><p className="eyebrow text-primary">Explore this lake</p><h2 className="mt-3 font-display text-3xl">Fishing, boat ramps and lake conditions</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">This park is part of a larger lake trip. Our separate lake guide connects species, launch facilities, boating and nearby counties; confirm park admission, accessibility, overnight reservations and closures with the operator.</p><a href={`/fishing/lakes/${DESTINATION_LAKE_GUIDE_LINKS[destination.slug].slug}`} className="mt-5 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">{DESTINATION_LAKE_GUIDE_LINKS[destination.slug].name} visitor and fishing guide →</a></section> : null}
        {destination.slug === "dallas-arboretum-and-botanical-garden" ? <section className="mt-10 border-t border-border pt-8"><p className="eyebrow text-primary">Explore the lake next door</p><h2 className="mt-3 font-display text-3xl">White Rock Lake — fishing, paths and boating</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">The Arboretum overlooks White Rock Lake. The wider lake is a City of Dallas recreation area with fishing piers and boating restrictions; garden admission does not grant lake boat access or overnight camping. For launch locations, public park rules and lake history, use the dedicated lake guide.</p><a className="mt-5 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary" href="/fishing/lakes/white-rock-lake">Read the White Rock Lake visitor guide →</a></section> : null}
        {/* Keep curated river relationships in initial HTML for every mapped
            destination, including primary trip-planner records. A lazy planner
            is not a crawlable substitute for an actual editorial backlink. */}
        {relatedRiverGuides.length > 0 && (
          <nav aria-label={`Related river guides for ${destination.name}`} className="mt-10 border-t border-border pt-8">
            <h2 className="font-display text-2xl">Related Texas river guides</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {relatedRiverGuides.map((guide) => (
                <div key={guide.href} className="border-l-2 border-primary pl-4">
                  <Link to={guide.href} className="font-semibold underline decoration-primary/40 underline-offset-4">{guide.label}</Link>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{guide.description}</p>
                </div>
              ))}
            </div>
          </nav>
        )}
        {!isChokeCanyon && destination.slug !== "magoffin-home" && isPrimaryTripPlannerDestination(destination) && <div className="mt-10"><Suspense fallback={null}><DestinationVisitPlanner destination={destination} approvedPlannerLinks={approvedPlannerLinks} /></Suspense></div>}
        {destination.slug === "spoetzl-brewery" && <Suspense fallback={null}><ShinerBreweryAuthority /></Suspense>}
      </div>

      <aside className={isChokeCanyon ? "space-y-6 lg:sticky lg:top-28 lg:self-start" : "space-y-8 lg:sticky lg:top-28 lg:self-start"}>
        {isChokeCanyon && <div className="border-t-2 border-foreground pt-5"><p className="eyebrow text-primary">Choose your unit</p><dl className="mt-5 divide-y divide-border text-sm"><div className="pb-4"><dt className="font-semibold">Calliham Unit</dt><dd className="mt-1 leading-6 text-muted-foreground">Park headquarters, camping, cabins and the broader set of developed facilities.</dd></div><div className="pt-4"><dt className="font-semibold">South Shore Unit</dt><dd className="mt-1 leading-6 text-muted-foreground">Separate day-use access for boating, fishing, birding and shoreline recreation.</dd></div></dl></div>}
        <MapPreview markers={mapMarkers} directionsLabel={isChokeCanyon ? "Choke Canyon State Park — Calliham Unit, Texas" : `${destination.name}, Texas`} />
        {!isChokeCanyon && <Suspense fallback={null}><CityPassContextualCallout surface="destination" slug={destination.slug} placement="rail" /></Suspense>}
        {(validExternalUrl(destination.officialUrl) || verifiedLabel) && <div className="border-t border-border pt-5 text-sm"><p className="eyebrow text-muted-foreground">Official information</p>{verifiedLabel && <p className="mt-3 leading-6 text-muted-foreground">Visitor details last reviewed {verifiedLabel}.</p>}{validExternalUrl(destination.officialUrl) && <a href={destination.officialUrl} target="_blank" rel="noreferrer noopener" className="eyebrow mt-4 inline-block border-b border-primary pb-1 text-primary">Official source</a>}</div>}
      </aside>
    </Container>

    {["canton", "wills-point-depot-museum"].includes(destination.slug) && <Section><Container><SectionHeader eyebrow="Van Zandt County heritage" title="Continue to Van’s oil history" description="Explore how the 1929 oil discovery and the Grand Saline–Van rail spur complement the county’s railroad and market history." /><p className="mt-4 flex flex-wrap gap-4 text-sm"><a className="text-primary underline" href="/city/van">Van, Texas city guide</a><a className="text-primary underline" href="/destination/van-area-oil-and-historical-museum">Van Area Oil and Historical Museum</a><a className="text-primary underline" href="/county/van-zandt">Van Zandt County guide</a></p></Container></Section>}
    {ruskMuseum?.dossier && <MuseumDossierContent dossier={ruskMuseum.dossier} faqs={ruskMuseum.faqs} />}
    {countySlug === "el-paso" ? <Container><ElPasoAreaCrossLinks kind="destination" slug={destination.slug} /></Container> : null}
    {isChokeCanyon ? compactNearby.length > 0 && <Section className="py-10 sm:py-12 lg:py-14" tone="surface"><Container><SectionHeader eyebrow="Nearby" title="Three practical additions near Choke Canyon" description="A short list of close-by stops instead of a long statewide recommendation feed." /><div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{compactNearby.map((item) => <DestinationCard key={item.id} destination={item} regionLabel={item.region === destination.region ? region?.name : undefined} />)}</div></Container></Section> : <DestinationRelationships destination={destination} groups={relationshipGroupsForPage} regionName={region?.name} />}
    {!isChokeCanyon && destination.slug !== "van-area-oil-and-historical-museum" && destination.slug !== "suti-craft-distillery" && destination.slug !== "moody-gardens" && relatedArticles.length > 0 && <Section><SectionHeader eyebrow="Read next" title={`More from ${categoryName}`} /><div className="mt-8 grid gap-6 lg:grid-cols-3">{relatedArticles.map((article) => <ArticleCard key={article.id} article={article} />)}</div></Section>}
  </>;
}
