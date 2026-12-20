import assert from 'node:assert/strict';
import {batch032PreAssignmentView,requireBatch032Assigned} from './football-b032-preassignment.mjs';
import { readFileSync } from 'node:fs';
const raw = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const read = p => JSON.parse(raw(p));
const reserved = ["longview-spring-hill","loop","loraine","lorena","lorenzo","los-fresnos","louise","lovelady","lubbock","lubbock-christian","lubbock-cooper","lubbock-cooper-liberty","lubbock-coronado","lubbock-estacado","lubbock-monterey","lubbock-roosevelt","lucas-lovejoy","lueders-avoca","lufkin","luling","lumberton","lyford","lytle","mabank","madisonville"];
// Snapshots of the two disjoint off-main rosters in issue 8218 comment 7815572456.
const adjacent = ["lamesa","lamesa-klondike","lampasas","lancaster","langham-creek","laredo-alexander","laredo-cigarroa","laredo-johnson","laredo-martin","laredo-nixon","laredo-united","laredo-united-south","lazbuddie","league-city-clear-creek","league-city-clear-falls","league-city-clear-springs","leakey","leander","leander-glenn","leander-rouse","lefors","lenorah-grady","leonard","levelland","lewisville","lewisville-flower-mound","lewisville-hebron","lewisville-marcus","lewisville-the-colony","lexington","lh-legacy-ranch","liberty","liberty-christian-argyle","liberty-hill","lindale","linden-kildare","lindsay","lingleville","little-elm","little-river-academy","littlefield","livingston","llano","lockhart","lockney","lohn","lometa","lone-oak","longview","longview-pine-tree"];
const now = read('../../docs/football-authority/REGISTRY.json');
if(now.batch.number===32) requireBatch032Assigned(now);
const registry = batch032PreAssignmentView(now);
const groups = ["BATCH032-01-SPRING-HILL-LORENZO.json","BATCH032-02-LOS-FRESNOS-LUBBOCK-CHRISTIAN.json","BATCH032-03-COOPER-MONTEREY.json","BATCH032-04-ROOSEVELT-LULING.json","BATCH032-05-LUMBERTON-MADISONVILLE.json"].map(p => read('../../docs/football-authority/preparation/' + p));
assert.equal(new Set([...reserved, ...adjacent]).size, 75, 'B030, B031, B032 must all be disjoint');
assert.ok(groups.every(g => !g.productionVerified && g.programs.length === 5));
const rows = groups.flatMap(g => g.programs);
assert.deepEqual(rows.map(r => r.slug), reserved);
const active = new Set(registry.batch.slugs);
const complete = new Set(registry.completedBatches.flatMap(b => b.slugs));
const copy = rows.flatMap(r => [...r.overview, ...r.faq.map(f => f.answer)]);
assert.equal(new Set(copy).size, 275, 'school copy and answers are unique');
assert.equal(new Set(rows.flatMap(r => r.faq.map(f => f.question))).size, 150);

const campusRaw = raw('../../src/data/high-school-football/batch032-prepared-county-evidence.ts');
const campusMatch = campusRaw.match(/ = (\[[\s\S]+\]) as const;/);
assert.ok(campusMatch, 'isolated county evidence');
const countyPins = JSON.parse(campusMatch[1]);
assert.deepEqual(countyPins.map(row => row.slug), reserved);
for (const pin of countyPins) {
  const host = new URL(pin.source).hostname;
  assert.ok(/(^|\.)(texas\.gov|state\.tx\.us|ed\.gov|esc17\.net)$/.test(host), pin.slug + ' state, federal or ESC county evidence');
  assert.match(pin.county, /^[a-z]+(?:-[a-z]+)*$/);
  if (pin.currentCampus) assert.equal(new URL(pin.currentCampus).protocol, 'https:');
}
const parseDataModule = file => {
  const match = raw('../../src/data/high-school-football/' + file).match(/ = (\[[\s\S]+\]) as const;/);
  assert.ok(match, file);
  return JSON.parse(match[1]);
};
const edges = parseDataModule('batch032-prepared-county-edges.ts');
assert.deepEqual(edges.map(row => row.slug), reserved, '25 paired-route inputs in order');
const campusBySlug = new Map(countyPins.map(r => [r.slug, r.county]));
for (const row of edges) {
  assert.equal(row.county, campusBySlug.get(row.slug), row.slug + ' paired edge matches campus evidence');
  assert.ok(row.name && row.context, row.slug + ' county reader context');
}
const candidates = parseDataModule('batch032-prepared-source-watch.ts');
assert.deepEqual(candidates.map(r => r.slug), reserved);
assert.ok(candidates.every(r => r.cadence === 'quarterly'));
const watch = new Map(candidates.map(r => [r.slug, r]));

const audit = read('../../docs/football-authority/preparation/BATCH032-HOME-VENUE-AUDIT.json');
assert.equal(audit.productionVerified, false);
assert.deepEqual(audit.schoolVenueAudit.map(row => row.slug), reserved);
const provenHome = new Map(audit.schoolVenueAudit.map(row => [row.slug, row]));
assert.equal(audit.schoolVenueAudit.filter(row => row.status === 'supported-home').length, 11);

for (const [i, group] of groups.entries()) {
  const asset = raw('../../src/data/high-school-football/program-editorial-b032-group-' + (i + 1) + '.ts');
  const json = asset.match(/ = (\{[\s\S]+\}) satisfies Record<string, FootballProgramEditorial>;/);
  assert.ok(json, 'typed editorial module for group ' + (i + 1));
  const modules = JSON.parse(json[1]);
  assert.deepEqual(Object.keys(modules), group.programs.map(p => p.slug));
  for (const p of group.programs) {
    const matches = registry.schoolRecords.filter(r => r.slug === p.slug);
    assert.equal(matches.length, 1, p.slug);
    const [r] = matches;
    assert.equal(r.status, 'NOT_REVIEWED', p.slug);
    assert.equal(r.batch, null, p.slug);
    assert.ok(!active.has(p.slug) && !complete.has(p.slug), p.slug + ' no registry overlap');
    const authority = p.alignment;
    for (const key of ['classification', 'division', 'district', 'format']) assert.equal(authority[key], r[key], p.slug + ' ' + key);
    if (p.slug === 'lubbock-christian') {
      assert.equal(authority.association, 'TAPPS');
      assert.equal(r.association, 'NON_UIL_UNVERIFIED', 'leave registry intact in staging');
      assert.ok(['classification', 'division', 'district', 'format'].every(k => authority[k] === null));
      assert.equal(new URL(authority.source).hostname, 'www.lubbockchristian.org');
    } else {
      assert.equal(authority.association, 'UIL');
      assert.equal(new URL(authority.source).hostname, 'realignment.uiltexas.org');
    }
    const e = modules[p.slug];
    assert.equal(e.slug, p.slug);
    assert.equal(p.overview.length, 5);
    assert.ok(p.overview.join(' ').split(/\s+/).length >= 225, p.slug + ' substantive overview depth');
    assert.equal(p.faq.length, 6);
    assert.ok(p.faq.every(q => q.question.endsWith('?') && q.answer.split(/\s+/).length >= 6), p.slug + ' readable FAQ answers');
    assert.deepEqual(e.overview, p.overview);
    assert.deepEqual(e.faq, p.faq);
    assert.deepEqual(e.milestones, p.milestones);
    assert.equal(e.milestones.length, 3, p.slug + ' three sourced reader anchors');
    assert.equal(new Set(e.milestones.map(m => m.sourceUrl)).size, 3, p.slug + ' distinct anchor sources');
    assert.equal(watch.get(p.slug).sourceUrl, e.schedule.sourceUrl, p.slug + ' exact quarterly watch candidate matches school link');
    assert.equal(e.schedule.sourceUrl, p.primary);
    assert.ok((e.seo.title + ' | Texas Defined').length <= 68 && e.seo.description.length >= 65);
    for (const link of [p.primary, p.context, p.campusEvidence, ...e.milestones.map(m => m.sourceUrl), ...(e.venue ? [e.venue.sourceUrl] : [])]) {
      assert.equal(new URL(link).protocol, 'https:', p.slug + ' direct source');
    }
    for (const field of ['photo', 'season', 'coach']) assert.ok(!(field in e), p.slug + ' no invented evidence');

    const venueCheck = provenHome.get(p.slug);
    assert.ok(venueCheck.why.length >= 35, p.slug + ' positive or withheld rationale');
    if (venueCheck.status === 'supported-home') {
      assert.equal(e.venue?.name, venueCheck.name, p.slug + ' match exact proven home venue name');
      assert.equal(e.venue?.sourceUrl, venueCheck.source, p.slug + ' match direct home-use evidence');
      assert.equal(new URL(venueCheck.source).protocol, 'https:');
    } else {
      assert.equal(venueCheck.status, 'withheld');
      assert.ok(!e.venue, p.slug + ' no home field without current home evidence');
    }
    assert.ok(!e.venue?.address, p.slug + ' no unsourced gate');
  }
}
console.log('B032 PASS: 25 profiles, 125 overview paragraphs, 150 Q&A, 75 sourced milestones, 25 staged school/county pairs, 75 disjoint reservations, 25 county pins, 11 supported home venues, 24 UIL records and one preserved non-UIL club. No live route, indexing, or production certification.');
