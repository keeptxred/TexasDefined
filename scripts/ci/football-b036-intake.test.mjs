import {batch039PreAssignmentView} from './football-b039-intake.mjs';
import {batch038PreAssignmentView} from './football-b038-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {B036_ASSIGNMENT,batch036PreAssignmentView,batch036LiveEvidenceScope,assertBatch036Worker,B035_PROTECTED_REGISTRY_BLOB,batch036PreGraduationView,certifiedBatch036,B036_CERTIFIED_STATE} from './football-b036-intake.mjs';
import {certifiedBatch035,batch035LiveEvidenceScope} from './football-b035-intake.mjs';
import {batch037PreAssignmentView} from './football-b037-intake.mjs';
const actual=batch037PreAssignmentView(batch038PreAssignmentView(batch039PreAssignmentView(JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8')))));
const reg=batch036PreGraduationView(actual);
const prior=batch036PreAssignmentView(reg);
const blob=r=>{const b=Buffer.from(JSON.stringify(r,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
test('exact pending assignment preserves prior immutable B035 and B034 hold',()=>{
 assert.notEqual(prior,reg);
 assert.equal(blob(prior),B035_PROTECTED_REGISTRY_BLOB);
 assert.equal(certifiedBatch035(prior),true);assert.equal(batch035LiveEvidenceScope(prior),false);
 assert.deepEqual(reg.batch,B036_ASSIGNMENT);
 assert.deepEqual(reg.counts,prior.counts);
 assert.deepEqual(reg.completedBatches,prior.completedBatches);
 assert.deepEqual(reg.schoolRecords.filter(x=>x.batch===36).map(x=>x.slug),B036_ASSIGNMENT.slugs);
 assert.equal(reg.schoolRecords.filter(x=>x.batch===36&&x.status==='NOT_REVIEWED').length,25);
 assert.deepEqual(reg.schoolRecords.find(x=>x.slug==='mesquite-ptaa'),prior.schoolRecords.find(x=>x.slug==='mesquite-ptaa'));
 assert.equal(batch036LiveEvidenceScope(reg),true);assert.equal(batch036LiveEvidenceScope(prior),false);
});
for(const [label,mutate] of [
 ['partial',r=>r.batch.slugs.pop()],
 ['duplicate',r=>r.batch.slugs[1]=r.batch.slugs[0]],
 ['substitution',r=>r.batch.slugs[0]='mesquite-ptaa'],
 ['reorder',r=>r.batch.slugs.reverse()],
 ['premature verification',r=>r.schoolRecords.find(x=>x.batch===36).status='VERIFIED'],
 ['premature implementation',r=>r.schoolRecords.find(x=>x.batch===36).status='IMPLEMENTED'],
 ['held campus changed',r=>r.schoolRecords.find(x=>x.slug==='mesquite-ptaa').batch=null],
 ['historical worker altered',r=>r.completedBatches.at(-1).technicalAcceptance.worker='wrong'],
 ['other canonical altered',r=>r.schoolRecords.find(x=>x.slug==='allen').name='Altered'],
 ['false graduation',r=>r.batch.state='VERIFIED_BATCH_036_COMPLETE']
])test('reject '+label,()=>{const bad=structuredClone(reg);mutate(bad);assert.equal(batch036PreAssignmentView(bad),bad);assert.throws(()=>batch036LiveEvidenceScope(bad));});
test('only exact Worker ID is accepted',()=>{
 const x='5237f3a2-d01a-401f-a899-31a8972d84cd';assert.doesNotThrow(()=>assertBatch036Worker(x,x));assert.throws(()=>assertBatch036Worker('same','same'));assert.throws(()=>assertBatch036Worker(x,''));
});

if(actual.batch.state===B036_CERTIFIED_STATE)test('exact immutable B036 closure and historical-proof negative controls',()=>{
 assert.ok(certifiedBatch036(actual));assert.notEqual(reg,actual);assert.equal(batch036LiveEvidenceScope(actual),false);
 assert.deepEqual(batch036PreAssignmentView(actual),prior);assert.equal(actual.counts.VERIFIED,879);assert.equal(actual.counts.NOT_REVIEWED,413);
 assert.deepEqual(actual.schoolRecords.find(x=>x.slug==='mesquite-ptaa'),prior.schoolRecords.find(x=>x.slug==='mesquite-ptaa'));
 for(const mutate of [r=>r.batch.technicalAcceptance.artifactId++,r=>r.counts.VERIFIED++,r=>r.completedBatches.pop(),r=>r.completedBatches[34].technicalAcceptance.worker='wrong',r=>r.schoolRecords.find(x=>x.slug==='mesquite-ptaa').status='VERIFIED',r=>r.schoolRecords.find(x=>x.slug==='mount-pleasant').actualProductionVerified=false,r=>r.schoolRecords.find(x=>x.slug==='mount-pleasant').editorialHumanSignoff=true,r=>r.schoolRecords.find(x=>x.slug==='mount-pleasant').productionWorkerVersion='wrong',r=>r.schoolRecords.push(r.schoolRecords[0])]){
  const bad=structuredClone(actual);mutate(bad);assert.equal(certifiedBatch036(bad),false);assert.equal(batch036PreGraduationView(bad),bad);assert.throws(()=>batch036LiveEvidenceScope(bad));
 }
});
