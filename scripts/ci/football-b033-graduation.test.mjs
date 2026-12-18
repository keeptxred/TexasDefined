import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {certifiedBatch033,batch033AssignedHistoryView,batch033PreAssignmentView} from './football-b033-intake.mjs';
import {certifiedBatch032,batch032PreAssignmentView} from './football-b032-preassignment.mjs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const p='docs/football-authority/REGISTRY.json',old=read('accepted-source/'+p),now=read(p);
test('B033 exactly 25 records transition while 1267 rows and all 32 certificates remain byte-equivalent',()=>{
 const ids=new Set(old.batch.slugs);assert.equal(ids.size,25);assert.equal(old.batch.state,'ASSIGNED_BATCH_033');assert.equal(now.batch.state,'VERIFIED_BATCH_033_COMPLETE');assert.deepEqual(now.batch.slugs,old.batch.slugs);
 assert.deepEqual(now.counts,{...old.counts,VERIFIED:805,IMPLEMENTED:0,NOT_REVIEWED:487});
 assert.equal(old.completedBatches.length,32);assert.equal(now.completedBatches.length,33);assert.deepEqual(now.completedBatches.slice(0,-1),old.completedBatches);assert.deepEqual(now.completedBatches.at(-1),now.batch);
 assert.equal(now.schoolRecords.length,1292);let diff=0;
 for(let i=0;i<1292;i++){const a=old.schoolRecords[i],b=now.schoolRecords[i];if(!ids.has(a.slug)){assert.deepEqual(b,a);continue;}diff++;assert.deepEqual(Object.fromEntries(Object.keys(a).map(k=>[k,b[k]])),{...a,status:'VERIFIED'});assert.equal(a.status,'NOT_REVIEWED');assert.equal(b.batch,33);assert.equal(b.actualProductionVerified,true);assert.equal(b.technicalBrowserRun,50226815293);assert.equal(b.acceptanceEvidenceArtifact,17196865710);assert.equal(b.verifiedGithubWorkerLedgerDeploymentId,8653980047);assert.ok(fs.existsSync(b.implementationEvidence));for(const k of ['manualAccessibilityAccepted','schoolPhotoReuseRightsAccepted','editorialHumanSignoff'])assert.equal(b[k],false);}
 assert.equal(diff,25);for(const k of ['VERIFIED','IMPLEMENTED','NOT_REVIEWED'])assert.equal(now.schoolRecords.filter(x=>x.status===k).length,now.counts[k]);
});
test('signed production and separate audit are exact; historical projection rejects forged candidates',()=>{
 const t=now.batch.technicalAcceptance;
 const pins={"schoolCount":25,"viewports":[1366,390,320],"schoolCasesPassed":75,"schoolCasesFailed":0,"countyCasesPassed":25,"countyCasesFailed":0,"screenshotsSaved":75,"browserExecutionCount":1,"workerVersionMatchesDeploy":true,"observedWorkerVersions":["0f72f1a8-f894-4ebf-a350-2e501154c6b2"],"closingWorkerVersion":"0f72f1a8-f894-4ebf-a350-2e501154c6b2","productionDeploymentGitSha":"4206aaa3da69f4b42429aa6c239edc4de8883b1a","chromeRunId":50226815293,"chromeRunAttempt":1,"chromeJobId":154907194042,"chromeArtifactId":17196865710,"artifactSha256":"1e2428aaae7c96370815f9b9f7c48c64d24f4c87e76638909c87978f7492e26f","chromeArtifactBytes":68423667,"githubWorkerLedgerDeploymentId":8653980047,"verifiedLedgerStatusId":25175653518,"productionDeploymentRunId":50223765920,"productionDeploymentRunAttempt":1,"googleDeliveryPolicyChecks":25,"googleSitemapEligible":18,"googlebotStagedBingOnly":7,"googleEligibilityManifestGitBlob":"23b64dbdc2787f597a9a8bf3d0a15354f66081a7","independentArtifactAuditRunId":50228415564,"independentArtifactAuditJobId":154912390561,"independentArtifactAuditArtifactId":17195808149,"independentArtifactAuditArtifactSha256":"1d5f12d5a71c11552b1760602eea468e006e29552822abc6114be09c64953ddf","independentZipSha256Matches":true,"independentPngDecodes":75,"independentVerifiedSportsTeamIdentities":25,"independentRenderedIdentityViewportCases":75,"mobileIdentityValuesSeparatelySerialized":true,"openingAndClosingOrigins":["https://texasdefined.com","https://texasdefined-site.freddy-coppola.workers.dev"],"manualAccessibilityAccepted":false,"schoolPhotoReuseRightsAccepted":false,"editorialHumanSignoffsClaimed":0,"independentPinnedSourceBlobCount":10,"negativeControlsRejected":5};
 assert.deepEqual(t,pins);assert.ok(certifiedBatch033(now));assert.deepEqual(batch033AssignedHistoryView(now),old);
 assert.ok(certifiedBatch032(batch033PreAssignmentView(now)));assert.equal(batch032PreAssignmentView(now).batch.number,31);
 for(const change of [
  x=>x.counts.VERIFIED++,x=>x.completedBatches[15].state='FORGED',x=>x.schoolRecords.find(r=>r.batch!==33).name+=' forged',
  x=>x.schoolRecords.find(r=>r.batch===33).acceptanceEvidenceArtifact=1,x=>x.batch.technicalAcceptance.independentArtifactAuditArtifactId=1,
  x=>x.batch.technicalAcceptance.verifiedLedgerStatusId=1,x=>x.batch.technicalAcceptance.googleSitemapEligible=25,
 ]){const bad=structuredClone(now);change(bad);assert.equal(certifiedBatch033(bad),false);assert.equal(batch033PreAssignmentView(bad),bad);assert.equal(batch032PreAssignmentView(bad),bad);}
});

import { VERIFIED_FOOTBALL_SCHOOL_IDENTITIES as identity } from '../../src/data/high-school-football/school-identities.ts';
import { validateVerifiedIdentityCoverage } from './football-verified-identity-coverage.mjs';
test('platform uses the real aggregate and fails a missing, invalid, or duplicate researched identity',()=>{
 const pins=read('docs/football-authority/preparation/BATCH033-INDEPENDENT-AUDIT-PINS.json');
 assert.deepEqual(validateVerifiedIdentityCoverage(identity,now.schoolRecords),{duplicates:[],missing:[]});
 for(const slug of old.batch.slugs){
  const matches=identity.filter(r=>r?.slug===slug); assert.equal(matches.length,1);
  const {mascot, sourceUrl, verifiedAt}=matches[0];assert.deepEqual({mascot,sourceUrl,verifiedAt},pins.ids[slug]);
 }
 const slug=old.batch.slugs[0], original=identity.find(r=>r?.slug===slug);
 assert.deepEqual(validateVerifiedIdentityCoverage(identity.filter(r=>r?.slug!==slug),now.schoolRecords).missing,[slug]);
 assert.deepEqual(validateVerifiedIdentityCoverage(identity.map(r=>r?.slug===slug?{...r,mascot:''}:r),now.schoolRecords).missing,[slug]);
 assert.deepEqual(validateVerifiedIdentityCoverage([...identity,original],now.schoolRecords).duplicates,[slug]);
});
