import {createHash} from 'node:crypto';
import {certifiedBatch035} from './football-b035-intake.mjs';
export const B036_ASSIGNMENT=Object.freeze({"number":36,"slugs":["mount-pleasant","mount-vernon","muenster","muleshoe","mullin","munday","nacogdoches","natalia","navasota","nazareth","nederland","needville","nevada-community","new-boston","new-braunfels","new-braunfels-christian","new-braunfels-long-creek","new-caney","new-caney-porter","new-caney-west-fork","new-deal","new-home","new-london-west-rusk","new-waverly","newcastle"],"state":"ASSIGNED_BATCH_036","dateAssigned":"2026-12-20","selectionRule":"First 25 unreserved NOT_REVIEWED schools in the exact certified Batch035 registry; no substitutes or exceptions","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b036-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"mount-pleasant","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Exact formal intake candidate; no certification. Normal 25-school acceptance required. Mesquite PTAA remains separately held in Batch034.","noNextBatchAssigned":true});
Object.freeze(B036_ASSIGNMENT.slugs);
export const B035_PROTECTED_REGISTRY_BLOB='2377ccaa2285ad4abab7832cbe3d2724d64bffcf';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const roster=new Set(B036_ASSIGNMENT.slugs);
const registryBlob=reg=>{const b=Buffer.from(JSON.stringify(reg,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
function pendingPreAssignmentView(reg){
 const rows=reg?.schoolRecords, history=reg?.completedBatches;
 if(!same(reg?.batch,B036_ASSIGNMENT)||rows?.length!==1292||history?.length!==35||
  reg.counts?.VERIFIED!==854||reg.counts.NOT_REVIEWED!==438||reg.counts.IMPLEMENTED!==0)return reg;
 const slice=rows.filter(x=>x.batch===36);
 if(!same(slice.map(x=>x.slug),B036_ASSIGNMENT.slugs)||slice.some(x=>x.status!=='NOT_REVIEWED'))return reg;
 const prior={...reg,batch:history.at(-1),schoolRecords:rows.map(x=>roster.has(x.slug)?{...x,batch:null}:x)};
 if(registryBlob(prior)!==B035_PROTECTED_REGISTRY_BLOB||!certifiedBatch035(prior))return reg;
 if(!same(prior.schoolRecords.filter(x=>x.batch===null&&x.status==='NOT_REVIEWED').slice(0,25).map(x=>x.slug),B036_ASSIGNMENT.slugs))return reg;
 return prior;
}
export function batch036LiveEvidenceScope(reg){
 if(certifiedBatch036(reg))return false;
 const b=reg?.batch;
 if(b?.number!==36&&b?.state!=='ASSIGNED_BATCH_036')return false;
 if(batch036PreAssignmentView(reg)===reg)throw Error('Invalid Batch036 live evidence registry');
 return true;
}
export function assertBatch036Worker(actual,expected){
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(expected??'')||actual!==expected)
  throw Error('Batch036 pinned Worker mismatch');
}
export const B036_CERTIFIED_STATE='VERIFIED_BATCH_036_COMPLETE';
export const B036_PENDING_BLOB='ad2ed4b572675f515a3c0ebf6641aa0d59cae22c';
export const B036_CERTIFIED_BLOB='487659d8ebbb27869201b456619b763c8933b8b0';
const complete={"number":36,"slugs":["mount-pleasant","mount-vernon","muenster","muleshoe","mullin","munday","nacogdoches","natalia","navasota","nazareth","nederland","needville","nevada-community","new-boston","new-braunfels","new-braunfels-christian","new-braunfels-long-creek","new-caney","new-caney-porter","new-caney-west-fork","new-deal","new-home","new-london-west-rusk","new-waverly","newcastle"],"state":"VERIFIED_BATCH_036_COMPLETE","dateAssigned":"2026-12-20","selectionRule":"First 25 unreserved NOT_REVIEWED schools in the exact certified Batch035 registry; no substitutes or exceptions","individuallyVerified":25,"remainingAssigned":0,"assignmentBranch":"prep/football-b036-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":null,"implementedOnBranch":25,"remainingToImplement":0,"remainingToVerify":0,"notes":"Exact 25 technical certifications from signed live Chrome and independently audited original ZIP, 75 unique decoded PNGs, 24 rejected negative controls. No indexing, editorial human review, manual accessibility or photo rights claimed.","noNextBatchAssigned":true,"technicalAcceptance":{"sourceCommit":"940569f820b854bdcb95e1ffcf307ff1156d50eb","deploymentRunId":50663665756,"deploymentRunAttempt":1,"ledgerId":8709607769,"worker":"a6b4c446-65f2-494b-a2c9-3ae28810c2fa","chromeRunId":50665739765,"chromeRunAttempt":1,"chromeJobId":156338377510,"artifactId":17382665988,"artifactBytes":72517585,"artifactSha256":"e81084f77af0b4af7ff6faa2d9c273c809e69a30e5f47f797dba5884db1dfcd1","schoolCount":25,"viewports":[1366,390,320],"schoolCasesPassed":75,"countyCasesPassed":25,"independentPngDecodes":75,"googleSitemapEligible":14,"googlebotStagedBingOnly":11,"manifestGitBlob":"23b64dbdc2787f597a9a8bf3d0a15354f66081a7"}};
const claims={"status":"VERIFIED","implementationEvidence":"Exact signed Chrome and independent original ZIP audit","actualProductionVerified":true,"manualAccessibilityAccepted":false,"schoolPhotoReuseRightsAccepted":false,"editorialHumanSignoff":false,"technicalBrowserRun":50665739765,"acceptanceEvidenceArtifact":17382665988,"productionWorkerVersion":"a6b4c446-65f2-494b-a2c9-3ae28810c2fa","verifiedDeploymentGitSha":"940569f820b854bdcb95e1ffcf307ff1156d50eb","verifiedGithubWorkerLedgerDeploymentId":8709607769};
export function batch036PreGraduationView(reg){
 if(!same(reg?.batch,complete)||reg.completedBatches?.length!==36||!same(reg.completedBatches.at(-1),complete)||reg.counts?.VERIFIED!==879||reg.counts.NOT_REVIEWED!==413||reg.counts.IMPLEMENTED!==0||registryBlob(reg)!==B036_CERTIFIED_BLOB)return reg;
 const rows=reg.schoolRecords?.filter(x=>x.batch===36);
 if(!rows||!same(rows.map(x=>x.slug),B036_ASSIGNMENT.slugs)||rows.some(x=>Object.entries(claims).some(([k,v])=>x[k]!==v)))return reg;
 const pending={...reg,counts:{...reg.counts,VERIFIED:854,NOT_REVIEWED:438},batch:B036_ASSIGNMENT,completedBatches:reg.completedBatches.slice(0,-1),schoolRecords:reg.schoolRecords.map(x=>{if(!roster.has(x.slug))return x;const y={...x};for(const k of Object.keys(claims))if(k!=='status')delete y[k];y.status='NOT_REVIEWED';return y;})};
 return registryBlob(pending)===B036_PENDING_BLOB&&pendingPreAssignmentView(pending)!==pending?pending:reg;
}
export const certifiedBatch036=reg=>batch036PreGraduationView(reg)!==reg;
export const batch036PreAssignmentView=reg=>pendingPreAssignmentView(batch036PreGraduationView(reg));
