import {batch047PreAssignmentView} from './football-b047-intake.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {batch046PendingView,graduateBatch046,certifiedBatch046,batch046LiveEvidenceScope,batch046PreAssignmentView} from './football-b046-intake.mjs';
const raw=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8')),current=batch047PreAssignmentView(raw);
test('B046 exact graduation is reversible and changes 25 assigned records only',()=>{
 if(current.batch.number!==46||current.batch.state!=='VERIFIED_BATCH_046_COMPLETE')return;
 assert.ok(certifiedBatch046(current));assert.equal(batch046LiveEvidenceScope(current),false);
 const pending=batch046PendingView(current);assert.notEqual(pending,current);assert.deepEqual(graduateBatch046(pending),current);
 assert.equal(current.counts.VERIFIED,1124);assert.equal(current.counts.NOT_REVIEWED,168);assert.equal(pending.counts.VERIFIED,1099);
 assert.equal(current.completedBatches.length,46);assert.deepEqual(current.completedBatches.slice(0,-1),pending.completedBatches);
 const changed=current.schoolRecords.filter((r,i)=>JSON.stringify(r)!==JSON.stringify(pending.schoolRecords[i]));
 assert.equal(changed.length,25);assert.deepEqual(changed.map(r=>r.slug),current.batch.slugs);
 for(const slug of ['mesquite-ptaa','pathway-academy','pawnee','priddy','san-antonio-legacy','san-perlita'])assert.deepEqual(current.schoolRecords.find(x=>x.slug===slug),pending.schoolRecords.find(x=>x.slug===slug));
 assert.equal(batch046PreAssignmentView(current).batch.number,45);
 for(const mutate of [r=>r.counts.VERIFIED++,r=>r.batch.technicalAcceptance.artifactId++,r=>r.schoolRecords.find(x=>x.batch===46).editorialHumanSignoff=true,r=>r.schoolRecords.find(x=>x.slug==='priddy').status='VERIFIED',r=>r.completedBatches.pop()]){
 const bad=structuredClone(current);mutate(bad);assert.equal(certifiedBatch046(bad),false);assert.throws(()=>batch046LiveEvidenceScope(bad));}
});
