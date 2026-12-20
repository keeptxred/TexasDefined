import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const p='docs/football-authority/REGISTRY.json',old=read('accepted-source/'+p),now=read(p);
test('exact 25 existing assigned rows, 31 certificates and 1267 other records unchanged',()=>{
 const sl=new Set(old.batch.slugs);assert.equal(sl.size,25);assert.equal(old.batch.state,'ASSIGNED_BATCH_032');
 assert.equal(now.batch.state,'VERIFIED_BATCH_032_COMPLETE');assert.deepEqual(now.batch.slugs,old.batch.slugs);
 assert.equal(old.completedBatches.length,31);assert.equal(now.completedBatches.length,32);assert.deepEqual(now.completedBatches.slice(0,-1),old.completedBatches);assert.deepEqual(now.completedBatches.at(-1),now.batch);
 assert.deepEqual(now.counts,{...old.counts,VERIFIED:780,NOT_REVIEWED:512});
 assert.equal(now.schoolRecords.length,1292);
 let diff=0;
 for(let i=0;i<1292;i++){const a=old.schoolRecords[i],b=now.schoolRecords[i];if(!sl.has(a.slug)){assert.deepEqual(b,a);continue;}
 diff++;assert.equal(a.status,'NOT_REVIEWED');assert.equal(b.status,'VERIFIED');assert.equal(b.batch,32);assert.deepEqual(Object.fromEntries(Object.keys(a).map(k=>[k,b[k]])),{...a,status:'VERIFIED'});
 assert.equal(b.actualProductionVerified,true);assert.equal(b.technicalBrowserRun,50200596112);assert.equal(b.acceptanceEvidenceArtifact,17185255418);assert.equal(b.verifiedGithubWorkerLedgerDeploymentId,8650759744);
 assert.ok(fs.existsSync(b.implementationEvidence));for(const f of ['manualAccessibilityAccepted','schoolPhotoReuseRightsAccepted','editorialHumanSignoff'])assert.equal(b[f],false);}
 assert.equal(diff,25);for(const k of ['VERIFIED','IMPLEMENTED','NOT_REVIEWED'])assert.equal(now.schoolRecords.filter(x=>x.status===k).length,now.counts[k]);
});
test('signed production, archived audit and split are exact',()=>{const x=now.batch.technicalAcceptance;assert.equal(x.productionDeploymentGitSha,'07edee1f4e0b3305f8ee5f53653e2194e7386c51');assert.equal(x.verifiedLedgerStatusId,25164961748);assert.equal(x.independentPngDecodes,75);assert.equal(x.independentRenderedIdentityViewportCases,75);assert.equal(x.googleSitemapEligible,19);assert.equal(x.googlebotStagedBingOnly,6);assert.equal(x.independentArtifactAuditRunId,50202164997);assert.equal(x.independentArtifactAuditArtifactId,17184361876);assert.equal(x.independentArtifactAuditArtifactSha256,'87a93a0b9d609eaec1d9d358db8e518304b7fbc428b7ffe314063441dba51eab');});

import {batch032AssignedHistoryView,batch032PreAssignmentView,certifiedBatch032,requireBatch032Assigned} from './football-b032-preassignment.mjs';
test('only this exact certification maps back to assigned history',()=>{
 assert.equal(certifiedBatch032(now),true);
 assert.deepEqual(batch032AssignedHistoryView(now),old);
 assert.equal(batch032PreAssignmentView(now).batch.number,31);
 assert.throws(()=>requireBatch032Assigned(now));
 for(const change of [
  x=>{x.completedBatches[15].state='FORGED';},
  x=>{x.schoolRecords.find(r=>r.batch!==32).name+=' forged';},
  x=>{x.schoolRecords.find(r=>r.batch===32).acceptanceEvidenceArtifact=1;},
  x=>{x.batch.technicalAcceptance.independentArtifactAuditRunId=1;},
  x=>{x.counts.VERIFIED=781;}
 ]){const bad=structuredClone(now);change(bad);assert.equal(certifiedBatch032(bad),false);assert.equal(batch032PreAssignmentView(bad),bad);}
});
