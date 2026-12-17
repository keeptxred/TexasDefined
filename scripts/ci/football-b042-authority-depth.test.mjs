import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH042_SOURCE_ROSTER as roster,BATCH042_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch042-prepared-evidence.ts';
const reg=JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8'));
test('B042 reservation protects all 25 unique canonical slots',()=>{assert.equal(roster.length,25);assert.equal(new Set(roster.map(x=>x.slug)).size,25);for(const x of roster){assert.equal(x.status,'NOT_REVIEWED');assert.equal(x.batch,null);assert.deepEqual(x,reg.schoolRecords.find(r=>r.slug===x.slug));}});
test('B042 first physical points separate Rice ISD and four Richardson ISD campuses',()=>{assert.deepEqual(county.map(x=>x.slug),roster.slice(0,5).map(x=>x.slug));assert.equal(new Set(county.map(x=>x.nces)).size,5);assert.deepEqual(county.map(x=>x.county),['navarro','dallas','dallas','dallas','dallas']);assert.equal(county[0].nces,'483696008005');assert.equal(county[3].address,'9449 CHURCH RD');});
