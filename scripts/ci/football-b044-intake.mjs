import {batch045PreAssignmentView} from './football-b045-intake.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
export const B044_BASE_BLOB='7516bdc644e5d61a57c345b7f6efb3855d53625f';
export const B044_ROWS=Object.freeze([["uil:saginaw","saginaw","https://texasdefined.com/texas-high-school-football-teams/saginaw"],["uil:saint-jo","saint-jo","https://texasdefined.com/texas-high-school-football-teams/saint-jo"],["uil:salado","salado","https://texasdefined.com/texas-high-school-football-teams/salado"],["uil:san-angelo-central","san-angelo-central","https://texasdefined.com/texas-high-school-football-teams/san-angelo-central"],["uil:san-angelo-grape-creek","san-angelo-grape-creek","https://texasdefined.com/texas-high-school-football-teams/san-angelo-grape-creek"],["uil:san-angelo-lake-view","san-angelo-lake-view","https://texasdefined.com/texas-high-school-football-teams/san-angelo-lake-view"],["uil:san-angelo-texas-leadership","san-angelo-texas-leadership","https://texasdefined.com/texas-high-school-football-teams/san-angelo-texas-leadership"],["uil:san-antonio-alamo-heights","san-antonio-alamo-heights","https://texasdefined.com/texas-high-school-football-teams/san-antonio-alamo-heights"],["featured:san-antonio-antonian","san-antonio-antonian","https://texasdefined.com/texas-high-school-football-teams/san-antonio-antonian"],["uil:san-antonio-brackenridge","san-antonio-brackenridge","https://texasdefined.com/texas-high-school-football-teams/san-antonio-brackenridge"],["uil:san-antonio-burbank","san-antonio-burbank","https://texasdefined.com/texas-high-school-football-teams/san-antonio-burbank"],["featured:san-antonio-central-catholic","san-antonio-central-catholic","https://texasdefined.com/texas-high-school-football-teams/san-antonio-central-catholic"],["featured:san-antonio-christian","san-antonio-christian","https://texasdefined.com/texas-high-school-football-teams/san-antonio-christian"],["uil:san-antonio-churchill","san-antonio-churchill","https://texasdefined.com/texas-high-school-football-teams/san-antonio-churchill"],["uil:san-antonio-cole","san-antonio-cole","https://texasdefined.com/texas-high-school-football-teams/san-antonio-cole"],["uil:san-antonio-e-central","san-antonio-e-central","https://texasdefined.com/texas-high-school-football-teams/san-antonio-e-central"],["uil:san-antonio-edison","san-antonio-edison","https://texasdefined.com/texas-high-school-football-teams/san-antonio-edison"],["uil:san-antonio-harlandale","san-antonio-harlandale","https://texasdefined.com/texas-high-school-football-teams/san-antonio-harlandale"],["uil:san-antonio-highlands","san-antonio-highlands","https://texasdefined.com/texas-high-school-football-teams/san-antonio-highlands"],["featured:san-antonio-holy-cross","san-antonio-holy-cross","https://texasdefined.com/texas-high-school-football-teams/san-antonio-holy-cross"],["uil:san-antonio-houston","san-antonio-houston","https://texasdefined.com/texas-high-school-football-teams/san-antonio-houston"],["uil:san-antonio-jefferson","san-antonio-jefferson","https://texasdefined.com/texas-high-school-football-teams/san-antonio-jefferson"],["uil:san-antonio-johnson","san-antonio-johnson","https://texasdefined.com/texas-high-school-football-teams/san-antonio-johnson"],["uil:san-antonio-kennedy","san-antonio-kennedy","https://texasdefined.com/texas-high-school-football-teams/san-antonio-kennedy"],["uil:san-antonio-lanier","san-antonio-lanier","https://texasdefined.com/texas-high-school-football-teams/san-antonio-lanier"]].map(Object.freeze));
const ids=new Set(B044_ROWS.map(row=>row[0]));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const blob=reg=>{const b=Buffer.from(JSON.stringify(reg,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
export const B044_ASSIGNMENT=Object.freeze({
 number:44,slugs:Object.freeze(B044_ROWS.map(x=>x[1])),state:'ASSIGNED_BATCH_044',
 dateAssigned:'2026-12-23',selectionRule:'First 25 unreserved NOT_REVIEWED schools from exact certified Batch043',
 individuallyVerified:0,remainingAssigned:25,assignmentBranch:'ops/football-b044-protected-intake-20261223',maxSchoolsPerBatch:25,
 currentSchool:null,nextSchool:B044_ROWS[0][1],implementedOnBranch:25,remainingToImplement:0,remainingToVerify:25,
 notes:'All 25 remain NOT_REVIEWED until exact signed current deployment and independent browser evidence. Previously reserved schools remain unchanged.',
 noNextBatchAssigned:true
});
function assign(reg,pin,assignment) {
 assert.match(pin,/^[a-f0-9]{40}$/,'must bind actual certified B043 registry blob');
 assert.match(assignment.dateAssigned,/^\d{4}-\d{2}-\d{2}$/,'must bind actual B044 intake date');
 assert.ok(!assignment.assignmentBranch.includes('__'),'must bind actual B044 intake branch');
 assert.equal(blob(reg),pin,'immutable independently audited certified B043 registry required');
 assert.equal(reg.batch.number,43);
 assert.equal(reg.batch.state,'VERIFIED_BATCH_043_COMPLETE');
 assert.equal(reg.completedBatches.length,43);
 assert.deepEqual(reg.completedBatches.at(-1),reg.batch);
 assert.equal(ids.size,25);
 assert.deepEqual(reg.schoolRecords.filter(x=>x.batch===null&&x.status==='NOT_REVIEWED').slice(0,25).map(x=>[x.id,x.slug,x.url]),B044_ROWS);
 for(const [slug,batch] of [["mesquite-ptaa",34],["pathway-academy",39],["pawnee",39],["priddy",41]]) {
  const hold=reg.schoolRecords.filter(x=>x.slug===slug);assert.equal(hold.length,1);assert.equal(hold[0].batch,batch);assert.equal(hold[0].status,'NOT_REVIEWED');
 }
 return {...reg,batch:assignment,schoolRecords:reg.schoolRecords.map(r=>ids.has(r.id)?{...r,batch:44}:r)};
}
function reverse(reg,pin,assignment) {
 if(!same(reg?.batch,assignment)||!Array.isArray(reg?.schoolRecords)||reg.completedBatches?.length!==43)return reg;
 const rows=reg.schoolRecords.filter(r=>r.batch===44);
 if(!same(rows.map(r=>[r.id,r.slug,r.url]),B044_ROWS)||rows.some(r=>r.status!=='NOT_REVIEWED'||r.actualProductionVerified===true))return reg;
 const prior={...reg,batch:reg.completedBatches.at(-1),schoolRecords:reg.schoolRecords.map(r=>ids.has(r.id)?{...r,batch:null}:r)};
 try{return blob(prior)===pin&&same(assign(prior,pin,assignment),reg)?prior:reg;}catch{return reg;}
}
export function assignBatch044(reg){return assign(reg,B044_BASE_BLOB,B044_ASSIGNMENT);}
export function batch044PreAssignmentView(reg){return reverse(batch044PendingView(reg),B044_BASE_BLOB,B044_ASSIGNMENT);}
export function batch044LiveEvidenceScope(reg){
 if(reg?.batch?.number!==44||certifiedBatch044(reg))return false;
 assert.notEqual(batch044PreAssignmentView(reg),reg,'invalid exact B044 intake');return true;
}
// Bind all metadata below only after actual successful signed B044 Chrome and independent original ZIP verification.
const CLAIMS=Object.freeze({"status":"VERIFIED","implementationEvidence":"Exact signed Chrome and independent original ZIP audit","actualProductionVerified":true,"manualAccessibilityAccepted":false,"schoolPhotoReuseRightsAccepted":false,"editorialHumanSignoff":false,"technicalBrowserRun":51404628881,"acceptanceEvidenceArtifact":17691768898,"productionWorkerVersion":"3f8d2e95-6481-4c67-ae07-1ee9c4ed8526","verifiedDeploymentGitSha":"5fa4734b01750298833cafb98873d684ebfbc4c2","verifiedGithubWorkerLedgerDeploymentId":8799600713});
const COMPLETE=Object.freeze({"number":44,"slugs":["saginaw","saint-jo","salado","san-angelo-central","san-angelo-grape-creek","san-angelo-lake-view","san-angelo-texas-leadership","san-antonio-alamo-heights","san-antonio-antonian","san-antonio-brackenridge","san-antonio-burbank","san-antonio-central-catholic","san-antonio-christian","san-antonio-churchill","san-antonio-cole","san-antonio-e-central","san-antonio-edison","san-antonio-harlandale","san-antonio-highlands","san-antonio-holy-cross","san-antonio-houston","san-antonio-jefferson","san-antonio-johnson","san-antonio-kennedy","san-antonio-lanier"],"state":"VERIFIED_BATCH_044_COMPLETE","dateAssigned":"2026-12-23","selectionRule":"First 25 unreserved NOT_REVIEWED schools from exact certified Batch043","individuallyVerified":25,"remainingAssigned":0,"assignmentBranch":"ops/football-b044-protected-intake-20261223","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":null,"implementedOnBranch":25,"remainingToImplement":0,"remainingToVerify":0,"notes":"Protected technical certification of exactly 25 schools after independent original signed Chrome ZIP audit. Preserve four earlier NOT_REVIEWED holds; no Google indexing, manual accessibility, school photo rights, editorial human signoff, or next batch assignment claimed. Source-watch enrollment is source-code evidence.","noNextBatchAssigned":true,"technicalAcceptance":{"sourceCommit":"5fa4734b01750298833cafb98873d684ebfbc4c2","deploymentRunId":51400965444,"deploymentRunAttempt":1,"ledgerId":8799600713,"worker":"3f8d2e95-6481-4c67-ae07-1ee9c4ed8526","chromeRunId":51404628881,"chromeRunAttempt":1,"chromeJobId":158832670216,"artifactId":17691768898,"artifactBytes":73598180,"artifactSha256":"b38bf25b56debe08809eaa0a79b5f7dbe19c75a50f16d9f8eac7049be260169e","schoolCount":25,"viewports":[1366,390,320],"schoolCasesPassed":75,"countyCasesPassed":25,"associationCasesPassed":12,"independentPngDecodes":75,"googleSitemapEligible":17,"googlebotStagedBingOnly":8,"manifestGitBlob":"23b64dbdc2787f597a9a8bf3d0a15354f66081a7","officialSourceWatchGitBlob":"b86fc6e4692072ec90a479e31f7091434f7eecd0","officialSourceWatchWorkflowGitBlob":"b9378fb84df0b672896075683bd93b11b1b02f39"}});
export function graduateBatch044(reg){
 assert.equal(blob(reg),'8fd89d327f9627876cf391b712cd0cf6e3aba95f','exact pending B044 pin');
 assert.notEqual(reverse(reg,B044_BASE_BLOB,B044_ASSIGNMENT),reg,'exact pending B044 required');
 return {...reg,counts:{...reg.counts,VERIFIED:1076,NOT_REVIEWED:216},batch:COMPLETE,schoolRecords:reg.schoolRecords.map(row=>row.batch===44&&ids.has(row.id)?{...row,...CLAIMS}:row),completedBatches:[...reg.completedBatches,COMPLETE]};
}
export function batch044PendingView(reg){
 reg=batch045PreAssignmentView(reg);
 if(!same(reg?.batch,COMPLETE)||!same(reg?.completedBatches?.at(-1),COMPLETE))return reg;
 try{
  const pending={...reg,counts:{...reg.counts,VERIFIED:1051,NOT_REVIEWED:241},batch:B044_ASSIGNMENT,schoolRecords:reg.schoolRecords.map(row=>{
   if(row.batch!==44||!ids.has(row.id))return row;
   const restored={...row};for(const k of Object.keys(CLAIMS))if(k!=='status')delete restored[k];restored.status='NOT_REVIEWED';return restored;
  }),completedBatches:reg.completedBatches.slice(0,-1)};
  return blob(pending)==='8fd89d327f9627876cf391b712cd0cf6e3aba95f'&&same(graduateBatch044(pending),reg)?pending:reg;
 }catch{return reg;}
}
export const certifiedBatch044=reg=>batch044PendingView(reg)!==reg;
