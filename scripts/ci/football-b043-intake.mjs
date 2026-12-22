import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
export const B043_BASE_BLOB='467d20b73354e1376c03670865ff1f1c3d2bc679';
export const B043_ROWS=Object.freeze([["uil:rocksprings","rocksprings","https://texasdefined.com/texas-high-school-football-teams/rocksprings"],["uil:rockwall","rockwall","https://texasdefined.com/texas-high-school-football-teams/rockwall"],["uil:rockwall-heath","rockwall-heath","https://texasdefined.com/texas-high-school-football-teams/rockwall-heath"],["uil:rogers","rogers","https://texasdefined.com/texas-high-school-football-teams/rogers"],["uil:roma","roma","https://texasdefined.com/texas-high-school-football-teams/roma"],["uil:ropes","ropes","https://texasdefined.com/texas-high-school-football-teams/ropes"],["uil:roscoe-collegiate","roscoe-collegiate","https://texasdefined.com/texas-high-school-football-teams/roscoe-collegiate"],["uil:roscoe-highland","roscoe-highland","https://texasdefined.com/texas-high-school-football-teams/roscoe-highland"],["uil:rosebud-lott","rosebud-lott","https://texasdefined.com/texas-high-school-football-teams/rosebud-lott"],["uil:rosenberg-lamar-consolidated","rosenberg-lamar-consolidated","https://texasdefined.com/texas-high-school-football-teams/rosenberg-lamar-consolidated"],["uil:rosenberg-terry","rosenberg-terry","https://texasdefined.com/texas-high-school-football-teams/rosenberg-terry"],["uil:rotan","rotan","https://texasdefined.com/texas-high-school-football-teams/rotan"],["uil:round-rock","round-rock","https://texasdefined.com/texas-high-school-football-teams/round-rock"],["uil:round-rock-cedar-ridge","round-rock-cedar-ridge","https://texasdefined.com/texas-high-school-football-teams/round-rock-cedar-ridge"],["uil:round-rock-mcneil","round-rock-mcneil","https://texasdefined.com/texas-high-school-football-teams/round-rock-mcneil"],["uil:round-rock-stony-pt","round-rock-stony-pt","https://texasdefined.com/texas-high-school-football-teams/round-rock-stony-pt"],["uil:round-rock-westwood","round-rock-westwood","https://texasdefined.com/texas-high-school-football-teams/round-rock-westwood"],["uil:royal","royal","https://texasdefined.com/texas-high-school-football-teams/royal"],["uil:royse-city","royse-city","https://texasdefined.com/texas-high-school-football-teams/royse-city"],["uil:rule","rule","https://texasdefined.com/texas-high-school-football-teams/rule"],["uil:runge","runge","https://texasdefined.com/texas-high-school-football-teams/runge"],["uil:rusk","rusk","https://texasdefined.com/texas-high-school-football-teams/rusk"],["uil:sabinal","sabinal","https://texasdefined.com/texas-high-school-football-teams/sabinal"],["uil:sabine-pass","sabine-pass","https://texasdefined.com/texas-high-school-football-teams/sabine-pass"],["uil:sadler-s-and-s-consolidated","sadler-s-and-s-consolidated","https://texasdefined.com/texas-high-school-football-teams/sadler-s-and-s-consolidated"]].map(Object.freeze));
const ids=new Set(B043_ROWS.map(row=>row[0]));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const blob=reg=>{const b=Buffer.from(JSON.stringify(reg,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
export const B043_ASSIGNMENT=Object.freeze({
 number:43,slugs:Object.freeze(B043_ROWS.map(x=>x[1])),state:'ASSIGNED_BATCH_043',
 dateAssigned:'2026-12-22',selectionRule:'First 25 unreserved NOT_REVIEWED schools from exact certified Batch042',
 individuallyVerified:0,remainingAssigned:25,assignmentBranch:'ops/football-b043-protected-intake-20261222',maxSchoolsPerBatch:25,
 currentSchool:null,nextSchool:B043_ROWS[0][1],implementedOnBranch:25,remainingToImplement:0,remainingToVerify:25,
 notes:'All 25 remain NOT_REVIEWED until exact signed current deployment and independent browser evidence. Previously reserved schools remain unchanged.',
 noNextBatchAssigned:true
});
function assign(reg,pin,assignment) {
 assert.match(pin,/^[a-f0-9]{40}$/,'must bind actual certified B042 registry blob');
 assert.match(assignment.dateAssigned,/^\d{4}-\d{2}-\d{2}$/,'must bind actual B043 intake date');
 assert.ok(!assignment.assignmentBranch.includes('__'),'must bind actual B043 intake branch');
 assert.equal(blob(reg),pin,'immutable independently audited certified B042 registry required');
 assert.equal(reg.batch.number,42);
 assert.equal(reg.batch.state,'VERIFIED_BATCH_042_COMPLETE');
 assert.equal(reg.completedBatches.length,42);
 assert.deepEqual(reg.completedBatches.at(-1),reg.batch);
 assert.equal(ids.size,25);
 assert.deepEqual(reg.schoolRecords.filter(x=>x.batch===null&&x.status==='NOT_REVIEWED').slice(0,25).map(x=>[x.id,x.slug,x.url]),B043_ROWS);
 for(const [slug,batch] of [["mesquite-ptaa",34],["pathway-academy",39],["pawnee",39],["priddy",41]]) {
  const hold=reg.schoolRecords.filter(x=>x.slug===slug);assert.equal(hold.length,1);assert.equal(hold[0].batch,batch);assert.equal(hold[0].status,'NOT_REVIEWED');
 }
 return {...reg,batch:assignment,schoolRecords:reg.schoolRecords.map(r=>ids.has(r.id)?{...r,batch:43}:r)};
}
function reverse(reg,pin,assignment) {
 if(!same(reg?.batch,assignment)||!Array.isArray(reg?.schoolRecords)||reg.completedBatches?.length!==42)return reg;
 const rows=reg.schoolRecords.filter(r=>r.batch===43);
 if(!same(rows.map(r=>[r.id,r.slug,r.url]),B043_ROWS)||rows.some(r=>r.status!=='NOT_REVIEWED'||r.actualProductionVerified===true))return reg;
 const prior={...reg,batch:reg.completedBatches.at(-1),schoolRecords:reg.schoolRecords.map(r=>ids.has(r.id)?{...r,batch:null}:r)};
 try{return blob(prior)===pin&&same(assign(prior,pin,assignment),reg)?prior:reg;}catch{return reg;}
}
export function assignBatch043(reg){return assign(reg,B043_BASE_BLOB,B043_ASSIGNMENT);}
export function batch043PreAssignmentView(reg){return reverse(reg,B043_BASE_BLOB,B043_ASSIGNMENT);}
export function batch043LiveEvidenceScope(reg){
 if(reg?.batch?.number!==43)return false;
 assert.notEqual(batch043PreAssignmentView(reg),reg,'invalid exact B043 intake');return true;
}
