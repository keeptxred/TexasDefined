import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH050_SOURCE_ROSTER as roster,BATCH050_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch050-prepared-evidence.ts';
import {BATCH050_AUTHORITY_FOURTH_FIVE as pages} from '../../src/data/high-school-football/batch050-authority-fourth-five.ts';
const {records}=JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/preparation/BATCH050-FOURTH-FIVE-IDENTITY-EVIDENCE.json',import.meta.url),'utf8'));
test('B050 fourth slice exact disjoint campus, mascot, watch, editorial source',()=>{assert.deepEqual(records.map(x=>x.slug),roster.slice(15,20).map(x=>x.slug));assert.deepEqual(Object.keys(pages),records.map(x=>x.slug));assert.equal(new Set(county.slice(0,20).map(x=>x.nces??x.source)).size,20);assert.equal(new Set(records.map(x=>x.watch)).size,5);for(const x of records){const v=pages[x.slug];if(!x.held)assert.ok(v.name.endsWith(x.mascot));assert.equal(v.watch,x.watch);if(!x.held)assert.ok(v.sources.includes(x.identitySource));else assert.ok(['uplift-hampton-prep','utopia','van-horn'].includes(x.slug));assert.ok(v.overview.join(' ').split(/\s+/).length>=225);}});
