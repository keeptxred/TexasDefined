// Prevent HTML from outliving the JS/CSS module hashes it references.
// Applies to bounded public SSR sections where verified Googlebot requested
// stale main/Container/lazy-route bundles or source-reviewed attraction links. No UA sniffing, no index directive,
// no changes to hashed asset caching, APIs, redirects or error responses.
// Nine exactly scoped editorial source/inbound pages once survived a Worker
// replacement as outdated HTML. Keep their HTML revalidated against the
// active module hashes without changing unrelated sections or static assets.
const reviewedAttractionAuthorityHtmlPaths = new Set([
  "/destination/south-congress-avenue-austin",
  "/destination/log-cabin-village-fort-worth",
  "/destination/el-paso-scenic-drive",
  "/explore/near/fort-worth",
  "/explore/near/el-paso",
  "/city/el-paso",
  "/county/el-paso",
  "/destination/san-antonio-historic-market-square",
  "/destination/dallas-arts-district",
  "/destination/houston-market-square-park",
  "/explore/near/san-antonio",
  "/explore/near/dallas",
  "/explore/near/houston",
  "/city/dallas",
  "/county/dallas",
  "/destination/san-antonio-japanese-tea-garden",
  "/destination/fort-worth-water-gardens",
  "/destination/houston-botanic-garden",
  "/destination/mount-bonnell",
  "/destination/congress-avenue-bridge-bats",
  "/destination/texas-governors-mansion",
  "/destination/historic-driskill-hotel",
  "/explore/near/austin",
  "/city/austin",
  "/county/travis",
  "/city/san-antonio",
  "/city/fort-worth",
  "/city/houston",
  "/county/bexar",
  "/county/tarrant",
  "/county/harris"
]);

export function applyHashedModuleDocumentCachePolicy(request: Request, response: Response): Response {
  if (request.method !== "GET" && request.method !== "HEAD") return response;
  if (response.status !== 200) return response;
  if (!(response.headers.get("content-type") || "").toLowerCase().includes("text/html")) return response;
  const path = new URL(request.url).pathname;
  if (!(path.startsWith("/property-tax/") ||
        path.startsWith("/texas-high-school-football-teams/") ||
        reviewedAttractionAuthorityHtmlPaths.has(path))) {
    return response;
  }
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-store, max-age=0");
  headers.set("CDN-Cache-Control", "no-store");
  headers.set("Cloudflare-CDN-Cache-Control", "no-store");
  headers.delete("age");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
