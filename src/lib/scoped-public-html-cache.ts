// Only the reviewed public documents are eligible. Never reuse HTML across
// Worker deployments: the response contains build-specific module hashes.
const ttlByPath = new Map([
  ["/destination/palestine", 120],
  ["/county/anderson", 120],
  ["/article/texas-state-railroad-rusk-palestine-history-guide", 120],
  ["/events", 30],
]);
// Separate from the origin-compression scope: Austin caching MUST NOT alter
// Cloudflare's HTML transformation / JavaScript Detections security behavior.
const austinTtlByPath = new Map([
  ["/destination/mount-bonnell", 120],
  ["/destination/congress-avenue-bridge-bats", 120],
  ["/destination/texas-governors-mansion", 120],
  ["/destination/historic-driskill-hotel", 120],
]);
const hosts = new Set(["texasdefined.com", "texasdefined-site.freddy-coppola.workers.dev"]);
const CACHE_VERSION = "x-td-internal-html-cache-version";
const CACHE_STATE = "x-texasdefined-html-cache";
const texasDay = new Intl.DateTimeFormat("en-CA", {timeZone:"America/Chicago", year:"numeric", month:"2-digit", day:"2-digit"});

type Context = { waitUntil?: (promise: Promise<unknown>) => void };
type CacheStorageWithDefault = CacheStorage & { default?: Cache };

function exactReviewedDocument(request: Request, paths = ttlByPath) {
  const url = new URL(request.url);
  return request.method === "GET" && url.protocol === "https:" && hosts.has(url.hostname) &&
    !url.port && !url.search && paths.has(url.pathname);
}

// The edge normalizes Accept-Encoding before invoking a Worker. Prefer the
// original visitor capabilities when Cloudflare supplies them. Explicit q=0
// must not be mistaken for support; requests without a known supported
// encoding retain ordinary edge delivery.
export function reviewedDocumentEncoding(request: Request): "br" | "gzip" | null {
  const original = (request as Request & {cf?: {clientAcceptEncoding?: unknown}}).cf?.clientAcceptEncoding;
  const value = typeof original === "string" ? original : request.headers.get("accept-encoding") ?? "";
  const qualities = new Map<string, number>();
  for (const item of value.split(",")) {
    const [coding, ...parameters] = item.trim().toLowerCase().split(";");
    const name = coding.trim();
    if (name !== "br" && name !== "gzip") continue;
    let q = 1;
    if (parameters.length) {
      const match = parameters.length === 1 && parameters[0].trim().match(/^q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/);
      q = match ? Number(match[1]) : 0;
    }
    qualities.set(name, Math.min(qualities.get(name) ?? 1, q));
  }
  const br = qualities.get("br") ?? 0;
  const gzip = qualities.get("gzip") ?? 0;
  return br > 0 && br >= gzip ? "br" : gzip > 0 ? "gzip" : null;
}

// Serve the reviewed HTML as an origin-compressed representation, without
// downstream HTML rewriting. Cloudflare documents that no-transform disables
// JavaScript Detections injection. This is deliberately limited to the public
// documents, not a change to zone security, WAF rules or any other routes.
// In workerd a Response with Content-Encoding and the default automatic
// encodeBody streams the unencoded body through that encoder exactly once.
// Keep this outside the internal HTML cache: it stores unencoded HTML and
// must never mix client-specific content encodings.
export function preserveReviewedPublicHtml(request: Request, response: Response) {
  if (!exactReviewedDocument(request) || response.status !== 200 || !response.body ||
      !/^text\/html(?:\s*;|$)/i.test(response.headers.get("content-type") ?? "")) return response;
  const requestHeaders = request.headers;
  if (["authorization","cookie","range","if-match","if-none-match","if-modified-since","if-unmodified-since","if-range"].some(h => requestHeaders.has(h))) return response;
  const accept = requestHeaders.get("accept");
  if (accept && !/(?:text\/html|\*\/\*)/i.test(accept)) return response;
  const h = new Headers(response.headers);
  if (["set-cookie","content-encoding","content-range","etag","content-disposition","content-md5","digest","content-digest","repr-digest"].some(name => h.has(name)) ||
      ["cache-control","cdn-cache-control","cloudflare-cdn-cache-control"].some(name => /(?:^|,)\s*private(?:\s*[=,]|$)/i.test(h.get(name) ?? "")) ||
      (h.get("vary") ?? "").split(",").some(v => v.trim() && v.trim().toLowerCase() !== "accept-encoding")) return response;
  const encoding = reviewedDocumentEncoding(request);
  if (!encoding) return response;
  const policy = h.get("cache-control") ?? "no-store, max-age=0";
  if (!/(?:^|,)\s*no-transform(?:\s*,|$)/i.test(policy)) h.set("Cache-Control", policy + ", no-transform");
  h.set("Content-Encoding", encoding);
  h.set("Vary", "Accept-Encoding");
  h.delete("Content-Length"); // previous length describes the unencoded body
  return new Response(response.body, {status:response.status,statusText:response.statusText,headers:h});
}

function versionedPublicHtmlCacheKey(request: Request, version: string, now: Date, paths: Map<string, number>) {
  const url = new URL(request.url);
  const ttl = paths.get(url.pathname);
  if (!exactReviewedDocument(request, paths) || !ttl || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(version)) return null;
  // Never cache authenticated, cookie-bearing, conditional, range, or explicit
  // refresh requests. Query strings (including calendar filters) bypass cache.
  const h = request.headers;
  if (["authorization","cookie","range","if-match","if-none-match","if-modified-since","if-unmodified-since","if-range"].some(name=>h.has(name)) ||
      /(?:no-cache|no-store|max-age\s*=\s*0)/i.test(h.get("cache-control") ?? "") ||
      /no-cache/i.test(h.get("pragma") ?? "")) return null;
  const accept = h.get("accept");
  if (accept && !/(?:text\/html|\*\/\*)/i.test(accept)) return null;
  // Exact same origin/path; the internal version and (for events) Texas date
  // prevent stale hashed imports or a previous day's calendar even at midnight.
  url.searchParams.set("__td_html_release", version);
  if (url.pathname === "/events") url.searchParams.set("__td_html_day", texasDay.format(now));
  return {key:new Request(url.toString()),ttl};
}

export function scopedPublicHtmlCacheKey(request: Request, version: string, now = new Date()) {
  return versionedPublicHtmlCacheKey(request, version, now, ttlByPath);
}

export function austinPublicHtmlCacheKey(request: Request, version: string) {
  // Do not reuse public SSR for alternate authentication or representation contexts.
  if (["proxy-authorization","cf-access-jwt-assertion","x-auth-token","origin","x-http-method-override"].some(name => request.headers.has(name))) return null;
  return versionedPublicHtmlCacheKey(request, version, new Date(), austinTtlByPath);
}

export function isCacheableScopedPublicHtml(response: Response) {
  if (response.status !== 200 || !/text\/html/i.test(response.headers.get("content-type") ?? "") ||
      response.headers.has("set-cookie") || response.headers.has("content-range")) return false;
  if (["cache-control","cdn-cache-control","cloudflare-cdn-cache-control"].some(name =>
    /(?:private|no-store|no-cache|max-age\s*=\s*0)/i.test(response.headers.get(name) ?? ""))) return false;
  return (response.headers.get("vary") ?? "").split(",").every(v=>!v.trim()||v.trim().toLowerCase()==="accept-encoding");
}

function publicResponse(response: Response, state: "HIT" | "MISS") {
  const h = new Headers(response.headers);
  h.delete(CACHE_VERSION);
  h.set(CACHE_STATE,state);
  // Cache is internal only. Browser/CDN must not retain unversioned HTML
  // containing old asset hashes when the Worker is replaced.
  h.set("Cache-Control","no-store, max-age=0");
  h.set("CDN-Cache-Control","no-store");
  h.set("Cloudflare-CDN-Cache-Control","no-store");
  h.delete("age");
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers:h});
}

async function serveVersionedPublicHtml(
  request: Request,
  env: unknown,
  ctx: Context | undefined,
  render: () => Promise<Response> | Response,
  cache: Cache | undefined,
  keyFor: (request: Request, version: string) => {key: Request; ttl: number} | null,
  eligible: (response: Response) => boolean,
) {
  const version = typeof env==="object" && env!==null ? Reflect.get(env,"CF_VERSION_METADATA")?.id : undefined;
  const candidate = typeof version==="string" ? keyFor(request,version) : null;
  if (!candidate || !cache || typeof ctx?.waitUntil!=="function") return render();
  const {key,ttl}=candidate;
  try {
    const hit = await cache.match(key);
    if (hit && hit.headers.get(CACHE_VERSION)===version && eligible(hit)) return publicResponse(hit,"HIT");
  } catch { /* cache infrastructure must not block normal rendering */ }
  const response=await render();
  if (!eligible(response)) return response;
  const headers=new Headers(response.headers);
  headers.set(CACHE_VERSION,version);
  headers.set("Cache-Control",`public, max-age=${ttl}`);
  headers.delete("cdn-cache-control");
  headers.delete("cloudflare-cdn-cache-control");
  headers.delete("age");
  const stored=new Response(response.clone().body,{status:200,headers});
  try {ctx.waitUntil(cache.put(key,stored).catch(()=>undefined));} catch { /* ordinary render remains available */ }
  return publicResponse(response,"MISS");
}

export function serveScopedPublicHtml(
  request: Request,
  env: unknown,
  ctx: Context | undefined,
  render: () => Promise<Response> | Response,
  cache = (globalThis.caches as CacheStorageWithDefault | undefined)?.default,
) {
  return serveVersionedPublicHtml(request, env, ctx, render, cache, scopedPublicHtmlCacheKey, isCacheableScopedPublicHtml);
}

export function serveAustinPublicHtml(
  request: Request,
  env: unknown,
  ctx: Context | undefined,
  render: () => Promise<Response> | Response,
  cache = (globalThis.caches as CacheStorageWithDefault | undefined)?.default,
) {
  // Cache only the original SSR response before the public no-store policy.
  // Never store already encoded, private, cookie-setting or varying HTML.
  return serveVersionedPublicHtml(request, env, ctx, render, cache, austinPublicHtmlCacheKey,
    response => isCacheableScopedPublicHtml(response) && !!response.body &&
      /^text\/html(?:\s*;|$)/i.test(response.headers.get("content-type") ?? "") &&
      !["content-encoding","content-disposition","www-authenticate","proxy-authenticate"].some(name => response.headers.has(name)) &&
      !/nonce-/i.test(response.headers.get("content-security-policy") ?? ""));
}
