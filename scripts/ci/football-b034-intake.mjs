import {createHash} from 'node:crypto';
import {certifiedBatch033} from './football-b033-intake.mjs';
export const B034_HOLD='mesquite-ptaa';
export const B034_RESERVATIONS=Object.freeze('mcallen-memorial,mcallen-rowe,mccamey,mcgregor,mckinney,mckinney-boyd,mckinney-north,mclean,meadow,medina,medina-valley-creek-view,melissa,memphis,menard,mercedes,meridian,merkel,mertzon-irion-county,mesquite,mesquite-horn,mesquite-poteet,mesquite-ptaa,mexia,miami,midland'.split(','));
export const B034_PROFILES=Object.freeze(B034_RESERVATIONS.filter(s=>s!==B034_HOLD));
export const B034_PENDING='BATCH_034_OWNER_EXCEPTION_PENDING_PRODUCTION_PROOF';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const reserved=new Set(B034_RESERVATIONS);

// Narrow, source-only exception. Registry graduation is deliberately absent:
// add the immutable certificate only after auditing the exact protected release.
function projectPendingBatch034(reg){
 const b=reg?.batch, rows=reg?.schoolRecords, history=reg?.completedBatches;
 if(b?.number!==34||b.state!==B034_PENDING||!same(b.slugs,B034_RESERVATIONS)||
    !same(b.heldSlugs,[B034_HOLD])||b.maxSchoolsPerBatch!==25||b.implementedOnBranch!==24||
    b.individuallyVerified!==0||b.remainingAssigned!==25||b.remainingToImplement!==1||
    b.remainingToVerify!==25||b.noNextBatchAssigned!==true||Object.hasOwn(b,'technicalAcceptance')||
    Object.hasOwn(b,'verifiedAt')||Object.hasOwn(b,'completionBasis')||
    rows?.length!==1292||history?.length!==33||
    reg.counts?.VERIFIED!==805||reg.counts.IMPLEMENTED!==24||reg.counts.NOT_REVIEWED!==463)return reg;
 const assigned=rows.filter(x=>x.batch===34);
 if(!same(assigned.map(x=>x.slug),B034_RESERVATIONS)||
    assigned.some(x=>x.status!==(x.slug===B034_HOLD?'NOT_REVIEWED':'IMPLEMENTED')||
      Object.hasOwn(x,'actualProductionVerified')||Object.hasOwn(x,'technicalBrowserRun')))return reg;
 const prior={...reg,batch:history.at(-1),counts:{...reg.counts,VERIFIED:805,IMPLEMENTED:0,NOT_REVIEWED:487},
   schoolRecords:rows.map(x=>reserved.has(x.slug)?{...x,batch:null,status:'NOT_REVIEWED'}:x)};
 return certifiedBatch033(prior)?prior:reg;
}

export const batch034MatchingManifest=m=>m?.batch===34&&
 m.sourcePrepCommit==='17e7d88d0747b9c569586319cd2865754100c030'&&m.status==='SOURCE_PREP_ONLY'&&
 same(m.held,{slug:B034_HOLD,status:'NOT_REVIEWED'})&&
 same(m.reservedSlugs,B034_RESERVATIONS)&&same(m.candidateSlugs,B034_PROFILES);

/** Select the live evidence run only for the exact pending Batch034 release.
 * Anything purporting to be Batch034 must satisfy the immutable inverse; it
 * must never go green by skipping the real evidence stages.
 */
export function batch034LiveEvidenceScope(reg){
 const b=reg?.batch;
 if(certifiedBatch034(reg))return false;
 if(b?.number!==34 && b?.state!==B034_PENDING)return false;
 if(batch034PreAssignmentView(reg)===reg)throw Error('Invalid Batch034 live evidence registry');
 return true;
}

const B034_CERTIFIED_BLOB='80961721a6f64f7a80cbecec1626e5a84c6c69fe';
const B034_PENDING_BLOB='8a03d95b5f0fedc535bde04e866717a72e091a1e';
const B034_PENDING_BATCH=Object.freeze({"number":34,"slugs":["mcallen-memorial","mcallen-rowe","mccamey","mcgregor","mckinney","mckinney-boyd","mckinney-north","mclean","meadow","medina","medina-valley-creek-view","melissa","memphis","menard","mercedes","meridian","merkel","mertzon-irion-county","mesquite","mesquite-horn","mesquite-poteet","mesquite-ptaa","mexia","miami","midland"],"state":"BATCH_034_OWNER_EXCEPTION_PENDING_PRODUCTION_PROOF","heldSlugs":["mesquite-ptaa"],"dateAssigned":"2026-12-19","selectionRule":"Exact 25 protected registry reservations; owner-approved Batch034 one-time hold only","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b034-one-time-policy","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":null,"implementedOnBranch":24,"remainingToImplement":1,"remainingToVerify":25,"notes":"24 source-implemented profiles pending protected production browser and independent artifact proof. Mesquite PTAA stays reserved NOT_REVIEWED. No graduation or Batch035 assignment.","noNextBatchAssigned":true});
const B034_PROOF_FIELDS=Object.freeze(["implementationEvidence","actualProductionVerified","manualAccessibilityAccepted","schoolPhotoReuseRightsAccepted","editorialHumanSignoff","productionVerifiedAt","technicalBrowserRun","acceptanceEvidenceArtifact","productionWorkerVersion","verifiedDeploymentGitSha","verifiedGithubWorkerLedgerDeploymentId","technicalCertificationNotes"]);
const registryBlob=reg=>{const bytes=Buffer.from(JSON.stringify(reg,null,2)+'\n');return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');};
function projectCertifiedBatch034(reg){
 const b=reg?.batch, rows=reg?.schoolRecords, history=reg?.completedBatches;
 if(b?.number!==34||b.state!=='VERIFIED_BATCH_034_24_COMPLETE_WITH_MESQUITE_PTAA_HOLD'||
   rows?.length!==1292||history?.length!==34||!same(history.at(-1),b)||
   registryBlob(reg)!==B034_CERTIFIED_BLOB)return null;
 const candidates=new Set(B034_PROFILES);
 const pending={...reg,batch:B034_PENDING_BATCH,
   counts:{...reg.counts,VERIFIED:805,IMPLEMENTED:24,NOT_REVIEWED:463},
   completedBatches:history.slice(0,-1),
   schoolRecords:rows.map(x=>{
    if(!candidates.has(x.slug))return x;
    const before={...x,status:'IMPLEMENTED'};
    for(const key of B034_PROOF_FIELDS)delete before[key];
    return before;
   })};
 return registryBlob(pending)===B034_PENDING_BLOB&&projectPendingBatch034(pending)!==pending?pending:null;
}
export const certifiedBatch034=reg=>projectCertifiedBatch034(reg)!==null;
export function batch034PreAssignmentView(reg) {
 const view=projectCertifiedBatch034(reg)??reg;
 const projected=projectPendingBatch034(view);
 return projected===view?reg:projected;
}
