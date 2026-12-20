import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {batch033PreAssignmentView,B033_ASSIGNMENT} from './football-b033-intake.mjs';
import {certifiedBatch032,batch032PreAssignmentView} from './football-b032-preassignment.mjs';
import {BATCH033_PUBLICATION as pages} from '../../src/data/high-school-football/batch033-publication.ts';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),reg=read('docs/football-authority/REGISTRY.json'),ev=read('docs/football-authority/preparation/BATCH033-INTAKE-EVIDENCE.json');
test('exact assigned 25 reverse to immutable Batch032 certified registry',()=>{
 assert.deepEqual(reg.batch,B033_ASSIGNMENT);assert.equal(reg.schoolRecords.length,1292);
 const before=batch033PreAssignmentView(reg);assert.notEqual(before,reg);assert.ok(certifiedBatch032(before));assert.equal(batch032PreAssignmentView(reg).batch.number,31);
 assert.deepEqual(reg.counts,{...before.counts,VERIFIED:780,IMPLEMENTED:0,NOT_REVIEWED:512});assert.deepEqual(reg.completedBatches,before.completedBatches);
 assert.deepEqual(reg.schoolRecords.filter((x,i)=>JSON.stringify(x)!==JSON.stringify(before.schoolRecords[i])).map(x=>x.slug),reg.batch.slugs);
 for(const mutate of [x=>x.counts.VERIFIED++,x=>x.completedBatches[1].state='BAD',x=>x.schoolRecords[0].name='forged',x=>x.schoolRecords.find(y=>y.batch===33).status='VERIFIED']){const bad=structuredClone(reg);mutate(bad);assert.equal(batch033PreAssignmentView(bad),bad);assert.equal(batch032PreAssignmentView(bad),bad);}
});
test('source bundle and physical NCES records cover only exact proposed 25; not release-ready',()=>{
 assert.deepEqual(Object.keys(pages),reg.batch.slugs);assert.deepEqual(ev.rows.map(x=>x.slug),reg.batch.slugs);assert.equal(new Set(ev.rows.map(x=>x.campusId)).size,25);
 assert.ok(ev.rows.every(x=>x.primaryCountySource.includes(x.campusId)));assert.equal(ev.releaseReady,false);
 assert.equal(ev.rows.filter(x=>x.draftWords>=225).length,1);
 assert.equal(ev.rows.find(x=>x.slug==='marlin').currentDistrictAddress,'1400 Capps St');
});
