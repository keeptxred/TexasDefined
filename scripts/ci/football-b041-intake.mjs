import {batch042PreAssignmentView} from './football-b042-intake.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
export const B041_ASSIGNMENT=Object.freeze({"number":41,"slugs":["premont","price-carlisle","priddy","princeton","progreso","prosper","prosper-richland","prosper-rock-hill","prosper-walnut-grove","psja-memorial","psja-north","psja-southwest","quanah","queen-city","quinlan-boles","quinlan-ford","quitman","rains","ralls","ranger","rankin","raymondville","red-oak","redwater","refugio"],"state":"ASSIGNED_BATCH_041","dateAssigned":"2026-12-21","selectionRule":"First 25 unreserved NOT_REVIEWED schools in exact certified Batch040 registry; Priddy status-only, no partial graduation authorized","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b041-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"premont","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Exact pending assignment; 24 ordinary candidates and Priddy remains NOT_REVIEWED status-only. No prior exception or automatic graduation.","noNextBatchAssigned":true});
Object.freeze(B041_ASSIGNMENT.slugs);
export const B041_HELD_SLUGS=Object.freeze(['priddy']);
export const B041_PENDING_BLOB='f2fd995f87fdf8901eb3f9f1adc90770de5b7088';
export const B041_B040_CERT_BLOB='08c76c0dc611a81f6b12097afd90cf699794755f';
const LAST=Object.freeze({"number":40,"slugs":["pettus","pflugerville","pflugerville-connally","pflugerville-hendrickson","pflugerville-weiss","pharr-san-juan-alamo","pharr-valley-view","pilot-point","pittsburg","plains","plainview","plano","plano-east","plano-west","pleasanton","ponder","port-arthur-memorial","port-isabel","port-lavaca-calhoun","port-neches-groves","post","poteet","poth","pottsboro","prairie-lea"],"state":"VERIFIED_BATCH_040_COMPLETE","dateAssigned":"2026-12-21","selectionRule":"First 25 unreserved NOT_REVIEWED schools in exact certified Batch039 registry; no substitutes or exceptions","individuallyVerified":25,"remainingAssigned":0,"assignmentBranch":"prep/football-b040-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":null,"implementedOnBranch":25,"remainingToImplement":0,"remainingToVerify":0,"notes":"Protected technical certification of exactly 25 schools after independent original signed Chrome ZIP audit. Preserve three previously reserved NOT_REVIEWED holds and all prior certificates; no Google indexing, manual accessibility acceptance, photo rights, editorial human signoff, or next batch assignment claimed. Source-governed quarterly refresh coverage enrolled through the existing year-round school watch and actionable review queue; checked as source-code evidence only.","noNextBatchAssigned":true,"technicalAcceptance":{"sourceCommit":"029f87a2bc181080da446dcfe6a4d84697beb1ac","deploymentRunId":50852743983,"deploymentRunAttempt":1,"ledgerId":8734054366,"worker":"2465e42a-1831-4d6c-84f6-cfcff41f13e3","chromeRunId":50864776773,"chromeRunAttempt":1,"chromeJobId":156995804634,"artifactId":17463944724,"artifactBytes":69876047,"artifactSha256":"7f3ebfe991cf569c562263ded3796014460b85aab8944940dbb8d72c7536f4fb","schoolCount":25,"viewports":[1366,390,320],"schoolCasesPassed":75,"countyCasesPassed":25,"independentPngDecodes":75,"googleSitemapEligible":19,"googlebotStagedBingOnly":6,"manifestGitBlob":"23b64dbdc2787f597a9a8bf3d0a15354f66081a7","officialSourceWatchGitBlob":"1caed9969b9717e95ce585abd855f0683d92bce4","officialSourceWatchWorkflowGitBlob":"31cd7622f8461baebeba08f23a18dc54cca81aa3"}});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const blob=r=>{const s=JSON.stringify(r,null,2)+'\n';return createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex')};
export function batch041PreAssignmentView(reg){
 return pendingPreAssignmentView(batch041PendingView(batch042PreAssignmentView(reg)));
}
function pendingPreAssignmentView(reg){
 if(!same(reg?.batch,B041_ASSIGNMENT)||reg.schoolRecords?.length!==1292||reg.completedBatches?.length!==40||!same(reg.completedBatches.at(-1),LAST)||blob(reg)!==B041_PENDING_BLOB)return reg;
 const selected=reg.schoolRecords.filter(x=>x.batch===41);
 if(!same(selected.map(x=>x.slug),B041_ASSIGNMENT.slugs)||selected.some(x=>x.status!=='NOT_REVIEWED'||x.actualProductionVerified===true))return reg;
 const prior={...reg,batch:LAST,schoolRecords:reg.schoolRecords.map(x=>x.batch===41?{...x,batch:null}:x)};
 if(blob(prior)!==B041_B040_CERT_BLOB||!same(prior.schoolRecords.filter(x=>x.batch===null&&x.status==='NOT_REVIEWED').slice(0,25).map(x=>x.slug),B041_ASSIGNMENT.slugs))return reg;
 return prior;
}
export function batch041LiveEvidenceScope(reg){
 if(reg?.batch?.number!==41||certifiedBatch041(reg))return false;
 assert.notEqual(batch041PreAssignmentView(reg),reg,'Invalid exact Batch041 pending source assignment');
 return true;
}

export const B041_CERTIFIED_STATE='VERIFIED_BATCH_041_COMPLETE_WITH_ONE_RESERVED_HOLD';
const APPROVAL=Object.freeze({questionMessageId:'Sentinel_d57ab32525448191a5799c4327eafd9c',responseMessageId:'Sentinel_2520b1390e1c8191be19a703c6782a84'});
const READY=B041_ASSIGNMENT.slugs.filter(s=>!B041_HELD_SLUGS.includes(s));
const CLAIMS=Object.freeze({"status":"VERIFIED","implementationEvidence":"Exact signed Chrome and independent original ZIP audit","actualProductionVerified":true,"manualAccessibilityAccepted":false,"schoolPhotoReuseRightsAccepted":false,"editorialHumanSignoff":false,"technicalBrowserRun":50931082342,"acceptanceEvidenceArtifact":17493698704,"productionWorkerVersion":"d3de0071-c5e0-4885-abfa-488fd78cac2d","verifiedDeploymentGitSha":"705f855423eb0890972d140140c7e64b6a88c4e5","verifiedGithubWorkerLedgerDeploymentId":8742593467});
const PROOF=Object.freeze({"sourceCommit":"705f855423eb0890972d140140c7e64b6a88c4e5","deploymentRunId":50925437735,"deploymentRunAttempt":1,"ledgerId":8742593467,"worker":"d3de0071-c5e0-4885-abfa-488fd78cac2d","chromeRunId":50931082342,"chromeRunAttempt":1,"chromeJobId":157223343287,"artifactId":17493698704,"artifactBytes":96034340,"artifactSha256":"24f8968b04dfc7f8b20b4e64e078285161b3c859cf8f556c007a492b58cf6c12","schoolCount":24,"viewports":[1366,390,320],"schoolCasesPassed":72,"countyCasesPassed":24,"heldStatusCasesPassed":6,"supportCasesPassed":18,"independentPngDecodes":96,"googleSitemapEligible":15,"googlebotStagedBingOnly":9,"manifestGitBlob":"23b64dbdc2787f597a9a8bf3d0a15354f66081a7"});
const COMPLETE=Object.freeze({...B041_ASSIGNMENT,state:B041_CERTIFIED_STATE,selectionRule:'Exactly 24 ordinary technical certifications from Batch041, with one reserved hold, authorized for this batch only',individuallyVerified:24,remainingAssigned:1,currentSchool:null,nextSchool:null,implementedOnBranch:24,remainingToImplement:1,remainingToVerify:1,notes:'Priddy remains reserved in Batch 041 and NOT_REVIEWED. No next batch assignment or Google indexing, accessibility, photo rights or human signoff claims.',heldNotReviewed:['priddy'],oneTimeApproval:APPROVAL,technicalAcceptance:PROOF});
export function graduateBatch041(reg){
 assert.match(APPROVAL.responseMessageId,/^Sentinel_[a-f0-9]+$/,'exact affirmative user response required');
 assert.notEqual(APPROVAL.responseMessageId,APPROVAL.questionMessageId);
 assert.notEqual(pendingPreAssignmentView(reg),reg,'exact pending input required');
 return {...reg,counts:{...reg.counts,VERIFIED:1001,NOT_REVIEWED:291},batch:COMPLETE,schoolRecords:reg.schoolRecords.map(row=>row.batch===41&&READY.includes(row.slug)?{...row,...CLAIMS}:row),completedBatches:[...reg.completedBatches,COMPLETE]};
}
export function batch041PendingView(reg){
 if(!same(reg?.batch,COMPLETE)||!same(reg?.completedBatches?.at(-1),COMPLETE))return reg;
 try{
  const pending={...reg,counts:{...reg.counts,VERIFIED:977,NOT_REVIEWED:315},batch:B041_ASSIGNMENT,schoolRecords:reg.schoolRecords.map(row=>{
   if(row.batch!==41||!READY.includes(row.slug))return row;
   const restored={...row};for(const k of Object.keys(CLAIMS))if(k!=='status')delete restored[k];restored.status='NOT_REVIEWED';return restored;
  }),completedBatches:reg.completedBatches.slice(0,-1)};
  return blob(pending)===B041_PENDING_BLOB&&same(graduateBatch041(pending),reg)?pending:reg;
 }catch{return reg;}
}
export const certifiedBatch041=reg=>batch041PendingView(reg)!==reg;
