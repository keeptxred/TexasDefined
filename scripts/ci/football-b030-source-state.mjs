import {batch031PreAssignmentView} from './football-b031-preassignment.mjs';
import assert from 'node:assert/strict';
import {B030_SLUGS,isBatch030Assigned,certifiedBatch030} from './football-b030-intake.mjs';
import {certifiedBatch029} from './football-b028-source-state.mjs';
export {B030_SLUGS};

// Candidate only. This code never writes the registry or synthesizes a certificate.
const SHA = /^[a-f0-9]{40}$/;
const SHA256 = /^[a-f0-9]{64}$/;
const UUID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const id = value => Number.isSafeInteger(value) && value > 0;

function validPriorTechnicalBatch(reg, batch, slugs) {
 const records=reg.completedBatches.filter(x=>x.number===batch);
 if(records.length!==1) return false;
 const cert=records[0], proof=cert.technicalAcceptance;
 if(JSON.stringify(cert.slugs)!==JSON.stringify(slugs) || cert.state!=='VERIFIED_BATCH_'+String(batch).padStart(3,'0')+'_COMPLETE' || cert.individuallyVerified!==25 || !proof) return false;
 if(![proof.chromeRunId,proof.chromeArtifactId,proof.githubWorkerLedgerDeploymentId,proof.productionDeploymentRunId,proof.independentArtifactAuditRunId,proof.independentArtifactAuditArtifactId].every(id)) return false;
 if(!SHA.test(proof.productionDeploymentGitSha||'') || !UUID.test(proof.closingWorkerVersion||'') || !SHA256.test(proof.artifactSha256||'') || !SHA256.test(proof.independentArtifactAuditArtifactSha256||'')) return false;
 if(proof.schoolCount!==25 || proof.schoolCasesPassed!==75 || proof.countyCasesPassed!==25 || proof.independentPngDecodes!==75 ||
    proof.schoolCasesFailed!==0 || proof.countyCasesFailed!==0 || proof.screenshotsSaved!==75 ||
    proof.googleDeliveryPolicyChecks!==25 || proof.independentZipSha256Matches!==true || proof.workerVersionMatchesDeploy!==true ||
    proof.manualAccessibilityAccepted!==false || proof.schoolPhotoReuseRightsAccepted!==false || proof.editorialHumanSignoffsClaimed!==0) return false;
 return slugs.every(slug=>{
  const row=reg.schoolRecords.find(x=>x.slug===slug);
  return row?.batch===batch && row.status==='VERIFIED' && row.actualProductionVerified===true &&
    row.technicalBrowserRun===proof.chromeRunId && row.acceptanceEvidenceArtifact===proof.chromeArtifactId &&
    row.productionWorkerVersion===proof.closingWorkerVersion && row.verifiedDeploymentGitSha===proof.productionDeploymentGitSha &&
    row.verifiedGithubWorkerLedgerDeploymentId===proof.githubWorkerLedgerDeploymentId;
 });
}

function assertIntakeRows(reg, assigned) {
 assert.equal(new Set(B030_SLUGS).size,25);
 assert.equal(reg.schoolRecords.length,1292,'Current fixed registry cardinality; reconcile explicitly if inventory changes');
 for(const slug of B030_SLUGS) {
  const records=reg.schoolRecords.filter(x=>x.slug===slug);
  assert.equal(records.length,1,slug+' one registry match');
  const row=records[0];
  assert.equal(row.url,'https://texasdefined.com/texas-high-school-football-teams/'+slug);
  assert.equal(row.batch,assigned?30:null,slug+' canonical assignment boundary');
  assert.equal(row.status,'NOT_REVIEWED',slug+' no source-only promotion');
  for(const key of ['productionVerifiedAt','technicalBrowserRun','acceptanceEvidenceArtifact','productionWorkerVersion','verifiedDeploymentGitSha','verifiedGithubWorkerLedgerDeploymentId','technicalCertificationNotes']) assert.ok(!row[key],slug+' '+key+' must not exist before acceptance');
  for(const key of ['actualProductionVerified','manualAccessibilityAccepted','schoolPhotoReuseRightsAccepted','editorialHumanSignoff']) assert.notEqual(row[key],true,slug+' '+key+' must not be claimed');
 }
 assert.ok(!reg.completedBatches.some(x=>x.number===30||x.slugs.some(s=>B030_SLUGS.includes(s))),'Batch030 cannot be pre-certified or overlap past awards');
}
export function checkB030Registry(reg, { requireAssigned = false } = {}) {
 if(reg.batch.number===30 && reg.batch.state==='ASSIGNED_BATCH_030'){
  assert.ok(isBatch030Assigned(reg) && certifiedBatch029(reg),'Batch029 genuine protected certificate missing or mismatch, or Batch030 not the exact protected assignment');
  assert.deepEqual(reg.batch.slugs,B030_SLUGS,'Protected intake exact ordered canonical roster');
  assert.equal(reg.batch.individuallyVerified,0);
  assert.equal(reg.counts.VERIFIED,705);
  assert.equal(reg.counts.IMPLEMENTED,0);
  assert.equal(reg.counts.NOT_REVIEWED,587);
  assert.equal(reg.schoolRecords.filter(x=>x.status==='VERIFIED').length,705);
  assertIntakeRows(reg,true);
  return 'protected-intake';
 }
 assert.ok(!requireAssigned,'Read-only preparation is not protected intake and cannot make a production artifact');
 if(reg.batch.number<=29){
  assert.ok(!reg.batch.slugs.some(s=>B030_SLUGS.includes(s)),'preview reservations do not overlap active roster');
  assertIntakeRows(reg,false);
  return 'unassigned-preview';
 }
 if(reg.batch.number===30){ assert.ok(certifiedBatch030(reg),'exact signed and independently audited Batch030 certificate required'); return 'historical-certified'; }
 assert.ok(certifiedBatch030(batch031PreAssignmentView(reg)),'Unexpected later registry state without exact signed Batch030 acceptance');
 return 'historical-certified';
}
