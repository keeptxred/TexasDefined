import assert from 'node:assert/strict';
import { B030_SLUGS } from './football-b030-intake.mjs';
import { BATCH031_RESERVED as B031_SLUGS } from '../../src/data/high-school-football/batch031-preparation-sources.ts';
export { B031_SLUGS };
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


export function checkB031Registry(reg, {requireAssigned = false} = {}) {
 const assigned = reg.batch.number === 31 && reg.batch.state === 'ASSIGNED_BATCH_031';
 if (requireAssigned) assert.ok(assigned, 'Batch031 live audit requires protected assignment');
 if (assigned) {
   assert.ok(validPriorTechnicalBatch(reg, 30, B030_SLUGS), 'Missing exact independently audited Batch030 certificate and row proofs');
   assert.deepEqual(reg.batch.slugs, B031_SLUGS);
   assert.equal(reg.batch.individuallyVerified, 0);
 } else {
   assert.ok(reg.batch.number <= 30, 'Not a Batch031 preview or exact assignment');
 }
 assert.equal(reg.schoolRecords.length, 1292);
 assert.ok(!reg.completedBatches.some(b => b.number === 31 || b.slugs.some(s => B031_SLUGS.includes(s))), 'No pre-certification or overlap');
 for (const slug of B031_SLUGS) {
   const matches = reg.schoolRecords.filter(r => r.slug === slug);
   assert.equal(matches.length, 1, slug);
   const row = matches[0];
   assert.equal(row.url, 'https://texasdefined.com/texas-high-school-football-teams/' + slug);
   assert.equal(row.batch, assigned ? 31 : null);
   assert.equal(row.status, 'NOT_REVIEWED');
   for (const key of ['productionVerifiedAt','technicalBrowserRun','acceptanceEvidenceArtifact','productionWorkerVersion','verifiedDeploymentGitSha','verifiedGithubWorkerLedgerDeploymentId','technicalCertificationNotes']) assert.ok(!row[key], slug + ' ' + key);
   for (const key of ['actualProductionVerified','manualAccessibilityAccepted','schoolPhotoReuseRightsAccepted','editorialHumanSignoff']) assert.notEqual(row[key], true, slug + ' ' + key);
 }
 return assigned ? 'protected-intake' : 'unassigned-preview';
}
