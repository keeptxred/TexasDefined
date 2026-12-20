import {batch031PreAssignmentView} from './football-b031-preassignment.mjs';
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
 reg=batch030AssignedHistoryView(reg);
 if(!isBatch030Assigned(reg))return reg;
 return predecessorProjection(reg);
}

export function assertExactBatch030IntakeTransition(from,to) {
 assert.ok(isBatch030Assigned(to),'exact Batch030 assignment');
 assert.deepEqual(batch030PreAssignmentView(to),from,'only assignment object and the next 25 null batch fields may change');
 assert.equal(to.schoolRecords.filter((row,i)=>JSON.stringify(row)!==JSON.stringify(from.schoolRecords[i])).length,25);
}

const CERTIFICATE=Object.freeze({"number":30,"slugs":["lamesa","lamesa-klondike","lampasas","lancaster","langham-creek","laredo-alexander","laredo-cigarroa","laredo-johnson","laredo-martin","laredo-nixon","laredo-united","laredo-united-south","lazbuddie","league-city-clear-creek","league-city-clear-falls","league-city-clear-springs","leakey","leander","leander-glenn","leander-rouse","lefors","lenorah-grady","leonard","levelland","lewisville"],"state":"VERIFIED_BATCH_030_COMPLETE","dateAssigned":"2026-12-17","selectionRule":"First 25 canonical NOT_REVIEWED records with null batch in stable registry order after protected Batch029 graduation PR #8267","individuallyVerified":25,"remainingAssigned":0,"assignmentBranch":"feat/football-b030-authority-source-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":null,"implementedOnBranch":25,"remainingToImplement":0,"remainingToVerify":0,"notes":"Exact signed production Chrome passed 75 identity-gated school and screenshot cases, 25 county reciprocals, 25 policy checks and 19/6 sitemap delivery; independent original ZIP SHA-256 and all 75 PNG decodes plus exact 25 serialized mascot/source/date values and source audit passed. Mobile identity values were not separately serialized. No Google indexing, human editorial signoff, manual accessibility, photo rights, or current scores implied.","noNextBatchAssigned":true,"verifiedAt":"2026-12-17","completionBasis":"Deploy #50152846458 attempt 1 and signed ledger #8645398507; automatic Chrome #50156822117 artifact #17164648711; independent original ZIP audit #50159652495 artifact #17166106193.","technicalAcceptance":{"schoolCount":25,"viewports":[1366,390,320],"schoolCasesPassed":75,"schoolCasesFailed":0,"countyCasesPassed":25,"countyCasesFailed":0,"screenshotsSaved":75,"browserExecutionCount":1,"workerVersionMatchesDeploy":true,"observedWorkerVersions":["e179bee1-ca0d-441d-ab8c-37d356dc0120"],"closingWorkerVersion":"e179bee1-ca0d-441d-ab8c-37d356dc0120","productionDeploymentGitSha":"a1a00f1d136a2d621b05b460316d48754fc35b8c","chromeRunId":50156822117,"chromeArtifactId":17164648711,"chromeRunUrl":"https://github.com/keeptxred/TexasDefined/actions/runs/50156822117","chromeArtifactUrl":"https://github.com/keeptxred/TexasDefined/actions/runs/50156822117/artifacts/17164648711","artifactSha256":"6489fee3b92a48d7d7d83536434440f7424264c76d51002187bbef898fc13d20","githubWorkerLedgerDeploymentId":8645398507,"sitemapNotAssertedByThisChromeRun":false,"googleDeliveryPolicyChecks":25,"googleSitemapEligible":19,"googlebotStagedBingOnly":6,"sitemapGoogleFeed":"/sitemap.xml","sitemapBingFeed":"/sitemap-bing-football.xml","editorialHumanSignoffsClaimed":0,"manualAccessibilityAccepted":false,"schoolPhotoReuseRightsAccepted":false,"limitation":"Technical browser and delivered robots/sitemap policy only; not Google indexing, current scores, photo license rights, manual WCAG/ADA or human editorial approval.","independentArtifactAuditRunId":50159652495,"independentArtifactAuditJobId":154678799134,"independentArtifactAuditArtifactId":17166106193,"independentArtifactAuditArtifactSha256":"aaae14dbacf3107b4ddc7a5242ed467538516eb995f9f6fa1a6696d2547c641c","independentArtifactAuditRunUrl":"https://github.com/keeptxred/TexasDefined/actions/runs/50159652495","independentZipSha256Matches":true,"independentPngDecodes":75,"editorialSourceAuditPassed":true,"editorialSourceAuditOverviewParagraphs":125,"editorialSourceAuditFaqQuestions":150,"editorialSourceAuditMilestones":76,"productionDeploymentRunId":50152846458,"googleEligibilityManifestGitBlob":"23b64dbdc2787f597a9a8bf3d0a15354f66081a7","productionDeploymentRunAttempt":1,"openingAndClosingOrigins":["https://texasdefined.com","https://texasdefined-site.freddy-coppola.workers.dev"],"independentVerifiedSportsTeamIdentities":25,"chromeArtifactBytes":73481537,"independentArtifactAuditArtifactBytes":2456,"nativeIdentityGatedViewportCases":75,"mobileIdentityValuesSeparatelySerialized":false}});
const ASSIGNED_BLOB='07adbc93eca32d76ffa403335b8fab0dfae4121c';
const proof=CERTIFICATE.technicalAcceptance;
const verificationFields=(slug)=>({actualProductionVerified:true,implementationEvidence:'docs/football-authority/schools/'+slug+'.md',manualAccessibilityAccepted:false,schoolPhotoReuseRightsAccepted:false,editorialHumanSignoff:false,productionVerifiedAt:CERTIFICATE.verifiedAt,technicalBrowserRun:proof.chromeRunId,acceptanceEvidenceArtifact:proof.chromeArtifactId,productionWorkerVersion:proof.closingWorkerVersion,verifiedDeploymentGitSha:proof.productionDeploymentGitSha,verifiedGithubWorkerLedgerDeploymentId:proof.githubWorkerLedgerDeploymentId,technicalCertificationNotes:CERTIFICATE.notes});

function projectCertified(reg) {
 if(JSON.stringify(reg?.batch)!==JSON.stringify(CERTIFICATE)||reg.schoolRecords?.length!==1292||
    reg.counts?.VERIFIED!==730||reg.counts?.IMPLEMENTED!==0||reg.counts?.NOT_REVIEWED!==562||
    reg.completedBatches?.length!==30||JSON.stringify(reg.completedBatches.at(-1))!==JSON.stringify(CERTIFICATE))return null;
 const exactly=B030_SLUGS.every(slug=>{
   const rows=reg.schoolRecords.filter(row=>row.slug===slug);
   return rows.length===1&&rows[0].batch===30&&rows[0].status==='VERIFIED'&&
    Object.entries(verificationFields(slug)).every(([key,val])=>rows[0][key]===val);
 });
 if(!exactly)return null;
 const projected={...reg,counts:{...reg.counts,VERIFIED:705,IMPLEMENTED:0,NOT_REVIEWED:587},batch:{...ASSIGNMENT},
  completedBatches:reg.completedBatches.slice(0,-1),schoolRecords:reg.schoolRecords.map(row=>{
   if(!B030_SLUGS.includes(row.slug))return row;
   const prior={...row,status:'NOT_REVIEWED'};
   for(const key of Object.keys(verificationFields(row.slug)))delete prior[key];
   return prior;
  })};
 return gitBlob(projected)===ASSIGNED_BLOB&&isBatch030Assigned(projected)?projected:null;
}
export const certifiedBatch030=reg=>projectCertified(reg)!==null;
export const batch030AssignedHistoryView=reg=>projectCertified(batch031PreAssignmentView(reg))??reg;
export function assertExactBatch030Graduation(pre, post) {
 assert.ok(isBatch030Assigned(pre)&&certifiedBatch030(post),'exact signed native and independently audited Batch030 transition');
 assert.deepEqual(batch030AssignedHistoryView(post),pre,'29 historical certificates and 1267 unrelated rows retained exactly');
 assert.equal(post.schoolRecords.filter((row,i)=>JSON.stringify(row)!==JSON.stringify(pre.schoolRecords[i])).length,25);
}
