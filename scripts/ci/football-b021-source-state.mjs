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
export function batch021PreAssignmentView(reg){
  if(!isBatch021Assigned(reg))return reg;
  return {...reg,batch:reg.completedBatches.find(b=>b.number===20),
    completedBatches:reg.completedBatches.filter(b=>b.number!==20),
    schoolRecords:reg.schoolRecords.map(r=>r.batch===21?{...r,batch:null}:r)};
}
