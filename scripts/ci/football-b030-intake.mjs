import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

// Assignment only. This module never asserts Batch030 production completion.
const ASSIGNMENT = Object.freeze({"number":30,"slugs":["lamesa","lamesa-klondike","lampasas","lancaster","langham-creek","laredo-alexander","laredo-cigarroa","laredo-johnson","laredo-martin","laredo-nixon","laredo-united","laredo-united-south","lazbuddie","league-city-clear-creek","league-city-clear-falls","league-city-clear-springs","leakey","leander","leander-glenn","leander-rouse","lefors","lenorah-grady","leonard","levelland","lewisville"],"state":"ASSIGNED_BATCH_030","dateAssigned":"2026-12-17","selectionRule":"First 25 canonical NOT_REVIEWED records with null batch in stable registry order after protected Batch029 graduation PR #8267","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"feat/football-b030-authority-source-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"lamesa","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Exact canonical assignment. Source assembly supplies 25 guides and school identity evidence without production certification. Preserve all 705 historical certifications; real protected deployment, 75 Chrome views and an independent immutable artifact audit are required before graduation.","noNextBatchAssigned":true});
export const B030_SLUGS = Object.freeze([...ASSIGNMENT.slugs]);
const noEvidence=['productionVerifiedAt','technicalBrowserRun','acceptanceEvidenceArtifact','productionWorkerVersion','verifiedDeploymentGitSha','verifiedGithubWorkerLedgerDeploymentId','technicalCertificationNotes','implementationEvidence'];
const B029_PREDECESSOR_REGISTRY_GIT_BLOB='d2cfb82a96d74862c60b24036d9b85dfeafc2e18';
const predecessorProjection=reg=>({...reg,batch:reg.completedBatches.find(x=>x.number===29),schoolRecords:reg.schoolRecords.map(x=>x.batch===30?{...x,batch:null}:x)});
const gitBlob=value=>{
 const bytes=Buffer.from(JSON.stringify(value,null,2)+'\n');
 return createHash('sha1').update('blob '+bytes.length+'\x00').update(bytes).digest('hex');
};
const notAccepted=['actualProductionVerified','manualAccessibilityAccepted','schoolPhotoReuseRightsAccepted','editorialHumanSignoff'];

export function isBatch030Assigned(reg) {
 const rows=reg?.schoolRecords;
 if(JSON.stringify(reg?.batch)!==JSON.stringify(ASSIGNMENT)||rows?.length!==1292||
    (reg.counts?.VERIFIED!==705||reg.counts?.IMPLEMENTED!==0||reg.counts?.NOT_REVIEWED!==587)||
    rows.filter(x=>x.status==='VERIFIED').length!==705||rows.filter(x=>x.status==='IMPLEMENTED').length!==0||
    rows.filter(x=>x.status==='NOT_REVIEWED').length!==587||
    rows.filter(x=>x.batch===30).length!==25||
    reg.completedBatches?.filter(x=>x.number===29).length!==1||reg.completedBatches.some(x=>x.number>=30)||
    rows.some(x=>x.batch>30||(x.status==='NOT_REVIEWED'&&x.batch!==null&&x.batch!==30)))return false;
 const canonical=rows.filter(x=>x.status==='NOT_REVIEWED'&&(x.batch===null||x.batch===30)).slice(0,25).map(x=>x.slug);
 return gitBlob(predecessorProjection(reg))===B029_PREDECESSOR_REGISTRY_GIT_BLOB&&JSON.stringify(canonical)===JSON.stringify(B030_SLUGS)&&B030_SLUGS.every(slug=>{
   const matches=rows.filter(row=>row.slug===slug);
   const row=matches[0];
   return matches.length===1&&row?.batch===30&&row.status==='NOT_REVIEWED'&&row.id==='uil:'+slug&&
    row.url==='https://texasdefined.com/texas-high-school-football-teams/'+slug&&
    noEvidence.every(key=>!(key in row))&&notAccepted.every(key=>row[key]!==true);
 });
}

// Read-only compatibility projection, and only from a strictly valid unverified
// Batch030 assignment. Existing B029 verifiers must still independently match
// their exact pinned protected certificate, all archived blobs and 25 own rows.
export function batch030PreAssignmentView(reg) {
 if(!isBatch030Assigned(reg))return reg;
 return predecessorProjection(reg);
}

export function assertExactBatch030IntakeTransition(from,to) {
 assert.ok(isBatch030Assigned(to),'exact Batch030 assignment');
 assert.deepEqual(batch030PreAssignmentView(to),from,'only assignment object and the next 25 null batch fields may change');
 assert.equal(to.schoolRecords.filter((row,i)=>JSON.stringify(row)!==JSON.stringify(from.schoolRecords[i])).length,25);
}
