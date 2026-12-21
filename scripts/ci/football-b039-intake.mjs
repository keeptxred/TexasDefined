// Batch039 exact pending assignment. A status-only route is not a certification.
import {createHash} from 'node:crypto';
import {certifiedBatch038,B038_CERTIFIED_BLOB} from './football-b038-intake.mjs';
export const B039_ASSIGNMENT=Object.freeze({"number":39,"slugs":["pampa","panhandle","paradise","paris","paris-chisum","paris-north-lamar","parish-episcopal","pasadena","pasadena-dobie","pasadena-memorial","pasadena-rayburn","pasadena-south-houston","pathway-academy","pattonville-prairiland","pawnee","pearland","pearland-dawson","pearsall","peaster","pecos","penelope","perrin-whitt","perryton","petersburg","petrolia"],"state":"ASSIGNED_BATCH_039","dateAssigned":"2026-12-20","selectionRule":"First 25 unreserved NOT_REVIEWED schools in exact certified Batch038 registry; no substitutes or exceptions","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b039-authority-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"pampa","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Exact pending intake; 23 normal guides and two separate reader-safe status candidates for Pathway Academy and Pawnee. Both held NOT_REVIEWED; no scope waiver or graduation, no later batch intake until independently resolved.","noNextBatchAssigned":true});
Object.freeze(B039_ASSIGNMENT.slugs);
export const B039_HELD_SLUGS=Object.freeze(['pathway-academy','pawnee']);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const roster=new Set(B039_ASSIGNMENT.slugs);
const hash=reg=>{const bytes=Buffer.from(JSON.stringify(reg,null,2)+'\n');return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');};
export const B039_PENDING_BLOB='be7da66a96b278968aad1a19899f8e111f27c4dd';
export function batch039PreAssignmentView(reg){
 if(!same(reg?.batch,B039_ASSIGNMENT)||reg.schoolRecords?.length!==1292||reg.completedBatches?.length!==38||reg.counts?.VERIFIED!==929||reg.counts.NOT_REVIEWED!==363||reg.counts.IMPLEMENTED!==0||hash(reg)!==B039_PENDING_BLOB)return reg;
 const assigned=reg.schoolRecords.filter(row=>row.batch===39);
 if(!same(assigned.map(row=>row.slug),B039_ASSIGNMENT.slugs)||assigned.some(row=>row.status!=='NOT_REVIEWED'||row.actualProductionVerified===true))return reg;
 const prior={...reg,batch:reg.completedBatches.at(-1),schoolRecords:reg.schoolRecords.map(row=>roster.has(row.slug)?{...row,batch:null}:row)};
 if(hash(prior)!==B038_CERTIFIED_BLOB||!certifiedBatch038(prior))return reg;
 if(!same(prior.schoolRecords.filter(row=>row.batch===null&&row.status==='NOT_REVIEWED').slice(0,25).map(row=>row.slug),B039_ASSIGNMENT.slugs))return reg;
 return prior;
}
export function batch039LiveEvidenceScope(reg){
 if(reg?.batch?.number!==39&&reg?.batch?.state!=='ASSIGNED_BATCH_039')return false;
 if(batch039PreAssignmentView(reg)===reg)throw Error('Invalid B039 pending assignment');
 return true;
}
