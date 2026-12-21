import {batch039PreAssignmentView} from './football-b039-intake.mjs';
import {batch038PreAssignmentView} from './football-b038-intake.mjs';
import {batch035PreAssignmentView} from './football-b035-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {batch034PreAssignmentView as prior,B034_HOLD,B034_PENDING,B034_RESERVATIONS,B034_PROFILES,batch034LiveEvidenceScope,certifiedBatch034} from './football-b034-intake.mjs';
import {batch036PreAssignmentView} from './football-b036-intake.mjs';
import {batch037PreAssignmentView} from './football-b037-intake.mjs';
const actual=batch035PreAssignmentView(batch036PreAssignmentView(batch037PreAssignmentView(batch038PreAssignmentView(batch039PreAssignmentView(JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url))))))));
const base=actual.batch.number===34?prior(actual):actual;
const school=reg=>reg.schoolRecords.find(x=>x.slug===B034_HOLD);
const candidate={...base,batch:{number:34,state:B034_PENDING,slugs:[...B034_RESERVATIONS],heldSlugs:[B034_HOLD],maxSchoolsPerBatch:25,implementedOnBranch:24,individuallyVerified:0,remainingAssigned:25,remainingToImplement:1,remainingToVerify:25,noNextBatchAssigned:true},counts:{...base.counts,IMPLEMENTED:24,NOT_REVIEWED:463},schoolRecords:base.schoolRecords.map(x=>B034_RESERVATIONS.includes(x.slug)?{...x,batch:34,status:x.slug===B034_HOLD?'NOT_REVIEWED':'IMPLEMENTED'}:x)};
test('exact pending exception projects to immutable Batch033 history',()=>{assert.deepEqual(prior(candidate),base);assert.equal(B034_PROFILES.length,24);assert.notEqual(prior(candidate),candidate);});
for(const [name, mutate] of [
 ['only 24 reservations',r=>r.batch.slugs.splice(21,1)],
 ['replacement',r=>r.batch.slugs[21]='midland-legacy'],
 ['duplicate',r=>r.batch.slugs[21]=r.batch.slugs[20]],
 ['wrong batch',r=>r.batch.number++],
 ['hold omitted',r=>school(r).batch=null],
 ['hold implemented',r=>school(r).status='IMPLEMENTED'],
 ['hold verified',r=>school(r).status='VERIFIED'],
 ['hold fake proof',r=>school(r).technicalBrowserRun=1],
 ['historical tamper',r=>r.completedBatches[0].individuallyVerified=0],
 ['fake aggregate count',r=>r.counts.VERIFIED=829],
 ['premature certificate',r=>r.batch.state='VERIFIED_BATCH_034_COMPLETE'],
 ['self-asserted evidence',r=>r.batch.technicalAcceptance={schoolCount:24}]
])test('reject '+name,()=>{const changed=structuredClone(candidate);mutate(changed);assert.equal(prior(changed),changed);});

test('exact active Batch034 starts the live evidence job; unrelated cohorts skip',()=>{
 assert.equal(batch034LiveEvidenceScope(base),false);
 assert.equal(batch034LiveEvidenceScope(candidate),true);
});
test('a claimed Batch034 cannot silently skip or alter the held campus',()=>{
 const wrong=structuredClone(candidate);wrong.batch.number=33;
 assert.throws(()=>batch034LiveEvidenceScope(wrong),/Invalid Batch034/);
 const bad=structuredClone(candidate);bad.batch.state='ASSIGNED_BATCH_033';
 assert.throws(()=>batch034LiveEvidenceScope(bad),/Invalid Batch034/);
 const held=structuredClone(candidate);school(held).status='VERIFIED';
 assert.throws(()=>batch034LiveEvidenceScope(held),/Invalid Batch034/);
});

test('the archived one-time certificate accepts only exact verified rows and preserves the original held campus',()=>{
 if(actual.batch.state!=='VERIFIED_BATCH_034_24_COMPLETE_WITH_MESQUITE_PTAA_HOLD')return;
 assert.ok(certifiedBatch034(actual));
 assert.equal(batch034LiveEvidenceScope(actual),false);
 assert.equal(school(actual).status,'NOT_REVIEWED');
 assert.equal(actual.counts.VERIFIED,829);
 for(const change of [
   x=>school(x).status='VERIFIED',
   x=>x.batch.technicalAcceptance.chromeArtifactId++,
   x=>x.completedBatches[32].individuallyVerified--,
   x=>x.schoolRecords.find(r=>r.slug===B034_PROFILES[0]).technicalBrowserRun++,
 ]){
   const bad=structuredClone(actual);change(bad);
   assert.equal(certifiedBatch034(bad),false);
   assert.throws(()=>batch034LiveEvidenceScope(bad),/Invalid Batch034/);
 }
});
