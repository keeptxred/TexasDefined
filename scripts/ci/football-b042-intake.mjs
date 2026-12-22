import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export const B042_BASE_BLOB = 'abe2d7a27648ea392119200c33e6c2a8998c743d';
export const B042_ROWS = Object.freeze([["uil:rice","rice","https://texasdefined.com/texas-high-school-football-teams/rice"],["uil:richardson","richardson","https://texasdefined.com/texas-high-school-football-teams/richardson"],["uil:richardson-berkner","richardson-berkner","https://texasdefined.com/texas-high-school-football-teams/richardson-berkner"],["uil:richardson-lake-highlands","richardson-lake-highlands","https://texasdefined.com/texas-high-school-football-teams/richardson-lake-highlands"],["uil:richardson-pearce","richardson-pearce","https://texasdefined.com/texas-high-school-football-teams/richardson-pearce"],["uil:richland-springs","richland-springs","https://texasdefined.com/texas-high-school-football-teams/richland-springs"],["uil:richmond-foster","richmond-foster","https://texasdefined.com/texas-high-school-football-teams/richmond-foster"],["uil:richmond-george-ranch","richmond-george-ranch","https://texasdefined.com/texas-high-school-football-teams/richmond-george-ranch"],["uil:richmond-randle","richmond-randle","https://texasdefined.com/texas-high-school-football-teams/richmond-randle"],["uil:richmond-tomas","richmond-tomas","https://texasdefined.com/texas-high-school-football-teams/richmond-tomas"],["uil:riesel","riesel","https://texasdefined.com/texas-high-school-football-teams/riesel"],["uil:rio-grande-city","rio-grande-city","https://texasdefined.com/texas-high-school-football-teams/rio-grande-city"],["uil:rio-grande-city-grulla","rio-grande-city-grulla","https://texasdefined.com/texas-high-school-football-teams/rio-grande-city-grulla"],["uil:rio-hondo","rio-hondo","https://texasdefined.com/texas-high-school-football-teams/rio-hondo"],["uil:rio-vista","rio-vista","https://texasdefined.com/texas-high-school-football-teams/rio-vista"],["uil:rising-star","rising-star","https://texasdefined.com/texas-high-school-football-teams/rising-star"],["uil:river-oaks-castleberry","river-oaks-castleberry","https://texasdefined.com/texas-high-school-football-teams/river-oaks-castleberry"],["uil:riviera-kaufer","riviera-kaufer","https://texasdefined.com/texas-high-school-football-teams/riviera-kaufer"],["uil:robert-lee","robert-lee","https://texasdefined.com/texas-high-school-football-teams/robert-lee"],["uil:robinson","robinson","https://texasdefined.com/texas-high-school-football-teams/robinson"],["uil:robstown","robstown","https://texasdefined.com/texas-high-school-football-teams/robstown"],["uil:roby","roby","https://texasdefined.com/texas-high-school-football-teams/roby"],["uil:rochelle","rochelle","https://texasdefined.com/texas-high-school-football-teams/rochelle"],["uil:rockdale","rockdale","https://texasdefined.com/texas-high-school-football-teams/rockdale"],["uil:rockport-fulton","rockport-fulton","https://texasdefined.com/texas-high-school-football-teams/rockport-fulton"]].map(Object.freeze));
export const B042_ASSIGNMENT = Object.freeze({
 number:42,slugs:Object.freeze(B042_ROWS.map(row=>row[1])),state:'ASSIGNED_BATCH_042',
 dateAssigned:'2026-12-22',selectionRule:'First 25 unreserved NOT_REVIEWED schools from exact certified Batch041',
 individuallyVerified:0,remainingAssigned:25,assignmentBranch:'draft/football-b042-intake-20261222',
 maxSchoolsPerBatch:25,currentSchool:null,nextSchool:'rice',implementedOnBranch:25,
 remainingToImplement:0,remainingToVerify:25,notes:'All 25 remain NOT_REVIEWED until exact signed current deployment and independent browser evidence. Previously reserved schools remain unchanged.',
 noNextBatchAssigned:true
});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const ids=new Set(B042_ROWS.map(row=>row[0]));
function blob(reg){
 const body=Buffer.from(JSON.stringify(reg,null,2)+'\n');
 return createHash('sha1').update('blob '+body.length+'\0').update(body).digest('hex');
}
export function assignBatch042(reg){
 assert.equal(blob(reg),B042_BASE_BLOB,'immutable certified B041 registry required');
 assert.deepEqual(reg.schoolRecords.filter(r=>r.batch===null&&r.status==='NOT_REVIEWED').slice(0,25).map(r=>[r.id,r.slug,r.url]),B042_ROWS);
 return {...reg,batch:B042_ASSIGNMENT,schoolRecords:reg.schoolRecords.map(r=>ids.has(r.id)?{...r,batch:42}:r)};
}
export function batch042PreAssignmentView(reg){
 if(!same(reg?.batch,B042_ASSIGNMENT)||!Array.isArray(reg?.schoolRecords)||reg.completedBatches?.length!==41)return reg;
 const assigned=reg.schoolRecords.filter(r=>r.batch===42);
 if(!same(assigned.map(r=>[r.id,r.slug,r.url]),B042_ROWS)||assigned.some(r=>r.status!=='NOT_REVIEWED'||r.actualProductionVerified===true))return reg;
 const prior={...reg,batch:reg.completedBatches.at(-1),schoolRecords:reg.schoolRecords.map(r=>ids.has(r.id)?{...r,batch:null}:r)};
 return blob(prior)===B042_BASE_BLOB&&same(assignBatch042(prior),reg)?prior:reg;
}
export function batch042LiveEvidenceScope(reg){
 if(reg?.batch?.number!==42)return false;
 assert.notEqual(batch042PreAssignmentView(reg),reg,'invalid exact B042 intake');
 return true;
}
