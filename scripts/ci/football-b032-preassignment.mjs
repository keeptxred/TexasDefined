import {batch039PreAssignmentView} from './football-b039-intake.mjs';
import {batch038PreAssignmentView} from './football-b038-intake.mjs';
import {batch035PreAssignmentView} from './football-b035-intake.mjs';
import {batch036PreAssignmentView} from './football-b036-intake.mjs';
import {batch037PreAssignmentView} from './football-b037-intake.mjs';
import {batch033PreAssignmentView} from './football-b033-intake.mjs';
import {batch034PreAssignmentView} from './football-b034-intake.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import * as prior from './football-b031-preassignment.mjs';
export const B032_ASSIGNMENT=Object.freeze({"number":32,"slugs":["longview-spring-hill","loop","loraine","lorena","lorenzo","los-fresnos","louise","lovelady","lubbock","lubbock-christian","lubbock-cooper","lubbock-cooper-liberty","lubbock-coronado","lubbock-estacado","lubbock-monterey","lubbock-roosevelt","lucas-lovejoy","lueders-avoca","lufkin","luling","lumberton","lyford","lytle","mabank","madisonville"],"state":"ASSIGNED_BATCH_032","dateAssigned":"2026-12-17","selectionRule":"First 25 unreviewed canonical programs in protected Batch031 registry order","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b032-app-assembly-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"longview-spring-hill","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"No certification. Require prior immutable Batch031 acceptance and new signed deployment plus independent browser audit.","noNextBatchAssigned":true});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function batch032PreAssignmentView(reg){
 const original=reg;
 reg=batch032AssignedHistoryView(batch033PreAssignmentView(batch034PreAssignmentView(batch035PreAssignmentView(batch036PreAssignmentView(batch037PreAssignmentView(batch038PreAssignmentView(batch039PreAssignmentView(reg))))))));
 if(!same(reg?.batch,B032_ASSIGNMENT)||reg.schoolRecords?.length!==1292||reg.completedBatches?.length!==31||reg.counts?.VERIFIED!==755||reg.counts.NOT_REVIEWED!==537||reg.counts.IMPLEMENTED!==0)return original;
 const slugs=B032_ASSIGNMENT.slugs, rows=reg.schoolRecords;
 if(rows.filter(r=>r.batch===32).length!==25||!same(rows.filter(r=>r.status==='NOT_REVIEWED'&&(r.batch===null||r.batch===32)).slice(0,25).map(r=>r.slug),slugs))return original;
 for(const slug of slugs){const m=rows.filter(r=>r.slug===slug);if(m.length!==1||m[0].batch!==32||m[0].status!=='NOT_REVIEWED')return original;}
 const view={...reg,batch:reg.completedBatches.at(-1),schoolRecords:rows.map(row=>row.batch===32?{...row,batch:null}:row)};
 return prior.certifiedBatch031(view)?view:original;
}
export function requireBatch032Assigned(reg){assert.equal(reg?.batch?.state,'ASSIGNED_BATCH_032','historical certification is not an active assignment');assert.notEqual(batch032PreAssignmentView(reg),reg,'Exact B032 assignment and pinned B031 verification required');return reg;}

// Inverse of this exact independently audited transition, not a generic later-batch exception.
// Bind both the signed candidate and former immutable assigned registry bytes.
const B032_ASSIGNED_BLOB='16379fc83bc78eac3680e282995a2d504f531826';
const B032_CERTIFIED_BLOB='d5e551e4a91b6f1486e8c7e5832081cf93d4134b';
const blob=reg=>{const bytes=Buffer.from(JSON.stringify(reg,null,2)+'\n');return createHash('sha1').update('blob '+bytes.length+'\x00').update(bytes).digest('hex');};
const B032_PROOF_FIELDS=['actualProductionVerified','implementationEvidence','manualAccessibilityAccepted','schoolPhotoReuseRightsAccepted','editorialHumanSignoff','productionVerifiedAt','technicalBrowserRun','acceptanceEvidenceArtifact','productionWorkerVersion','verifiedDeploymentGitSha','verifiedGithubWorkerLedgerDeploymentId','technicalCertificationNotes'];
function projectCertifiedBatch032(reg){
 const b=reg?.batch,rows=reg?.schoolRecords,certs=reg?.completedBatches;
 if(b?.number!==32||b.state!=='VERIFIED_BATCH_032_COMPLETE'||!same(b.slugs,B032_ASSIGNMENT.slugs)||
   rows?.length!==1292||certs?.length!==32||!same(certs.at(-1),b)||reg.counts?.VERIFIED!==780||
   reg.counts?.IMPLEMENTED!==0||reg.counts?.NOT_REVIEWED!==512||blob(reg)!==B032_CERTIFIED_BLOB)return null;
 const roster=new Set(B032_ASSIGNMENT.slugs);
 if(rows.filter(r=>r.batch===32).length!==25||rows.filter(r=>roster.has(r.slug)&&r.batch===32&&r.status==='VERIFIED').length!==25)return null;
 const former={...reg,batch:B032_ASSIGNMENT,counts:{...reg.counts,VERIFIED:755,IMPLEMENTED:0,NOT_REVIEWED:537},
   completedBatches:certs.slice(0,-1),schoolRecords:rows.map(row=>{
     if(!roster.has(row.slug))return row;
     const r={...row,status:'NOT_REVIEWED'};
     for(const key of B032_PROOF_FIELDS)delete r[key];
     return r;
   })};
 return blob(former)===B032_ASSIGNED_BLOB?former:null;
}
export const certifiedBatch032=reg=>projectCertifiedBatch032(reg)!==null;
export const batch032AssignedHistoryView=reg=>projectCertifiedBatch032(reg)??reg;
