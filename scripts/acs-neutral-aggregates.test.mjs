import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acsNumeric, neutralGeoId, readNeutralAggregates } from '../src/lib/acs-neutral-aggregates.ts';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../src/data/acs-2024-neutral-aggregates.json', import.meta.url),'utf8'));
test('all Texas geography IDs and tenure counts reconcile, absent commute is nullable', () => {
 const entries=Object.entries(data.rows);
 assert.equal(entries.length,2117);
 assert.equal(entries.filter(([id])=>id.startsWith('050')).length,254);
 assert.equal(entries.filter(([id])=>id.startsWith('160')).length,1863);
 for (const [id,r] of entries) {
   assert.match(id,/^(?:0500000US48\d{3}|1600000US48\d{5})$/);
   assert.equal(r[4], r[6]+r[8]);
   const v=readNeutralAggregates(r);
   if(r[12]===null || r[12]<0 || r[10]===0)assert.equal(v.meanOneWayMinutes,null);
 }
 assert.equal(data.sources.B08013.absentGeographies.length,210);
});
test('joined actual Houston, Harris, Loving rows and sentinel controls',()=>{
 const h=readNeutralAggregates(data.rows[neutralGeoId('county','48201')]);
 assert.equal(h.population.estimate,4838303);
 assert.equal(h.population.margin,null);
 assert.equal(h.population.marginRaw,-555555555);
 assert.equal(h.householdIncome.estimate,74983);
 const city=readNeutralAggregates(data.rows[neutralGeoId('place','4835000')]);
 assert.equal(city.population.estimate,2328253);
 assert.equal(city.meanOneWayMinutes,26646980/978341);
 assert.equal(readNeutralAggregates(data.rows[neutralGeoId('county','48301')]).meanOneWayMinutes,null);
 assert.equal(acsNumeric(0),0); assert.equal(acsNumeric(-666666666),null); assert.equal(acsNumeric(null),null);
 assert.equal(neutralGeoId('place','48201'),null);
 assert.equal(neutralGeoId('county','4835000'),null);
 assert.equal(neutralGeoId('county','06037'),null);
 assert.throws(()=>readNeutralAggregates([1,2]));
});