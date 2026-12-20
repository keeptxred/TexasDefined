import assert from 'node:assert/strict';
import { batch031PreAssignmentView, certifiedBatch031 } from './football-b031-preassignment.mjs';
import { BATCH031_RESERVED as B031_SLUGS } from '../../src/data/high-school-football/batch031-preparation-sources.ts';
export { B031_SLUGS };
export function checkB031Registry(reg, {requireAssigned = false} = {}) {
 const assigned = reg.batch.number === 31 && reg.batch.state === 'ASSIGNED_BATCH_031';
 if (requireAssigned) assert.ok(assigned, 'Batch031 live audit requires protected assignment');
 if (!assigned && reg.batch.number===31) {
   assert.ok(certifiedBatch031(reg),'exact signed independent Batch031 certificate required');
   return 'historical-certified';
 }
 if (assigned) {
   assert.ok(batch031PreAssignmentView(reg) !== reg, 'Missing exact independently audited Batch030 certificate and row proofs');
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
