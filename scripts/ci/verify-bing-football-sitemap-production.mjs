import assert from 'node:assert/strict';
import {currentStagedSchoolSlug,expectedBingFootballLocations,assertBingFootballLocations} from './football-google-eligibility-policy.mjs';
const stagedPath='/texas-high-school-football-teams/'+currentStagedSchoolSlug();
import manifest from '../../src/data/high-school-football/google-index-eligibility.generated.json' with { type: 'json' };
import registry from '../../docs/football-authority/REGISTRY.json' with { type: 'json' };

// One bounded acceptance check, no browser cohorts and no sitewide crawl.
const origin = 'https://texasdefined.com';
const sitemapPath = '/sitemap-bing-football.xml';
const expected = expectedBingFootballLocations(registry,manifest);
const expectedCount = expected.locations.length;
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
const urls = assertBingFootballLocations(xml,expected);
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
