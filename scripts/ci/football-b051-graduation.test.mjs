import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {batch051PendingView,graduateBatch051,certifiedBatch051,batch051LiveEvidenceScope,batch051PreAssignmentView} from './football-b051-intake.mjs';
import {batch052PreAssignmentView} from './football-b052-intake.mjs';
const raw=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8')),current=batch052PreAssignmentView(raw);
test('B051 exact graduation is reversible and changes 25 assigned records only',()=>{
 if(current.batch.number!==51||current.batch.state!=='VERIFIED_BATCH_051_COMPLETE')return;
 assert.ok(certifiedBatch051(current));assert.equal(batch051LiveEvidenceScope(current),false);
 const pending=batch051PendingView(current);assert.notEqual(pending,current);assert.deepEqual(graduateBatch051(pending),current);
 assert.equal(current.counts.VERIFIED,1248);assert.equal(current.counts.NOT_REVIEWED,44);assert.equal(pending.counts.VERIFIED,1223);
 assert.equal(current.completedBatches.length,51);assert.deepEqual(current.completedBatches.slice(0,-1),pending.completedBatches);
 const changed=current.schoolRecords.filter((r,i)=>JSON.stringify(r)!==JSON.stringify(pending.schoolRecords[i]));
 assert.equal(changed.length,25);assert.deepEqual(changed.map(r=>r.slug),current.batch.slugs);
 for(const slug of ['mesquite-ptaa','pathway-academy','pawnee','priddy','san-antonio-legacy','san-perlita','utopia'])assert.deepEqual(current.schoolRecords.find(x=>x.slug===slug),pending.schoolRecords.find(x=>x.slug===slug));
 assert.equal(batch051PreAssignmentView(current).batch.number,50);
 for(const mutate of [r=>r.counts.VERIFIED++,r=>r.batch.technicalAcceptance.artifactId++,r=>r.schoolRecords.find(x=>x.batch===51).editorialHumanSignoff=true,r=>r.schoolRecords.find(x=>x.slug==='priddy').status='VERIFIED',r=>r.completedBatches.pop()]){
 const bad=structuredClone(current);mutate(bad);assert.equal(certifiedBatch051(bad),false);assert.throws(()=>batch051LiveEvidenceScope(bad));}
});
