import {batch049PreAssignmentView} from './football-b049-intake.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {batch048PendingView,graduateBatch048,certifiedBatch048,batch048LiveEvidenceScope,batch048PreAssignmentView} from './football-b048-intake.mjs';
const raw=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8')),current=batch049PreAssignmentView(raw);
test('B048 exact graduation is reversible and changes 25 assigned records only',()=>{
 if(current.batch.number!==48||current.batch.state!=='VERIFIED_BATCH_048_COMPLETE')return;
 assert.ok(certifiedBatch048(current));assert.equal(batch048LiveEvidenceScope(current),false);
 const pending=batch048PendingView(current);assert.notEqual(pending,current);assert.deepEqual(graduateBatch048(pending),current);
 assert.equal(current.counts.VERIFIED,1174);assert.equal(current.counts.NOT_REVIEWED,118);assert.equal(pending.counts.VERIFIED,1149);
 assert.equal(current.completedBatches.length,48);assert.deepEqual(current.completedBatches.slice(0,-1),pending.completedBatches);
 const changed=current.schoolRecords.filter((r,i)=>JSON.stringify(r)!==JSON.stringify(pending.schoolRecords[i]));
 assert.equal(changed.length,25);assert.deepEqual(changed.map(r=>r.slug),current.batch.slugs);
 for(const slug of ['mesquite-ptaa','pathway-academy','pawnee','priddy','san-antonio-legacy','san-perlita'])assert.deepEqual(current.schoolRecords.find(x=>x.slug===slug),pending.schoolRecords.find(x=>x.slug===slug));
 assert.equal(batch048PreAssignmentView(current).batch.number,47);
 for(const mutate of [r=>r.counts.VERIFIED++,r=>r.batch.technicalAcceptance.artifactId++,r=>r.schoolRecords.find(x=>x.batch===48).editorialHumanSignoff=true,r=>r.schoolRecords.find(x=>x.slug==='priddy').status='VERIFIED',r=>r.completedBatches.pop()]){
 const bad=structuredClone(current);mutate(bad);assert.equal(certifiedBatch048(bad),false);assert.throws(()=>batch048LiveEvidenceScope(bad));}
});
