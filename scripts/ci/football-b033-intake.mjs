import {createHash} from 'node:crypto';
export const B033_ASSIGNMENT=Object.freeze({"number":33,"slugs":["magnolia","magnolia-west","malakoff","malakoff-cross-roads","manor","manor-new-tech","mansfield","mansfield-lake-ridge","mansfield-legacy","mansfield-summit","mansfield-timberview","manvel","marble-falls","marfa","marion","marlin","marshall","mart","mason","matador-motley-county","mathis","maud","may","maypearl","mcallen"],"state":"ASSIGNED_BATCH_033","dateAssigned":"2026-12-17","selectionRule":"First 25 unreviewed canonicals in protected Batch032 registry order; assignments only","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b033-held-intake-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"magnolia","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Held source-only intake. No publication, no certification. Resolve editorial depth, exact mascots, distinct watches, reciprocal runtime and production gates before promotion.","noNextBatchAssigned":true});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const base='d5e551e4a91b6f1486e8c7e5832081cf93d4134b';
export function batch033PreAssignmentView(reg){
 const original=reg;
 reg=batch033AssignedHistoryView(reg);
 if(!same(reg?.batch,B033_ASSIGNMENT)||reg.schoolRecords?.length!==1292||reg.completedBatches?.length!==32)return original;
 const set=new Set(B033_ASSIGNMENT.slugs);
 if(reg.schoolRecords.filter(r=>r.batch===33).length!==25||reg.schoolRecords.filter(r=>r.batch===33&&r.status==='NOT_REVIEWED'&&set.has(r.slug)).length!==25)return original;
 const before={...reg,batch:reg.completedBatches.at(-1),schoolRecords:reg.schoolRecords.map(x=>x.batch===33?{...x,batch:null}:x)};
 const b=Buffer.from(JSON.stringify(before,null,2)+'\n');
 return createHash('sha1').update('blob '+b.length+'\x00').update(b).digest('hex')===base?before:original;
}

const B033_ASSIGNED_BLOB='7c58962677d9ef9c26cfba1b8313d1201a2203e9';
const B033_COMPLETED_BLOB='b071095d3838431b4d111512c5f0deebe6410ccb';
const B033_PROOF_FIELDS=["implementationEvidence","actualProductionVerified","manualAccessibilityAccepted","schoolPhotoReuseRightsAccepted","editorialHumanSignoff","productionVerifiedAt","technicalBrowserRun","acceptanceEvidenceArtifact","productionWorkerVersion","verifiedDeploymentGitSha","verifiedGithubWorkerLedgerDeploymentId","technicalCertificationNotes"];
const gitBlob=r=>{const b=Buffer.from(JSON.stringify(r,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\x00').update(b).digest('hex');};
function projectCertifiedBatch033(reg){
 const b=reg?.batch,r=reg?.schoolRecords,c=reg?.completedBatches;
 if(b?.number!==33||b.state!=='VERIFIED_BATCH_033_COMPLETE'||!same(b.slugs,B033_ASSIGNMENT.slugs)||r?.length!==1292||c?.length!==33||!same(c.at(-1),b)||reg.counts?.VERIFIED!==805||reg.counts.IMPLEMENTED!==0||reg.counts.NOT_REVIEWED!==487||gitBlob(reg)!==B033_COMPLETED_BLOB)return null;
 const slugs=new Set(B033_ASSIGNMENT.slugs);
 if(r.filter(x=>x.batch===33).length!==25||r.filter(x=>slugs.has(x.slug)&&x.batch===33&&x.status==='VERIFIED').length!==25)return null;
 const before={...reg,batch:B033_ASSIGNMENT,counts:{...reg.counts,VERIFIED:780,IMPLEMENTED:0,NOT_REVIEWED:512},completedBatches:c.slice(0,-1),schoolRecords:r.map(x=>{if(!slugs.has(x.slug))return x;const y={...x,status:'NOT_REVIEWED'};for(const k of B033_PROOF_FIELDS)delete y[k];return y;})};
 return gitBlob(before)===B033_ASSIGNED_BLOB?before:null;
}
export const certifiedBatch033=reg=>projectCertifiedBatch033(reg)!==null;
export const batch033AssignedHistoryView=reg=>projectCertifiedBatch033(reg)??reg;
