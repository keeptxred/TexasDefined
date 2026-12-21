import {batch039PreAssignmentView} from './football-b039-intake.mjs';
import {batch038PreAssignmentView} from './football-b038-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {B037_ASSIGNMENT,batch037PreAssignmentView,batch037LiveEvidenceScope,assertBatch037Worker,B036_PROTECTED_REGISTRY_BLOB,batch037PreGraduationView,certifiedBatch037,B037_CERTIFIED_STATE} from './football-b037-intake.mjs';
import {certifiedBatch036,batch036LiveEvidenceScope} from './football-b036-intake.mjs';
const actual=batch038PreAssignmentView(batch039PreAssignmentView(JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8'))));
const reg=batch037PreGraduationView(actual);
const prior=batch037PreAssignmentView(reg);
const blob=r=>{const b=Buffer.from(JSON.stringify(r,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
test('exact pending 25 B037 schools preserve previous immutable B036 and PTAA hold',()=>{
 assert.notEqual(prior,reg);
 assert.equal(blob(prior),B036_PROTECTED_REGISTRY_BLOB);
 assert.equal(certifiedBatch036(prior),true);assert.equal(batch036LiveEvidenceScope(prior),false);
 assert.deepEqual(reg.batch,B037_ASSIGNMENT);
 assert.deepEqual(reg.counts,prior.counts);
 assert.deepEqual(reg.completedBatches,prior.completedBatches);
 assert.deepEqual(reg.schoolRecords.filter(x=>x.batch===37).map(x=>x.slug),B037_ASSIGNMENT.slugs);
 assert.equal(reg.schoolRecords.filter(x=>x.batch===37&&x.status==='NOT_REVIEWED').length,25);
 assert.deepEqual(reg.schoolRecords.find(x=>x.slug==='mesquite-ptaa'),prior.schoolRecords.find(x=>x.slug==='mesquite-ptaa'));
 assert.equal(batch037LiveEvidenceScope(reg),true);assert.equal(batch037LiveEvidenceScope(prior),false);
});
for(const [label,mutate] of [
 ['partial',r=>r.batch.slugs.pop()],
 ['duplicate',r=>r.batch.slugs[1]=r.batch.slugs[0]],
 ['substitution',r=>r.batch.slugs[0]='mesquite-ptaa'],
 ['reorder',r=>r.batch.slugs.reverse()],
 ['premature verification',r=>r.schoolRecords.find(x=>x.batch===37).status='VERIFIED'],
 ['premature implementation',r=>r.schoolRecords.find(x=>x.batch===37).status='IMPLEMENTED'],
 ['held campus changed',r=>r.schoolRecords.find(x=>x.slug==='mesquite-ptaa').batch=null],
 ['historic B036 Worker altered',r=>r.completedBatches.at(-1).technicalAcceptance.worker='wrong'],
 ['historic B036 certified row altered',r=>r.schoolRecords.find(x=>x.slug==='mount-pleasant').editorialHumanSignoff=true],
 ['unrelated canonical altered',r=>r.schoolRecords.find(x=>x.slug==='allen').name='Altered'],
 ['false graduation',r=>r.batch.state='VERIFIED_BATCH_037_COMPLETE']
])test('reject '+label,()=>{const bad=structuredClone(reg);mutate(bad);assert.equal(batch037PreAssignmentView(bad),bad);assert.throws(()=>batch037LiveEvidenceScope(bad));});
test('only exact Worker ID is accepted',()=>{
 const x='5237f3a2-d01a-401f-a899-31a8972d84cd';assert.doesNotThrow(()=>assertBatch037Worker(x,x));assert.throws(()=>assertBatch037Worker('same','same'));assert.throws(()=>assertBatch037Worker(x,''));
});

if(actual.batch.state===B037_CERTIFIED_STATE)test('exact immutable B037 closure and historical-proof negative controls',()=>{
 assert.ok(certifiedBatch037(actual));assert.notEqual(reg,actual);assert.equal(batch037LiveEvidenceScope(actual),false);
 assert.deepEqual(batch037PreAssignmentView(actual),prior);assert.equal(actual.counts.VERIFIED,904);assert.equal(actual.counts.NOT_REVIEWED,388);
 assert.deepEqual(actual.schoolRecords.find(x=>x.slug==='mesquite-ptaa'),prior.schoolRecords.find(x=>x.slug==='mesquite-ptaa'));
 for(const mutate of [r=>r.batch.technicalAcceptance.artifactId++,r=>r.counts.VERIFIED++,r=>r.completedBatches.pop(),r=>r.completedBatches[35].technicalAcceptance.worker='wrong',r=>r.schoolRecords.find(x=>x.slug==='mesquite-ptaa').status='VERIFIED',r=>r.schoolRecords.find(x=>x.slug==='newton').actualProductionVerified=false,r=>r.schoolRecords.find(x=>x.slug==='newton').editorialHumanSignoff=true,r=>r.schoolRecords.find(x=>x.slug==='newton').productionWorkerVersion='wrong',r=>r.schoolRecords.push(r.schoolRecords[0])]){
  const bad=structuredClone(actual);mutate(bad);assert.equal(certifiedBatch037(bad),false);assert.equal(batch037PreGraduationView(bad),bad);assert.throws(()=>batch037LiveEvidenceScope(bad));
 }
});
