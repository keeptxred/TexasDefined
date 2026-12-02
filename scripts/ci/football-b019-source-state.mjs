// Exact stable Batch019 source-implementation boundary. No new certificate
// is ever inferred from this state. Historical certificate checks may see a
// projected pre-implementation registry only after this exact boundary passes.
export const B019_SLUGS=Object.freeze(["fort-bend-marshall","fort-bend-ridge-point","fort-bend-travis","fort-bend-willowridge","fort-hancock","fort-stockton","fort-worth-arlington-heights","fort-worth-benbrook","fort-worth-boswell","fort-worth-carter-riverside","fort-worth-chisholm-trail","fort-worth-diamond-hill-jarvis","fort-worth-dunbar","fort-worth-eastern-hills","fort-worth-north-side","fort-worth-paschal","fort-worth-polytechnic","fort-worth-south-hills","fort-worth-southwest","fort-worth-trimble-tech","fort-worth-western-hills","fort-worth-wyatt","franklin","frankston","fredericksburg"]);
export function isBatch019SourceImplemented(reg) {
  const b=reg?.batch,rows=reg?.schoolRecords;
  return b?.number===19&&b.state==='SOURCE_IMPLEMENTED_PENDING_PRODUCTION_PROOF'&&
    JSON.stringify(b.slugs)===JSON.stringify(B019_SLUGS)&&b.individuallyVerified===0&&
    b.implementedOnBranch===25&&b.remainingAssigned===0&&b.remainingToImplement===0&&
    b.remainingToVerify===25&&b.currentSchool===null&&b.nextSchool===null&&
    b.noNextBatchAssigned===true&&rows?.length===1292&&
    reg.counts?.VERIFIED===430&&reg.counts?.IMPLEMENTED===25&&reg.counts?.NOT_REVIEWED===837&&
    rows.filter(r=>r.status==='VERIFIED'&&r.batch<19).length===430&&
    rows.filter(r=>r.status==='VERIFIED').length===430&&
    rows.filter(r=>r.status==='IMPLEMENTED').length===25&&
    rows.filter(r=>r.status==='NOT_REVIEWED').length===837&&
    rows.filter(r=>r.batch===19).length===25&&
    B019_SLUGS.every(slug=>{
      const r=rows.find(row=>row.slug===slug);
      return r?.batch===19&&r.status==='IMPLEMENTED'&&r.actualProductionVerified===false&&
        r.manualAccessibilityAccepted===false&&r.schoolPhotoReuseRightsAccepted===false&&
        r.editorialHumanSignoff===false&&!r.technicalBrowserRun&&!r.acceptanceEvidenceArtifact&&
        !r.productionWorkerVersion&&!r.verifiedDeploymentGitSha&&!r.verifiedGithubWorkerLedgerDeploymentId;
    });
}
export function batch019HistoricalView(reg) {
  if(!isBatch019SourceImplemented(reg))return reg;
  return {...reg,counts:{...reg.counts,IMPLEMENTED:0,NOT_REVIEWED:862},
    schoolRecords:reg.schoolRecords.map(r=>r.batch===19?{...r,status:'NOT_REVIEWED'}:r)};
}
