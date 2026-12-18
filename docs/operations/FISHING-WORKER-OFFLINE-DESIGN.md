# TexasDefined fishing Worker split — offline proposal

Source baseline: `3f62afc2fab78a135d536abf3a62df8c07a311d0`. No Worker, route, billing, deploy, or production action taken.

## Recommended starting point

Give a second Worker ownership of a **complete small static fishing family** (pilot: species index and every existing species route, not just a few animals) and its own versioned assets. Do not attach the entire fishing namespace yet. Keep existing public URLs on texasdefined.com, with no redirect to workers.dev. Generate complete semantic HTML and retain current real navigation, content, visible sources, finder interactions and policy. Content authoring and version rollbacks for this family then no longer compete in the same main Worker deployment. Keep fishing lakes, comparison, reports, seasons, regulations, calculators, and dynamic data on the existing Worker until each migration is proven; do not claim all fishing publishing is independent after this pilot.

Current findings: Wrangler application `texasdefined-site` runs `src/server-entry.ts`, with version metadata, AI, rate limits, and analytics bindings; no route attachments are declared in checked-in wrangler.jsonc. Vite/TanStack currently emit shared hashed app assets and a common React/SSR module graph. The current release probes both the public hostname and its own workers.dev origin and configures Supabase credentials. The application wraps public HTML caching and serves outcome analytics; the primary sitemap generates/cache-versions output, and the root wires analytics. A copied SSR Worker would need release-consistent assets, global server-function ownership, sitemap coordination and backend bindings. Do not clone the service-role key, attach broad `/fishing*`, or route a second SSR manifest through the first Worker's shared `/assets/*`.

## Route and cost gates

1. Read account plan, worker counts, actual proxied zone route precedence and apex/www Custom Domain/route ownership before authoring an attachment. These facts aren't verified by source. The proposed paths are `/fishing/species`, subtree, and `/_td-fishing-assets/*`: patterns must be proven with query strings and slash variants under actual Cloudflare precedence. Prefer exact/subtree patterns; an exact route may not match query strings, and the published wildcard restrictions may prevent expressing “slash or query but nothing else.” If needed use narrowest supported prefix route only after proving its neighboring URL inventory and a correct legacy-origin fallback. Never assume same-zone fetch to a route target; if the main Worker is a Custom Domain it can be a supported target; otherwise a service binding can reach main without DNS recursion, subject to account policy/plan and a deliberate onboarding release. If there is no reliable exact attachment plus fallback, stop instead of claiming safe cutover.
2. Serve self-contained hashed assets through the fishing Worker only; static asset mode can serve matches without invoking worker code. Preserve CSS, SEO, consent, accessible navigation and functionality; avoid app-global server functions for the first static family. Explicitly test HEAD, redirects, content type, unknown paths, shared asset 404 isolation, and no raw direct-origin indexing. Leave the existing renderer on main as a tested rollback source.
3. Cloudflare Free lists 100,000 Worker invocations/day and 10 ms CPU per invocation; check **account-wide** current use and deployment/package limits before calling this no-cost. Static asset requests are free if only the asset service handles them. Official pricing says service bindings do not add request fees under applicable pricing and combined CPU is billed; the pricing notes mark the cited example Workers Standard only. Do not infer account entitlement or upgrade. Do not use new database/CPU-heavy products; a static family should need no DB or secret. If required, an alternative distinct content-worker behind a schema-versioned service binding, with local baked fallback and no revision-specific asset dependencies, can separate fishing editorial data only (not renderer/sitemap) after verifying entitlement. Prefer no network or dependency calls on every request.
4. Keep one sitemap and robots owner. At pilot freeze keep existing same URLs/policies, and compare dates/eligibility and inbound links; route addition/removal/lastmod still needs a standalone sitemap agreement and must not lie. Preserve canonical host and public GA session continuity; ensure markup reuses consent/single analytics emission, then verify no duplicate events on hard navigation. Isolated cache namespace/content revision, bounded HTML TTL, immutable assets, targeted revalidation only. Main unaffected control verifies tax and other fishing paths.
5. Migration gate: build both pinned versions offline; enumerate concrete route inventory, public/query/control paths, SEO/AEO/links/accessibility/mobile/desktop, CSS/JS load and no wrong assets, equivalent HTTP/canonicals/robots, XML consistency, performance and no DB reads. Separately test both direct probes and canonical apex; update proof so a main direct origin may show rollback copy and no one mistakes that for current public fishing. Freeze tax/fishing overlap during initial one-time cutover only. Separate release protection and changed-path validation; immediate rollback is detach precisely the pilot routes (or repoint the exact route set) then verify both origins, without touching tax. Retain prior assets and renderer. Account eligibility, route pattern semantics for this zone, full asset build, and release approval remain unproved.

Sources: [Routes](https://developers.cloudflare.com/workers/configuration/routing/routes/), [static asset routing](https://developers.cloudflare.com/workers/static-assets/routing/), [service bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/), [pricing](https://developers.cloudflare.com/workers/platform/pricing/).

## Executed fixture

Pure-JavaScript route policy fixture passed 11 exact cases plus document-to-asset resolution in a no-network isolate. It proves intended path semantics only, not Cloudflare's actual route pattern matcher, SSR, production footprint or acceptance.

```js
function owner(path) {
  const pathname = path.split('?')[0];
  if (pathname === '/fishing/species' || pathname.startsWith('/fishing/species/')) return 'fish-page';
  if (pathname.startsWith('/_td-fishing-assets/')) return 'fish-asset';
  return 'site';
}
const fixture = new Map([
  ['/fishing/species', { status: 200, asset: '/_td-fishing-assets/v1/species.css' }],
  ['/fishing/species/bluegill', { status: 200, asset: '/_td-fishing-assets/v1/species.css' }],
  ['/_td-fishing-assets/v1/species.css', { status: 200 }],
]);
function respond(path) {
  const id = owner(path);
  if (id === 'site') return { owner: id };
  return { owner: id, ...(fixture.get(path.split('?')[0]) ?? { status: 404 }) };
}
for (const [path, bucket, status] of [
  ['/fishing/species', 'fish-page', 200],
  ['/fishing/species/bluegill?utm_source=test', 'fish-page', 200],
  ['/fishing/species/unknown', 'fish-page', 404],
  ['/_td-fishing-assets/v1/species.css', 'fish-asset', 200],
  ['/_td-fishing-assets/v2/species.css', 'fish-asset', 404],
  ['/fishing/species-old', 'site', undefined],
  ['/fishing/lakes', 'site', undefined],
  ['/tax/property', 'site', undefined],
  ['/sitemap.xml', 'site', undefined],
  ['/robots.txt', 'site', undefined],
  ['/assets/main.js', 'site', undefined],
]) {
  const got = respond(path);
  if (got.owner !== bucket || got.status !== status) throw Error(path);
}
const href = respond('/fishing/species/bluegill').asset;
if (respond(href).status !== 200) throw Error('fixture document links an absent asset');
```
