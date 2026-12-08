// Only the reviewed public documents are eligible. Never reuse HTML across
// Worker deployments: the response contains build-specific module hashes.
const ttlByPath = new Map([
  ["/destination/palestine", 120],
  ["/county/anderson", 120],
  ["/article/texas-state-railroad-rusk-palestine-history-guide", 120],
  ["/events", 30],
]);
const hosts = new Set(["texasdefined.com", "texasdefined-site.freddy-coppola.workers.dev"]);
const CACHE_VERSION = "x-td-internal-html-cache-version";
const CACHE_STATE = "x-texasdefined-html-cache";
const texasDay = new Intl.DateTimeFormat("en-CA", {timeZone:"America/Chicago", year:"numeric", month:"2-digit", day:"2-digit"});

type Context = { waitUntil?: (promise: Promise<unknown>) => void };
type CacheStorageWithDefault = CacheStorage & { default?: Cache };

export function scopedPublicHtmlCacheKey(request: Request, version: string, now = new Date()) {
  const url = new URL(request.url);
  const ttl = ttlByPath.get(url.pathname);
  if (request.method !== "GET" || url.protocol !== "https:" || !hosts.has(url.hostname) || url.port ||
      url.search || !ttl || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(version)) return null;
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

export async function serveScopedPublicHtml(
  request: Request,
  env: unknown,
  ctx: Context | undefined,
  render: () => Promise<Response> | Response,
  cache = (globalThis.caches as CacheStorageWithDefault | undefined)?.default,
) {
  const version = typeof env==="object" && env!==null ? Reflect.get(env,"CF_VERSION_METADATA")?.id : undefined;
  const candidate = typeof version==="string" ? scopedPublicHtmlCacheKey(request,version) : null;
  if (!candidate || !cache || typeof ctx?.waitUntil!=="function") return render();
  const {key,ttl}=candidate;
  try {
    const hit = await cache.match(key);
    if (hit && hit.headers.get(CACHE_VERSION)===version && isCacheableScopedPublicHtml(hit)) return publicResponse(hit,"HIT");
  } catch { /* cache infrastructure must not block normal rendering */ }
  const response=await render();
  if (!isCacheableScopedPublicHtml(response)) return response;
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
