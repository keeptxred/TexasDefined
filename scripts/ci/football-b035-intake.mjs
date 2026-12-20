import {createHash} from 'node:crypto';
import {certifiedBatch034} from './football-b034-intake.mjs';
export const B035_ASSIGNMENT=Object.freeze({"number":35,"slugs":["midland-greenwood","midland-lee","midlothian","midlothian-heritage","milano","mildred","miles","milford","millsap","mineola","mineral-wells","mission","mission-sharyland","mission-veterans-memorial","monahans","mont-belvieu-barbers-hill","monte-alto","montgomery","montgomery-lake-creek","moody","moran","morgan","morton","mount-calm","mount-enterprise"],"state":"ASSIGNED_BATCH_035","dateAssigned":"2026-12-20","selectionRule":"First 25 unreserved NOT_REVIEWED schools in the exact certified Batch034 registry; no substitutes or exceptions","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b035-exact-intake","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"midland-greenwood","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Exact assignment and isolated source evidence only. Normal 25-school acceptance required. Mesquite PTAA remains separately held in Batch034.","noNextBatchAssigned":true});
Object.freeze(B035_ASSIGNMENT.slugs);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const roster=new Set(B035_ASSIGNMENT.slugs);
const registryBlob=reg=>{const b=Buffer.from(JSON.stringify(reg,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};

// Active assignment is only a reversible registry view, not production evidence.
export function batch035PreAssignmentView(reg){
 return pendingPreAssignmentView(batch035PreGraduationView(reg));
}
function pendingPreAssignmentView(reg){
 const rows=reg?.schoolRecords, history=reg?.completedBatches;
 if(!same(reg?.batch,B035_ASSIGNMENT)||rows?.length!==1292||history?.length!==34||
    reg.counts?.VERIFIED!==829||reg.counts.NOT_REVIEWED!==463||reg.counts.IMPLEMENTED!==0)return reg;
 const slice=rows.filter(x=>x.batch===35);
 if(!same(slice.map(x=>x.slug),B035_ASSIGNMENT.slugs)||slice.some(x=>x.status!=='NOT_REVIEWED'))return reg;
 const prior={...reg,batch:history.at(-1),schoolRecords:rows.map(x=>roster.has(x.slug)?{...x,batch:null}:x)};
 if(registryBlob(prior)!=='80961721a6f64f7a80cbecec1626e5a84c6c69fe'||!certifiedBatch034(prior))return reg;
 if(!same(prior.schoolRecords.filter(x=>x.batch===null&&x.status==='NOT_REVIEWED').slice(0,25).map(x=>x.slug),B035_ASSIGNMENT.slugs))return reg;
 return prior;
}

export function batch035LiveEvidenceScope(reg){
 if(certifiedBatch035(reg))return false;
 const b=reg?.batch;
 if(b?.number!==35&&b?.state!=='ASSIGNED_BATCH_035')return false;
 if(batch035PreAssignmentView(reg)===reg)throw Error('Invalid Batch035 live evidence registry');
 return true;
}
export function assertBatch035Worker(actual,expected){
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(expected??'')||actual!==expected)
   throw Error('Batch035 pinned Worker mismatch');
}

export const B035_CERTIFIED_STATE='VERIFIED_BATCH_035_COMPLETE';
const complete={"number":35,"slugs":["midland-greenwood","midland-lee","midlothian","midlothian-heritage","milano","mildred","miles","milford","millsap","mineola","mineral-wells","mission","mission-sharyland","mission-veterans-memorial","monahans","mont-belvieu-barbers-hill","monte-alto","montgomery","montgomery-lake-creek","moody","moran","morgan","morton","mount-calm","mount-enterprise"],"state":"VERIFIED_BATCH_035_COMPLETE","dateAssigned":"2026-12-20","selectionRule":"First 25 unreserved NOT_REVIEWED schools in the exact certified Batch034 registry; no substitutes or exceptions","individuallyVerified":25,"remainingAssigned":0,"assignmentBranch":"prep/football-b035-exact-intake","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":null,"implementedOnBranch":25,"remainingToImplement":0,"remainingToVerify":0,"notes":"Exact 25 technical certifications from signed live Chrome and independently audited original ZIP. No indexing, editorial human review, manual accessibility or photo rights claimed.","noNextBatchAssigned":true,"technicalAcceptance":{"sourceCommit":"f8e6764ad79b63ba6a07917a2b9a8e1145df36f4","deploymentRunId":50616466905,"deploymentRunAttempt":1,"ledgerId":8703580687,"worker":"432b6d65-150e-4f50-b02e-7171dd64a0ba","chromeRunId":50618325851,"chromeRunAttempt":1,"chromeJobId":156190061839,"artifactId":17362957070,"artifactBytes":71682651,"artifactSha256":"ea2a4978ea2f7d1ba1b592da337f9cc52df61955afee6e0e1b88a1a3a58f133b","schoolCount":25,"viewports":[1366,390,320],"schoolCasesPassed":75,"countyCasesPassed":25,"independentPngDecodes":75,"googleSitemapEligible":12,"googlebotStagedBingOnly":13,"manifestGitBlob":"23b64dbdc2787f597a9a8bf3d0a15354f66081a7"}};
const claims={"status":"VERIFIED","implementationEvidence":"Exact signed Chrome and independent original ZIP audit","actualProductionVerified":true,"manualAccessibilityAccepted":false,"schoolPhotoReuseRightsAccepted":false,"editorialHumanSignoff":false,"technicalBrowserRun":50618325851,"acceptanceEvidenceArtifact":17362957070,"productionWorkerVersion":"432b6d65-150e-4f50-b02e-7171dd64a0ba","verifiedDeploymentGitSha":"f8e6764ad79b63ba6a07917a2b9a8e1145df36f4","verifiedGithubWorkerLedgerDeploymentId":8703580687};
export function batch035PreGraduationView(reg){
 if(!same(reg?.batch,complete)||reg.completedBatches?.length!==35||!same(reg.completedBatches.at(-1),complete)||
    reg.counts?.VERIFIED!==854||reg.counts.NOT_REVIEWED!==438||reg.counts.IMPLEMENTED!==0)return reg;
 const rows=reg.schoolRecords?.filter(x=>x.batch===35);
 if(!rows||!same(rows.map(x=>x.slug),B035_ASSIGNMENT.slugs)||
    rows.some(x=>Object.entries(claims).some(([k,v])=>x[k]!==v)))return reg;
 const prior={...reg,counts:{...reg.counts,VERIFIED:829,NOT_REVIEWED:463},batch:B035_ASSIGNMENT,
   completedBatches:reg.completedBatches.slice(0,-1),
   schoolRecords:reg.schoolRecords.map(x=>{
     if(!roster.has(x.slug))return x;
     const y={...x};
     for(const k of Object.keys(claims))if(k!=='status')delete y[k];
     y.status='NOT_REVIEWED';
     return y;
   })};
 return registryBlob(prior)==='71c182e32e1edc326aa3066c5b631d2bd26cae15'&&pendingPreAssignmentView(prior)!==prior?prior:reg;
}
export const certifiedBatch035=reg=>batch035PreGraduationView(reg)!==reg;
