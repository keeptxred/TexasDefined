import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {B032_ASSIGNMENT,requireBatch032Assigned,batch032PreAssignmentView} from './football-b032-preassignment.mjs';
import {getBatch032Editorial} from '../../src/data/high-school-football/program-editorial-b032-loader.ts';
import {getVerifiedFootballSchoolIdentity} from '../../src/data/high-school-football/school-identities.ts';
const read=path=>JSON.parse(readFileSync(path));
const r=read('docs/football-authority/REGISTRY.json');
requireBatch032Assigned(r);
const prior=batch032PreAssignmentView(r);
assert.deepEqual(r.schoolRecords.filter((row,i)=>JSON.stringify(row)!==JSON.stringify(prior.schoolRecords[i])).map(x=>x.slug),B032_ASSIGNMENT.slugs);
for(const mutate of [x=>x.batch.slugs.reverse(),x=>{x.schoolRecords[0].name+=' changed'},x=>{x.completedBatches.at(-1).technicalAcceptance.chromeRunId++}]){
 const bad=structuredClone(r);mutate(bad); assert.throws(()=>requireBatch032Assigned(bad),/pinned B031/);
}
for(const row of read('docs/football-authority/preparation/BATCH032-IDENTITY-EVIDENCE.json').records){
 const found=getVerifiedFootballSchoolIdentity(row.slug);
 assert.equal(found?.mascot,row.mascot,row.slug);
 const copy=getBatch032Editorial(row.slug);
 assert.ok(copy?.seo&&copy.overview.length===5&&copy.faq.length===6,row.slug);
}
console.log('Exact 25 runtime mascot and app source profiles; three corrupted intake negatives');
