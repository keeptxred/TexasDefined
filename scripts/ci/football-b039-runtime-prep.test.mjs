import {batch039PreAssignmentView} from './football-b039-intake.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BATCH039_SOURCE_ROSTER, BATCH039_CAMPUS_COUNTY_EVIDENCE } from '../../src/data/high-school-football/batch039-prepared-evidence.ts';
import { BATCH039_CAMPUS_IDENTITY_CANDIDATES } from '../../src/data/high-school-football/batch039-campus-identity-candidates.ts';
import { BATCH039_AUTHORITY_FIRST_FIVE } from '../../src/data/high-school-football/batch039-authority-first-five.ts';
import { BATCH039_AUTHORITY_SECOND_FIVE } from '../../src/data/high-school-football/batch039-authority-second-five.ts';
import { BATCH039_AUTHORITY_THIRD_FIVE } from '../../src/data/high-school-football/batch039-authority-third-five.ts';
import { BATCH039_AUTHORITY_FOURTH_FIVE } from '../../src/data/high-school-football/batch039-authority-fourth-five.ts';
import { BATCH039_AUTHORITY_FIFTH_FIVE } from '../../src/data/high-school-football/batch039-authority-fifth-five.ts';
import {
  BATCH039_RUNTIME_CANDIDATES, BATCH039_RUNTIME, BATCH039_COUNTY_EDGES,
  BATCH039_NEW_VERIFIED_IDENTITY_CANDIDATES, BATCH039_PROGRAM_STATUS_HOLDS,
  getBatch039FootballEditorial, getBatch039HeldStatusCandidate,
} from '../../src/data/high-school-football/batch039-runtime-prep.ts';

const source = {...BATCH039_AUTHORITY_FIRST_FIVE, ...BATCH039_AUTHORITY_SECOND_FIVE, ...BATCH039_AUTHORITY_THIRD_FIVE, ...BATCH039_AUTHORITY_FOURTH_FIVE, ...BATCH039_AUTHORITY_FIFTH_FIVE};
const expected = BATCH039_SOURCE_ROSTER.map(row => row.slug);
const held = ['pathway-academy', 'pawnee'];
const active = expected.filter(slug => !held.includes(slug));
const currentRegistry = batch039PreAssignmentView(JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json', import.meta.url), 'utf8')));

test('exact 25 reserved canonicals, source records and no shared assignment mutation on isolated prep', () => {
  assert.equal(expected.length, 25);
  assert.equal(new Set(expected).size, 25);
  assert.deepEqual(BATCH039_RUNTIME_CANDIDATES.map(row => row.slug), expected);
  assert.deepEqual(Object.keys(source), expected);
  assert.equal(new Set(BATCH039_RUNTIME_CANDIDATES.map(row => row.campusId)).size, 25);
  for (const row of BATCH039_RUNTIME_CANDIDATES) {
    const roster = BATCH039_SOURCE_ROSTER.find(x => x.slug === row.slug);
    const campus = BATCH039_CAMPUS_COUNTY_EVIDENCE.find(x => x.slug === row.slug);
    const identity = BATCH039_CAMPUS_IDENTITY_CANDIDATES.find(x => x.slug === row.slug);
    const registry = currentRegistry.schoolRecords.filter(x => x.slug === row.slug);
    assert.equal(registry.length, 1, row.slug);
    assert.deepEqual([registry[0].id, registry[0].status, registry[0].batch], [roster.id, 'NOT_REVIEWED', null], row.slug);
    assert.ok(!currentRegistry.batch.slugs.includes(row.slug) && !currentRegistry.completedBatches.some(b => b.slugs.includes(row.slug)), row.slug);
    for (const field of ['association','classification','division','district','format']) {
      assert.equal(registry[0][field], roster[field], row.slug + ':' + field);
      assert.equal(row[field], roster[field], row.slug + ':' + field);
    }
    assert.deepEqual([row.county, row.countySource, row.campusAddress], [campus.county, campus.source, campus.address], row.slug);
    assert.deepEqual([row.campusId, row.mascot, row.schoolName, row.sourceUrl], [identity.campusId, identity.mascot, identity.schoolName, identity.identitySource], row.slug);
    assert.equal(row.nces, campus.nces, row.slug);
    assert.ok(row.name.endsWith(row.mascot), row.slug);
    assert.equal(new URL(row.countySource).protocol, 'https:', row.slug);
    assert.equal(new URL(row.sourceUrl).protocol, 'https:', row.slug);
  }
});

test('23 individually authored runtime pages and reciprocal county and identity integration candidates', () => {
  assert.deepEqual(BATCH039_RUNTIME.map(row => row.slug), active);
  assert.deepEqual(BATCH039_COUNTY_EDGES.map(row => row.slug), active);
  assert.deepEqual(BATCH039_NEW_VERIFIED_IDENTITY_CANDIDATES.map(row => row.slug), active);
  assert.equal(new Set(BATCH039_RUNTIME_CANDIDATES.map(row => row.description)).size, 25);
  const paragraphs = [], questions = [], answers = [];
  for (const row of BATCH039_RUNTIME) {
    const page = getBatch039FootballEditorial(row.slug);
    const origin = source[row.slug];
    const edge = BATCH039_COUNTY_EDGES.find(e => e.slug === row.slug);
    const identity = BATCH039_NEW_VERIFIED_IDENTITY_CANDIDATES.find(e => e.slug === row.slug);
    assert.deepEqual([edge.county, edge.name, edge.context], [row.county, row.name, row.context], row.slug);
    assert.deepEqual([identity.mascot, identity.sourceUrl, identity.verifiedAt], [row.mascot, row.sourceUrl, row.verifiedAt], row.slug);
    assert.deepEqual(page.overview, origin.overview, row.slug);
    assert.deepEqual(page.faq, origin.faq, row.slug);
    assert.deepEqual(page.milestones, origin.milestones, row.slug);
    assert.equal(page.overview.length, 5, row.slug);
    assert.ok(page.overview.join(' ').split(/\s+/).length >= 225, row.slug);
    assert.equal(page.faq.length, 6, row.slug);
    assert.equal(new Set(page.milestones.map(m => m.date)).size, 3, row.slug);
    for (const m of page.milestones) {
      assert.ok(origin.sources.includes(m.sourceUrl), row.slug + ': source');
      assert.equal(new URL(m.sourceUrl).protocol, 'https:', row.slug);
    }
    assert.equal(page.schedule.sourceUrl, row.schedule, row.slug);
    assert.equal(page.schedule.verifiedAt, row.verifiedAt, row.slug);
    assert.ok(origin.sources.includes(row.schedule), row.slug);
    assert.equal(page.seo.description, row.description, row.slug);
    assert.ok(page.seo.title.length <= 65 && page.seo.description.length >= 75 && page.seo.description.length <= 160, row.slug);
    assert.ok(!['coach','season','venue','photo'].some(field => field in page), row.slug);
    paragraphs.push(...page.overview);
    questions.push(...page.faq.map(x => x.question));
    answers.push(...page.faq.map(x => x.answer));
  }
  for (const list of [paragraphs, questions, answers]) assert.equal(new Set(list).size, list.length);
  assert.match(getBatch039FootballEditorial('parish-episcopal').seo.description, /TAPPS/);
  assert.doesNotMatch(getBatch039FootballEditorial('parish-episcopal').seo.description, /UIL/);
  assert.equal(BATCH039_RUNTIME.find(x => x.slug === 'parish-episcopal').district, null);
  assert.equal(BATCH039_RUNTIME.find(x => x.slug === 'parish-episcopal').nces, null);
  assert.equal(BATCH039_RUNTIME.find(x => x.slug === 'parish-episcopal').campusId, 'TDLR:TABS2019018274');
});

test('both program-status holds fail closed: no normal page, football county edge, or identity activation', () => {
  assert.deepEqual(BATCH039_RUNTIME_CANDIDATES.filter(x => x.held).map(row => row.slug), held);
  assert.deepEqual(BATCH039_PROGRAM_STATUS_HOLDS.map(row => row.slug), held);
  for (const slug of held) {
    assert.equal(getBatch039FootballEditorial(slug), undefined, slug);
    assert.ok(!BATCH039_COUNTY_EDGES.some(x => x.slug === slug), slug);
    assert.ok(!BATCH039_NEW_VERIFIED_IDENTITY_CANDIDATES.some(x => x.slug === slug), slug);
    const status = getBatch039HeldStatusCandidate(slug);
    assert.equal(status.disposition, 'HOLD_PROGRAM_STATUS', slug);
    assert.equal(status.verifiedCurrentSeasonEnd, null, slug);
    assert.ok(status.officialSources.every(url => new URL(url).protocol === 'https:'), slug);
  }
  assert.match(getBatch039HeldStatusCandidate('pathway-academy').body, /October 19 revision omits it.*October 9 varsity district game.*corroborate actual play.*KOSA reported.*original social-media statement was not separately accessible/);
  assert.ok(getBatch039HeldStatusCandidate('pathway-academy').officialSources.includes('https://www.uiltexas.org/files/alignments/FB2AD2_Rvsd10-19.pdf'));
  assert.equal(getBatch039HeldStatusCandidate('pathway-academy').verified2027Schedule, null);
  assert.match(getBatch039HeldStatusCandidate('pawnee').body, /October 30 visiting varsity game.*7:30 p.m. Central.*Stinger game at 5 p.m. Central.*disagree.*Do not infer a season cancellation/);
  assert.ok(getBatch039HeldStatusCandidate('pawnee').officialSources.includes('https://www.uiltexas.org/files/alignments/1AD2FB_Rvsd6-15.pdf'));
  assert.equal(getBatch039HeldStatusCandidate('pawnee').verifiedCurrentVarsityActivity, null);
  for (const slug of ['constructor','__proto__','pampa-alias','mount-pleasant','paris-tx']) {
    assert.equal(getBatch039FootballEditorial(slug), undefined);
    assert.equal(getBatch039HeldStatusCandidate(slug), undefined);
  }
});

