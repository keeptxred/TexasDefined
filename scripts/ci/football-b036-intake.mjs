import {createHash} from 'node:crypto';
import {certifiedBatch035} from './football-b035-intake.mjs';
export const B036_ASSIGNMENT=Object.freeze({"number":36,"slugs":["mount-pleasant","mount-vernon","muenster","muleshoe","mullin","munday","nacogdoches","natalia","navasota","nazareth","nederland","needville","nevada-community","new-boston","new-braunfels","new-braunfels-christian","new-braunfels-long-creek","new-caney","new-caney-porter","new-caney-west-fork","new-deal","new-home","new-london-west-rusk","new-waverly","newcastle"],"state":"ASSIGNED_BATCH_036","dateAssigned":"2026-12-20","selectionRule":"First 25 unreserved NOT_REVIEWED schools in the exact certified Batch035 registry; no substitutes or exceptions","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b036-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"mount-pleasant","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Exact formal intake candidate; no certification. Normal 25-school acceptance required. Mesquite PTAA remains separately held in Batch034.","noNextBatchAssigned":true});
Object.freeze(B036_ASSIGNMENT.slugs);
export const B035_PROTECTED_REGISTRY_BLOB='2377ccaa2285ad4abab7832cbe3d2724d64bffcf';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const roster=new Set(B036_ASSIGNMENT.slugs);
const registryBlob=reg=>{const b=Buffer.from(JSON.stringify(reg,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
export function batch036PreAssignmentView(reg){
 const rows=reg?.schoolRecords, history=reg?.completedBatches;
 if(!same(reg?.batch,B036_ASSIGNMENT)||rows?.length!==1292||history?.length!==35||
  reg.counts?.VERIFIED!==854||reg.counts.NOT_REVIEWED!==438||reg.counts.IMPLEMENTED!==0)return reg;
 const slice=rows.filter(x=>x.batch===36);
 if(!same(slice.map(x=>x.slug),B036_ASSIGNMENT.slugs)||slice.some(x=>x.status!=='NOT_REVIEWED'))return reg;
 const prior={...reg,batch:history.at(-1),schoolRecords:rows.map(x=>roster.has(x.slug)?{...x,batch:null}:x)};
 if(registryBlob(prior)!==B035_PROTECTED_REGISTRY_BLOB||!certifiedBatch035(prior))return reg;
 if(!same(prior.schoolRecords.filter(x=>x.batch===null&&x.status==='NOT_REVIEWED').slice(0,25).map(x=>x.slug),B036_ASSIGNMENT.slugs))return reg;
 return prior;
}
export function batch036LiveEvidenceScope(reg){
 const b=reg?.batch;
 if(b?.number!==36&&b?.state!=='ASSIGNED_BATCH_036')return false;
 if(batch036PreAssignmentView(reg)===reg)throw Error('Invalid Batch036 live evidence registry');
 return true;
}
export function assertBatch036Worker(actual,expected){
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(expected??'')||actual!==expected)
  throw Error('Batch036 pinned Worker mismatch');
}
// No completion projection until independent signed production evidence exists.
