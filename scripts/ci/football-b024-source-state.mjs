import { batch025PreAssignmentView } from './football-b025-source-state.mjs';
// Exact Batch024 assignment boundary; never infer new certification.
export const B024_SLUGS=Object.freeze(["hereford","hermleigh","hico","hidalgo-early-college","high-island","hillsboro","hitchcock","holland","holliday","hondo","honey-grove","hooks","houston-aldine","houston-austin","houston-bellaire","houston-benjamin-davis-sr","houston-chavez","houston-clear-lake","houston-eisenhower","houston-furr","houston-heights","houston-kashmere","houston-lamar","houston-macarthur","houston-madison"]);
const ASSIGNMENT=Object.freeze({"number":24,"slugs":["hereford","hermleigh","hico","hidalgo-early-college","high-island","hillsboro","hitchcock","holland","holliday","hondo","honey-grove","hooks","houston-aldine","houston-austin","houston-bellaire","houston-benjamin-davis-sr","houston-chavez","houston-clear-lake","houston-eisenhower","houston-furr","houston-heights","houston-kashmere","houston-lamar","houston-macarthur","houston-madison"],"state":"ASSIGNED_BATCH_024","dateAssigned":"2026-12-03","selectionRule":"First 25 canonical NOT_REVIEWED records with null batch in stable registry order after protected Batch023 graduation PR #8001","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"feat/football-b024-assign-25-20261203","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"hereford","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Assignment only. Preserve all 555 historical certifications; independently research each school and verify one signed production browser run before graduation.","noNextBatchAssigned":true});
export function isBatch024Assigned(reg){
 const b=reg?.batch,rows=reg?.schoolRecords;
 if(b?.number!==24||b.state!=='ASSIGNED_BATCH_024'||JSON.stringify(b.slugs)!==JSON.stringify(B024_SLUGS)||b.individuallyVerified!==0||b.implementedOnBranch!==0||b.remainingAssigned!==25||b.remainingToImplement!==25||b.remainingToVerify!==25||b.currentSchool!==null||b.nextSchool!==B024_SLUGS[0]||b.noNextBatchAssigned!==true||b.technicalAcceptance!=null||rows?.length!==1292||reg.counts?.VERIFIED!==555||reg.counts?.IMPLEMENTED!==0||reg.counts?.NOT_REVIEWED!==737||rows.filter(r=>r.status==='VERIFIED'&&r.batch<24).length!==555||rows.filter(r=>r.status==='VERIFIED').length!==555||rows.filter(r=>r.status==='IMPLEMENTED').length!==0||rows.filter(r=>r.status==='NOT_REVIEWED').length!==737||rows.filter(r=>r.batch===24).length!==25||reg.completedBatches?.filter(x=>x.number===23).length!==1)return false;
 const canonical=rows.filter(r=>r.status==='NOT_REVIEWED'&&(r.batch===null||r.batch===24)).slice(0,25).map(r=>r.slug);
 return JSON.stringify(canonical)===JSON.stringify(B024_SLUGS)&&B024_SLUGS.every(slug=>{const r=rows.find(x=>x.slug===slug);return r?.batch===24&&r.status==='NOT_REVIEWED'&&r.actualProductionVerified!==true&&!r.technicalBrowserRun&&!r.acceptanceEvidenceArtifact&&!r.productionWorkerVersion&&!r.verifiedDeploymentGitSha&&!r.verifiedGithubWorkerLedgerDeploymentId&&r.manualAccessibilityAccepted!==true&&r.schoolPhotoReuseRightsAccepted!==true&&r.editorialHumanSignoff!==true;});
}
export function isBatch024SourceImplemented(reg){
 const b=reg?.batch,rows=reg?.schoolRecords;
 return b?.number===24&&b.state==='SOURCE_IMPLEMENTED_PENDING_PRODUCTION_PROOF'&&JSON.stringify(b.slugs)===JSON.stringify(B024_SLUGS)&&b.individuallyVerified===0&&b.implementedOnBranch===25&&b.remainingAssigned===0&&b.remainingToImplement===0&&b.remainingToVerify===25&&b.currentSchool===null&&b.nextSchool===null&&b.noNextBatchAssigned===true&&b.technicalAcceptance==null&&rows?.length===1292&&reg.counts?.VERIFIED===555&&reg.counts?.IMPLEMENTED===25&&reg.counts?.NOT_REVIEWED===712&&rows.filter(r=>r.status==='VERIFIED'&&r.batch<24).length===555&&rows.filter(r=>r.status==='VERIFIED').length===555&&rows.filter(r=>r.status==='IMPLEMENTED').length===25&&rows.filter(r=>r.status==='NOT_REVIEWED').length===712&&rows.filter(r=>r.batch===24).length===25&&reg.completedBatches?.filter(x=>x.number===23).length===1&&B024_SLUGS.every(slug=>{const r=rows.find(x=>x.slug===slug);return r?.batch===24&&r.status==='IMPLEMENTED'&&r.actualProductionVerified===false&&r.manualAccessibilityAccepted===false&&r.schoolPhotoReuseRightsAccepted===false&&r.editorialHumanSignoff===false&&r.implementationEvidence==='docs/football-authority/schools/'+slug+'.md'&&!r.technicalBrowserRun&&!r.acceptanceEvidenceArtifact&&!r.productionWorkerVersion&&!r.verifiedDeploymentGitSha&&!r.verifiedGithubWorkerLedgerDeploymentId;});
}
export function batch024AssignmentView(reg){
 reg=batch025PreAssignmentView(reg);
 if(!isBatch024SourceImplemented(reg)&&!certifiedBatch024(reg))return reg;
 return {...reg,batch:{...ASSIGNMENT},counts:{...reg.counts,VERIFIED:555,IMPLEMENTED:0,NOT_REVIEWED:737},schoolRecords:reg.schoolRecords.map(r=>{if(r.batch!==24)return r;const {actualProductionVerified,manualAccessibilityAccepted,schoolPhotoReuseRightsAccepted,editorialHumanSignoff,implementationEvidence,productionVerifiedAt,technicalBrowserRun,acceptanceEvidenceArtifact,productionWorkerVersion,verifiedDeploymentGitSha,verifiedGithubWorkerLedgerDeploymentId,technicalCertificationNotes,...record}=r;return {...record,status:'NOT_REVIEWED'};})};
}
export function batch024PreAssignmentView(reg){
 reg=batch024AssignmentView(reg);
 if(!isBatch024Assigned(reg))return reg;
 return {...reg,batch:reg.completedBatches.find(b=>b.number===23),completedBatches:reg.completedBatches.filter(b=>b.number!==23),schoolRecords:reg.schoolRecords.map(r=>r.batch===24?{...r,batch:null}:r)};
}


// Immutable evidence from independent download and verified signed production ledger.
export const B024_SIGNED=Object.freeze({
  "runId": 48213017349,
  "artifactId": 16241038069,
  "artifactSha256": "6828d43a484ecc5b2d7f8f7622946d0272128aff76dc11698314830b92ed3653",
  "sourceSha": "2b3a26158913898a5490eb91500292d9989af7f5",
  "worker": "7a24472c-3db9-4ab2-bee8-6c21b5f9c234",
  "ledgerId": 8397675682,
  "verifiedAt": "2026-12-09",
  "independentAuditRunId": 48295061792,
  "independentAuditJobId": 148272173294,
  "independentAuditArtifactId": 16280710086,
  "independentAuditArtifactSha256": "3f4d36f1440cfc2f86be8b5e2857e66999f340c18e264c53dbce1c2c9a8c11a3"
});
const B024_ACCEPTANCE=Object.freeze({
  "schoolCount": 25,
  "viewports": [
    1366,
    390,
    320
  ],
  "schoolCasesPassed": 75,
  "schoolCasesFailed": 0,
  "countyCasesPassed": 25,
  "countyCasesFailed": 0,
  "screenshotsSaved": 75,
  "browserExecutionCount": 1,
  "workerVersionMatchesDeploy": true,
  "observedWorkerVersions": [
    "7a24472c-3db9-4ab2-bee8-6c21b5f9c234"
  ],
  "closingWorkerVersion": "7a24472c-3db9-4ab2-bee8-6c21b5f9c234",
  "productionDeploymentGitSha": "2b3a26158913898a5490eb91500292d9989af7f5",
  "chromeRunId": 48213017349,
  "chromeArtifactId": 16241038069,
  "chromeRunUrl": "https://github.com/keeptxred/TexasDefined/actions/runs/48213017349",
  "chromeArtifactUrl": "https://github.com/keeptxred/TexasDefined/actions/runs/48213017349/artifacts/16241038069",
  "artifactSha256": "6828d43a484ecc5b2d7f8f7622946d0272128aff76dc11698314830b92ed3653",
  "githubWorkerLedgerDeploymentId": 8397675682,
  "sitemapNotAssertedByThisChromeRun": false,
  "googleDeliveryPolicyChecks": 25,
  "googleSitemapEligible": 17,
  "googlebotStagedBingOnly": 8,
  "sitemapGoogleFeed": "/sitemap.xml",
  "sitemapBingFeed": "/sitemap-bing-football.xml",
  "editorialHumanSignoffsClaimed": 0,
  "manualAccessibilityAccepted": false,
  "schoolPhotoReuseRightsAccepted": false,
  "limitation": "Technical browser and delivered robots/sitemap policy only; not Google indexing, current scores, photo license rights, manual WCAG/ADA or human editorial approval.",
  "independentArtifactAuditRunId": 48295061792,
  "independentArtifactAuditJobId": 148272173294,
  "independentArtifactAuditArtifactId": 16280710086,
  "independentArtifactAuditArtifactSha256": "3f4d36f1440cfc2f86be8b5e2857e66999f340c18e264c53dbce1c2c9a8c11a3",
  "independentArtifactAuditRunUrl": "https://github.com/keeptxred/TexasDefined/actions/runs/48295061792",
  "independentZipSha256Matches": true,
  "independentPngDecodes": 75
});
export function certifiedBatch024(reg){
 reg=batch025PreAssignmentView(reg);
 const b=reg?.batch,rows=reg?.schoolRecords,e=b?.technicalAcceptance,p=B024_SIGNED;
 return b?.number===24&&b.state==='VERIFIED_BATCH_024_COMPLETE'&&JSON.stringify(b.slugs)===JSON.stringify(B024_SLUGS)&&b.individuallyVerified===25&&b.implementedOnBranch===25&&b.remainingAssigned===0&&b.remainingToImplement===0&&b.remainingToVerify===0&&b.currentSchool===null&&b.nextSchool===null&&b.noNextBatchAssigned===true&&b.verifiedAt===p.verifiedAt&&rows?.length===1292&&reg.counts?.VERIFIED===580&&reg.counts?.IMPLEMENTED===0&&reg.counts?.NOT_REVIEWED===712&&rows.filter(r=>r.status==='VERIFIED'&&r.batch<24).length===555&&rows.filter(r=>r.status==='VERIFIED').length===580&&rows.filter(r=>r.status==='IMPLEMENTED').length===0&&rows.filter(r=>r.status==='NOT_REVIEWED').length===712&&rows.filter(r=>r.batch===24).length===25&&reg.completedBatches?.filter(b=>b.number===23).length===1&&Object.entries(B024_ACCEPTANCE).every(([k,v])=>JSON.stringify(e?.[k])===JSON.stringify(v))&&B024_SLUGS.every(slug=>{
 const r=rows.find(x=>x.slug===slug);
 return r?.batch===24&&r.status==='VERIFIED'&&r.actualProductionVerified===true&&r.productionVerifiedAt===p.verifiedAt&&r.manualAccessibilityAccepted===false&&r.schoolPhotoReuseRightsAccepted===false&&r.editorialHumanSignoff===false&&r.implementationEvidence==='docs/football-authority/schools/'+slug+'.md'&&r.technicalBrowserRun===p.runId&&r.acceptanceEvidenceArtifact===p.artifactId&&r.productionWorkerVersion===p.worker&&r.verifiedDeploymentGitSha===p.sourceSha&&r.verifiedGithubWorkerLedgerDeploymentId===p.ledgerId;
 });
}
