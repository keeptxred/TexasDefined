import { batch022PreAssignmentView } from './football-b022-source-state.mjs';
// Exact Batch021 assignment boundary; never infer any new certification.
export const B021_SLUGS=Object.freeze(["garden-city","garland","garland-lakeview-cent","garland-naaman-forest","garland-rowlett","garland-sachse","garrison","gatesville","geneva-boerne","george-west","georgetown","georgetown-east-view","geronimo-navarro","gholson","giddings","gilmer","gilmer-union-hill","gladewater","gladewater-sabine","gladewater-union-grove","glen-rose","godley","goldthwaite","goliad","gonzales"]);
export function isBatch021Assigned(reg) {
  const b=reg?.batch, rows=reg?.schoolRecords;
  if(b?.number!==21||b.state!=='ASSIGNED_BATCH_021'||JSON.stringify(b.slugs)!==JSON.stringify(B021_SLUGS)||
     b.individuallyVerified!==0||b.implementedOnBranch!==0||b.remainingAssigned!==25||
     b.remainingToImplement!==25||b.remainingToVerify!==25||b.currentSchool!==null||
     b.nextSchool!==B021_SLUGS[0]||b.noNextBatchAssigned!==true||b.technicalAcceptance!=null||
     rows?.length!==1292||reg.counts?.VERIFIED!==480||reg.counts?.IMPLEMENTED!==0||reg.counts?.NOT_REVIEWED!==812||
     rows.filter(r=>r.status==='VERIFIED'&&r.batch<21).length!==480||
     rows.filter(r=>r.status==='NOT_REVIEWED').length!==812||rows.filter(r=>r.batch===21).length!==25||
     reg.completedBatches?.filter(b=>b.number===20).length!==1)return false;
  const canonical=rows.filter(r=>r.status==='NOT_REVIEWED'&&(r.batch===null||r.batch===21)).slice(0,25).map(r=>r.slug);
  return JSON.stringify(canonical)===JSON.stringify(B021_SLUGS)&&B021_SLUGS.every(slug=>{
    const r=rows.find(x=>x.slug===slug);
    return r?.batch===21&&r.status==='NOT_REVIEWED'&&r.actualProductionVerified!==true&&
      !r.technicalBrowserRun&&!r.acceptanceEvidenceArtifact&&!r.productionWorkerVersion&&
      !r.verifiedDeploymentGitSha&&!r.verifiedGithubWorkerLedgerDeploymentId&&
      r.manualAccessibilityAccepted!==true&&r.schoolPhotoReuseRightsAccepted!==true&&r.editorialHumanSignoff!==true;
  });
}
export function isBatch021SourceImplemented(reg) {
 const b=reg?.batch,rows=reg?.schoolRecords;
 return b?.number===21&&b.state==='SOURCE_IMPLEMENTED_PENDING_PRODUCTION_PROOF'&&JSON.stringify(b.slugs)===JSON.stringify(B021_SLUGS)&&b.individuallyVerified===0&&b.implementedOnBranch===25&&b.remainingAssigned===0&&b.remainingToImplement===0&&b.remainingToVerify===25&&b.currentSchool===null&&b.nextSchool===null&&b.noNextBatchAssigned===true&&b.technicalAcceptance==null&&rows?.length===1292&&reg.counts?.VERIFIED===480&&reg.counts?.IMPLEMENTED===25&&reg.counts?.NOT_REVIEWED===787&&rows.filter(r=>r.status==='VERIFIED'&&r.batch<21).length===480&&rows.filter(r=>r.status==='VERIFIED').length===480&&rows.filter(r=>r.status==='IMPLEMENTED').length===25&&rows.filter(r=>r.status==='NOT_REVIEWED').length===787&&rows.filter(r=>r.batch===21).length===25&&reg.completedBatches?.filter(b=>b.number===20).length===1&&B021_SLUGS.every(slug=>{
 const r=rows.find(x=>x.slug===slug);
 return r?.batch===21&&r.status==='IMPLEMENTED'&&r.actualProductionVerified===false&&r.manualAccessibilityAccepted===false&&r.schoolPhotoReuseRightsAccepted===false&&r.editorialHumanSignoff===false&&r.implementationEvidence==='docs/football-authority/schools/'+slug+'.md'&&!r.technicalBrowserRun&&!r.acceptanceEvidenceArtifact&&!r.productionWorkerVersion&&!r.verifiedDeploymentGitSha&&!r.verifiedGithubWorkerLedgerDeploymentId;
 });
}
export function batch021AssignmentView(reg){
 reg=batch022PreAssignmentView(reg);
 if(!isBatch021SourceImplemented(reg)&&!certifiedBatch021(reg))return reg;
 return {...reg,batch:{"number":21,"slugs":["garden-city","garland","garland-lakeview-cent","garland-naaman-forest","garland-rowlett","garland-sachse","garrison","gatesville","geneva-boerne","george-west","georgetown","georgetown-east-view","geronimo-navarro","gholson","giddings","gilmer","gilmer-union-hill","gladewater","gladewater-sabine","gladewater-union-grove","glen-rose","godley","goldthwaite","goliad","gonzales"],"state":"ASSIGNED_BATCH_021","dateAssigned":"2026-12-03","selectionRule":"First 25 canonical NOT_REVIEWED records with null batch in stable registry order after protected Batch020 graduation PR #7975","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"feat/football-b021-assign-25-20261203","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"garden-city","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Assignment only. Preserve all 480 historical certifications; independently research each school and verify one signed production browser run before graduation.","noNextBatchAssigned":true},counts:{...reg.counts,VERIFIED:480,IMPLEMENTED:0,NOT_REVIEWED:812},schoolRecords:reg.schoolRecords.map(r=>{
 if(r.batch!==21)return r;
 const {actualProductionVerified,manualAccessibilityAccepted,schoolPhotoReuseRightsAccepted,editorialHumanSignoff,implementationEvidence,productionVerifiedAt,technicalBrowserRun,acceptanceEvidenceArtifact,productionWorkerVersion,verifiedDeploymentGitSha,verifiedGithubWorkerLedgerDeploymentId,technicalCertificationNotes,...record}=r;
 return {...record,status:'NOT_REVIEWED'};
 })};
}
export function batch021PreAssignmentView(reg){
  reg=batch021AssignmentView(reg);
  if(!isBatch021Assigned(reg))return reg;
  return {...reg,batch:reg.completedBatches.find(b=>b.number===20),
    completedBatches:reg.completedBatches.filter(b=>b.number!==20),
    schoolRecords:reg.schoolRecords.map(r=>r.batch===21?{...r,batch:null}:r)};
}

// Immutable evidence from independently downloaded, SHA256-verified archive.
export const B021_SIGNED=Object.freeze({
  "runId": 47136898824,
  "artifactId": 15738249262,
  "artifactSha256": "6c417bf3e4c0fb88cda4ca56517f743996e322d1729bbc92db9551e48cbd815d",
  "sourceSha": "aaf136651eb77f9f7f5632bda3c6a964792d26bc",
  "worker": "9004f8c5-df63-430f-ac35-accd11414ec6",
  "ledgerId": 8260220521,
  "verifiedAt": "2026-12-03"
});
const B021_ACCEPTANCE=Object.freeze({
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
    "9004f8c5-df63-430f-ac35-accd11414ec6"
  ],
  "closingWorkerVersion": "9004f8c5-df63-430f-ac35-accd11414ec6",
  "productionDeploymentGitSha": "aaf136651eb77f9f7f5632bda3c6a964792d26bc",
  "chromeRunId": 47136898824,
  "chromeArtifactId": 15738249262,
  "artifactSha256": "6c417bf3e4c0fb88cda4ca56517f743996e322d1729bbc92db9551e48cbd815d",
  "githubWorkerLedgerDeploymentId": 8260220521,
  "sitemapNotAssertedByThisChromeRun": false,
  "googleDeliveryPolicyChecks": 25,
  "googleSitemapEligible": 16,
  "googlebotStagedBingOnly": 9,
  "sitemapGoogleFeed": "/sitemap.xml",
  "sitemapBingFeed": "/sitemap-bing-football.xml",
  "editorialHumanSignoffsClaimed": 0,
  "manualAccessibilityAccepted": false,
  "schoolPhotoReuseRightsAccepted": false
});
export function certifiedBatch021(reg){
 reg=batch022PreAssignmentView(reg);
 
 const b=reg?.batch,rows=reg?.schoolRecords,e=b?.technicalAcceptance,p=B021_SIGNED;
 return b?.number===21&&b.state==='VERIFIED_BATCH_021_COMPLETE'&&JSON.stringify(b.slugs)===JSON.stringify(B021_SLUGS)&&b.individuallyVerified===25&&b.implementedOnBranch===25&&b.remainingAssigned===0&&b.remainingToImplement===0&&b.remainingToVerify===0&&b.currentSchool===null&&b.nextSchool===null&&b.noNextBatchAssigned===true&&b.verifiedAt===p.verifiedAt&&rows?.length===1292&&reg.counts?.VERIFIED===505&&reg.counts?.IMPLEMENTED===0&&reg.counts?.NOT_REVIEWED===787&&rows.filter(r=>r.status==='VERIFIED'&&r.batch<21).length===480&&rows.filter(r=>r.status==='VERIFIED').length===505&&rows.filter(r=>r.status==='IMPLEMENTED').length===0&&rows.filter(r=>r.status==='NOT_REVIEWED').length===787&&rows.filter(r=>r.batch===21).length===25&&reg.completedBatches?.filter(b=>b.number===20).length===1&&Object.entries(B021_ACCEPTANCE).every(([k,v])=>JSON.stringify(e?.[k])===JSON.stringify(v))&&B021_SLUGS.every(slug=>{
  const r=rows.find(x=>x.slug===slug);
  return r?.batch===21&&r.status==='VERIFIED'&&r.actualProductionVerified===true&&r.productionVerifiedAt===p.verifiedAt&&r.manualAccessibilityAccepted===false&&r.schoolPhotoReuseRightsAccepted===false&&r.editorialHumanSignoff===false&&r.implementationEvidence==='docs/football-authority/schools/'+slug+'.md'&&r.technicalBrowserRun===p.runId&&r.acceptanceEvidenceArtifact===p.artifactId&&r.productionWorkerVersion===p.worker&&r.verifiedDeploymentGitSha===p.sourceSha&&r.verifiedGithubWorkerLedgerDeploymentId===p.ledgerId;
 });
}
