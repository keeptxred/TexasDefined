import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {BATCH034_PUBLICATION as profiles} from '../../src/data/high-school-football/batch034-publication.ts';
const {records}=JSON.parse(readFileSync('docs/football-authority/preparation/BATCH034-FIRST-FIVE-IDENTITY-EVIDENCE.json','utf8'));
test('first five have distinct exact campus IDs and usable sourced profiles without clearing the PTAA hold',()=>{
 assert.deepEqual(records.map(x=>x.slug),Object.keys(profiles).slice(0,5));
 assert.equal(new Set(records.map(x=>x.campusId)).size,5);
 assert.equal(new Set(records.map(x=>x.watch)).size,5);
 assert.ok(!profiles['mesquite-ptaa']);
 for(const x of records){const r=profiles[x.slug];assert.match(x.campusId,/^48[0-9]{10}$/);assert.match(x.identitySource,/^https:/);assert.equal(r.county,x.county);assert.equal(r.countySource,x.countySource);assert.equal(r.watch,x.watch);assert.ok(r.body.join(' ').trim().split(/\s+/).length>=225,x.slug);assert.equal(r.faq.length,6);assert.equal(r.milestones.length,3);}
});
