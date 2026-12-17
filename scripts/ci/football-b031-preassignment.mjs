import assert from 'node:assert/strict';
import * as prior from './football-b030-intake.mjs';
import { BATCH031_RESERVED as slugs } from '../../src/data/high-school-football/batch031-preparation-sources.ts';

// Exact intake schema; this is a preview definition, not a registry write.
export const B031_ASSIGNMENT = Object.freeze({
 number:31, slugs, state:'ASSIGNED_BATCH_031', dateAssigned:'2026-12-17',
 selectionRule:'First 25 canonical NOT_REVIEWED records with null batch in stable registry order after protected Batch030 graduation PR #8271',
 individuallyVerified:0, remainingAssigned:25, assignmentBranch:'feat/football-b031-authority-source-20261217',
 maxSchoolsPerBatch:25, currentSchool:null, nextSchool:slugs[0], implementedOnBranch:0,
 remainingToImplement:25,remainingToVerify:25,
 notes:'Exact canonical assignment. Preserve all 730 historical certifications. Actual protected deployment, 75 Chrome views, county and policy checks, and an independent immutable artifact audit are required.',
 noNextBatchAssigned:true,
});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const roster=new Set(slugs);
const forbidden=['productionVerifiedAt','technicalBrowserRun','acceptanceEvidenceArtifact','productionWorkerVersion','verifiedDeploymentGitSha','verifiedGithubWorkerLedgerDeploymentId','technicalCertificationNotes','implementationEvidence'];

export function batch031PreAssignmentView(reg) {
 if(typeof prior.certifiedBatch030!=='function' || !same(reg?.batch,B031_ASSIGNMENT)) return reg;
 const rows=reg.schoolRecords;
 if(rows?.length!==1292 || reg.completedBatches?.length!==30 ||
    reg.counts?.VERIFIED!==730 || reg.counts.IMPLEMENTED!==0 || reg.counts.NOT_REVIEWED!==562 ||
    rows.filter(r=>r.batch===31).length!==25 || rows.some(r=>r.batch>31) ||
    !same(rows.filter(r=>r.status==='NOT_REVIEWED'&&(r.batch===31||r.batch===null)).slice(0,25).map(r=>r.slug),slugs)) return reg;
 const okay=slugs.every(slug=>{
   const matched=rows.filter(r=>r.slug===slug);
   const row=matched[0],featured=slug==='liberty-christian-argyle';
   return matched.length===1&&row.batch===31&&row.status==='NOT_REVIEWED'&&
    row.id===(featured?'featured:':'uil:')+slug&&
    (!featured||row.association==='NON_UIL_UNVERIFIED')&&
    row.url==='https://texasdefined.com/texas-high-school-football-teams/'+slug&&
    forbidden.every(key=>!(key in row))&&
    ['actualProductionVerified','manualAccessibilityAccepted','schoolPhotoReuseRightsAccepted','editorialHumanSignoff'].every(k=>row[k]!==true);
 });
 if(!okay)return reg;
 // Only the batch header and 25 batch pointers are reversed. Pinned Batch030
 // independently reconstructs the earlier source assignment and checks its blob.
 const predecessor={...reg,batch:reg.completedBatches.at(-1),schoolRecords:rows.map(r=>roster.has(r.slug)?{...r,batch:null}:r)};
 return prior.certifiedBatch030(predecessor)?predecessor:reg;
}
export function assertExactBatch031IntakeTransition(from,to) {
 const projected=batch031PreAssignmentView(to);
 assert.notEqual(projected,to,'exact B031 assignment and pinned native Batch030 certificate required');
 assert.deepEqual(projected,from,'only the header and 25 batch pointers may change');
}
