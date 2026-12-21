import {createHash} from 'node:crypto';
const raw=r=>JSON.stringify(r,null,2)+'\n';
const blob=r=>{const b=Buffer.from(raw(r));return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const B040_ASSIGNMENT=Object.freeze({"number":40,"slugs":["pettus","pflugerville","pflugerville-connally","pflugerville-hendrickson","pflugerville-weiss","pharr-san-juan-alamo","pharr-valley-view","pilot-point","pittsburg","plains","plainview","plano","plano-east","plano-west","pleasanton","ponder","port-arthur-memorial","port-isabel","port-lavaca-calhoun","port-neches-groves","post","poteet","poth","pottsboro","prairie-lea"],"state":"ASSIGNED_BATCH_040","dateAssigned":"2026-12-21","selectionRule":"First 25 unreserved NOT_REVIEWED schools in exact certified Batch039 registry; no substitutes or exceptions","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b040-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"pettus","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Exact pending assignment; offline preview is not production evidence or registry certification.","noNextBatchAssigned":true});
Object.freeze(B040_ASSIGNMENT.slugs);
export const B040_PENDING_BLOB='f12b1c75b95671b2f98e48aa9a4f5d142f2f0428';
export const B040_B039_INPUT_BLOB='b3319d426f7e9f04d9ec2fa06dad86fe1c6def2f';
export function batch040PreAssignmentView(reg){
 if(!same(reg?.batch,B040_ASSIGNMENT)||reg.schoolRecords?.length!==1292||reg.completedBatches?.length!==39||blob(reg)!==B040_PENDING_BLOB)return reg;
 const selected=reg.schoolRecords.filter(r=>r.batch===40);
 if(!same(selected.map(r=>r.slug),B040_ASSIGNMENT.slugs)||selected.some(r=>r.status!=='NOT_REVIEWED'||r.actualProductionVerified===true))return reg;
 const prior={...reg,batch:reg.completedBatches.at(-1),schoolRecords:reg.schoolRecords.map(r=>r.batch===40?{...r,batch:null}:r)};
 if(blob(prior)!==B040_B039_INPUT_BLOB||!same(prior.schoolRecords.filter(r=>r.batch===null&&r.status==='NOT_REVIEWED').slice(0,25).map(r=>r.slug),B040_ASSIGNMENT.slugs))return reg;
 return prior;
}
export function batch040LiveEvidenceScope(reg){
 if(reg?.batch?.number!==40&&reg?.batch?.state!=='ASSIGNED_BATCH_040')return false;
 if(batch040PreAssignmentView(reg)===reg)throw Error('Invalid B040 pending assignment');
 return true;
}
