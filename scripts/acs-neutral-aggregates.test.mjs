import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acsNumeric, neutralGeoId, readNeutralAggregates } from '../src/lib/acs-neutral-aggregates.ts';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../src/data/acs-2024-neutral-aggregates.json', import.meta.url),'utf8'));
const originalPins={"B01003":"38d1a992bb058d184009b10b9b34987279aee575e4323165cfb5706c69b6ca90","B19013":"b25a176b0e6c339b6f3a2a0d3d8446bf06f5f080b4395993ec9a8313efb1c229","B25003":"68e963e1ed60fcf6b0658579cefc6498b7a9eb780b9f3e87fd1b9775c4d4ac6c","B08303":"1b9b9243afe6656fa8d760830b0b760e7de759752b49510175fd1853e1c016de","B08013":"6939fdfa046fd5bb829ec8da9549e66298cc740f6a3f5dd60e1920a08e3083fb"};
const originalAnchors={"0500000US48201":[4838303,-555555555,74983,639,1757164,3293,961437,6862,795727,6574,1999414,10030,58031260,442414],"1600000US4835000":[2328253,196,64813,822,930404,3659,391519,4830,538885,4871,978341,7818,26646980,315288],"0500000US48301":[33,30,51250,617,27,29,3,4,24,28,26,28,null,null]};
const original=Object.entries(originalPins).every(([k,v])=>data.sources[k].sha256===v);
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
 for(const id of data.sources.B08013.absentGeographies){assert.deepEqual(data.rows[id].slice(12),[null,null]);}
 if(original)assert.equal(data.sources.B08013.absentGeographies.length,210);
});
test('joined actual Houston, Harris, Loving rows and sentinel controls',()=>{
 if(original)for(const [k,r] of Object.entries(originalAnchors))assert.deepEqual(data.rows[k],r);
 const h=readNeutralAggregates(originalAnchors[neutralGeoId('county','48201')]);
 assert.equal(h.population.estimate,4838303);
 assert.equal(h.population.margin,null);
 assert.equal(h.population.marginRaw,-555555555);
 assert.equal(h.householdIncome.estimate,74983);
 const city=readNeutralAggregates(originalAnchors[neutralGeoId('place','4835000')]);
 assert.equal(city.population.estimate,2328253);
 assert.equal(city.meanOneWayMinutes,26646980/978341);
 assert.equal(readNeutralAggregates(originalAnchors[neutralGeoId('county','48301')]).meanOneWayMinutes,null);
 assert.equal(acsNumeric(0),0); assert.equal(acsNumeric(-666666666),null); assert.equal(acsNumeric(null),null);
 assert.equal(neutralGeoId('place','48201'),null);
 assert.equal(neutralGeoId('county','4835000'),null);
 assert.equal(neutralGeoId('county','06037'),null);
 assert.throws(()=>readNeutralAggregates([1,2]));
});