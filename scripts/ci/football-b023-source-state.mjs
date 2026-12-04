import { batch024PreAssignmentView } from './football-b024-source-state.mjs';
// Exact Batch023 assignment boundary; never infer new certification.
export const B023_SLUGS=Object.freeze(["hamilton","hamlin","hamshire-fannett","happy","hardin","hardin-jefferson","harleton","harlingen","harlingen-south","harmony-school-of-innovation","harper","harrold","hart","harvest-christian-bartonville","haskell","haskell-paint-creek","hawkins","hawley","hearne","hebbronville","hedley","hemphill","hempstead","henderson","henrietta"]);
const ASSIGNMENT=Object.freeze({"number":23,"slugs":["hamilton","hamlin","hamshire-fannett","happy","hardin","hardin-jefferson","harleton","harlingen","harlingen-south","harmony-school-of-innovation","harper","harrold","hart","harvest-christian-bartonville","haskell","haskell-paint-creek","hawkins","hawley","hearne","hebbronville","hedley","hemphill","hempstead","henderson","henrietta"],"state":"ASSIGNED_BATCH_023","dateAssigned":"2026-12-03","selectionRule":"First 25 canonical NOT_REVIEWED records with null batch in stable registry order after protected Batch022 graduation PR #7995","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"feat/football-b023-assign-25-20261203","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"hamilton","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Assignment only. Preserve all 530 historical certifications; independently research each school and verify one signed production browser run before graduation.","noNextBatchAssigned":true});
export function isBatch023Assigned(reg){
 const b=reg?.batch,rows=reg?.schoolRecords;
 if(b?.number!==23||b.state!=='ASSIGNED_BATCH_023'||JSON.stringify(b.slugs)!==JSON.stringify(B023_SLUGS)||b.individuallyVerified!==0||b.implementedOnBranch!==0||b.remainingAssigned!==25||b.remainingToImplement!==25||b.remainingToVerify!==25||b.currentSchool!==null||b.nextSchool!==B023_SLUGS[0]||b.noNextBatchAssigned!==true||b.technicalAcceptance!=null||rows?.length!==1292||reg.counts?.VERIFIED!==530||reg.counts?.IMPLEMENTED!==0||reg.counts?.NOT_REVIEWED!==762||rows.filter(r=>r.status==='VERIFIED'&&r.batch<23).length!==530||rows.filter(r=>r.status==='VERIFIED').length!==530||rows.filter(r=>r.status==='IMPLEMENTED').length!==0||rows.filter(r=>r.status==='NOT_REVIEWED').length!==762||rows.filter(r=>r.batch===23).length!==25||reg.completedBatches?.filter(x=>x.number===22).length!==1)return false;
 const canonical=rows.filter(r=>r.status==='NOT_REVIEWED'&&(r.batch===null||r.batch===23)).slice(0,25).map(r=>r.slug);
 return JSON.stringify(canonical)===JSON.stringify(B023_SLUGS)&&B023_SLUGS.every(slug=>{const r=rows.find(x=>x.slug===slug);return r?.batch===23&&r.status==='NOT_REVIEWED'&&r.actualProductionVerified!==true&&!r.technicalBrowserRun&&!r.acceptanceEvidenceArtifact&&!r.productionWorkerVersion&&!r.verifiedDeploymentGitSha&&!r.verifiedGithubWorkerLedgerDeploymentId&&r.manualAccessibilityAccepted!==true&&r.schoolPhotoReuseRightsAccepted!==true&&r.editorialHumanSignoff!==true;});
}
export function isBatch023SourceImplemented(reg){
 const b=reg?.batch,rows=reg?.schoolRecords;
 return b?.number===23&&b.state==='SOURCE_IMPLEMENTED_PENDING_PRODUCTION_PROOF'&&JSON.stringify(b.slugs)===JSON.stringify(B023_SLUGS)&&b.individuallyVerified===0&&b.implementedOnBranch===25&&b.remainingAssigned===0&&b.remainingToImplement===0&&b.remainingToVerify===25&&b.currentSchool===null&&b.nextSchool===null&&b.noNextBatchAssigned===true&&b.technicalAcceptance==null&&rows?.length===1292&&reg.counts?.VERIFIED===530&&reg.counts?.IMPLEMENTED===25&&reg.counts?.NOT_REVIEWED===737&&rows.filter(r=>r.status==='VERIFIED'&&r.batch<23).length===530&&rows.filter(r=>r.status==='VERIFIED').length===530&&rows.filter(r=>r.status==='IMPLEMENTED').length===25&&rows.filter(r=>r.status==='NOT_REVIEWED').length===737&&rows.filter(r=>r.batch===23).length===25&&reg.completedBatches?.filter(x=>x.number===22).length===1&&B023_SLUGS.every(slug=>{const r=rows.find(x=>x.slug===slug);return r?.batch===23&&r.status==='IMPLEMENTED'&&r.actualProductionVerified===false&&r.manualAccessibilityAccepted===false&&r.schoolPhotoReuseRightsAccepted===false&&r.editorialHumanSignoff===false&&r.implementationEvidence==='docs/football-authority/schools/'+slug+'.md'&&!r.technicalBrowserRun&&!r.acceptanceEvidenceArtifact&&!r.productionWorkerVersion&&!r.verifiedDeploymentGitSha&&!r.verifiedGithubWorkerLedgerDeploymentId;});
}
export function batch023AssignmentView(reg){
 reg=batch024PreAssignmentView(reg);
 if(!isBatch023SourceImplemented(reg)&&!certifiedBatch023(reg))return reg;
 return {...reg,batch:{...ASSIGNMENT},counts:{...reg.counts,VERIFIED:530,IMPLEMENTED:0,NOT_REVIEWED:762},schoolRecords:reg.schoolRecords.map(r=>{if(r.batch!==23)return r;const {actualProductionVerified,manualAccessibilityAccepted,schoolPhotoReuseRightsAccepted,editorialHumanSignoff,implementationEvidence,productionVerifiedAt,technicalBrowserRun,acceptanceEvidenceArtifact,productionWorkerVersion,verifiedDeploymentGitSha,verifiedGithubWorkerLedgerDeploymentId,technicalCertificationNotes,...record}=r;return {...record,status:'NOT_REVIEWED'};})};
}
export function batch023PreAssignmentView(reg){
 reg=batch023AssignmentView(reg);
 if(!isBatch023Assigned(reg))return reg;
 return {...reg,batch:reg.completedBatches.find(b=>b.number===22),completedBatches:reg.completedBatches.filter(b=>b.number!==22),schoolRecords:reg.schoolRecords.map(r=>r.batch===23?{...r,batch:null}:r)};
}

// Immutable evidence from independent download and verified signed production ledger.
export const B023_SIGNED=Object.freeze({
  "runId": 47230281594,
  "artifactId": 15787285334,
  "artifactSha256": "7bc1332a9e9ade8d8134617b37c57bb7c315ca3c16d3d557c27e451e869c5b64",
  "sourceSha": "72c2afc6338992de3f90595c053ac843ac8d7a59",
  "worker": "c2e332d7-54d2-4053-bfdb-600041517656",
  "ledgerId": 8272303202,
  "verifiedAt": "2026-12-03",
  "independentAuditRunId": 47231163364,
  "independentAuditJobId": 144698314506,
  "independentAuditArtifactId": 15786541616,
  "independentAuditArtifactSha256": "bfdb2072d4c7c47a5d5fc908dde2e1ae0ee00385fbdecdc23345005409f46be5"
});
const B023_ACCEPTANCE=Object.freeze({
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
    "c2e332d7-54d2-4053-bfdb-600041517656"
  ],
  "closingWorkerVersion": "c2e332d7-54d2-4053-bfdb-600041517656",
  "productionDeploymentGitSha": "72c2afc6338992de3f90595c053ac843ac8d7a59",
  "chromeRunId": 47230281594,
  "chromeArtifactId": 15787285334,
  "chromeRunUrl": "https://github.com/keeptxred/TexasDefined/actions/runs/47230281594",
  "chromeArtifactUrl": "https://github.com/keeptxred/TexasDefined/actions/runs/47230281594/artifacts/15787285334",
  "artifactSha256": "7bc1332a9e9ade8d8134617b37c57bb7c315ca3c16d3d557c27e451e869c5b64",
  "githubWorkerLedgerDeploymentId": 8272303202,
  "sitemapNotAssertedByThisChromeRun": false,
  "googleDeliveryPolicyChecks": 25,
  "googleSitemapEligible": 18,
  "googlebotStagedBingOnly": 7,
  "sitemapGoogleFeed": "/sitemap.xml",
  "sitemapBingFeed": "/sitemap-bing-football.xml",
  "editorialHumanSignoffsClaimed": 0,
  "manualAccessibilityAccepted": false,
  "schoolPhotoReuseRightsAccepted": false,
  "limitation": "Technical browser and delivered robots/sitemap policy only; not Google indexing, current scores, photo license rights, manual WCAG/ADA or human editorial approval.",
  "independentArtifactAuditRunId": 47231163364,
  "independentArtifactAuditJobId": 144698314506,
  "independentArtifactAuditArtifactId": 15786541616,
  "independentArtifactAuditArtifactSha256": "bfdb2072d4c7c47a5d5fc908dde2e1ae0ee00385fbdecdc23345005409f46be5",
  "independentArtifactAuditRunUrl": "https://github.com/keeptxred/TexasDefined/actions/runs/47231163364",
  "independentZipSha256Matches": true,
  "independentPngDecodes": 75
});
export function certifiedBatch023(reg){
 reg=batch024PreAssignmentView(reg);
 const b=reg?.batch,rows=reg?.schoolRecords,e=b?.technicalAcceptance,p=B023_SIGNED;
 return b?.number===23&&b.state==='VERIFIED_BATCH_023_COMPLETE'&&JSON.stringify(b.slugs)===JSON.stringify(B023_SLUGS)&&b.individuallyVerified===25&&b.implementedOnBranch===25&&b.remainingAssigned===0&&b.remainingToImplement===0&&b.remainingToVerify===0&&b.currentSchool===null&&b.nextSchool===null&&b.noNextBatchAssigned===true&&b.verifiedAt===p.verifiedAt&&rows?.length===1292&&reg.counts?.VERIFIED===555&&reg.counts?.IMPLEMENTED===0&&reg.counts?.NOT_REVIEWED===737&&rows.filter(r=>r.status==='VERIFIED'&&r.batch<23).length===530&&rows.filter(r=>r.status==='VERIFIED').length===555&&rows.filter(r=>r.status==='IMPLEMENTED').length===0&&rows.filter(r=>r.status==='NOT_REVIEWED').length===737&&rows.filter(r=>r.batch===23).length===25&&reg.completedBatches?.filter(b=>b.number===22).length===1&&Object.entries(B023_ACCEPTANCE).every(([k,v])=>JSON.stringify(e?.[k])===JSON.stringify(v))&&B023_SLUGS.every(slug=>{
 const r=rows.find(x=>x.slug===slug);
 return r?.batch===23&&r.status==='VERIFIED'&&r.actualProductionVerified===true&&r.productionVerifiedAt===p.verifiedAt&&r.manualAccessibilityAccepted===false&&r.schoolPhotoReuseRightsAccepted===false&&r.editorialHumanSignoff===false&&r.implementationEvidence==='docs/football-authority/schools/'+slug+'.md'&&r.technicalBrowserRun===p.runId&&r.acceptanceEvidenceArtifact===p.artifactId&&r.productionWorkerVersion===p.worker&&r.verifiedDeploymentGitSha===p.sourceSha&&r.verifiedGithubWorkerLedgerDeploymentId===p.ledgerId;
 });
}
