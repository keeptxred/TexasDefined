import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const roster = ["longview-spring-hill","loop","loraine","lorena","lorenzo","los-fresnos","louise","lovelady","lubbock","lubbock-christian","lubbock-cooper","lubbock-cooper-liberty","lubbock-coronado","lubbock-estacado","lubbock-monterey","lubbock-roosevelt","lucas-lovejoy","lueders-avoca","lufkin","luling","lumberton","lyford","lytle","mabank","madisonville"];
const read = () => JSON.parse(readFileSync(new URL('../../docs/football-authority/preparation/BATCH032-IDENTITY-EVIDENCE.json', import.meta.url), 'utf8'));
const shape = data => {
  assert.equal(data.batch, 32);
  assert.equal(data.status, 'STAGED_NOT_RUNTIME_VERIFIED');
  const ids = data.records.map(row => row.slug);
  assert.equal(ids.length, 25, 'missing or extra prospective identity row');
  assert.equal(new Set(ids).size, 25, 'duplicate prospective identity row');
  assert.deepEqual(ids, roster, 'exact reserved Batch032 identity order');
  assert.equal(data.activationPreconditions.length, 2);
  for (const row of data.records) {
    assert.equal(row.association, row.slug === 'lubbock-christian' ? 'TAPPS' : 'UIL');
    assert.ok(row.school.length >= 8 && row.evidence.length >= 24, row.slug + ' named identity evidence');
    assert.equal(new URL(row.schoolSource).protocol, 'https:', row.slug + ' school source');
    for (const field of ['color', 'colors', 'accentHex', 'logo']) assert.ok(!(field in row), 'unapproved identity decoration: ' + field);
    if (row.status === 'SOURCE_VERIFIED_NOT_RUNTIME_VERIFIED') {
      assert.ok(row.mascot && row.mascot !== row.school, row.slug + ' documented mascot required');
      assert.equal(new URL(row.mascotSource).protocol, 'https:', row.slug + ' first-party mascot source');
    } else {
      assert.equal(row.status, 'PRIMARY_MASCOT_UNRESOLVED');
      assert.equal(row.mascot, null);
      assert.equal(row.mascotSource, null);
      if (row.historicalMascot) assert.equal(new URL(row.historicalMascotSource).protocol, 'https:');
    }
  }
  return ids;
};

const data = read();
shape(data);
const missing = structuredClone(data);
missing.records.pop();
assert.throws(() => shape(missing), /missing or extra prospective identity row/);
const duplicate = structuredClone(data);
duplicate.records[24] = duplicate.records[0];
assert.throws(() => shape(duplicate), /duplicate prospective identity row/);
const gaps = data.records.filter(row => row.status !== 'SOURCE_VERIFIED_NOT_RUNTIME_VERIFIED').map(row => row.slug);
if (process.argv.includes('--require-ready')) assert.deepEqual(gaps, [], 'unresolved first-party mascot evidence prevents prospective runtime readiness');
console.log(JSON.stringify({canonicalIdentities: 25, mascotEvidence: 25 - gaps.length, unresolved: gaps, nativeNegativeCases: 2, runtimeVerified: false}));
