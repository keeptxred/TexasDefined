import { prepareArticleForDelivery } from "@/lib/editorial-image-delivery";
import { isArticleDiscoveryReady } from "./fixtures/texas-gateway-index-readiness";
import { platform, scope } from "./index";
import type { Destination, SearchDocument } from "./types";

function destinationSearchDocument(destination: Destination): SearchDocument {
  const keywords = [destination.category, destination.region, destination.nearestTown, destination.county, destination.managingAuthority, destination.bestSeason, ...destination.highlights].filter((value): value is string => Boolean(value));
  return { id: `destination:${destination.slug}`, brandId: "texasdefined", kind: "destination", title: destination.name, summary: destination.summary, keywords: [...new Set(keywords)], href: `/destination/${destination.slug}` };
}

const staticSearchDocuments: SearchDocument[] = [
  { id: "collection:texas-title-insurance-calculator", brandId: "texasdefined", kind: "collection", title: "Estimate Texas title insurance", summary: "Model the regulated basic premium from an entered policy amount and specified eligibility; confirm final charges with your title provider.", keywords: ["title insurance","title premium","owner policy","lender policy","Texas","Home buying"], href: "/texas-title-insurance-calculator" },
  { id: "collection:texas-acreage-converter", brandId: "texasdefined", kind: "collection", title: "Convert land area and dimensions", summary: "Convert acreage into square feet, hectares and other units; estimate dimensions only for an explicitly assumed shape.", keywords: ["acreage","acres","square feet","land dimensions","Texas","Land & property"], href: "/texas-acreage-converter" },
  { id: "collection:texas-seller-net-proceeds-calculator", brandId: "texasdefined", kind: "collection", title: "Estimate seller net proceeds", summary: "Model a sale price, payoff, costs, credits and other entered seller assumptions.", keywords: ["seller net proceeds","selling a house","mortgage payoff","Texas","Home selling"], href: "/texas-seller-net-proceeds-calculator" },
  { id: "collection:texas-home-renovation-roi-calculator", brandId: "texasdefined", kind: "collection", title: "Compare renovation scenarios", summary: "Test renovation cost and estimated resale value changes without assuming a guaranteed return.", keywords: ["renovation ROI","remodel cost","resale","Texas","Homeownership"], href: "/texas-home-renovation-roi-calculator" },
  { id: "collection:texas-rental-property-calculator", brandId: "texasdefined", kind: "collection", title: "Analyze a rental property", summary: "Compare entered rent, operating costs, financing and vacancy to estimate cash flow and investment metrics.", keywords: ["rental property","cash flow","cap rate","rental investment","Texas","Property investment"], href: "/texas-rental-property-calculator" },
  { id: "collection:texas-brrrr-calculator", brandId: "texasdefined", kind: "collection", title: "Plan a BRRRR property scenario", summary: "Explore buy, rehab, rent, refinance and repeat assumptions, including cash required and refinance risks.", keywords: ["BRRRR","rehab","refinance","rental property","Texas","Property investment"], href: "/texas-brrrr-calculator" },
  { id: "collection:texas-investor-property-screener", brandId: "texasdefined", kind: "collection", title: "Screen multiple property scenarios", summary: "Compare your entered property scenarios in one place, not a listing database or investment recommendation.", keywords: ["property screener","investment scenario","cash flow","Texas","Property investment"], href: "/texas-investor-property-screener" },
  { id: "collection:texas-investor-market-finder", brandId: "texasdefined", kind: "collection", title: "Compare Texas housing markets", summary: "Compare official historical housing estimates for places and counties with margins of error, separately from your property assumptions.", keywords: ["market finder","Census ACS","gross rent","median home value","Texas","Property investment"], href: "/texas-investor-market-finder" },
  {
    id: "collection:texas-explained",
    brandId: "texasdefined",
    kind: "collection",
    title: "Texas Explained: 10 Guides to How the State Works",
    summary: "Ten connected guides to why Texas works the way it does: rivers, reservoirs, roads, counties and towns, plants and wildlife, homes and land, regions, culture and migration.",
    keywords: ["Texas Explained", "why Texas", "how Texas works", "Texas geography", "Texas regions", "Texas counties", "Texas nature", "Texas infrastructure", "Texas culture", "Texas settlement", "Texas rivers", "Texas lakes", "farm-to-market roads", "Texas courthouse squares", "Texas wildflowers", "Texas trees", "Texas wildlife", "Texas homes", "buying land in Texas", "Texas cultural regions"],
    href: "/texas-explained",
  },
];

function reportOptionalSearchFailure(label: string) {
  console.warn(`[search-documents-runtime] optional ${label} search enrichment unavailable`);
}

// The platform's article repository is backed by deployed editorial fixtures
// (src/data/index.ts), not a live database. Reuse only its canonical public
// href eligibility set; keep the live destination/fishing/event queries and
// their failure policies on the original request path. Never retain a pending
// cross-request promise or a partially resolved index.
let staticArticleSearchIndex: ReadonlySet<string> | undefined;

async function loadStaticArticleSearchIndex(): Promise<ReadonlySet<string>> {
  if (staticArticleSearchIndex) return staticArticleSearchIndex;
  const articleCatalog = await platform.articles.list(scope);
  const index = new Set(
    articleCatalog
      .map(prepareArticleForDelivery)
      .filter(isArticleDiscoveryReady)
      .map((article) => `/article/${article.slug}`),
  );
  staticArticleSearchIndex = index;
  return index;
}

export async function buildSearchDocuments(): Promise<SearchDocument[]> {
  let rawBase: SearchDocument[] = [];
  try {
    rawBase = await platform.search.documents(scope);
  } catch {
    // The core fixture catalog is useful context, but Ask Texas must still be
    // able to answer from protected static authority documents when a lazy
    // editorial module or repository adapter is unavailable in the Worker.
    reportOptionalSearchFailure("core");
  }
  const base = rawBase.filter((document) => document.kind !== "article");

  if (rawBase.some((document) => document.kind === "article")) {
    try {
      const indexableArticleHrefs = await loadStaticArticleSearchIndex();
      for (const document of rawBase) {
        if (document.kind !== "article" || !indexableArticleHrefs.has(document.href)) continue;
        base.push(document);
      }
    } catch {
      // Fail closed for article discovery. If publication-readiness cannot be
      // verified, keep non-article discovery working rather than exposing an
      // unverified article or throwing the entire search/Ask Texas request.
      reportOptionalSearchFailure("publication-ready article");
    }
  }

  const knownHrefs = new Set(base.map((document) => document.href));
  for (const document of staticSearchDocuments) {
    if (knownHrefs.has(document.href)) continue;
    base.push(document);
    knownHrefs.add(document.href);
  }

  try {
    const { buildPrioritySearchDocuments } = await import("./priority-search-documents");
    for (const document of buildPrioritySearchDocuments()) {
      if (knownHrefs.has(document.href)) continue;
      base.push(document);
      knownHrefs.add(document.href);
    }
  } catch {
    reportOptionalSearchFailure("priority");
  }

  try {
    const { buildHuntingSearchDocuments } = await import("./hunting/search");
    for (const document of buildHuntingSearchDocuments()) {
      if (knownHrefs.has(document.href)) continue;
      base.push(document);
      knownHrefs.add(document.href);
    }
  } catch {
    reportOptionalSearchFailure("hunting");
  }

  try {
    const { buildFishingSearchDocuments } = await import("./fishing/search");
    const fishingDocuments = await buildFishingSearchDocuments();
    for (const document of fishingDocuments) {
      if (knownHrefs.has(document.href)) continue;
      base.push(document);
      knownHrefs.add(document.href);
    }
  } catch {
    reportOptionalSearchFailure("fishing");
  }

  try {
    const { buildSportsVenueSearchDocuments } = await import("./sports-venue-search");
    const sportsDocuments = buildSportsVenueSearchDocuments();
    for (const document of sportsDocuments) {
      if (knownHrefs.has(document.href)) continue;
      base.push(document);
      knownHrefs.add(document.href);
    }
  } catch {
    reportOptionalSearchFailure("sports venue");
  }

  try {
    const { getMajorEventGuideDirectory } = await import("./major-event-directory");
    const majorEventGuides = await getMajorEventGuideDirectory();
    for (const event of majorEventGuides) {
      const href = `/event/${event.slug}`;
      if (knownHrefs.has(href)) continue;
      base.push({
        id: `event-guide:${event.slug}`,
        brandId: "texasdefined",
        kind: "event",
        title: event.name,
        summary: `Permanent Texas Defined event guide · ${event.detail}`,
        keywords: [event.name, event.detail, "Texas events", "Texas festival guide"],
        href,
      });
      knownHrefs.add(href);
    }
  } catch {
    reportOptionalSearchFailure("major event");
  }

  try {
    const { buildGamingSearchDocuments } = await import("./gaming-search");
    for (const document of buildGamingSearchDocuments()) {
      if (knownHrefs.has(document.href)) continue;
      base.push(document);
      knownHrefs.add(document.href);
    }
  } catch {
    reportOptionalSearchFailure("gaming");
  }

  try {
    const { buildTexasIndustrySearchDocuments } = await import("./texas-industry-search");
    for (const document of buildTexasIndustrySearchDocuments()) {
      if (knownHrefs.has(document.href)) continue;
      base.push(document);
      knownHrefs.add(document.href);
    }
  } catch {
    reportOptionalSearchFailure("Texas industry");
  }

  try {
    const { buildCityMetroSearchDocuments } = await import("./city-metro-search");
    for (const document of buildCityMetroSearchDocuments()) {
      if (knownHrefs.has(document.href)) continue;
      base.push(document);
      knownHrefs.add(document.href);
    }
  } catch {
    reportOptionalSearchFailure("city and metro");
  }

  try {
    const { buildRvParkSearchDocuments } = await import("./rv-parks");
    const rvParkDocuments = await buildRvParkSearchDocuments();
    for (const document of rvParkDocuments) {
      if (knownHrefs.has(document.href)) continue;
      base.push(document);
      knownHrefs.add(document.href);
    }
  } catch {
    // The global search runtime can also be called from the custom Worker
    // entry used by Ask Texas, where TanStack createServerFn wrappers do not
    // have the route request context they have inside the app router. RV
    // discovery is optional here; never let that boundary crash all search.
    reportOptionalSearchFailure("RV park");
  }

  let foodDocuments: SearchDocument[] = [];
  try {
    const { buildFoodSearchDocuments } = await import("./food-destinations");
    foodDocuments = buildFoodSearchDocuments();
  } catch {
    reportOptionalSearchFailure("food destination");
  }

  let destinations: Destination[];
  try {
    const { listResolvedDestinationSearchCatalog } = await import("./destination-query-runtime");
    destinations = await listResolvedDestinationSearchCatalog();
  } catch {
    reportOptionalSearchFailure("resolved destination");
    return [...new Map([...base, ...foodDocuments].map((document) => [document.href, document])).values()];
  }

  const nonDestinationDocuments = base.filter((document) => document.kind !== "destination");
  const nonDestinationHrefs = new Set(nonDestinationDocuments.map((document) => document.href));
  for (const document of foodDocuments) {
    if (nonDestinationHrefs.has(document.href)) continue;
    nonDestinationDocuments.push(document);
    nonDestinationHrefs.add(document.href);
  }
  try {
    const { paintedChurchSearchDocuments } = await import("./painted-church-search");
    for (const document of paintedChurchSearchDocuments) {
      if (nonDestinationHrefs.has(document.href)) continue;
      const normalizedDocument: SearchDocument = document.id.startsWith("painted-church:")
        ? { ...document, kind: "guide" }
        : document;
      nonDestinationDocuments.push(normalizedDocument);
      nonDestinationHrefs.add(normalizedDocument.href);
    }
  } catch {
    reportOptionalSearchFailure("painted church");
  }

  if (!destinations.length) return nonDestinationDocuments;
  const documents = [
    ...nonDestinationDocuments,
    ...destinations.map(destinationSearchDocument),
  ];
  return [...new Map(documents.map((document) => [document.href, document])).values()];
}
