/**
 * Bounded 4A DI District 11 live SSR acceptance.
 * Exactly two GETs: canonical site and direct Cloudflare Worker.
 * Does not fetch, crawl, republish or scrape any third-party score service.
 */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const districtSource = readFileSync('src/data/high-school-football/football-district11-2026.ts', 'utf8');
const verifiedDate = districtSource.match(/export const DISTRICT_11_VERIFIED_AT = '([0-9]{4}-[0-9]{2}-[0-9]{2})'/)?.[1];
assert.ok(verifiedDate, 'Missing source-checked district review date');

// React SSR can separate dynamic text with an empty hydration marker.
// Strip only empty comments for the exact date phrase; do not relax the date or markup checks.
export const hasVerifiedSourceDate = (html, date) => html.replace(/<!--\s*-->/g, '').includes(`District 11 2026 season results were source-checked ${date}`);

const pathname = '/texas-high-school-football-districts/4a-division-i-district-11';
const origins = [
  'https://texasdefined.com',
  'https://texasdefined-site.freddy-coppola.workers.dev',
];

async function verify(origin) {
  const url = new URL(pathname, origin);
  url.searchParams.set('district11_acceptance', (process.env.GITHUB_SHA || 'manual').slice(0, 12));
  const response = await fetch(url, {
    redirect: 'follow',
    cache: 'no-store',
    signal: AbortSignal.timeout(30_000),
    headers: { accept: 'text/html', 'cache-control': 'no-cache, no-store, max-age=0', pragma: 'no-cache', 'user-agent': 'TexasDefined-District11-Production-Acceptance/1.0' },
  });
  assert.equal(response.status, 200, origin + ' unexpected HTTP ' + response.status);
  assert.notEqual(response.headers.get('cf-mitigated'), 'challenge', origin + ' served a challenge');
  const html = await response.text();
  assert.ok(html.length > 6_000, origin + ' unexpected short document');
  for (const phrase of [
    'District 11-4A Division I Football',
    'District 11 reported finals',
    'District 11 records from reported finals',
    '2026 playoff race: 4 spots, 7 schools',
    'District 11 game-day planning',
    'Four of the seven teams qualify',
    'Bay City',
    'El Campo',
    'Navasota',
    'Needville',
    'Royal',
    'Sealy',
    'West Columbia Columbia',
    'not UIL-certified standings',
    '4a-1-region-iii-district-11',
    'data-football-district-section="coverage"',
    'data-football-district-section="teams"',
    'data-football-district-section="district-11-context"',
    'data-football-district-section="district-11-game-day"',
    'data-football-district-records="source-derived"',
  ]) assert.ok(html.includes(phrase), origin + ' missing ' + phrase);

  assert.ok(hasVerifiedSourceDate(html, verifiedDate), origin + ' missing exact source-reviewed date ' + verifiedDate);

  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1] || '';
  assert.ok(title.includes('District 11-4A Division I Football: 2026 Scores'), origin + ' unexpected SEO title: ' + title);
  const canonicals = [...html.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi)];
  assert.equal(canonicals.length, 1, origin + ' canonical link count');
  assert.ok(canonicals[0][0].includes('https://texasdefined.com' + pathname), origin + ' bad canonical');
  assert.ok(!/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html), origin + ' noindex');
  const cards = [...html.matchAll(/<div\b[^>]*data-football-district-game="2026-[^"]+"[^>]*>/g)];
  const finals = cards.filter(([tag]) => tag.includes('data-status="reported-final"')).length;
  const scheduled = cards.filter(([tag]) => tag.includes('data-status="schedule-only"')).length;
  assert.equal(cards.length, 21, origin + ' expected all 21 league game cards');
  assert.equal(finals, 21, origin + ' all 21 independently sourced district finals must appear');
  assert.equal(scheduled, 0, origin + ' no sourced final may regress to schedule-only');
  assert.equal(finals + scheduled, 21, origin + ' every game must be either a sourced final or an unconfirmed fixture');
  const records = html.match(/data-football-district-records="source-derived"[\s\S]*?<tbody[^>]*>([\s\S]*?)<\/tbody>/i)?.[1];
  assert.ok(records, origin + ' missing standings snapshot');
  assert.equal((records.match(/<tr\b/g) || []).length, 7, origin + ' expected 7 schools');
  const main = html.slice(html.indexOf('data-football-district-hub="v2"'));
  const teamsIndex = main.indexOf('data-football-district-section="teams"');
  const sponsorIndex = main.indexOf('data-football-monetization');
  assert.ok(teamsIndex >= 0 && (sponsorIndex < 0 || teamsIndex < sponsorIndex), origin + ' sponsorship before teams');
  console.log('PASS District 11 exact-content HTTP/SSR check', JSON.stringify({origin, cards: cards.length, finals, scheduled, schools: 7, title, cacheStatus: response.headers.get('cf-cache-status')}));
}
if (process.argv.includes('--self-test')) {
  const phrase = 'District 11 2026 season results were source-checked ';
  assert.ok(hasVerifiedSourceDate(phrase + verifiedDate, verifiedDate));
  assert.ok(hasVerifiedSourceDate(phrase + '<!-- -->' + verifiedDate, verifiedDate));
  assert.ok(!hasVerifiedSourceDate(phrase + '<!-- -->2026-11-19', verifiedDate));
  assert.ok(!hasVerifiedSourceDate(phrase + '<!-- date not rendered -->' + verifiedDate, verifiedDate));
  assert.ok(!hasVerifiedSourceDate(phrase, verifiedDate));
  console.log('PASS strict date assertion, including empty React SSR hydration marker');
} else {
const outcome = await Promise.allSettled(origins.map(verify));
for (const result of outcome) if (result.status === 'rejected') console.error(result.reason);
assert.ok(outcome.every((result) => result.status === 'fulfilled'), 'District 11 live publication acceptance failed');
}
