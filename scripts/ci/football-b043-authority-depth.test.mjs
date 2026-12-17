import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH043_SOURCE_ROSTER as roster,BATCH043_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch043-prepared-evidence.ts';
const reg=JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8'));
test('B043 reservation protects all 25 unique canonical slots',()=>{assert.equal(roster.length,25);assert.equal(new Set(roster.map(x=>x.slug)).size,25);for(const x of roster){assert.equal(x.status,'NOT_REVIEWED');assert.equal(x.batch,null);assert.deepEqual(x,reg.schoolRecords.find(r=>r.slug===x.slug));assert.ok(!reg.batch.slugs.includes(x.slug)&&!reg.completedBatches.some(b=>b.slugs.includes(x.slug)));}});
test('B043 Rockwall and Rockwall-Heath retain separate NCES physical school points',()=>{assert.deepEqual(county.slice(0,2).map(x=>[x.slug,x.nces,x.address]),[['rockwall','483765004221','901 YELLOWJACKET LN'],['rockwall-heath','483765011000','801 LAURENCE DR']]);assert.ok(county.slice(0,2).every(x=>x.county==='rockwall'));});
