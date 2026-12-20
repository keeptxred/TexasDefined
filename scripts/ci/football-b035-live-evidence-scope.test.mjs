import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {batch035LiveEvidenceScope,batch035PreAssignmentView,assertBatch035Worker} from './football-b035-intake.mjs';
const active=JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url)));
test('actual protected candidate runs, exact predecessor skips',()=>{
 assert.equal(batch035LiveEvidenceScope(active),true);
 assert.equal(batch035LiveEvidenceScope(batch035PreAssignmentView(active)),false);
});
test('claimed cohort cannot hide as success skipped or omit an assigned row',()=>{
 for(const mutate of [r=>r.batch.number=34,r=>r.batch.state='ASSIGNED_BATCH_034',r=>r.schoolRecords.splice(r.schoolRecords.findIndex(x=>x.batch===35),1)]){
  const c=structuredClone(active);mutate(c);assert.throws(()=>batch035LiveEvidenceScope(c),/Invalid Batch035/);
 }
});
test('wrong, empty, or missing Worker is never accepted',()=>{
 const a='5237f3a2-d01a-401f-a899-31a8972d84cd';
 assert.doesNotThrow(()=>assertBatch035Worker(a,a));
 for(const x of [null,'','00000000-0000-0000-0000-000000000000'])assert.throws(()=>assertBatch035Worker(x,a),/mismatch/);
 assert.throws(()=>assertBatch035Worker('same','same'),/mismatch/);
});
