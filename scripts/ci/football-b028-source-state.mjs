// Exact Batch028 assignment boundary; no production or implementation promotion.
export const B028_SLUGS=Object.freeze(["kaufman","keene","keller","keller-central","keller-fossil-ridge","keller-timber-creek","kemp","kenedy","kennedale","kerens","kermit","kerrville-tivy","kilgore","killeen","killeen-chaparral","killeen-ellison","killeen-harker-heights","killeen-shoemaker","kingsville-king","kinkaid","kirbyville","klein","klein-cain","klein-collins","klein-forest"]);
const ASSIGNMENT=Object.freeze({"number":28,"slugs":["kaufman","keene","keller","keller-central","keller-fossil-ridge","keller-timber-creek","kemp","kenedy","kennedale","kerens","kermit","kerrville-tivy","kilgore","killeen","killeen-chaparral","killeen-ellison","killeen-harker-heights","killeen-shoemaker","kingsville-king","kinkaid","kirbyville","klein","klein-cain","klein-collins","klein-forest"],"state":"ASSIGNED_BATCH_028","dateAssigned":"2026-12-16","selectionRule":"First 25 canonical NOT_REVIEWED records with null batch in stable registry order after protected Batch027 graduation PR #8213","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"feat/football-b028-assign-25-20261216","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"kaufman","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Assignment only. Preserve all 655 historical certifications; independently research each school and verify signed production Chrome and independent original artifact audit before graduation.","noNextBatchAssigned":true});
export function isBatch028Assigned(reg){
 const b=reg?.batch,rows=reg?.schoolRecords;
 if(JSON.stringify(b)!==JSON.stringify(ASSIGNMENT)||rows?.length!==1292||reg.counts?.VERIFIED!==655||reg.counts?.IMPLEMENTED!==0||reg.counts?.NOT_REVIEWED!==637||rows.filter(r=>r.status==='VERIFIED'&&r.batch<28).length!==655||rows.filter(r=>r.status==='VERIFIED').length!==655||rows.filter(r=>r.status==='IMPLEMENTED').length!==0||rows.filter(r=>r.status==='NOT_REVIEWED').length!==637||rows.filter(r=>r.batch===28).length!==25||reg.completedBatches?.filter(x=>x.number===27).length!==1||reg.completedBatches?.some(x=>x.number>=28))return false;
 const canonical=rows.filter(r=>r.status==='NOT_REVIEWED'&&(r.batch===null||r.batch===28)).slice(0,25).map(r=>r.slug);
 return JSON.stringify(canonical)===JSON.stringify(B028_SLUGS)&&B028_SLUGS.every(slug=>{const r=rows.find(x=>x.slug===slug);return r?.batch===28&&r.status==='NOT_REVIEWED'&&r.actualProductionVerified!==true&&!r.technicalBrowserRun&&!r.acceptanceEvidenceArtifact&&!r.productionWorkerVersion&&!r.verifiedDeploymentGitSha&&!r.verifiedGithubWorkerLedgerDeploymentId&&r.manualAccessibilityAccepted!==true&&r.schoolPhotoReuseRightsAccepted!==true&&r.editorialHumanSignoff!==true;});
}
export function batch028PreAssignmentView(reg){
 reg=batch028AssignmentView(reg);
 if(!isBatch028Assigned(reg))return reg;
 return {...reg,batch:reg.completedBatches.find(b=>b.number===27),schoolRecords:reg.schoolRecords.map(r=>r.batch===28?{...r,batch:null}:r)};
}

const SOURCE_BATCH=Object.freeze({...ASSIGNMENT,
 state:'SOURCE_IMPLEMENTED_PENDING_PRODUCTION_PROOF',
 remainingAssigned:0,nextSchool:null,implementedOnBranch:25,remainingToImplement:0,
 notes:'Exactly 25 individual source guides, dossiers, identities, county reciprocals and connected source watches implemented; no production certification before signed Chrome and independent immutable artifact audit. Preserve all 655 historical certificates.'
});
export function isBatch028SourceImplemented(reg){
 const b=reg?.batch,rows=reg?.schoolRecords;
 if(JSON.stringify(b)!==JSON.stringify(SOURCE_BATCH)||rows?.length!==1292||
    reg.counts?.VERIFIED!==655||reg.counts?.IMPLEMENTED!==25||reg.counts?.NOT_REVIEWED!==612||
    rows.filter(r=>r.status==='VERIFIED'&&r.batch<28).length!==655||
    rows.filter(r=>r.status==='VERIFIED').length!==655||rows.filter(r=>r.status==='IMPLEMENTED').length!==25||
    rows.filter(r=>r.status==='NOT_REVIEWED').length!==612||rows.filter(r=>r.batch===28).length!==25||
    reg.completedBatches?.filter(b=>b.number===27).length!==1||reg.completedBatches?.some(b=>b.number>=28))return false;
 return B028_SLUGS.every(slug=>{
  const row=rows.find(x=>x.slug===slug);
  return row?.batch===28&&row.status==='IMPLEMENTED'&&
    row.actualProductionVerified===false&&row.manualAccessibilityAccepted===false&&
    row.schoolPhotoReuseRightsAccepted===false&&row.editorialHumanSignoff===false&&
    row.implementationEvidence==='docs/football-authority/schools/'+slug+'.md'&&
    !row.technicalBrowserRun&&!row.acceptanceEvidenceArtifact&&!row.productionWorkerVersion&&
    !row.verifiedDeploymentGitSha&&!row.verifiedGithubWorkerLedgerDeploymentId&&!row.productionVerifiedAt;
 });
}
export function batch028AssignmentView(reg){
 if(!isBatch028SourceImplemented(reg))return reg;
 return {...reg,batch:{...ASSIGNMENT},
  counts:{...reg.counts,VERIFIED:655,IMPLEMENTED:0,NOT_REVIEWED:637},
  schoolRecords:reg.schoolRecords.map(row=>{
   if(row.batch!==28)return row;
   const {actualProductionVerified,manualAccessibilityAccepted,schoolPhotoReuseRightsAccepted,editorialHumanSignoff,implementationEvidence,...rest}=row;
   return {...rest,status:'NOT_REVIEWED'};
  })};
}
