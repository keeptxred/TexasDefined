import {batch041PreAssignmentView} from './football-b041-intake.mjs';
import {createHash} from 'node:crypto';
const raw=r=>JSON.stringify(r,null,2)+'\n';
const blob=r=>{const b=Buffer.from(raw(r));return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const B040_ASSIGNMENT=Object.freeze({"number":40,"slugs":["pettus","pflugerville","pflugerville-connally","pflugerville-hendrickson","pflugerville-weiss","pharr-san-juan-alamo","pharr-valley-view","pilot-point","pittsburg","plains","plainview","plano","plano-east","plano-west","pleasanton","ponder","port-arthur-memorial","port-isabel","port-lavaca-calhoun","port-neches-groves","post","poteet","poth","pottsboro","prairie-lea"],"state":"ASSIGNED_BATCH_040","dateAssigned":"2026-12-21","selectionRule":"First 25 unreserved NOT_REVIEWED schools in exact certified Batch039 registry; no substitutes or exceptions","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b040-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"pettus","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Exact pending assignment; offline preview is not production evidence or registry certification.","noNextBatchAssigned":true});
Object.freeze(B040_ASSIGNMENT.slugs);
export const B040_PENDING_BLOB='f12b1c75b95671b2f98e48aa9a4f5d142f2f0428';
export const B040_B039_INPUT_BLOB='b3319d426f7e9f04d9ec2fa06dad86fe1c6def2f';
function pendingPreAssignmentView(reg){
 if(!same(reg?.batch,B040_ASSIGNMENT)||reg.schoolRecords?.length!==1292||reg.completedBatches?.length!==39||blob(reg)!==B040_PENDING_BLOB)return reg;
 const selected=reg.schoolRecords.filter(r=>r.batch===40);
 if(!same(selected.map(r=>r.slug),B040_ASSIGNMENT.slugs)||selected.some(r=>r.status!=='NOT_REVIEWED'||r.actualProductionVerified===true))return reg;
 const prior={...reg,batch:reg.completedBatches.at(-1),schoolRecords:reg.schoolRecords.map(r=>r.batch===40?{...r,batch:null}:r)};
 if(blob(prior)!==B040_B039_INPUT_BLOB||!same(prior.schoolRecords.filter(r=>r.batch===null&&r.status==='NOT_REVIEWED').slice(0,25).map(r=>r.slug),B040_ASSIGNMENT.slugs))return reg;
 return prior;
}
export function batch040LiveEvidenceScope(reg){
 if(certifiedBatch040(reg))return false;
 if(reg?.batch?.number!==40&&reg?.batch?.state!=='ASSIGNED_BATCH_040')return false;
 if(pendingPreAssignmentView(reg)===reg)throw Error('Invalid B040 pending assignment');
 return true;
}


export const B040_CERTIFIED_BLOB='08c76c0dc611a81f6b12097afd90cf699794755f';
const COMPLETE=Object.freeze({"number":40,"slugs":["pettus","pflugerville","pflugerville-connally","pflugerville-hendrickson","pflugerville-weiss","pharr-san-juan-alamo","pharr-valley-view","pilot-point","pittsburg","plains","plainview","plano","plano-east","plano-west","pleasanton","ponder","port-arthur-memorial","port-isabel","port-lavaca-calhoun","port-neches-groves","post","poteet","poth","pottsboro","prairie-lea"],"state":"VERIFIED_BATCH_040_COMPLETE","dateAssigned":"2026-12-21","selectionRule":"First 25 unreserved NOT_REVIEWED schools in exact certified Batch039 registry; no substitutes or exceptions","individuallyVerified":25,"remainingAssigned":0,"assignmentBranch":"prep/football-b040-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":null,"implementedOnBranch":25,"remainingToImplement":0,"remainingToVerify":0,"notes":"Protected technical certification of exactly 25 schools after independent original signed Chrome ZIP audit. Preserve three previously reserved NOT_REVIEWED holds and all prior certificates; no Google indexing, manual accessibility acceptance, photo rights, editorial human signoff, or next batch assignment claimed. Source-governed quarterly refresh coverage enrolled through the existing year-round school watch and actionable review queue; checked as source-code evidence only.","noNextBatchAssigned":true,"technicalAcceptance":{"sourceCommit":"029f87a2bc181080da446dcfe6a4d84697beb1ac","deploymentRunId":50852743983,"deploymentRunAttempt":1,"ledgerId":8734054366,"worker":"2465e42a-1831-4d6c-84f6-cfcff41f13e3","chromeRunId":50864776773,"chromeRunAttempt":1,"chromeJobId":156995804634,"artifactId":17463944724,"artifactBytes":69876047,"artifactSha256":"7f3ebfe991cf569c562263ded3796014460b85aab8944940dbb8d72c7536f4fb","schoolCount":25,"viewports":[1366,390,320],"schoolCasesPassed":75,"countyCasesPassed":25,"independentPngDecodes":75,"googleSitemapEligible":19,"googlebotStagedBingOnly":6,"manifestGitBlob":"23b64dbdc2787f597a9a8bf3d0a15354f66081a7","officialSourceWatchGitBlob":"1caed9969b9717e95ce585abd855f0683d92bce4","officialSourceWatchWorkflowGitBlob":"31cd7622f8461baebeba08f23a18dc54cca81aa3"}});
const CLAIMS=Object.freeze({"status":"VERIFIED","implementationEvidence":"Exact signed Chrome and independent original ZIP audit","actualProductionVerified":true,"manualAccessibilityAccepted":false,"schoolPhotoReuseRightsAccepted":false,"editorialHumanSignoff":false,"technicalBrowserRun":50864776773,"acceptanceEvidenceArtifact":17463944724,"productionWorkerVersion":"2465e42a-1831-4d6c-84f6-cfcff41f13e3","verifiedDeploymentGitSha":"029f87a2bc181080da446dcfe6a4d84697beb1ac","verifiedGithubWorkerLedgerDeploymentId":8734054366});
const ROSTER=new Set(B040_ASSIGNMENT.slugs);
export function batch040PreGraduationView(reg){
 if(!same(reg?.batch,COMPLETE)||reg.schoolRecords?.length!==1292||reg.completedBatches?.length!==40||!same(reg.completedBatches.at(-1),COMPLETE)||blob(reg)!==B040_CERTIFIED_BLOB)return reg;
 if(!same(reg.schoolRecords.filter(r=>r.batch===40).map(r=>r.slug),B040_ASSIGNMENT.slugs)||reg.schoolRecords.filter(r=>r.batch===40).some(r=>Object.keys(CLAIMS).some(k=>!same(r[k],CLAIMS[k]))))return reg;
 const pending={...reg,counts:{...reg.counts,VERIFIED:952,NOT_REVIEWED:340},batch:B040_ASSIGNMENT,schoolRecords:reg.schoolRecords.map(row=>{
   if(!ROSTER.has(row.slug))return row;
   const orig={...row,status:'NOT_REVIEWED'};
   for(const k of Object.keys(CLAIMS))if(k!=='status')delete orig[k];
   return orig;
 }),completedBatches:reg.completedBatches.slice(0,-1)};
 if(blob(pending)!==B040_PENDING_BLOB||pendingPreAssignmentView(pending)===pending)return reg;
 return pending;
}
export const certifiedBatch040=reg=>batch040PreGraduationView(reg)!==reg;
export function batch040PreAssignmentView(reg){return pendingPreAssignmentView(batch040PreGraduationView(batch041PreAssignmentView(reg)));}
