import {batch041PreAssignmentView} from './football-b041-intake.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {assignBatch042,batch042PreAssignmentView,batch042LiveEvidenceScope,B042_ROWS} from './football-b042-intake.mjs';
const raw=JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url)));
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
