import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import manifest from '../../src/data/high-school-football/google-index-eligibility.generated.json' with { type: 'json' };

const read = (path) => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const server = read('src/server.ts');
const vite = read('vite.config.ts');
const football = read('src/data/high-school-football/football-sitemap.server.ts');
const collector = read('scripts/seo/sync-bing-webmaster.mjs');
const robots = read('public/robots.txt');
const index = read('public/sitemap-index.xml');
const googlePolicy = read('src/lib/google-only-indexing.ts');

// The weekly source-verified eligibility process may PROMOTE more pages. Never
// freeze today's 385 exclusions as the permanent cohort size.
// The legacy slug stays in the persisted policy manifest (historical eligibility only).
const effectiveGoogleTeamSlugs = manifest.teamIndexableSlugs.filter((slug) => slug !== 'san-antonio-legacy');
const protectedCount = effectiveGoogleTeamSlugs.length + manifest.districtIndexableSlugs.length;
const stagedCount = (1291 - effectiveGoogleTeamSlugs.length) +
  (192 - manifest.districtIndexableSlugs.length);
assert(protectedCount >= 1098 && protectedCount <= 1483);
assert(stagedCount >= 0 && stagedCount <= 385);
assert(server.includes('/sitemap-bing-football.xml'));
assert(server.includes('await import("virtual:td-bing-football-sitemap")'));
assert(vite.includes('const { paths } = bingExcludedFootballSitemapEntries();'));
assert(vite.includes('buildBingFootballSitemap(),'));
assert(vite.includes('return "export const xml = " + JSON.stringify(xml) + ";";'));
assert(server.includes('"application/xml; charset=utf-8"'));
assert(football.includes('export function bingExcludedFootballSitemapEntries()'));
assert(football.includes('isFootballTeamGoogleIndexReady'));
assert(football.includes('isFootballDistrictGoogleIndexReady'));
assert(football.includes('allTeams.size !== 1291'));
assert(football.includes('districtPaths.size !== 192'));
assert(collector.includes('SubmitFeed'));
assert(collector.includes('sitemap-bing-football.xml'));
assert(!robots.includes('sitemap-bing-football.xml'));
assert(!index.includes('sitemap-bing-football.xml'));
assert(googlePolicy.includes("name: 'googlebot', content: 'noindex, follow'"));
console.log('PASS: Bing discovery remains supplemental; Google-only noindex, original index and robots unchanged.');
