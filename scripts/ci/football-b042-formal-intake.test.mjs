import {batch043PreAssignmentView} from './football-b043-intake.mjs';
import {batch041PreAssignmentView} from './football-b041-intake.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {assignBatch042,batch042PreAssignmentView,batch042LiveEvidenceScope,B042_ROWS,graduateBatch042,batch042PendingView,certifiedBatch042} from './football-b042-intake.mjs';
const raw=batch043PreAssignmentView(JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url))));
const base=batch042PreAssignmentView(raw);
test('formal projector changes exactly 25 batch reservations and reverses byte-order-sensitive object',()=>{
 const next=assignBatch042(base);
 assert.deepEqual(next.counts,base.counts);
 assert.deepEqual(next.completedBatches,base.completedBatches);
 assert.deepEqual(next.schoolRecords.filter((row,i)=>row!==base.schoolRecords[i]).map(r=>[r.id,r.slug,r.url]),B042_ROWS);
 assert.deepEqual(batch042PreAssignmentView(next),base);
 assert.equal(batch042LiveEvidenceScope(next),true);
 assert.deepEqual(batch041PreAssignmentView(next),batch041PreAssignmentView(base));
 for(const slug of ['mesquite-ptaa','pathway-academy','pawnee','priddy'])assert.deepEqual(next.schoolRecords.find(r=>r.slug===slug),base.schoolRecords.find(r=>r.slug===slug));
});
test('changed count, canonical URL, ordering, certification, or unrelated mutable data cannot project',()=>{
 const good=assignBatch042(base);
 for(const mutate of [r=>r.counts.VERIFIED++,r=>r.schoolRecords.find(x=>x.batch===42).url='/different',r=>r.batch.slugs.reverse(),r=>{r.schoolRecords.find(x=>x.batch===42).status='VERIFIED'},r=>r.createdAt='2026-12-22']){
  const bad=structuredClone(good);mutate(bad);assert.equal(batch042PreAssignmentView(bad),bad);assert.throws(()=>batch042LiveEvidenceScope(bad),/invalid exact B042 intake/);
 }
});

test('actual graduation changes exactly 25 records and reverses the immutable prior registry',()=>{const pending=batch042PendingView(raw);assert.notEqual(pending,raw);assert.equal(batch042LiveEvidenceScope(raw),false);assert.equal(batch042LiveEvidenceScope(pending),true);assert.deepEqual(graduateBatch042(pending),raw);assert.equal(raw.counts.VERIFIED,1026);assert.equal(raw.counts.NOT_REVIEWED,266);assert.deepEqual(raw.schoolRecords.filter((r,i)=>JSON.stringify(r)!==JSON.stringify(pending.schoolRecords[i])).map(x=>[x.id,x.slug,x.url]),B042_ROWS);for(const mutate of [r=>r.counts.VERIFIED++,r=>r.batch.technicalAcceptance.worker='wrong',r=>r.schoolRecords.find(x=>x.slug==='priddy').status='VERIFIED',r=>r.completedBatches[0].number=-1]){const bad=structuredClone(raw);mutate(bad);assert.equal(certifiedBatch042(bad),false);}});
