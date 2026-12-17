import {createHash} from 'node:crypto';
import {batch032PreAssignmentView} from './football-b032-preassignment.mjs';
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
 reg=batch031AssignedHistoryView(batch032PreAssignmentView(reg));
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

const CERTIFICATE=Object.freeze({"number":31,"slugs":["lewisville-flower-mound","lewisville-hebron","lewisville-marcus","lewisville-the-colony","lexington","lh-legacy-ranch","liberty","liberty-christian-argyle","liberty-hill","lindale","linden-kildare","lindsay","lingleville","little-elm","little-river-academy","littlefield","livingston","llano","lockhart","lockney","lohn","lometa","lone-oak","longview","longview-pine-tree"],"state":"VERIFIED_BATCH_031_COMPLETE","dateAssigned":"2026-12-17","selectionRule":"First 25 canonical NOT_REVIEWED records with null batch in stable registry order after protected Batch030 graduation PR #8271","individuallyVerified":25,"remainingAssigned":0,"assignmentBranch":"feat/football-b031-authority-source-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":null,"implementedOnBranch":25,"remainingToImplement":0,"remainingToVerify":0,"notes":"Exact signed protected deployment and independent original ZIP audit passed for all 25 schools: 75 actual serialized H1, SportsTeam name, mascot source and viewport checks with 75 PNG decodes, 25 county reciprocals, 25 Google/Bing policy cases, and 18/7 sitemap split. No Google indexing, current scores, school photo rights, manual accessibility, or human editorial signoff implied.","noNextBatchAssigned":true,"verifiedAt":"2026-12-17","completionBasis":"Deploy #50171263465 attempt 1 / verified Worker ledger #8647704323; automatic Chrome #50175326810 original #17172223766; independent ZIP audit #50177761100 original #17172569534.","technicalAcceptance":{"schoolCount":25,"viewports":[1366,390,320],"schoolCasesPassed":75,"schoolCasesFailed":0,"countyCasesPassed":25,"countyCasesFailed":0,"screenshotsSaved":75,"browserExecutionCount":1,"workerVersionMatchesDeploy":true,"observedWorkerVersions":["6bb0c814-2fd9-47c8-9db4-2fff2a9503cc"],"closingWorkerVersion":"6bb0c814-2fd9-47c8-9db4-2fff2a9503cc","productionDeploymentGitSha":"d333414469b5f05c33179574b91d797765fc4e2a","chromeRunId":50175326810,"chromeArtifactId":17172223766,"artifactSha256":"1b8be3dfa34f5e411118dbbf910d6123b4d1024315473b8b461ec178261ba8a1","chromeArtifactBytes":70610924,"githubWorkerLedgerDeploymentId":8647704323,"verifiedLedgerStatusId":25155041698,"productionDeploymentRunId":50171263465,"productionDeploymentRunAttempt":1,"googleDeliveryPolicyChecks":25,"googleSitemapEligible":18,"googlebotStagedBingOnly":7,"googleEligibilityManifestGitBlob":"23b64dbdc2787f597a9a8bf3d0a15354f66081a7","independentArtifactAuditRunId":50177761100,"independentArtifactAuditJobId":154742310331,"independentArtifactAuditArtifactId":17172569534,"independentArtifactAuditArtifactSha256":"7cb8dcf863561f3c9e506734da18afbb6f27f9be027073ec7924cefa4e12e7b4","independentZipSha256Matches":true,"independentPngDecodes":75,"independentVerifiedSportsTeamIdentities":25,"independentRenderedIdentityViewportCases":75,"mobileIdentityValuesSeparatelySerialized":true,"editorialSourceAuditPassed":true,"editorialSourceAuditExactBlobs":23,"openingAndClosingOrigins":["https://texasdefined.com","https://texasdefined-site.freddy-coppola.workers.dev"],"manualAccessibilityAccepted":false,"schoolPhotoReuseRightsAccepted":false,"editorialHumanSignoffsClaimed":0}});
const B031_ASSIGNED_BLOB='42bfdb3e305a12b444d5940c4754b49bd9a29eb7';
const proof=CERTIFICATE.technicalAcceptance;
const verificationFields=(slug)=>({actualProductionVerified:true,implementationEvidence:"docs/football-authority/batch031/"+slug+".md",manualAccessibilityAccepted:false,schoolPhotoReuseRightsAccepted:false,editorialHumanSignoff:false,productionVerifiedAt:CERTIFICATE.verifiedAt,technicalBrowserRun:proof.chromeRunId,acceptanceEvidenceArtifact:proof.chromeArtifactId,productionWorkerVersion:proof.closingWorkerVersion,verifiedDeploymentGitSha:proof.productionDeploymentGitSha,verifiedGithubWorkerLedgerDeploymentId:proof.githubWorkerLedgerDeploymentId,technicalCertificationNotes:CERTIFICATE.notes});
function projectCertified(reg) {
 if(!same(reg?.batch,CERTIFICATE) || !same(reg?.completedBatches?.at(-1),CERTIFICATE) ||
    reg.completedBatches.length!==31 || reg.schoolRecords?.length!==1292 ||
    reg.counts?.VERIFIED!==755 || reg.counts.IMPLEMENTED!==0 || reg.counts.NOT_REVIEWED!==537) return null;
 if(!slugs.every(slug=>{
   const rows=reg.schoolRecords.filter(row=>row.slug===slug);
   return rows.length===1 && rows[0].batch===31 && rows[0].status==='VERIFIED' &&
     Object.entries(verificationFields(slug)).every(([k,v])=>rows[0][k]===v);
 })) return null;
 const candidate={...reg,batch:B031_ASSIGNMENT,counts:{...reg.counts,VERIFIED:730,IMPLEMENTED:0,NOT_REVIEWED:562},
   completedBatches:reg.completedBatches.slice(0,-1),schoolRecords:reg.schoolRecords.map(row=>{
     if(!roster.has(row.slug))return row;
     const former={...row,status:'NOT_REVIEWED'};
     for(const key of Object.keys(verificationFields(row.slug)))delete former[key];
     return former;
   })};
 const bytes=Buffer.from(JSON.stringify(candidate,null,2)+'\n');
 const hash=createHash('sha1').update('blob '+bytes.length+'\x00').update(bytes).digest('hex');
 return hash===B031_ASSIGNED_BLOB?candidate:null;
}
export const certifiedBatch031=reg=>projectCertified(reg)!==null;
export const batch031AssignedHistoryView=reg=>projectCertified(reg)??reg;
export function assertExactBatch031Graduation(before,after) {
 assert.ok(certifiedBatch031(after),'must match exact independently audited Batch031 certificate');
 assert.deepEqual(batch031AssignedHistoryView(after),before,'no unrelated registry edits');
 assert.equal(after.schoolRecords.filter((row,i)=>!same(row,before.schoolRecords[i])).length,25);
}
