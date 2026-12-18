import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

const read = (path) => readFile(new URL('../../' + path, import.meta.url), 'utf8');
const src = 'src/data/high-school-football/';
const js = async (source) => import('data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(source)).toString('base64'));
const featured = await js(await read(src + 'featured-programs.ts'));
const alignment = await js(await read(src + 'uil-football-alignments-2026.server.ts'));
const aliases = await js(await read(src + 'exact-route-aliases.ts'));
const server = await read(src + 'football-program-profile.server.ts');

test('starter raw identity is preserved and resolves to one exact current UIL seed', async () => {
  assert.equal(featured.FEATURED_FOOTBALL_SOURCE_ROWS.find(([n]) => n === 227)?.[1], 'San Antonio Legacy');
  assert.equal(featured.FEATURED_HIGH_SCHOOL_FOOTBALL_PROGRAMS.length, 242);
  assert.equal(alignment.UIL_FOOTBALL_PROGRAMS_2026.length, 1268);
  const records = alignment.UIL_FOOTBALL_PROGRAMS_2026.filter(r => r.schoolName === 'Southwest Legacy');
  assert.equal(records.length, 1);
  assert.deepEqual([records[0].classification, records[0].district, records[0].footballType], ['6A', 30, '11-Man']);
  const resolver = server.slice(server.indexOf('function findLegacyUilProgram'), server.indexOf('function findUilProgram'));
  const sitemap = server.slice(server.indexOf('export function privateFootballProgramSitemapEntries'));
  const { findLegacyUilProgram, privateFootballProgramSitemapEntries } = await js(
    'const { FEATURED_HIGH_SCHOOL_FOOTBALL_PROGRAMS, getFeaturedFootballProgram, normalizeFeaturedFootballName, UIL_FOOTBALL_PROGRAMS_2026 } = globalThis.__footballAliasTest;' + resolver + 'export {findLegacyUilProgram};' + sitemap);
  assert.equal(findLegacyUilProgram('san-antonio-legacy'), records[0]);
  const urls = privateFootballProgramSitemapEntries().map(x => x.path);
  assert.ok(urls.every(x => !x.endsWith('/san-antonio-legacy') && !x.endsWith('/southwest-legacy')));
  assert.ok(urls.some(x => x.endsWith('/san-antonio-antonian')));
  assert.match(server, /ALL_UIL_FOOTBALL_PROGRAMS\.map/);
});
globalThis.__footballAliasTest = { ...featured, ...alignment };

test('actual route loader redirects only exact alias before profile/sponsor lookup', async () => {
  const raw = await read('src/routes/texas-high-school-football-teams_.$slug.tsx');
  const loader = raw.slice(raw.indexOf('  loader:'), raw.indexOf('  head:')).trim();
  const programCalls = [];
  globalThis.__footballAliasRoute = {
    ...aliases,
    redirect: (options) => Object.assign(Error('redirect'), options),
    getFootballProgramProfilePage: async slug => (programCalls.push(slug), { slug, editorial: null }),
    getActiveSportsSponsorPlacement: async () => null,
  };
  const { route } = await js('const {exactFootballProfileRouteAlias, redirect, getFootballProgramProfilePage, getActiveSportsSponsorPlacement} = globalThis.__footballAliasRoute; export const route = {' + loader + '};');
  await assert.rejects(route.loader({params:{slug:'san-antonio-legacy'}}), e => e.statusCode === 301 && e.params.slug === 'southwest-legacy' && e.to.endsWith('/$slug'));
  assert.deepEqual(programCalls, []);
  for (const slug of ['southwest-legacy', 'san-antonio-lee', 'san-antonio-southwest', 'san-antonio-antonian']) {
    assert.equal((await route.loader({params:{slug}})).slug, slug);
  }
  assert.match(raw, /canonicalLink\(texasDefinedBrand, canonicalPath\)/);
});
