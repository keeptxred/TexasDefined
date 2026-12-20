import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { BATCH034_PUBLICATION } from '../../src/data/high-school-football/batch034-publication.ts';
import { BATCH034_CAMPUS_EVIDENCE, BATCH034_COUNTY_EDGES } from '../../src/data/high-school-football/batch034-county-edges.ts';
import { getBatch034FootballEditorial } from '../../src/data/high-school-football/program-editorial-b034.ts';
import { VERIFIED_FOOTBALL_SCHOOL_IDENTITIES } from '../../src/data/high-school-football/school-identities.ts';

const read = name => readFileSync(new URL('../../' + name, import.meta.url), 'utf8');
const manifest = JSON.parse(read('docs/football-authority/preparation/BATCH034-APPROVED-INTAKE-ROSTER.json'));
const index = JSON.parse(read('src/data/high-school-football/google-index-eligibility.generated.json'));
const indexable = ["mcallen-memorial","mcgregor","mckinney","mckinney-boyd","mckinney-north","meadow","medina-valley-creek-view","melissa","mercedes","meridian","merkel","mesquite","mesquite-horn","mesquite-poteet","mexia","miami","midland"];

test('only the original 24 school profiles and county links are mounted', () => {
  const wanted = manifest.candidateSlugs;
  assert.deepEqual(BATCH034_CAMPUS_EVIDENCE.map(r => r.slug), wanted);
  assert.deepEqual(BATCH034_COUNTY_EDGES.map(r => r.slug), wanted);
  assert.deepEqual(Object.keys(BATCH034_PUBLICATION).sort(), [...wanted].sort());
  assert.equal(new Set(BATCH034_CAMPUS_EVIDENCE.map(r => r.campusKey)).size, 24);
  assert.equal(new Set(BATCH034_CAMPUS_EVIDENCE.map(r => r.watch)).size, 24);
  assert.match(read('src/data/high-school-football/football-program-profile.server.ts'), /getBatch034FootballEditorial\(canonicalSlug\)/);
  assert.match(read('src/routes/$kind.$slug.lazy.tsx'), /BATCH034_COUNTY_EDGES\.filter/);
  assert.match(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'), /BATCH034_COUNTY_EDGES\.map/);
  for (const x of ['mesquite-ptaa', 'mansfield', '__proto__', 'constructor', 'toString']) assert.equal(getBatch034FootballEditorial(x), undefined);
});

test('each candidate has sourced identity, official schedule, county, useful editorial and unchanged index eligibility', () => {
  for (const r of BATCH034_CAMPUS_EVIDENCE) {
    const profile = getBatch034FootballEditorial(r.slug);
    const ids = VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(id => id.slug === r.slug);
    assert.equal(ids.length, 1, r.slug);
    assert.equal(ids[0].mascot, r.mascot, r.slug);
    assert.equal(profile.schedule.sourceUrl, r.watch, r.slug);
    assert.equal(BATCH034_PUBLICATION[r.slug].county.toLowerCase(), r.county, r.slug);
    assert.equal(profile.slug, r.slug);
    assert.ok(profile.overview.length >= 4 && profile.faq.length >= 5 && profile.milestones.length >= 2, r.slug);
    assert.ok(profile.seo.description.length < 160 && profile.milestones.every(m => URL.canParse(m.sourceUrl)), r.slug);
  }
  assert.deepEqual(manifest.reservedSlugs.filter(x => index.teamIndexableSlugs.includes(x)), indexable);
});
