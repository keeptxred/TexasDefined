import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const data = readFileSync(new URL('../../src/data/high-school-football/football-district21-2026.ts', import.meta.url), 'utf8');
const integration = readFileSync(new URL('../../src/data/high-school-football/football-district-game-week.ts', import.meta.url), 'utf8');
const template = readFileSync(new URL('../../src/routes/texas-high-school-football-districts_.$slug.lazy.tsx', import.meta.url), 'utf8');
const head = readFileSync(new URL('../../src/routes/texas-high-school-football-districts_.$slug.tsx', import.meta.url), 'utf8');
const matches = [...data.matchAll(/\bfinal\('(2026-\d\d-\d\d)', '([^']+)', '([^']+)', (\d+), (\d+)/g)];
const fixtures = [...data.matchAll(/\bscheduled\('(2026-\d\d-\d\d)', '([^']+)', '([^']+)'/g)];
const known = new Set([
  'Fort Bend Austin', 'Fort Bend Bush', 'Fort Bend Clements', 'Fort Bend Elkins',
  'Fort Bend Hightower', 'Fort Bend Ridge Point', 'Fort Bend Travis', 'Houston Strake Jesuit',
]);

test('District 21 has all 28 source-checked 2026 league finals, no past scheduled fixtures', () => {
  assert.equal(matches.length, 28, 'all 28 completed district games through November 6');
  assert.equal(fixtures.length, 0, 'no regular-season fixtures should still be labeled scheduled');
  assert.ok(matches.every((m) => m[1] <= '2026-11-06'));
  assert.ok(matches.some((m) => m[1] >= '2026-11-05'));
  const keys = [...matches, ...fixtures].map((m) => {
    assert.ok(known.has(m[2]), m[2]);
    assert.ok(known.has(m[3]), m[3]);
    assert.notEqual(m[2], m[3]);
    assert.ok(Number.isFinite(Date.parse(m[1] + 'T12:00:00Z')));
    return [m[1], ...[m[2], m[3]].sort()].join('|');
  });
  assert.equal(new Set(keys).size, 28);
  assert.ok(data.includes('DISTRICT_21_FBISD_CALENDAR_URL'));
  assert.ok(data.includes('DISTRICT_21_STRAKE_SCHEDULE_URL'));
  assert.ok(data.includes('DISTRICT_21_STANDINGS_AS_OF'));
});

test('No District 21 W-L, point total or standings position is guessed', () => {
  const byTeam = new Map([...known].map((n) => [n, { won: 0, lost: 0, pf: 0, pa: 0 }]));
  for (const [, date, away, home, awayRaw, homeRaw] of matches) {
    const a = Number(awayRaw);
    const h = Number(homeRaw);
    const ar = byTeam.get(away);
    const hr = byTeam.get(home);
    assert.ok(Number.isInteger(a) && a >= 0 && Number.isInteger(h) && h >= 0);
    assert.notEqual(a, h, date);
    ar.pf += a; ar.pa += h;
    hr.pf += h; hr.pa += a;
    if (a > h) { ar.won++; hr.lost++; }
    else { hr.won++; ar.lost++; }
  }
  assert.deepEqual(Object.fromEntries([...byTeam.entries()].sort()), {
    'Fort Bend Austin': { won: 0, lost: 7, pf: 104, pa: 250 },
    'Fort Bend Bush': { won: 3, lost: 4, pf: 129, pa: 227 },
    'Fort Bend Clements': { won: 1, lost: 6, pf: 141, pa: 287 },
    'Fort Bend Elkins': { won: 3, lost: 4, pf: 135, pa: 197 },
    'Fort Bend Hightower': { won: 6, lost: 1, pf: 260, pa: 98 },
    'Fort Bend Ridge Point': { won: 7, lost: 0, pf: 314, pa: 42 },
    'Fort Bend Travis': { won: 4, lost: 3, pf: 169, pa: 169 },
    'Houston Strake Jesuit': { won: 4, lost: 3, pf: 171, pa: 153 },
  });
});

test('The District 21 page does not link its matchup section to District 20 games', () => {
  for (const marker of [
    "district21Pilot", "data-football-district-section=\"district-21-context\"",
    "data-football-district-section=\"district-21-game-day\"",
    'DISTRICT_21_OVERALL_SNAPSHOT', 'record.pointsFor', 'record.pointsAgainst',
    'href="#district-21-results"', 'district-21-standings',
    'not UIL-certified', 'DISTRICT_21_VERIFIED_AT',
  ]) assert.ok(template.includes(marker), marker);
  assert.ok(head.includes('District 21-6A Football: 2026 Scores, Standings & Schedule'));
  assert.ok(integration.includes("slug === '6a-district-21'"));
  assert.ok(integration.includes('DISTRICT_21_2026_GAMES'));
  assert.ok(template.includes('<FootballFanOffers slug={`district-${district.slug}`}'), 'preserve a single disclosed promotion');
  assert.ok(template.indexOf('data-football-district-section="official-sources"') < template.lastIndexOf('<FootballFanOffers slug='), 'District 21 coverage and official links appear before promotion');
});

const teamPage = readFileSync(new URL('../../src/routes/texas-high-school-football-teams_.$slug.lazy.tsx', import.meta.url), 'utf8');
const teamSeason = readFileSync(new URL('../../src/components/sports/District21TeamSeason.tsx', import.meta.url), 'utf8');

test('every District 21 school profile receives its own opponent-linked, source-dated league scorecard', () => {
  assert.ok(teamPage.includes('hasDistrict21TeamScorecard(schoolName)'), 'team eligibility guard');
  assert.ok(teamPage.includes("program?.classification === '6A' && program.district === 21"), 'restrict to 6A-21');
  // A separate official school research overlay may also have a source-checked
  // season or cancellation notice. It must never hide the independently
  // verified District 21 team scores; preserve both editorial surfaces.
  assert.ok(teamPage.includes("program.district === 21 && hasDistrict21TeamScorecard(schoolName)"),
    'District 21 source-checked scorecard is always eligible even with editorial');
  assert.ok(!teamPage.includes('&& !editorial?.season && !editorial?.notice && hasDistrict21TeamScorecard(schoolName)'),
    'do not hide District 21 team scorecard under Batch018 source overlays');
  assert.ok(teamPage.includes('{editorial?.notice && <aside'), 'preserve separate sourced notices');
  assert.ok(teamPage.includes('{editorial?.overview?.length ? <section'), 'preserve independently researched school profile detail');
  assert.ok(teamPage.includes('<District21TeamSeason schoolName={schoolName} />'), 'route integration');
  assert.ok(teamPage.includes("(program || (slug === 'all-saints-fort-worth' && editorial?.season)) && !district21Team &&"), 'avoid duplicated current-season tables while keeping the separately sourced private All Saints season');
  for (const name of known) assert.ok(teamSeason.includes(`'${name}':`), `missing team: ${name}`);
  assert.equal([...teamSeason.matchAll(/: 'fort-bend-|: 'houston-strake-jesuit'/g)].length, 8, 'eight unique canonical team slugs');
  for (const marker of [
    'data-football-d21-team-section', 'games.filter(', 'game.status === \'final\'',
    'DISTRICT_21_VERIFIED_AT', 'DISTRICT_21_STANDINGS_AS_OF',
    'Result not verified', 'DISTRICT_21_STRAKE_SCHEDULE_URL',
    'DISTRICT_21_FBISD_CALENDAR_URL', '/texas-high-school-football-playoff-brackets',
    '/texas-high-school-football-districts/6a-district-21#district-21-results',
  ]) assert.ok(teamSeason.includes(marker), marker);
  assert.ok(data.includes("Strake Jesuit varsity reported final"), 'official Strake results source is attributed correctly');
});

const liveCheck = readFileSync(new URL('../../scripts/ci/verify-district21-football-production.mjs', import.meta.url), 'utf8');
const liveWorkflow = readFileSync(new URL('../../.github/workflows/verify-district21-football-production.yml', import.meta.url), 'utf8');

test('District 21 nine-page QA is a blocking step of the same successful production deployment', () => {
  const workflow = readFileSync(new URL('../../.github/workflows/deploy-production.yml', import.meta.url), 'utf8');
  const liveStep = workflow.indexOf('      - name: Verify District 21 hub and eight team scorecards on production');
  const deployStep = workflow.indexOf('      - name: Deploy TexasDefined Worker');
  const finalStep = workflow.indexOf('      - name: Mark live production verification complete');
  assert.ok(deployStep >= 0 && liveStep > deployStep && finalStep > liveStep, 'District 21 acceptance must follow Worker deploy and precede live certification');
  assert.ok(workflow.includes('id: live_district21'));
  assert.ok(workflow.includes('node scripts/ci/verify-district21-football-production.mjs'));
  assert.ok(workflow.includes("steps.live_district21.outcome == 'success'"), 'Cannot mark deployment successful if District 21 verification is skipped or fails');
  assert.ok(!liveWorkflow.includes('workflow_run:'), 'Manual diagnostic must not duplicate automatic production acceptance');
});

test('nine-page District 21 diagnostic checker remains available manually', () => {
  assert.ok(!liveWorkflow.includes('workflow_run:'), 'no duplicate production trigger');
  assert.ok(liveWorkflow.includes('workflow_dispatch:'), 'manual verification supported');
  assert.ok(liveWorkflow.includes('node --check scripts/ci/verify-district21-football-production.mjs'), 'check verifier syntax');
  assert.ok(liveWorkflow.includes('node scripts/ci/verify-district21-football-production.mjs'), 'run verifier');
  assert.ok(liveCheck.includes('district-21-standings') && liveCheck.includes('district-21-results'));
  assert.ok(liveCheck.includes("for (const team of teams)"), 'verify every school profile');
  assert.ok(liveCheck.includes('data-football-d21-team-section'), 'check published SSR, not just source data');
  assert.ok(liveCheck.includes('requireCanonical'), 'unique canonical required');
  assert.ok(liveCheck.includes('if (failures.length)'), 'no false-positive success when a page fails');
  for (const name of [
    'fort-bend-austin', 'fort-bend-bush', 'fort-bend-clements', 'fort-bend-elkins',
    'fort-bend-hightower', 'fort-bend-ridge-point', 'fort-bend-travis', 'houston-strake-jesuit',
  ]) assert.ok(liveCheck.includes(name), `missing production verification for ${name}`);
});

test('previously missing Austin Bush Clements scorecards are required in local built-Worker SSR', () => {
  const smoke = readFileSync(new URL('../../scripts/ci/verify-built-worker-ssr-core.mjs', import.meta.url), 'utf8');
  for (const slug of ['fort-bend-austin', 'fort-bend-bush', 'fort-bend-clements']) {
    assert.ok(smoke.includes("path: '/texas-high-school-football-teams/" + slug + "'") &&
      smoke.includes('data-football-d21-team-section="' + slug + '"'),
      'The real built Worker must render the source-backed scorecard before deploy: ' + slug);
  }
  assert.ok(liveCheck.includes('htmlBytes: html.length') &&
    liveCheck.includes("cfCacheStatus: response.headers.get('cf-cache-status')"),
    'Retain diagnostic cache/content evidence when a live District 21 page returns 200 but lacks the scorecard');
});
