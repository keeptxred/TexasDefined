// TEMPLATE ONLY. Do not publish without actual B037 immutable certificate and date.
import {createHash} from 'node:crypto';
import {certifiedBatch037} from './football-b037-intake.mjs';
export const B038_ASSIGNMENT=Object.freeze({"number":38,"slugs":["northwest-nelson","oakridge-arlington","oakwood","odem","odessa","odessa-compass-academy","odessa-permian","odonnell","oglesby","olfen","olney","olton","omaha-pewitt","orange-grove","orange-little-cypress-mauriceville","orangefield","ore-city","overton","ozona","paducah","paint-rock","palacios","palestine","palestine-westwood","palmer"],"state":"ASSIGNED_BATCH_038","dateAssigned":"2026-12-20","selectionRule":"First 25 unreserved NOT_REVIEWED schools in the exact certified Batch037 registry; no substitutes or exceptions","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b038-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"northwest-nelson","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Exact formal intake candidate; no certification. Normal 25-school acceptance required. Mesquite PTAA remains separately held in Batch034.","noNextBatchAssigned":true});
Object.freeze(B038_ASSIGNMENT.slugs);
export const B037_PROTECTED_REGISTRY_BLOB='0cdd985f7e6d9d9119b801eb36125b460a9651dd';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const roster=new Set(B038_ASSIGNMENT.slugs);
const registryBlob=reg=>{const b=Buffer.from(JSON.stringify(reg,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
export function batch038PreAssignmentView(reg){
 const rows=reg?.schoolRecords, history=reg?.completedBatches;
 if(!same(reg?.batch,B038_ASSIGNMENT)||rows?.length!==1292||history?.length!==37||
  reg.counts?.VERIFIED!==904||reg.counts.NOT_REVIEWED!==388||reg.counts.IMPLEMENTED!==0)return reg;
 const slice=rows.filter(x=>x.batch===38);
 if(!same(slice.map(x=>x.slug),B038_ASSIGNMENT.slugs)||slice.some(x=>x.status!=='NOT_REVIEWED'))return reg;
 const prior={...reg,batch:history.at(-1),schoolRecords:rows.map(x=>roster.has(x.slug)?{...x,batch:null}:x)};
 if(registryBlob(prior)!==B037_PROTECTED_REGISTRY_BLOB||!certifiedBatch037(prior))return reg;
 if(!same(prior.schoolRecords.filter(x=>x.batch===null&&x.status==='NOT_REVIEWED').slice(0,25).map(x=>x.slug),B038_ASSIGNMENT.slugs))return reg;
 return prior;
}
export function batch038LiveEvidenceScope(reg){
 const b=reg?.batch;
 if(b?.number!==38&&b?.state!=='ASSIGNED_BATCH_038')return false;
 if(batch038PreAssignmentView(reg)===reg)throw Error('Invalid Batch038 live evidence registry');
 return true;
}
export function assertBatch038Worker(actual,expected){
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(expected??'')||actual!==expected)
  throw Error('Batch038 pinned Worker mismatch');
}
// No completion projection until independent signed production evidence exists.
