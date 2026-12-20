import {createHash} from 'node:crypto';
import {certifiedBatch034} from './football-b034-intake.mjs';
export const B035_ASSIGNMENT=Object.freeze({"number":35,"slugs":["midland-greenwood","midland-lee","midlothian","midlothian-heritage","milano","mildred","miles","milford","millsap","mineola","mineral-wells","mission","mission-sharyland","mission-veterans-memorial","monahans","mont-belvieu-barbers-hill","monte-alto","montgomery","montgomery-lake-creek","moody","moran","morgan","morton","mount-calm","mount-enterprise"],"state":"ASSIGNED_BATCH_035","dateAssigned":"2026-12-20","selectionRule":"First 25 unreserved NOT_REVIEWED schools in the exact certified Batch034 registry; no substitutes or exceptions","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b035-exact-intake","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"midland-greenwood","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Exact assignment and isolated source evidence only. Normal 25-school acceptance required. Mesquite PTAA remains separately held in Batch034.","noNextBatchAssigned":true});
Object.freeze(B035_ASSIGNMENT.slugs);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const roster=new Set(B035_ASSIGNMENT.slugs);
const registryBlob=reg=>{const b=Buffer.from(JSON.stringify(reg,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};

// Active assignment is only a reversible registry view, not production evidence.
export function batch035PreAssignmentView(reg){
 const rows=reg?.schoolRecords, history=reg?.completedBatches;
 if(!same(reg?.batch,B035_ASSIGNMENT)||rows?.length!==1292||history?.length!==34||
    reg.counts?.VERIFIED!==829||reg.counts.NOT_REVIEWED!==463||reg.counts.IMPLEMENTED!==0)return reg;
 const slice=rows.filter(x=>x.batch===35);
 if(!same(slice.map(x=>x.slug),B035_ASSIGNMENT.slugs)||slice.some(x=>x.status!=='NOT_REVIEWED'))return reg;
 const prior={...reg,batch:history.at(-1),schoolRecords:rows.map(x=>roster.has(x.slug)?{...x,batch:null}:x)};
 if(registryBlob(prior)!=='80961721a6f64f7a80cbecec1626e5a84c6c69fe'||!certifiedBatch034(prior))return reg;
 if(!same(prior.schoolRecords.filter(x=>x.batch===null&&x.status==='NOT_REVIEWED').slice(0,25).map(x=>x.slug),B035_ASSIGNMENT.slugs))return reg;
 return prior;
}

export function batch035LiveEvidenceScope(reg){
 const b=reg?.batch;
 if(b?.number!==35&&b?.state!=='ASSIGNED_BATCH_035')return false;
 if(batch035PreAssignmentView(reg)===reg)throw Error('Invalid Batch035 live evidence registry');
 return true;
}
export function assertBatch035Worker(actual,expected){
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(expected??'')||actual!==expected)
   throw Error('Batch035 pinned Worker mismatch');
}
