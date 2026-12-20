import {createHash} from 'node:crypto';
import {certifiedBatch036} from './football-b036-intake.mjs';
export const B037_ASSIGNMENT=Object.freeze({"number":37,"slugs":["newton","nixon-smiley","nocona","normangee","north-crowley","north-dallas","north-forney","north-garland","north-mesquite","north-richland-hills-birdville","north-richland-hills-richland","northside-brandeis","northside-brennan","northside-clark","northside-harlan","northside-holmes","northside-jay","northside-marshall","northside-oconnor","northside-sotomayor","northside-stevens","northside-taft","northside-warren","northwest","northwest-eaton"],"state":"ASSIGNED_BATCH_037","dateAssigned":"2026-12-20","selectionRule":"First 25 unreserved NOT_REVIEWED schools in the exact certified Batch036 registry; no substitutes or exceptions","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b037-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"newton","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Exact formal intake candidate; no certification. Normal 25-school acceptance required. Mesquite PTAA remains separately held in Batch034.","noNextBatchAssigned":true});
Object.freeze(B037_ASSIGNMENT.slugs);
export const B036_PROTECTED_REGISTRY_BLOB='487659d8ebbb27869201b456619b763c8933b8b0';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const roster=new Set(B037_ASSIGNMENT.slugs);
const registryBlob=reg=>{const b=Buffer.from(JSON.stringify(reg,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
function pendingPreAssignmentView(reg){
 const rows=reg?.schoolRecords, history=reg?.completedBatches;
 if(!same(reg?.batch,B037_ASSIGNMENT)||rows?.length!==1292||history?.length!==36||
  reg.counts?.VERIFIED!==879||reg.counts.NOT_REVIEWED!==413||reg.counts.IMPLEMENTED!==0)return reg;
 const slice=rows.filter(x=>x.batch===37);
 if(!same(slice.map(x=>x.slug),B037_ASSIGNMENT.slugs)||slice.some(x=>x.status!=='NOT_REVIEWED'))return reg;
 const prior={...reg,batch:history.at(-1),schoolRecords:rows.map(x=>roster.has(x.slug)?{...x,batch:null}:x)};
 if(registryBlob(prior)!==B036_PROTECTED_REGISTRY_BLOB||!certifiedBatch036(prior))return reg;
 if(!same(prior.schoolRecords.filter(x=>x.batch===null&&x.status==='NOT_REVIEWED').slice(0,25).map(x=>x.slug),B037_ASSIGNMENT.slugs))return reg;
 return prior;
}
export function batch037LiveEvidenceScope(reg){
 if(certifiedBatch037(reg))return false;
 const b=reg?.batch;
 if(b?.number!==37&&b?.state!=='ASSIGNED_BATCH_037')return false;
 if(batch037PreAssignmentView(reg)===reg)throw Error('Invalid Batch037 live evidence registry');
 return true;
}
export function assertBatch037Worker(actual,expected){
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(expected??'')||actual!==expected)
  throw Error('Batch037 pinned Worker mismatch');
}
export const B037_CERTIFIED_STATE='VERIFIED_BATCH_037_COMPLETE';
export const B037_PENDING_BLOB='86150e6b5bf4fa116aed2619bbd1e3bc8d9f40b5';
export const B037_CERTIFIED_BLOB='0cdd985f7e6d9d9119b801eb36125b460a9651dd';
const complete={"number":37,"slugs":["newton","nixon-smiley","nocona","normangee","north-crowley","north-dallas","north-forney","north-garland","north-mesquite","north-richland-hills-birdville","north-richland-hills-richland","northside-brandeis","northside-brennan","northside-clark","northside-harlan","northside-holmes","northside-jay","northside-marshall","northside-oconnor","northside-sotomayor","northside-stevens","northside-taft","northside-warren","northwest","northwest-eaton"],"state":"VERIFIED_BATCH_037_COMPLETE","dateAssigned":"2026-12-20","selectionRule":"First 25 unreserved NOT_REVIEWED schools in the exact certified Batch036 registry; no substitutes or exceptions","individuallyVerified":25,"remainingAssigned":0,"assignmentBranch":"prep/football-b037-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":null,"implementedOnBranch":25,"remainingToImplement":0,"remainingToVerify":0,"notes":"Exact 25 technical certifications from signed live Chrome and independently audited original ZIP, 75 unique decoded PNGs, 24 rejected negative controls. No indexing, editorial human review, manual accessibility or photo rights claimed.","noNextBatchAssigned":true,"technicalAcceptance":{"sourceCommit":"1ddc6373ff4d85f06d89bd7765be9aeb8492f31d","deploymentRunId":50689212675,"deploymentRunAttempt":1,"ledgerId":8712879116,"worker":"b3aab27d-2820-4d27-87c1-584479f99be3","chromeRunId":50691543652,"chromeRunAttempt":1,"chromeJobId":156419744663,"artifactId":17393195427,"artifactBytes":72093852,"artifactSha256":"2718b8d2f34d5b4d16414572193bb955a5cea8e7aadbd294a8119e035a3e7bee","schoolCount":25,"viewports":[1366,390,320],"schoolCasesPassed":75,"countyCasesPassed":25,"independentPngDecodes":75,"googleSitemapEligible":18,"googlebotStagedBingOnly":7,"manifestGitBlob":"23b64dbdc2787f597a9a8bf3d0a15354f66081a7"}};
const claims={"status":"VERIFIED","implementationEvidence":"Exact signed Chrome and independent original ZIP audit","actualProductionVerified":true,"manualAccessibilityAccepted":false,"schoolPhotoReuseRightsAccepted":false,"editorialHumanSignoff":false,"technicalBrowserRun":50691543652,"acceptanceEvidenceArtifact":17393195427,"productionWorkerVersion":"b3aab27d-2820-4d27-87c1-584479f99be3","verifiedDeploymentGitSha":"1ddc6373ff4d85f06d89bd7765be9aeb8492f31d","verifiedGithubWorkerLedgerDeploymentId":8712879116};
export function batch037PreGraduationView(reg){
 if(!same(reg?.batch,complete)||reg.completedBatches?.length!==37||!same(reg.completedBatches.at(-1),complete)||reg.counts?.VERIFIED!==904||reg.counts.NOT_REVIEWED!==388||reg.counts.IMPLEMENTED!==0||registryBlob(reg)!==B037_CERTIFIED_BLOB)return reg;
 const rows=reg.schoolRecords?.filter(x=>x.batch===37);
 if(!rows||!same(rows.map(x=>x.slug),B037_ASSIGNMENT.slugs)||rows.some(x=>Object.entries(claims).some(([k,v])=>x[k]!==v)))return reg;
 const pending={...reg,counts:{...reg.counts,VERIFIED:879,NOT_REVIEWED:413},batch:B037_ASSIGNMENT,completedBatches:reg.completedBatches.slice(0,-1),schoolRecords:reg.schoolRecords.map(x=>{if(!roster.has(x.slug))return x;const y={...x};for(const k of Object.keys(claims))if(k!=='status')delete y[k];y.status='NOT_REVIEWED';return y;})};
 return registryBlob(pending)===B037_PENDING_BLOB&&pendingPreAssignmentView(pending)!==pending?pending:reg;
}
export const certifiedBatch037=reg=>batch037PreGraduationView(reg)!==reg;
export const batch037PreAssignmentView=reg=>pendingPreAssignmentView(batch037PreGraduationView(reg));
