import {createHash} from 'node:crypto';
import {certifiedBatch036} from './football-b036-intake.mjs';
export const B037_ASSIGNMENT=Object.freeze({"number":37,"slugs":["newton","nixon-smiley","nocona","normangee","north-crowley","north-dallas","north-forney","north-garland","north-mesquite","north-richland-hills-birdville","north-richland-hills-richland","northside-brandeis","northside-brennan","northside-clark","northside-harlan","northside-holmes","northside-jay","northside-marshall","northside-oconnor","northside-sotomayor","northside-stevens","northside-taft","northside-warren","northwest","northwest-eaton"],"state":"ASSIGNED_BATCH_037","dateAssigned":"2026-12-20","selectionRule":"First 25 unreserved NOT_REVIEWED schools in the exact certified Batch036 registry; no substitutes or exceptions","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b037-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"newton","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Exact formal intake candidate; no certification. Normal 25-school acceptance required. Mesquite PTAA remains separately held in Batch034.","noNextBatchAssigned":true});
Object.freeze(B037_ASSIGNMENT.slugs);
export const B036_PROTECTED_REGISTRY_BLOB='487659d8ebbb27869201b456619b763c8933b8b0';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const roster=new Set(B037_ASSIGNMENT.slugs);
const registryBlob=reg=>{const b=Buffer.from(JSON.stringify(reg,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
export function batch037PreAssignmentView(reg){
 const rows=reg?.schoolRecords, history=reg?.completedBatches;
 if(!same(reg?.batch,B037_ASSIGNMENT)||rows?.length!==1292||history?.length!==36||
  reg.counts?.VERIFIED!==879||reg.counts.NOT_REVIEWED!==413||reg.counts.IMPLEMENTED!==0)return reg;
 const slice=rows.filter(x=>x.batch===37);
 if(!same(slice.map(x=>x.slug),B037_ASSIGNMENT.slugs)||slice.some(x=>x.status!=='NOT_REVIEWED'))return reg;
 const prior={...reg,batch:history.at(-1),schoolRecords:rows.map(x=>roster.has(x.slug)?{...x,batch:null}:x)};
 if(registryBlob(prior)!==B036_PROTECTED_REGISTRY_BLOB||!certifiedBatch036(prior))return reg;
 if(!same(prior.schoolRecords.filter(x=>x.batch===null&&x.status==='NOT_REVIEWED').slice(0,25).map(x=>x.slug),B037_ASSIGNMENT.slugs))return reg;
 return prior;
}
export function batch037LiveEvidenceScope(reg){
 const b=reg?.batch;
 if(b?.number!==37&&b?.state!=='ASSIGNED_BATCH_037')return false;
 if(batch037PreAssignmentView(reg)===reg)throw Error('Invalid Batch037 live evidence registry');
 return true;
}
export function assertBatch037Worker(actual,expected){
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(expected??'')||actual!==expected)
  throw Error('Batch037 pinned Worker mismatch');
}
// No completion projection until independent signed production evidence exists.
