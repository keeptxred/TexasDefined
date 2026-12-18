import {createHash} from 'node:crypto';
export const B033_ASSIGNMENT=Object.freeze({"number":33,"slugs":["magnolia","magnolia-west","malakoff","malakoff-cross-roads","manor","manor-new-tech","mansfield","mansfield-lake-ridge","mansfield-legacy","mansfield-summit","mansfield-timberview","manvel","marble-falls","marfa","marion","marlin","marshall","mart","mason","matador-motley-county","mathis","maud","may","maypearl","mcallen"],"state":"ASSIGNED_BATCH_033","dateAssigned":"2026-12-17","selectionRule":"First 25 unreviewed canonicals in protected Batch032 registry order; assignments only","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b033-held-intake-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"magnolia","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"Held source-only intake. No publication, no certification. Resolve editorial depth, exact mascots, distinct watches, reciprocal runtime and production gates before promotion.","noNextBatchAssigned":true});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const base='d5e551e4a91b6f1486e8c7e5832081cf93d4134b';
export function batch033PreAssignmentView(reg){
 if(!same(reg?.batch,B033_ASSIGNMENT)||reg.schoolRecords?.length!==1292||reg.completedBatches?.length!==32)return reg;
 const set=new Set(B033_ASSIGNMENT.slugs);
 if(reg.schoolRecords.filter(r=>r.batch===33).length!==25||reg.schoolRecords.filter(r=>r.batch===33&&r.status==='NOT_REVIEWED'&&set.has(r.slug)).length!==25)return reg;
 const before={...reg,batch:reg.completedBatches.at(-1),schoolRecords:reg.schoolRecords.map(x=>x.batch===33?{...x,batch:null}:x)};
 const b=Buffer.from(JSON.stringify(before,null,2)+'\n');
 return createHash('sha1').update('blob '+b.length+'\x00').update(b).digest('hex')===base?before:reg;
}
