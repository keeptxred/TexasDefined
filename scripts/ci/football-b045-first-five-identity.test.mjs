import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH045_SOURCE_ROSTER as roster,BATCH045_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch045-prepared-evidence.ts';
import {BATCH045_AUTHORITY_FIRST_FIVE as pages} from '../../src/data/high-school-football/batch045-authority-first-five.ts';
const {records}=JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/preparation/BATCH045-FIRST-FIVE-IDENTITY-EVIDENCE.json',import.meta.url),'utf8'));
test('B045 first slice exact disjoint campus, mascot, watch, editorial source',()=>{assert.deepEqual(records.map(x=>x.slug),roster.slice(0,5).filter(x=>x.slug!=='san-perlita').map(x=>x.slug));assert.deepEqual(Object.keys(pages),records.map(x=>x.slug));assert.equal(new Set(county.slice(0,5).map(x=>x.nces??x.source)).size,5);assert.equal(new Set(records.map(x=>x.watch)).size,records.length);for(const x of records){const v=pages[x.slug];assert.ok(v.name.endsWith(x.mascot));assert.equal(v.watch,x.watch);if(!x.held)assert.ok(v.sources.includes(x.identitySource));else assert.ok(['san-antonio-legacy'].includes(x.slug));assert.ok(v.overview.join(' ').split(/\s+/).length>=225);}});

test('B045 source-only holds the Southwest Legacy alias instead of releasing a second physical institution',()=>{ const held=records.filter(x=>x.held);assert.deepEqual(held.map(x=>x.slug),['san-antonio-legacy']);assert.equal(county.find(x=>x.slug===held[0].slug).nces,'484095012867');assert.notEqual(county.find(x=>x.slug==='san-antonio-southwest').nces,county.find(x=>x.slug===held[0].slug).nces);});
