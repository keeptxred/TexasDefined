import type { Article, ArticleBlock, CategorySlug, TexasRegion } from "./types";
import { DEFAULT_EDITORIAL_DESK_ID } from "./editorial-desks";
import { applyReviewedBowieRemoteCorrection, BOWIE_REVIEWED_AT } from "./bowie-remote-editorial-correction";
import { applyReviewedAudieRemoteCorrection } from "./audie-murphy-remote-editorial-correction.ts";
import { applyReviewedSeguinRemoteCorrection } from "./seguin-remote-editorial-correction";

const supabaseUrl = String(import.meta.env.VITE_TEXASDEFINED_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL || "").replace(/\/$/, "");
const supabaseKey = String(import.meta.env.VITE_TEXASDEFINED_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "");
const ARTICLE_SELECT = "id,slug,title,dek,category,region,hero_url,hero_alt,hero_credit,author_id,published_at,tags,body_json,related_collections,related_destinations,source_name,source_url,updated_at";
const SITEMAP_PAGE_SIZE = 200;
const SITEMAP_MAX_ROWS = 10_000;
const ROUTE_REMOTE_TIMEOUT_MS = 2500;
const SITEMAP_REMOTE_TIMEOUT_MS = 8000;
type RemoteRow = Record<string, unknown>;

const REMOTE_INTERNAL_LINK_CANONICALS: Readonly<Record<string, string>> = {
  "/article/texas-chili-beans-history": "/texas-chili-con-carne-history",
  "/article/texas-bluebonnet-photo-etiquette-safety": "/article/bluebonnet-photo-etiquette-and-best-practices",
  "/article/texas-toll-roads-tags-fees-guide": "/texas-toll-tags",
};

type RemoteArticleKind = "all" | "evergreen" | "news";

async function loadRemoteEvergreenInternalLinks() {
  return (await import("./remote-evergreen-internal-links")).remoteEvergreenInternalLinks;
}

type RemoteEvergreenInternalLinks = Awaited<ReturnType<typeof loadRemoteEvergreenInternalLinks>>;
type RemoteInternalLink = NonNullable<Article["internalLinks"]>[number];

function canonicalRemoteInternalLink(link: RemoteInternalLink): RemoteInternalLink {
  const href = REMOTE_INTERNAL_LINK_CANONICALS[link.href] ?? link.href;
  return href === link.href ? link : { ...link, href };
}

const VALID_CATEGORIES = new Set<CategorySlug>([
  "lakes-rivers","major-springs","state-parks","national-parks","caverns","beaches-coast",
  "historic-sites","road-trips","small-towns","food-bbq","outdoors","sports","events",
  "texas-history","moving-to-texas","home-garden","real-estate","guides",
]);
const VALID_REGIONS = new Set<TexasRegion>([
  "hill-country","gulf-coast","big-bend","panhandle","piney-woods","prairies-lakes","south-texas",
]);

function text(value: unknown): string { return typeof value === "string" ? value.trim() : ""; }
function strings(value: unknown): string[] { return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && Boolean(v.trim())) : []; }
function category(value: unknown): CategorySlug {
  const candidate = text(value) as CategorySlug;
  return VALID_CATEGORIES.has(candidate) ? candidate : "guides";
}
function region(value: unknown): TexasRegion | undefined {
  const candidate = text(value) as TexasRegion;
  return VALID_REGIONS.has(candidate) ? candidate : undefined;
}
function body(value: unknown): ArticleBlock[] {
  if (!Array.isArray(value)) return [];
  return value.filter((block): block is ArticleBlock => {
    if (!block || typeof block !== "object") return false;
    const type = (block as { type?: unknown }).type;
    if (type === "list") return Array.isArray((block as { items?: unknown }).items);
    if (["paragraph","heading","quote"].includes(String(type))) return typeof (block as { text?: unknown }).text === "string";
    if (type === "image") {
      const image = (block as { image?: unknown }).image;
      if (!image || typeof image !== "object") return false;
      const candidate = image as { src?: unknown; alt?: unknown; width?: unknown; height?: unknown; credit?: unknown };
      const caption = (block as { caption?: unknown }).caption;
      return typeof candidate.src === "string"
        && typeof candidate.alt === "string"
        && typeof candidate.width === "number"
        && Number.isFinite(candidate.width)
        && candidate.width > 0
        && typeof candidate.height === "number"
        && Number.isFinite(candidate.height)
        && candidate.height > 0
        && (candidate.credit === undefined || typeof candidate.credit === "string")
        && (caption === undefined || typeof caption === "string");
    }
    if (type === "shop") return typeof (block as { collectionSlug?: unknown }).collectionSlug === "string";
    return false;
  });
}

function mapRow(row: RemoteRow, evergreenInternalLinks: RemoteEvergreenInternalLinks): Article | null {
  const slug = text(row.slug);
  const title = text(row.title);
  const heroUrl = text(row.hero_url);
  const originalBlocks = body(row.body_json);
  const seguinBlocks = applyReviewedSeguinRemoteCorrection(slug, originalBlocks);
  const blocks = applyReviewedBowieRemoteCorrection(slug, seguinBlocks);
  const reviewedBowie = blocks !== seguinBlocks;
  const storedUpdatedAt = text(row.updated_at);
  const updatedAt = reviewedBowie && (!storedUpdatedAt || storedUpdatedAt.slice(0,10) < BOWIE_REVIEWED_AT) ? BOWIE_REVIEWED_AT : storedUpdatedAt;
  if (!slug || !title || !heroUrl || blocks.length === 0) return null;
  const mappedRegion = region(row.region);
  const internalLinks = evergreenInternalLinks[slug]?.map(canonicalRemoteInternalLink);
  return applyReviewedAudieRemoteCorrection({
    id: `remote-${String(row.id || slug)}`,
    brandId: "texasdefined",
    slug,
    title,
    dek: text(row.dek),
    category: category(row.category),
    ...(mappedRegion ? { region: mappedRegion } : {}),
    hero: { src: heroUrl, alt: text(row.hero_alt) || title, width: 1600, height: 900, credit: text(row.hero_credit) || undefined },
    authorId: text(row.author_id) || DEFAULT_EDITORIAL_DESK_ID,
    publishedAt: text(row.published_at) || new Date().toISOString(),
    ...(updatedAt ? { updatedAt } : {}),
    readingMinutes: Math.max(1, Math.ceil(JSON.stringify(blocks).split(/\s+/).length / 220)),
    tags: strings(row.tags),
    body: blocks,
    relatedCollections: strings(row.related_collections),
    relatedDestinations: strings(row.related_destinations),
    ...(internalLinks ? { internalLinks: [...internalLinks] } : {}),
    sourceName: text(row.source_name) || undefined,
    sourceUrl: text(row.source_url) || undefined,
  });
}

async function requestRows(params: URLSearchParams, timeoutMs = ROUTE_REMOTE_TIMEOUT_MS): Promise<RemoteRow[]> {
  if (!supabaseUrl || !supabaseKey) return [];
  const url = `${supabaseUrl}/rest/v1/texasdefined_articles?${params}`;
  const requestHeaders = { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` };

  if (import.meta.env.SSR) {
    const { fetchCachedRemoteJsonRows } = await import("./remote-read-cache.server");
    return fetchCachedRemoteJsonRows({
      cacheKey: "texasdefined_articles",
      url,
      headers: requestHeaders,
      timeoutMs,
      errorLabel: "TexasDefined remote article read",
    });
  }

  const response = await fetch(url, {
    headers: requestHeaders,
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw Error(String(response.status));
  const value = await response.json();
  return Array.isArray(value) ? value : [];
}

function mapRows(rows: RemoteRow[], evergreenInternalLinks: RemoteEvergreenInternalLinks): Article[] {
  return rows.map((row) => mapRow(row, evergreenInternalLinks)).filter((row): row is Article => Boolean(row));
}

async function request(params: URLSearchParams): Promise<Article[]> {
  const [rows, evergreenInternalLinks] = await Promise.all([requestRows(params), loadRemoteEvergreenInternalLinks()]);
  return mapRows(rows, evergreenInternalLinks);
}

// A cold, full 200-row article payload can time out during sitemap generation.
// On that specific transport failure, retry the exact page as two bounded
// 100-row reads. Preserve all rows and the existing strict article-readiness
// checks; if either half fails, the sitemap still returns a retryable 503.
async function requestSitemapPageRows(pageParams: URLSearchParams): Promise<RemoteRow[]> {
  try {
    return await requestRows(pageParams, SITEMAP_REMOTE_TIMEOUT_MS);
  } catch (error) {
    const isTimeout = error instanceof Error
      && (error.name === "TimeoutError" || /(?:timed? out|aborted due to timeout)/i.test(error.message));
    if (!isTimeout) throw error;

    const offset = Number(pageParams.get("offset"));
    if (!Number.isSafeInteger(offset) || offset < 0) throw error;
    const half = SITEMAP_PAGE_SIZE / 2;
    const firstParams = new URLSearchParams(pageParams);
    firstParams.set("limit", String(half));
    const secondParams = new URLSearchParams(firstParams);
    secondParams.set("offset", String(offset + half));
    const [firstRows, secondRows] = await Promise.all([
      requestRows(firstParams, SITEMAP_REMOTE_TIMEOUT_MS),
      requestRows(secondParams, SITEMAP_REMOTE_TIMEOUT_MS),
    ]);
    if (firstRows.length < half && secondRows.length > 0) {
      throw new Error("Sitemap split-page inventory is inconsistent; refusing incomplete XML");
    }
    return [...firstRows, ...secondRows];
  }
}

async function requestAllForSitemap(params: URLSearchParams): Promise<Article[]> {
  const articles: Article[] = [];
  const evergreenInternalLinks = await loadRemoteEvergreenInternalLinks();
  for (let offset = 0; offset < SITEMAP_MAX_ROWS; offset += SITEMAP_PAGE_SIZE) {
    const pageParams = new URLSearchParams(params);
    pageParams.set("limit", String(SITEMAP_PAGE_SIZE));
    pageParams.set("offset", String(offset));
    const rows = await requestSitemapPageRows(pageParams);
    articles.push(...mapRows(rows, evergreenInternalLinks));
    if (rows.length < SITEMAP_PAGE_SIZE) return articles;
  }
  throw new Error(`TexasDefined sitemap article inventory exceeded guarded ${SITEMAP_MAX_ROWS}-row limit`);
}

function publishedParams(options: { category?: string; limit?: number } = {}, kind: RemoteArticleKind = "all") {
  const params = new URLSearchParams({ select: ARTICLE_SELECT, status: "eq.published", order: "published_at.desc", limit: String(Math.max(1, Math.min(options.limit ?? 100, 200))) });
  if (options.category) params.set("category", `eq.${options.category}`);
  if (kind === "evergreen") params.set("source_feed_id", "is.null");
  if (kind === "news") params.set("source_feed_id", "not.is.null");
  return params;
}

function publishedSlugParams(slug: string, kind: RemoteArticleKind = "all") {
  const params = new URLSearchParams({ select: ARTICLE_SELECT, status: "eq.published", slug: `eq.${slug}`, limit: "1" });
  if (kind === "evergreen") params.set("source_feed_id", "is.null");
  if (kind === "news") params.set("source_feed_id", "not.is.null");
  return params;
}

export async function fetchPublishedTexasDefinedArticles(options: { category?: string; limit?: number } = {}): Promise<Article[]> { return request(publishedParams(options)); }
export async function fetchPublishedTexasDefinedArticle(slug: string): Promise<Article | null> { return (await request(publishedSlugParams(slug)))[0] ?? null; }
export async function fetchPublishedTexasDefinedEvergreenArticles(options: { category?: string; limit?: number } = {}): Promise<Article[]> { return request(publishedParams(options, "evergreen")); }
export async function fetchPublishedTexasDefinedEvergreenArticle(slug: string): Promise<Article | null> { return (await request(publishedSlugParams(slug, "evergreen")))[0] ?? null; }
export async function fetchPublishedTexasDefinedNewsArticles(options: { category?: string; limit?: number } = {}): Promise<Article[]> { return request(publishedParams(options, "news")); }
export async function fetchPublishedTexasDefinedNewsArticle(slug: string): Promise<Article | null> { return (await request(publishedSlugParams(slug, "news")))[0] ?? null; }
export async function fetchPublishedTexasDefinedEvergreenArticlesForSitemap(): Promise<Article[]> { return requestAllForSitemap(publishedParams({}, "evergreen")); }
export async function fetchPublishedTexasDefinedNewsArticlesForSitemap(): Promise<Article[]> { return requestAllForSitemap(publishedParams({}, "news")); }
