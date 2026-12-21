import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH045_SOURCE_ROSTER as roster,BATCH045_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch045-prepared-evidence.ts';
import {BATCH045_AUTHORITY_SECOND_FIVE as pages} from '../../src/data/high-school-football/batch045-authority-second-five.ts';
const {records}=JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/preparation/BATCH045-SECOND-FIVE-IDENTITY-EVIDENCE.json',import.meta.url),'utf8'));
test('B045 second slice exact disjoint campus, mascot, watch, editorial source',()=>{assert.deepEqual(records.map(x=>x.slug),roster.slice(5,10).filter(x=>x.slug!=='san-perlita').map(x=>x.slug));assert.deepEqual(Object.keys(pages),records.map(x=>x.slug));assert.equal(new Set(county.slice(0,10).map(x=>x.nces??x.source)).size,10);assert.equal(new Set(records.map(x=>x.watch)).size,records.length);for(const x of records){const v=pages[x.slug];assert.ok(v.name.endsWith(x.mascot));assert.equal(v.watch,x.watch);if(!x.held)assert.ok(v.sources.includes(x.identitySource));else assert.ok(['san-antonio-legacy'].includes(x.slug));assert.ok(v.overview.join(' ').split(/\s+/).length>=225);}});
