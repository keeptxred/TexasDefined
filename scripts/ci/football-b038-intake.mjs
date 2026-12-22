// Batch038 exact pending and protected graduation projection.
import {createHash} from 'node:crypto';
import {certifiedBatch037} from './football-b037-intake.mjs';
export const B038_ASSIGNMENT=Object.freeze({"number":38,"slugs":["northwest-nelson","oakridge-arlington","oakwood","odem","odessa","odessa-compass-academy","odessa-permian","odonnell","oglesby","olfen","olney","olton","omaha-pewitt","orange-grove","orange-little-cypress-mauriceville","orangefield","ore-city","overton","ozona","paducah","paint-rock","palacios","palestine","palestine-westwood","palmer"],"state":"ASSIGNED_BATCH_038","dateAssigned":"2026-12-20","selectionRule":"First 25 unreserved NOT_REVIEWED schools in the exact certified Batch037 registry; no substitutes or exceptions","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b038-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"northwest-nelson","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Exact formal intake candidate; no certification. Normal 25-school acceptance required. Mesquite PTAA remains separately held in Batch034.","noNextBatchAssigned":true});
Object.freeze(B038_ASSIGNMENT.slugs);
export const B037_PROTECTED_REGISTRY_BLOB='0cdd985f7e6d9d9119b801eb36125b460a9651dd';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const roster=new Set(B038_ASSIGNMENT.slugs);
const registryBlob=reg=>{const b=Buffer.from(JSON.stringify(reg,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
function pendingPreAssignmentView(reg){
 const rows=reg?.schoolRecords, history=reg?.completedBatches;
 if(!same(reg?.batch,B038_ASSIGNMENT)||rows?.length!==1292||history?.length!==37||
  reg.counts?.VERIFIED!==904||reg.counts.NOT_REVIEWED!==388||reg.counts.IMPLEMENTED!==0)return reg;
 const slice=rows.filter(x=>x.batch===38);
 if(!same(slice.map(x=>x.slug),B038_ASSIGNMENT.slugs)||slice.some(x=>x.status!=='NOT_REVIEWED'))return reg;
 const prior={...reg,batch:history.at(-1),schoolRecords:rows.map(x=>roster.has(x.slug)?{...x,batch:null}:x)};
 if(registryBlob(prior)!==B037_PROTECTED_REGISTRY_BLOB||!certifiedBatch037(prior))return reg;
 if(!same(prior.schoolRecords.filter(x=>x.batch===null&&x.status==='NOT_REVIEWED').slice(0,25).map(x=>x.slug),B038_ASSIGNMENT.slugs))return reg;
 return prior;
}
export function batch038LiveEvidenceScope(reg){
 if(certifiedBatch038(reg))return false;
 const b=reg?.batch;
 if(b?.number!==38&&b?.state!=='ASSIGNED_BATCH_038')return false;
 if(batch038PreAssignmentView(reg)===reg)throw Error('Invalid Batch038 live evidence registry');
 return true;
}
export function assertBatch038Worker(actual,expected){
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(expected??'')||actual!==expected)
  throw Error('Batch038 pinned Worker mismatch');
}
export const B038_CERTIFIED_STATE='VERIFIED_BATCH_038_COMPLETE';
export const B038_PENDING_BLOB='d03a874460c4e80271c11f83a6270b39505fb971';
export const B038_CERTIFIED_BLOB='38abcf78cece8332589749ccdbe5a40b11cdc7b1';
const complete={"number":38,"slugs":["northwest-nelson","oakridge-arlington","oakwood","odem","odessa","odessa-compass-academy","odessa-permian","odonnell","oglesby","olfen","olney","olton","omaha-pewitt","orange-grove","orange-little-cypress-mauriceville","orangefield","ore-city","overton","ozona","paducah","paint-rock","palacios","palestine","palestine-westwood","palmer"],"state":"VERIFIED_BATCH_038_COMPLETE","dateAssigned":"2026-12-20","selectionRule":"First 25 unreserved NOT_REVIEWED schools in the exact certified Batch037 registry; no substitutes or exceptions","individuallyVerified":25,"remainingAssigned":0,"assignmentBranch":"prep/football-b038-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":null,"implementedOnBranch":25,"remainingToImplement":0,"remainingToVerify":0,"notes":"Exact 25 technical certifications from signed live Chrome and independently audited original ZIP, 75 unique decoded PNGs, 24 rejected negative controls. No indexing, editorial human review, manual accessibility or photo rights claimed.","noNextBatchAssigned":true,"technicalAcceptance":{"sourceCommit":"e4c1c11ea9167a260b8b257690d5ca9a67b96999","deploymentRunId":50719495348,"deploymentRunAttempt":1,"ledgerId":8716665873,"worker":"e3eb303b-acfa-42c4-95fe-706f36bc3fc1","chromeRunId":50721987081,"chromeRunAttempt":1,"chromeJobId":156516130793,"artifactId":17405645772,"artifactBytes":70219215,"artifactSha256":"e7d55e4031fa39942bb8fee7bcc1e3d84b4e484626a54aecd0bb392ec687b2e5","schoolCount":25,"viewports":[1366,390,320],"schoolCasesPassed":75,"countyCasesPassed":25,"independentPngDecodes":75,"googleSitemapEligible":14,"googlebotStagedBingOnly":11,"manifestGitBlob":"23b64dbdc2787f597a9a8bf3d0a15354f66081a7"}};
const claims={"status":"VERIFIED","implementationEvidence":"Exact signed Chrome and independent original ZIP audit","actualProductionVerified":true,"manualAccessibilityAccepted":false,"schoolPhotoReuseRightsAccepted":false,"editorialHumanSignoff":false,"technicalBrowserRun":50721987081,"acceptanceEvidenceArtifact":17405645772,"productionWorkerVersion":"e3eb303b-acfa-42c4-95fe-706f36bc3fc1","verifiedDeploymentGitSha":"e4c1c11ea9167a260b8b257690d5ca9a67b96999","verifiedGithubWorkerLedgerDeploymentId":8716665873};
export function batch038PreGraduationView(reg){
 if(!same(reg?.batch,complete)||reg.completedBatches?.length!==38||!same(reg.completedBatches.at(-1),complete)||reg.counts?.VERIFIED!==929||reg.counts.NOT_REVIEWED!==363||reg.counts.IMPLEMENTED!==0||registryBlob(reg)!==B038_CERTIFIED_BLOB)return reg;
 const rows=reg.schoolRecords?.filter(x=>x.batch===38);
 if(!rows||!same(rows.map(x=>x.slug),B038_ASSIGNMENT.slugs)||rows.some(x=>Object.entries(claims).some(([k,v])=>x[k]!==v)))return reg;
 const pending={...reg,counts:{...reg.counts,VERIFIED:904,NOT_REVIEWED:388},batch:B038_ASSIGNMENT,completedBatches:reg.completedBatches.slice(0,-1),schoolRecords:reg.schoolRecords.map(x=>{if(!roster.has(x.slug))return x;const y={...x};for(const k of Object.keys(claims))if(k!=='status')delete y[k];y.status='NOT_REVIEWED';return y;})};
 return registryBlob(pending)===B038_PENDING_BLOB&&pendingPreAssignmentView(pending)!==pending?pending:reg;
}
export const certifiedBatch038=reg=>batch038PreGraduationView(reg)!==reg;
export const batch038PreAssignmentView=reg=>pendingPreAssignmentView(batch038PreGraduationView(reg));
