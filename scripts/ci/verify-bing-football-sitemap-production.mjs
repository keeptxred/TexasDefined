import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {currentStagedSchoolSlug,expectedBingFootballLocations,assertBingFootballLocations} from './football-google-eligibility-policy.mjs';
const stagedPath='/texas-high-school-football-teams/'+currentStagedSchoolSlug();
import manifest from '../../src/data/high-school-football/google-index-eligibility.generated.json' with { type: 'json' };

// One bounded acceptance check, no browser cohorts and no sitewide crawl.
const origin = 'https://texasdefined.com';
const sitemapPath = '/sitemap-bing-football.xml';
const heldSlugs = ['mesquite-ptaa','pathway-academy','priddy','san-antonio-legacy','san-perlita'];
const heldPaths = heldSlugs.map(slug=>'/texas-high-school-football-teams/'+slug);
const registry = JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json', import.meta.url), 'utf8'));
assert.equal(registry.schoolRecords.length, 1292, 'Historic football registry size changed');
assert.equal(new Set(registry.schoolRecords.map((row) => row.slug)).size, 1292, 'Historic football registry must contain unique slugs');
const held = registry.schoolRecords.filter(row=>heldSlugs.includes(row.slug));
assert.equal(held.length,5,'All exact removed status holds must remain unique');
for(const slug of heldSlugs){const row=held.find(x=>x.slug===slug);assert.equal(row?.status,'NOT_REVIEWED');assert(!manifest.teamIndexableSlugs.includes(slug));}
const districts = new Set(registry.schoolRecords.filter((row) => row.association === 'UIL').map((row) =>
  [row.classification.toLowerCase(), row.division === 1 ? 'division-i' : row.division === 2 ? 'division-ii' : null,
    'district', String(row.district)].filter(Boolean).join('-')));
assert.equal(districts.size, 192, 'Historic UIL district inventory size changed');
const expectedCount = (1292 - manifest.teamIndexableSlugs.length) +
  (192 - manifest.districtIndexableSlugs.length) - held.length;
const expectedUrls = [
  ...registry.schoolRecords.filter((row) => !heldSlugs.includes(row.slug) && !manifest.teamIndexableSlugs.includes(row.slug))
    .map((row) => origin + '/texas-high-school-football-teams/' + row.slug),
  ...[...districts].filter((slug) => !manifest.districtIndexableSlugs.includes(slug))
    .map((slug) => origin + '/texas-high-school-football-districts/' + slug),
].sort();
assert.equal(expectedUrls.length, expectedCount, 'Historic registry and eligibility manifest must reconcile');
const headers = {
  'user-agent': 'TexasDefined-Bing-Football-Discovery-Verification/1.0',
  'cache-control': 'no-cache',
};
const get = async (path, method = 'GET') => fetch(origin + path, {
  method,
  headers,
  redirect: 'manual',
  signal: AbortSignal.timeout(15_000),
});

const response = await get(sitemapPath);
assert.equal(response.status, 200, 'Bing supplemental football XML must be HTTP 200');
assert.match(response.headers.get('content-type') ?? '', /(?:application|text)\/xml/i);
const workerVersion = response.headers.get('x-texasdefined-worker-version') ?? 'unreported';
const xml = await response.text();
assert.match(xml, /<urlset\s+xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
assert.equal(urls.length, expectedCount, 'Bing supplemental feed must cover every currently staged football detail URL');
assert.equal(new Set(urls).size, urls.length, 'Bing supplemental feed must have unique URLs');
assert(urls.every((url) =>
  /^https:\/\/texasdefined\.com\/texas-high-school-football-(?:teams|districts)\/[a-z0-9-]+$/.test(url)
), 'Bing feed must contain only canonical football detail URLs');
for(const heldPath of heldPaths) assert(!urls.includes(origin+heldPath),'Removed status hold must be absent from Bing feed');
assert.deepEqual(assertBingFootballLocations(xml,expectedBingFootballLocations(registry,manifest)),urls);
assert.deepEqual([...urls].sort(), expectedUrls, 'Bing feed must match the exact staged index-eligibility cohort');
assert(urls.includes(origin + stagedPath),
  'Known staged football page is missing from Bing supplemental feed');
assert(!urls.includes(origin + '/texas-high-school-football-teams/jarrell'),
  'Protected Google-indexable team must not appear in supplemental feed');
assert(!urls.includes(origin + '/texas-high-school-football-districts/6a-district-7'),
  'Protected Google-indexable district must not appear in supplemental feed');

const head = await get(sitemapPath, 'HEAD');
assert.equal(head.status, 200, 'HEAD must return supplemental XML headers');
assert.match(head.headers.get('content-type') ?? '', /(?:application|text)\/xml/i);
await head.body?.cancel();

const robots = await get('/robots.txt');
assert.equal(robots.status, 200, 'robots.txt must remain available');
const robotsText = await robots.text();
assert.match(robotsText, /User-agent:\s*Bingbot[\s\S]*?Allow:\s*\//i);
assert(!robotsText.includes(sitemapPath), 'Bing-only supplemental must not be globally advertised in robots.txt');
assert(!/Disallow:\s*\/texas-high-school-football/i.test(robotsText));

const index = await get('/sitemap-index.xml');
assert.equal(index.status, 200);
assert(!(await index.text()).includes(sitemapPath),
  'Bing-only supplemental must not be advertised in the Google/main sitemap index');

const primary = await get('/sitemap.xml');
assert.equal(primary.status, 200);
const primaryXml = await primary.text();
for(const heldPath of heldPaths) assert(!primaryXml.includes(origin+heldPath),'Removed status hold must be absent from Google sitemap');
assert(!primaryXml.includes(origin + stagedPath),
  'Google sitemap must continue excluding staged football pages');
assert(primaryXml.includes(origin + '/texas-high-school-football-teams/jarrell'),
  'Google sitemap must retain protected football pages');

const sample = await get(stagedPath);
assert.equal(sample.status, 200);
const html = await sample.text();
assert.match(html, /name=["']googlebot["'][^>]*content=["']noindex, follow["']/i,
  'Staged page must still tell Googlebot to noindex');
assert(!/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*\bnoindex/i.test(html),
  'Generic robots noindex must not be added to Bing-visible pages');
assert(!/\bnoindex\b/i.test(sample.headers.get('x-robots-tag') ?? ''),
  'Bing-visible football HTML must not receive generic X-Robots-Tag noindex');
console.log(`PASS: Bing supplemental XML ${urls.length}/${expectedCount} staged URLs, protected Google sitemap, Bing public HTML, worker=${workerVersion}`);
