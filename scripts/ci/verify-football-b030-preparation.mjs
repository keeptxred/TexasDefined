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
console.log('Batch 030 staged identities/primary links, unique openings and no overlap: PASS (25/25; no production certification)');
