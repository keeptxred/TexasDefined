// Exact Batch020 assignment boundary; never infer any new certification.
export const B020_SLUGS=Object.freeze(["freeport-brazosport","freer","frenship-memorial","friendswood","friendswood-clear-brook","friona","frisco","frisco-centennial","frisco-emerson","frisco-heritage","frisco-independence","frisco-lebanon-trail","frisco-liberty","frisco-lone-star","frisco-memorial","frisco-panther-creek","frisco-reedy","frisco-wakeland","frost","fruitvale","gainesville","galena-park","galena-park-north-shore","galveston-ball","ganado"]);
export function isBatch020Assigned(reg) {
  const b=reg?.batch, rows=reg?.schoolRecords;
  if(b?.number!==20||b.state!=='ASSIGNED_BATCH_020'||JSON.stringify(b.slugs)!==JSON.stringify(B020_SLUGS)||
     b.individuallyVerified!==0||b.implementedOnBranch!==0||b.remainingAssigned!==25||
     b.remainingToImplement!==25||b.remainingToVerify!==25||b.currentSchool!==null||
     b.nextSchool!==B020_SLUGS[0]||b.noNextBatchAssigned!==true||b.technicalAcceptance!=null||
     rows?.length!==1292||reg.counts?.VERIFIED!==455||reg.counts?.IMPLEMENTED!==0||reg.counts?.NOT_REVIEWED!==837||
     rows.filter(r=>r.status==='VERIFIED'&&r.batch<20).length!==455||
     rows.filter(r=>r.status==='NOT_REVIEWED').length!==837||rows.filter(r=>r.batch===20).length!==25||
     reg.completedBatches?.filter(b=>b.number===19).length!==1)return false;
  const canonical=rows.filter(r=>r.status==='NOT_REVIEWED'&&(r.batch===null||r.batch===20)).slice(0,25).map(r=>r.slug);
  return JSON.stringify(canonical)===JSON.stringify(B020_SLUGS)&&B020_SLUGS.every(slug=>{
    const r=rows.find(x=>x.slug===slug);
    return r?.batch===20&&r.status==='NOT_REVIEWED'&&r.actualProductionVerified!==true&&
      !r.technicalBrowserRun&&!r.acceptanceEvidenceArtifact&&!r.productionWorkerVersion&&
      !r.verifiedDeploymentGitSha&&!r.verifiedGithubWorkerLedgerDeploymentId&&
      r.manualAccessibilityAccepted!==true&&r.schoolPhotoReuseRightsAccepted!==true&&r.editorialHumanSignoff!==true;
  });
}
export function isBatch020SourceImplemented(reg) {
 const b=reg?.batch,rows=reg?.schoolRecords;
 return b?.number===20&&b.state==='SOURCE_IMPLEMENTED_PENDING_PRODUCTION_PROOF'&&JSON.stringify(b.slugs)===JSON.stringify(B020_SLUGS)&&b.individuallyVerified===0&&b.implementedOnBranch===25&&b.remainingAssigned===0&&b.remainingToImplement===0&&b.remainingToVerify===25&&b.currentSchool===null&&b.nextSchool===null&&b.noNextBatchAssigned===true&&b.technicalAcceptance==null&&rows?.length===1292&&reg.counts?.VERIFIED===455&&reg.counts?.IMPLEMENTED===25&&reg.counts?.NOT_REVIEWED===812&&rows.filter(r=>r.status==='VERIFIED'&&r.batch<20).length===455&&rows.filter(r=>r.status==='VERIFIED').length===455&&rows.filter(r=>r.status==='IMPLEMENTED').length===25&&rows.filter(r=>r.status==='NOT_REVIEWED').length===812&&rows.filter(r=>r.batch===20).length===25&&reg.completedBatches?.filter(b=>b.number===19).length===1&&B020_SLUGS.every(slug=>{
 const r=rows.find(x=>x.slug===slug);
 return r?.batch===20&&r.status==='IMPLEMENTED'&&r.actualProductionVerified===false&&r.manualAccessibilityAccepted===false&&r.schoolPhotoReuseRightsAccepted===false&&r.editorialHumanSignoff===false&&r.implementationEvidence==='docs/football-authority/schools/'+slug+'.md'&&!r.technicalBrowserRun&&!r.acceptanceEvidenceArtifact&&!r.productionWorkerVersion&&!r.verifiedDeploymentGitSha&&!r.verifiedGithubWorkerLedgerDeploymentId;
 });
}
export function batch020AssignmentView(reg){
 if(!isBatch020SourceImplemented(reg))return reg;
 return {...reg,batch:{"number":20,"slugs":["freeport-brazosport","freer","frenship-memorial","friendswood","friendswood-clear-brook","friona","frisco","frisco-centennial","frisco-emerson","frisco-heritage","frisco-independence","frisco-lebanon-trail","frisco-liberty","frisco-lone-star","frisco-memorial","frisco-panther-creek","frisco-reedy","frisco-wakeland","frost","fruitvale","gainesville","galena-park","galena-park-north-shore","galveston-ball","ganado"],"state":"ASSIGNED_BATCH_020","dateAssigned":"2026-12-02","selectionRule":"First 25 canonical NOT_REVIEWED records with null batch in stable registry order after protected Batch019 graduation PR #7968","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"feat/football-b020-assign-25-20261202","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"freeport-brazosport","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Assignment only. Preserve all 455 historical certifications; independently research each school and verify one signed production browser run before graduation.","noNextBatchAssigned":true},counts:{...reg.counts,IMPLEMENTED:0,NOT_REVIEWED:837},schoolRecords:reg.schoolRecords.map(r=>{
  if(r.batch!==20)return r;
  const {actualProductionVerified,manualAccessibilityAccepted,schoolPhotoReuseRightsAccepted,editorialHumanSignoff,implementationEvidence,...record}=r;
  return {...record,status:'NOT_REVIEWED'};
 })};
}
export function batch020PreAssignmentView(reg){
  reg=batch020AssignmentView(reg);
  if(!isBatch020Assigned(reg))return reg;
  return {...reg,batch:reg.completedBatches.find(b=>b.number===19),
    completedBatches:reg.completedBatches.filter(b=>b.number!==19),
    schoolRecords:reg.schoolRecords.map(r=>r.batch===20?{...r,batch:null}:r)};
}
