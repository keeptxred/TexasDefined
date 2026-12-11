import {batch026PreAssignmentView} from './football-b026-source-state.mjs';
// Exact Batch025 assignment boundary; never infer new certification.
export const B025_SLUGS=Object.freeze(["houston-math-sci-and-tech","houston-memorial","houston-milby","houston-nimitz","houston-north-forest","houston-northbrook","houston-northside","houston-scarborough","houston-sharpstown","houston-spring-woods","houston-sterling","houston-strake-jesuit","houston-stratford","houston-waltrip","houston-washington","houston-westbury","houston-westside","houston-wheatley","houston-wisdom","houston-worthing","houston-yates","howe","hubbard","huffman-hargrave","hughes-springs"]);
const ASSIGNMENT=Object.freeze({"number":25,"slugs":["houston-math-sci-and-tech","houston-memorial","houston-milby","houston-nimitz","houston-north-forest","houston-northbrook","houston-northside","houston-scarborough","houston-sharpstown","houston-spring-woods","houston-sterling","houston-strake-jesuit","houston-stratford","houston-waltrip","houston-washington","houston-westbury","houston-westside","houston-wheatley","houston-wisdom","houston-worthing","houston-yates","howe","hubbard","huffman-hargrave","hughes-springs"],"state":"ASSIGNED_BATCH_025","dateAssigned":"2026-12-10","selectionRule":"First 25 canonical NOT_REVIEWED records with null batch in stable registry order after protected Batch024 graduation PR #8106","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"feat/football-b025-assign-25-20261210","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"houston-math-sci-and-tech","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Assignment only. Preserve all 580 historical certifications; independently research each school and verify one signed production browser run before graduation.","noNextBatchAssigned":true});
export function isBatch025Assigned(reg){
 const b=reg?.batch,rows=reg?.schoolRecords;
 if(b?.number!==25||b.state!=='ASSIGNED_BATCH_025'||JSON.stringify(b.slugs)!==JSON.stringify(B025_SLUGS)||b.individuallyVerified!==0||b.implementedOnBranch!==0||b.remainingAssigned!==25||b.remainingToImplement!==25||b.remainingToVerify!==25||b.currentSchool!==null||b.nextSchool!==B025_SLUGS[0]||b.noNextBatchAssigned!==true||b.technicalAcceptance!=null||rows?.length!==1292||reg.counts?.VERIFIED!==580||reg.counts?.IMPLEMENTED!==0||reg.counts?.NOT_REVIEWED!==712||rows.filter(r=>r.status==='VERIFIED'&&r.batch<25).length!==580||rows.filter(r=>r.status==='VERIFIED').length!==580||rows.filter(r=>r.status==='IMPLEMENTED').length!==0||rows.filter(r=>r.status==='NOT_REVIEWED').length!==712||rows.filter(r=>r.batch===25).length!==25||reg.completedBatches?.filter(x=>x.number===24).length!==1)return false;
 const canonical=rows.filter(r=>r.status==='NOT_REVIEWED'&&(r.batch===null||r.batch===25)).slice(0,25).map(r=>r.slug);
 return JSON.stringify(canonical)===JSON.stringify(B025_SLUGS)&&B025_SLUGS.every(slug=>{const r=rows.find(x=>x.slug===slug);return r?.batch===25&&r.status==='NOT_REVIEWED'&&r.actualProductionVerified!==true&&!r.technicalBrowserRun&&!r.acceptanceEvidenceArtifact&&!r.productionWorkerVersion&&!r.verifiedDeploymentGitSha&&!r.verifiedGithubWorkerLedgerDeploymentId&&r.manualAccessibilityAccepted!==true&&r.schoolPhotoReuseRightsAccepted!==true&&r.editorialHumanSignoff!==true;});
}
export function isBatch025SourceImplemented(reg){
 const b=reg?.batch,rows=reg?.schoolRecords;
 return b?.number===25&&b.state==='SOURCE_IMPLEMENTED_PENDING_PRODUCTION_PROOF'&&JSON.stringify(b.slugs)===JSON.stringify(B025_SLUGS)&&b.individuallyVerified===0&&b.implementedOnBranch===25&&b.remainingAssigned===0&&b.remainingToImplement===0&&b.remainingToVerify===25&&b.currentSchool===null&&b.nextSchool===null&&b.noNextBatchAssigned===true&&b.technicalAcceptance==null&&rows?.length===1292&&reg.counts?.VERIFIED===580&&reg.counts?.IMPLEMENTED===25&&reg.counts?.NOT_REVIEWED===687&&rows.filter(r=>r.status==='VERIFIED'&&r.batch<25).length===580&&rows.filter(r=>r.status==='VERIFIED').length===580&&rows.filter(r=>r.status==='IMPLEMENTED').length===25&&rows.filter(r=>r.status==='NOT_REVIEWED').length===687&&rows.filter(r=>r.batch===25).length===25&&reg.completedBatches?.filter(x=>x.number===24).length===1&&B025_SLUGS.every(slug=>{const r=rows.find(x=>x.slug===slug);return r?.batch===25&&r.status==='IMPLEMENTED'&&r.actualProductionVerified===false&&r.manualAccessibilityAccepted===false&&r.schoolPhotoReuseRightsAccepted===false&&r.editorialHumanSignoff===false&&r.implementationEvidence==='docs/football-authority/schools/'+slug+'.md'&&!r.technicalBrowserRun&&!r.acceptanceEvidenceArtifact&&!r.productionWorkerVersion&&!r.verifiedDeploymentGitSha&&!r.verifiedGithubWorkerLedgerDeploymentId;});
}
export function batch025AssignmentView(reg){
 reg=batch025SourceView(reg);
 if(!isBatch025SourceImplemented(reg))return reg;
 return {...reg,batch:{...ASSIGNMENT},counts:{...reg.counts,VERIFIED:580,IMPLEMENTED:0,NOT_REVIEWED:712},schoolRecords:reg.schoolRecords.map(r=>{if(r.batch!==25)return r;const {actualProductionVerified,manualAccessibilityAccepted,schoolPhotoReuseRightsAccepted,editorialHumanSignoff,implementationEvidence,productionVerifiedAt,technicalBrowserRun,acceptanceEvidenceArtifact,productionWorkerVersion,verifiedDeploymentGitSha,verifiedGithubWorkerLedgerDeploymentId,technicalCertificationNotes,...record}=r;return {...record,status:'NOT_REVIEWED'};})};
}
export function batch025PreAssignmentView(reg){
 reg=batch025AssignmentView(reg);
 if(!isBatch025Assigned(reg))return reg;
 return {...reg,batch:reg.completedBatches.find(b=>b.number===24),completedBatches:reg.completedBatches.filter(b=>b.number!==24),schoolRecords:reg.schoolRecords.map(r=>r.batch===25?{...r,batch:null}:r)};
}



// Exact independent original artifact audit and signed Worker evidence; no inferred acceptance.
export const B025_SIGNED=Object.freeze({
  "runId": 48676802663,
  "artifactId": 16469533766,
  "artifactSha256": "179dba3a434f8bc0083be5f316b4026437b94575b3ff5fd8a6fcec84d018a637",
  "sourceSha": "4739f8c1b731139b50d8ac1cd8708f9b5f9d069e",
  "worker": "3bcc4017-d4f7-4120-b162-17df20e0383d",
  "ledgerId": 8457712498,
  "verifiedAt": "2026-12-11",
  "independentAuditRunId": 48683019624,
  "independentAuditJobId": 149638507913,
  "independentAuditArtifactId": 16472838195,
  "independentAuditArtifactSha256": "9cc33d49f7c2e28048286cf5447ddf8624e67c479d32b7ec7ac619e54c1f927c"
});
const B025_ACCEPTANCE=Object.freeze({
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
    "3bcc4017-d4f7-4120-b162-17df20e0383d"
  ],
  "closingWorkerVersion": "3bcc4017-d4f7-4120-b162-17df20e0383d",
  "productionDeploymentGitSha": "4739f8c1b731139b50d8ac1cd8708f9b5f9d069e",
  "chromeRunId": 48676802663,
  "chromeArtifactId": 16469533766,
  "chromeRunUrl": "https://github.com/keeptxred/TexasDefined/actions/runs/48676802663",
  "chromeArtifactUrl": "https://github.com/keeptxred/TexasDefined/actions/runs/48676802663/artifacts/16469533766",
  "artifactSha256": "179dba3a434f8bc0083be5f316b4026437b94575b3ff5fd8a6fcec84d018a637",
  "githubWorkerLedgerDeploymentId": 8457712498,
  "sitemapNotAssertedByThisChromeRun": false,
  "googleDeliveryPolicyChecks": 25,
  "googleSitemapEligible": 14,
  "googlebotStagedBingOnly": 11,
  "sitemapGoogleFeed": "/sitemap.xml",
  "sitemapBingFeed": "/sitemap-bing-football.xml",
  "editorialHumanSignoffsClaimed": 0,
  "manualAccessibilityAccepted": false,
  "schoolPhotoReuseRightsAccepted": false,
  "limitation": "Technical browser and delivered robots/sitemap policy only; not Google indexing, current scores, photo license rights, manual WCAG/ADA or human editorial approval.",
  "independentArtifactAuditRunId": 48683019624,
  "independentArtifactAuditJobId": 149638507913,
  "independentArtifactAuditArtifactId": 16472838195,
  "independentArtifactAuditArtifactSha256": "9cc33d49f7c2e28048286cf5447ddf8624e67c479d32b7ec7ac619e54c1f927c",
  "independentArtifactAuditRunUrl": "https://github.com/keeptxred/TexasDefined/actions/runs/48683019624",
  "independentZipSha256Matches": true,
  "independentPngDecodes": 75
});
const SOURCE_BATCH=Object.freeze({"number":25,"slugs":["houston-math-sci-and-tech","houston-memorial","houston-milby","houston-nimitz","houston-north-forest","houston-northbrook","houston-northside","houston-scarborough","houston-sharpstown","houston-spring-woods","houston-sterling","houston-strake-jesuit","houston-stratford","houston-waltrip","houston-washington","houston-westbury","houston-westside","houston-wheatley","houston-wisdom","houston-worthing","houston-yates","howe","hubbard","huffman-hargrave","hughes-springs"],"state":"SOURCE_IMPLEMENTED_PENDING_PRODUCTION_PROOF","dateAssigned":"2026-12-10","selectionRule":"First 25 canonical NOT_REVIEWED records with null batch in stable registry order after protected Batch024 graduation PR #8106","individuallyVerified":0,"remainingAssigned":0,"assignmentBranch":"feat/football-b025-assign-25-20261210","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":null,"implementedOnBranch":25,"remainingToImplement":0,"remainingToVerify":25,"notes":"Exactly 25 independent guides, official source dossiers, identities, reciprocal county routes and watch entries implemented; no production verification until signed Chrome and independently audited artifact. Preserve all 580 historical certifications.","noNextBatchAssigned":true});
export function certifiedBatch025(reg){
 reg=batch026PreAssignmentView(reg);
 const b=reg?.batch,rows=reg?.schoolRecords,e=b?.technicalAcceptance,p=B025_SIGNED;
 return b?.number===25&&b.state==='VERIFIED_BATCH_025_COMPLETE'&&JSON.stringify(b.slugs)===JSON.stringify(B025_SLUGS)&&b.individuallyVerified===25&&b.implementedOnBranch===25&&b.remainingAssigned===0&&b.remainingToImplement===0&&b.remainingToVerify===0&&b.currentSchool===null&&b.nextSchool===null&&b.noNextBatchAssigned===true&&b.verifiedAt===p.verifiedAt&&rows?.length===1292&&reg.counts?.VERIFIED===605&&reg.counts?.IMPLEMENTED===0&&reg.counts?.NOT_REVIEWED===687&&rows.filter(r=>r.status==='VERIFIED'&&r.batch<25).length===580&&rows.filter(r=>r.status==='VERIFIED').length===605&&rows.filter(r=>r.status==='IMPLEMENTED').length===0&&rows.filter(r=>r.status==='NOT_REVIEWED').length===687&&rows.filter(r=>r.batch===25).length===25&&reg.completedBatches?.filter(b=>b.number===24).length===1&&reg.completedBatches?.filter(c=>c.number===25).length===1&&JSON.stringify(reg.completedBatches.find(c=>c.number===25))===JSON.stringify(b)&&Object.entries(B025_ACCEPTANCE).every(([k,v])=>JSON.stringify(e?.[k])===JSON.stringify(v))&&B025_SLUGS.every(slug=>{
 const r=rows.find(x=>x.slug===slug);
 return r?.batch===25&&r.status==='VERIFIED'&&r.actualProductionVerified===true&&r.productionVerifiedAt===p.verifiedAt&&r.manualAccessibilityAccepted===false&&r.schoolPhotoReuseRightsAccepted===false&&r.editorialHumanSignoff===false&&r.implementationEvidence==='docs/football-authority/schools/'+slug+'.md'&&r.technicalBrowserRun===p.runId&&r.acceptanceEvidenceArtifact===p.artifactId&&r.productionWorkerVersion===p.worker&&r.verifiedDeploymentGitSha===p.sourceSha&&r.verifiedGithubWorkerLedgerDeploymentId===p.ledgerId;
 });
}

export function batch025SourceView(reg){
 reg=batch026PreAssignmentView(reg);
 if(!certifiedBatch025(reg))return reg;
 return {...reg,batch:{...SOURCE_BATCH},counts:{...reg.counts,VERIFIED:580,IMPLEMENTED:25,NOT_REVIEWED:687},completedBatches:reg.completedBatches.filter(b=>b.number!==25),schoolRecords:reg.schoolRecords.map(r=>{if(r.batch!==25)return r;const {productionVerifiedAt,technicalBrowserRun,acceptanceEvidenceArtifact,productionWorkerVersion,verifiedDeploymentGitSha,verifiedGithubWorkerLedgerDeploymentId,technicalCertificationNotes,...record}=r;return {...record,status:'IMPLEMENTED',actualProductionVerified:false};})};
}
