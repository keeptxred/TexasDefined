import server from "./server";
import { preserveReviewedPublicHtml, serveScopedPublicHtml } from "./lib/scoped-public-html-cache";
import { texasDefinedNewsletterApiResponse } from "./lib/texas-defined-newsletter-api.server";
import { texasDefinedOutcomeAnalyticsResponse } from "./lib/texas-defined-outcome-analytics.server";

const LEGACY_PITMASTERS_SLUG = "live-2026-07-07-texas-pitmasters-to-feature-in-new-food-network-competition-series-v3wglp";
const PITMASTERS_CANONICAL_PATH = "/article/texas-pitmasters-food-network-competition";
const WORKER_VERSION_HEADER = "x-texasdefined-worker-version";

const SEO_CANONICAL_REDIRECTS: Record<string, string> = {
  "/texas-vs/california": "/article/texas-vs-california-differences",
  "/texas-vs/florida": "/article/texas-vs-florida-differences",
  "/article/texas-lake-reservoirs-explained": "/article/texas-lakes-reservoirs-explained",
  [`/article/${LEGACY_PITMASTERS_SLUG}`]: PITMASTERS_CANONICAL_PATH,
  [`/news/${LEGACY_PITMASTERS_SLUG}`]: PITMASTERS_CANONICAL_PATH,
};

type AiAnalyticsPoint = {
  blobs?: string[];
  doubles?: number[];
  indexes?: string[];
};

type AiAnalyticsDataset = {
  writeDataPoint: (input: AiAnalyticsPoint) => void;
};

type WorkerVersionMetadata = {
  id?: string;
};

const AI_DEMAND_TERMS = [
  "rv park", "rv", "campground", "camping", "hotel", "lodging", "wedding venue", "golf course",
  "state park", "park", "lake", "river", "beach", "school district", "school", "district", "isd",
  "property tax", "property", "tax", "homestead exemption", "homestead", "mud district", "mud",
  "pid district", "pid", "farm to market road", "ranch to market road", "frontage road", "road",
  "highway", "traffic", "transportation", "barbecue", "bbq", "kolache", "klobasnek", "event",
  "festival", "fishing", "hunting", "hiking", "moving", "retirement", "insurance", "mortgage",
  "restaurant", "buc ee", "heb", "law", "legal", "legislature", "permit", "license", "weather",
  "forecast", "storm", "hurricane", "tornado", "freeze", "heat", "flood", "water", "reservoir",
  "drought", "aquifer", "health", "hospital", "safety", "trip", "travel", "vacation", "weekend",
  "itinerary", "concert", "rodeo", "fair", "ticket", "home", "housing", "neighborhood", "relocation",
  "food", "culture", "history", "historic", "county", "city", "region", "geography", "population",
  "county seat",
] as const;

function privacySafeDemandTerms(value: string) {
  const normalized = value
    .toLowerCase()
    .replace(/h-e-b/g, "heb")
    .replace(/buc[-’']?ee['’]?s/g, "buc ee")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const padded = ` ${normalized} `;
  const matches = AI_DEMAND_TERMS.filter((term) => padded.includes(` ${term} `));
  return matches.length ? matches.slice(0, 24).join(" ") : "general texas";
}

function privacySafeAiEnvironment(env: unknown): unknown {
  if (typeof env !== "object" || env === null) return env;
  const dataset = Reflect.get(env, "TEXAS_DEFINED_AI_ANALYTICS");
  if (typeof dataset !== "object" || dataset === null) return env;
  const writeDataPoint = Reflect.get(dataset, "writeDataPoint");
  if (typeof writeDataPoint !== "function") return env;

  const wrappedDataset: AiAnalyticsDataset = {
    writeDataPoint(input) {
      const blobs = input.blobs ? [...input.blobs] : undefined;
      if (blobs?.length) blobs[0] = privacySafeDemandTerms(blobs[0] ?? "");
      Reflect.apply(writeDataPoint, dataset, [{ ...input, blobs }]);
    },
  };

  return new Proxy(env as object, {
    get(target, property, receiver) {
      if (property === "TEXAS_DEFINED_AI_ANALYTICS") return wrappedDataset;
      return Reflect.get(target, property, receiver);
    },
  });
}

function withWorkerVersionHeader(response: Response, env: unknown) {
  if (typeof env !== "object" || env === null) return response;
  const metadata = Reflect.get(env, "CF_VERSION_METADATA") as WorkerVersionMetadata | undefined;
  const versionId = typeof metadata?.id === "string" ? metadata.id.trim() : "";
  if (!versionId) return response;

  const headers = new Headers(response.headers);
  headers.set(WORKER_VERSION_HEADER, versionId);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    // Keep CJ provider code and privileged Supabase client off ordinary pages.
    if (new URL(request.url).pathname === "/api/internal/cj-account-sync") {
      const { cjAccountSyncResponse } = await import("./lib/cj-account-sync.server");
      return (await cjAccountSyncResponse(request, env)) ??
        new Response("Not found", { status: 404 });
    }
    if (request.method === "POST" && ["/api/public/network-application", "/api/public/network-checkout", "/api/public/network-billing"].includes(new URL(request.url).pathname)) {
      const limiter = typeof env === "object" && env !== null ? Reflect.get(env, "TEXAS_DEFINED_NETWORK_RATE_LIMITER") : null;
      if (!limiter || typeof limiter !== "object") return new Response("Service temporarily unavailable", { status: 503 });
      const check = Reflect.get(limiter, "limit");
      if (typeof check !== "function") return new Response("Service temporarily unavailable", { status: 503 });
      const rate = await Reflect.apply(check, limiter, [{ key: new URL(request.url).pathname + ":" + (request.headers.get("cf-connecting-ip") || "unknown") }]);
      if (!rate?.success) return new Response("Too many requests", { status: 429 });
    }
    const newsletterApiResponse = await texasDefinedNewsletterApiResponse(request);
    if (newsletterApiResponse) return newsletterApiResponse;

    const outcomeAnalyticsResponse = await texasDefinedOutcomeAnalyticsResponse(request, env);
    if (outcomeAnalyticsResponse) return outcomeAnalyticsResponse;

    // The locator imports geocoding, H-E-B and Supabase registry code.
    // Its handler recognizes only this exact, case-sensitive pathname.
    // Preserve its own method/origin validation and response precedence.
    if (new URL(request.url).pathname === "/api/texas-brand-locator") {
      const { texasBrandLocatorApiResponse } = await import("./lib/texas-brand-locator-api.server");
      const brandLocatorResponse = await texasBrandLocatorApiResponse(request);
      if (brandLocatorResponse) return brandLocatorResponse;
    }

    // Do not initialize the AI search/catalog dependency graph on ordinary
    // public documents. Match the exact normalization used by both handlers;
    // government routing and privacy-safe telemetry retain their precedence.
    const requestPath = new URL(request.url).pathname;
    const aiPath = requestPath.length > 1 ? requestPath.replace(/\/+$/, "") : requestPath;
    if (aiPath === "/ask-texas" || aiPath === "/api/texas-defined-ai") {
      const aiEnv = privacySafeAiEnvironment(env);
      const { texasDefinedGovernmentAiResponse } = await import("./lib/texas-defined-government-ai.server");
      const governmentAiResponse = await texasDefinedGovernmentAiResponse(request, aiEnv);
      if (governmentAiResponse) return governmentAiResponse;

      const { texasDefinedAiResponse } = await import("./lib/texas-defined-ai.server");
      const aiResponse = await texasDefinedAiResponse(request, aiEnv);
      if (aiResponse) return aiResponse;
    }

    if (request.method === "GET" || request.method === "HEAD") {
      const url = new URL(request.url);
      const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "").toLowerCase() : url.pathname;
      const canonicalPath = SEO_CANONICAL_REDIRECTS[path];
      if (canonicalPath) {
        url.protocol = "https:";
        url.hostname = "texasdefined.com";
        url.port = "";
        url.pathname = canonicalPath;
        return Response.redirect(url.toString(), 301);
      }
    }

    const response = withWorkerVersionHeader(await serveScopedPublicHtml(request, env, ctx as {waitUntil?: (promise: Promise<unknown>) => void}, () => server.fetch(request, env, ctx)), env);
    return preserveReviewedPublicHtml(request, response);
  },
};
