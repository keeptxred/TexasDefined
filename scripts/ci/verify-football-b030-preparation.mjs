import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const reg = read('../../docs/football-authority/REGISTRY.json');
const reserved = ["lamesa","lamesa-klondike","lampasas","lancaster","langham-creek","laredo-alexander","laredo-cigarroa","laredo-johnson","laredo-martin","laredo-nixon","laredo-united","laredo-united-south","lazbuddie","league-city-clear-creek","league-city-clear-falls","league-city-clear-springs","leakey","leander","leander-glenn","leander-rouse","lefors","lenorah-grady","leonard","levelland","lewisville"];
const shards = ["01-LAMESA-LANGHAM","02-LAREDO-ALEXANDER-NIXON","03-UNITED-CLEAR-FALLS","04-CLEAR-SPRINGS-ROUSE","05-LEFORS-LEWISVILLE"].map(file => read('../../docs/football-authority/preparation/BATCH030-' + file + '.json'));
assert.ok(shards.every(x => x.productionVerified === false && x.programs.length === 5));
const programs = shards.flatMap(x => x.programs);
assert.equal(new Set(reserved).size, 25);
assert.deepEqual(programs.map(x => x.slug), reserved);
const overview = programs.flatMap(x => x.overview);
assert.equal(new Set(overview).size, overview.length, 'unique opening draft copy');
for (const p of programs) {
  const matches = reg.schoolRecords.filter(r => r.slug === p.slug);
  assert.equal(matches.length, 1, p.slug + ' canonical record');
  const [r] = matches;
  assert.equal(r.status, 'NOT_REVIEWED', p.slug);
  assert.equal(r.batch, null, p.slug);
  assert.ok(!reg.batch.slugs.includes(p.slug), p.slug + ' not in active batch');
  assert.ok(!reg.completedBatches.some(b => b.slugs.includes(p.slug)), p.slug + ' not certified');
  assert.ok(p.overview.length >= 2);
  for (const url of [p.primary, p.context, p.uil ?? p.alignment.source]) assert.equal(new URL(url).protocol, 'https:');
  if (typeof p.alignment === 'object') {
    for (const key of ['classification', 'division', 'district', 'format']) assert.equal(p.alignment[key], r[key], p.slug + ' ' + key);
  } else {
    assert.equal(p.alignment, r.classification + (r.division === 1 ? ' DI' : r.division === 2 ? ' DII' : '') + ' District ' + r.district, p.slug);
  }
}

const normalize = value => value.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
const faqs = programs.flatMap(p => p.faqDrafts);
const stagedDepth = programs.filter(p => p.authorityDepthReviewed === true);
assert.deepEqual(stagedDepth.map(p => p.slug), reserved.slice(0, 25), 'first twenty-five completed detail pass');
assert.equal(faqs.length, 50 + 4 * stagedDepth.length, 'staged reader-facing answer count');
for (const key of ['question', 'answer']) assert.equal(new Set(faqs.map(f => normalize(f[key]))).size, faqs.length, 'no duplicate ' + key);
for (const p of programs) {
  assert.ok(p.overview.length >= 3, p.slug + ' standalone editorial content');
  assert.equal(p.faqDrafts.length, p.authorityDepthReviewed ? 6 : 2, p.slug + ' answer count');
  if (p.authorityDepthReviewed) {
    assert.equal(p.overview.length, 5, p.slug + ' five distinct overview sections');
    assert.ok(p.overview.join(' ').split(/\s+/).length >= 225, p.slug + ' substantial reader-facing overview');
    assert.ok(p.datedEvidence.length >= 2, p.slug + ' at least two dated source records alongside alignment');
    for (const url of p.relatedOfficialSources) assert.equal(new URL(url).protocol, 'https:', p.slug);
  }
  for (const f of p.faqDrafts) {
    assert.ok(f.question.endsWith('?'), p.slug + ' meaningful question');
    assert.ok(f.answer.split(/\s+/).length >= 12, p.slug + ' concrete answer');
  }
  if (p.additionalEvidence) assert.equal(new URL(p.additionalEvidence.source).protocol, 'https:', p.slug + ' public evidence');
  assert.ok(!p.faqThemes && !p.faqDraft, p.slug + ' no dangling outline');
}


const editorials = shards.flatMap((_, i) => {
  const path = '../../src/data/high-school-football/program-editorial-b030-group-' + (i + 1) + '.ts';
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const match = source.match(/ = (\{[\s\S]+\}) satisfies Record<string, FootballProgramEditorial>;/);
  assert.ok(match, 'typed staging module ' + (i + 1));
  return Object.values(JSON.parse(match[1]));
});
assert.deepEqual(editorials.map(e => e.slug), reserved);
for (const [i, p] of programs.entries()) {
  const e = editorials[i];
  assert.deepEqual(e.overview, p.overview);
  assert.deepEqual(e.faq, p.faqDrafts);
  if (p.authorityDepthReviewed) {
    assert.ok(e.milestones.length >= 3, p.slug + ' individually sourced timeline');
    assert.deepEqual(e.milestones.slice(-p.datedEvidence.length), p.datedEvidence);
    assert.equal(new Set(e.milestones.map(m => m.title)).size, e.milestones.length, p.slug + ' no duplicates in timeline');
  }
  assert.ok(e.seo.title.length <= 65 && e.seo.description.length >= 65, p.slug + ' route metadata');
  for (const url of [e.schedule.sourceUrl, ...e.milestones.map(m => m.sourceUrl), ...(e.venue ? [e.venue.sourceUrl] : [])]) {
    assert.equal(new URL(url).protocol, 'https:', p.slug + ' app evidence');
  }
  for (const field of ['photo', 'season', 'coach']) assert.ok(!(field in e), p.slug + ' exclude unverified ' + field);
  assert.ok(!e.venue?.address, p.slug + ' no implied spectator entrance');
}

const campusSource = readFileSync(new URL('../../src/data/high-school-football/batch030-prepared-county-evidence.ts', import.meta.url), 'utf8');
const campusMatch = campusSource.match(/ = (\[[\s\S]+\]) as const;/);
assert.ok(campusMatch, 'parse campus evidence without invoking app runtime');
const campus = JSON.parse(campusMatch[1]);
assert.deepEqual(campus.map(c => c.slug), reserved, 'one campus county record per exact ordered school');
for (const pin of campus) {
  const p = programs.find(record => record.slug === pin.slug);
  assert.equal(pin.county, p.county.toLowerCase().replaceAll(' ', '-'), pin.slug + ' campus county matches dossier');
  assert.equal(new URL(pin.source).protocol, 'https:');
}
const independent = {"lancaster":"dallas","laredo-johnson":"webb","laredo-united":"webb","lazbuddie":"parmer","leakey":"real","leander-glenn":"williamson","leonard":"fannin","levelland":"hockley"};
for (const [slug, county] of Object.entries(independent)) {
  const pin = campus.find(c => c.slug === slug);
  assert.equal(pin.county, county, slug + ' independently corroborated');
  assert.equal(new URL(pin.addressSource).protocol, 'https:', slug + ' exact school location source');
}
assert.ok(!campus.find(c => c.slug === 'leonard').address, 'Leonard county source is not a high school entrance');
const lampasasGuide = editorials.find(e => e.slug === 'lampasas');
const lampasasDraft = programs.find(e => e.slug === 'lampasas');
assert.equal(lampasasGuide.venue.name, 'Badger Stadium');
assert.equal(lampasasGuide.venue.sourceUrl, 'https://www.lisdtx.org/Athletics/');
assert.equal(lampasasDraft.additionalEvidence.source, 'https://www.lrhsathletics.net/sport/football/boys/?tab=schedule');
assert.equal(campus.find(c => c.slug === 'lampasas').address, '2716 U.S. 281', 'campus address stays separate');
assert.ok(!lampasasGuide.venue.address);
assert.doesNotMatch(JSON.stringify([lampasasGuide, lampasasDraft]), /Art Briles|Mike Copeland/i, 'away listing must not define Lampasas home venue');

console.log('Batch 030 staged identities/primary links, unique openings, staged authority depth and distinct answers, and no overlap: PASS (25/25; no production certification)');
