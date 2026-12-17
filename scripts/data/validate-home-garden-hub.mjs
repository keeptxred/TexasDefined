import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { HOME_GARDEN_HERO, HOME_GARDEN_REVIEW_DATE, HOME_GARDEN_SOURCES, meanAppliedInches, SAMPLE_SPRINKLER_MEASUREMENTS } from '../../src/data/home-garden-hub-authority.ts';

assert.equal(meanAppliedInches(SAMPLE_SPRINKLER_MEASUREMENTS), 0.25);
for (const invalid of [[], [-1], [NaN], [Infinity]]) assert.equal(meanAppliedInches(invalid), null);
assert.equal(meanAppliedInches([0, 0]), 0);
assert.equal(meanAppliedInches([0.2, 0.4]).toFixed(2), '0.30');
assert.match(HOME_GARDEN_REVIEW_DATE, /^\d{4}-\d{2}-\d{2}$/);
assert.ok(Date.parse(HOME_GARDEN_REVIEW_DATE) <= Date.now(), 'no future fact review');
assert.equal(new Set(HOME_GARDEN_SOURCES.map(x => x.id)).size, 6);
for (const source of HOME_GARDEN_SOURCES) {
  assert.match(source.url, /^https:\/\//);
  assert.ok(source.claim.length > 45);
}
const component = await readFile('src/components/editorial/TexasHomeGardenPlanner.tsx', 'utf8');
const head = await readFile('src/routes/home-garden.tsx', 'utf8');
const route = await readFile('src/routes/home-garden.lazy.tsx', 'utf8');
assert.match(route, /beforeStories=\{<TexasHomeGardenPlanner \/>\}/);
assert.match(head, /canonicalPath: "\/home-garden"/);
assert.match(head, /license: HOME_GARDEN_HERO\.licenseUrl, acquireLicensePage: HOME_GARDEN_HERO\.sourceUrl/);
assert.match(component, /illustrative calculation, not field measurements/);
assert.match(component, /CC BY 3\.0/);
const expectedSlugs = ['best-native-plants-texas-yard', 'texas-foundation-care-clay-soil-drought', 'texas-roofs-hail-wind-heat', 'prepare-texas-house-freeze', 'texas-hurricane-preparation-homeowners-renters', 'texas-backup-power-generator-guide', 'texas-pool-owner-guide', 'texas-household-pests-guide'];
assert.deepEqual([...component.matchAll(/\{ slug: '([^']+)'/g)].map(m=>m[1]), expectedSlugs);
const photo = await readFile('public' + HOME_GARDEN_HERO.src);
assert.equal(photo.subarray(0,4).toString(), 'RIFF');
assert.equal(photo.subarray(8,12).toString(), 'WEBP');
assert.ok(photo.length < 250000, 'hero must remain compressed');
assert.equal(createHash('sha256').update(photo).digest('hex'), 'aa994abd3ec336dd835f555c8d9c8ebbd66f9de739677d7e83dc90161bcd489e');
console.log('HOME_GARDEN_HUB_STATIC_PASS six references, eight links, bounded example and exact licensed hero');

if (process.argv.includes('--watch')) {
  // A transport success is not a new factual review. Escalate the actual due review and source errors.
  const problems = [];
  const age = Math.floor((Date.now() - Date.parse(HOME_GARDEN_REVIEW_DATE))/86400000);
  if (age >= 84) problems.push(`Editorial review due: ${age} days since ${HOME_GARDEN_REVIEW_DATE}; verify claims in the primary sources before changing the date.`);
  for (const {url} of HOME_GARDEN_SOURCES) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: 'follow', headers: { 'User-Agent': 'TexasDefined source review (https://texasdefined.com)' } });
      const type = response.headers.get('content-type') || '';
      if (!response.ok || (!type.includes('text/html') && !type.includes('application/pdf'))) problems.push(`${url}: ${response.status} ${type}`);
      await response.body?.cancel();
    } catch (error) { problems.push(`${url}: ${error.message}`); }
  }
  if (problems.length) { console.error(problems.join('\n')); process.exitCode=1; }
  else console.log('HOME_GARDEN_SOURCE_TRANSPORT_OK (not factual recertification)');
}
