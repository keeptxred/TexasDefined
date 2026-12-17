import assert from 'node:assert/strict';
import * as prior from './football-b031-preassignment.mjs';
export const B032_ASSIGNMENT=Object.freeze({"number":32,"slugs":["longview-spring-hill","loop","loraine","lorena","lorenzo","los-fresnos","louise","lovelady","lubbock","lubbock-christian","lubbock-cooper","lubbock-cooper-liberty","lubbock-coronado","lubbock-estacado","lubbock-monterey","lubbock-roosevelt","lucas-lovejoy","lueders-avoca","lufkin","luling","lumberton","lyford","lytle","mabank","madisonville"],"state":"ASSIGNED_BATCH_032","dateAssigned":"2026-12-17","selectionRule":"First 25 unreviewed canonical programs in protected Batch031 registry order","individuallyVerified":0,"remainingAssigned":25,"assignmentBranch":"prep/football-b032-app-assembly-20261217","maxSchoolsPerBatch":25,"currentSchool":null,"nextSchool":"longview-spring-hill","implementedOnBranch":0,"remainingToImplement":25,"remainingToVerify":25,"notes":"No certification. Require prior immutable Batch031 acceptance and new signed deployment plus independent browser audit.","noNextBatchAssigned":true});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function batch032PreAssignmentView(reg){
 if(!same(reg?.batch,B032_ASSIGNMENT)||reg.schoolRecords?.length!==1292||reg.completedBatches?.length!==31||reg.counts?.VERIFIED!==755||reg.counts.NOT_REVIEWED!==537||reg.counts.IMPLEMENTED!==0)return reg;
 const slugs=B032_ASSIGNMENT.slugs, rows=reg.schoolRecords;
 if(rows.filter(r=>r.batch===32).length!==25||!same(rows.filter(r=>r.status==='NOT_REVIEWED'&&(r.batch===null||r.batch===32)).slice(0,25).map(r=>r.slug),slugs))return reg;
 for(const slug of slugs){const m=rows.filter(r=>r.slug===slug);if(m.length!==1||m[0].batch!==32||m[0].status!=='NOT_REVIEWED')return reg;}
 const view={...reg,batch:reg.completedBatches.at(-1),schoolRecords:rows.map(row=>row.batch===32?{...row,batch:null}:row)};
 return prior.certifiedBatch031(view)?view:reg;
}
export function requireBatch032Assigned(reg){assert.notEqual(batch032PreAssignmentView(reg),reg,'Exact B032 assignment and pinned B031 verification required');return reg;}
