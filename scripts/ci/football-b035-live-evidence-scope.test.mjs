import {batch039PreAssignmentView} from './football-b039-intake.mjs';
import {batch038PreAssignmentView} from './football-b038-intake.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {batch035LiveEvidenceScope,batch035PreAssignmentView,assertBatch035Worker,batch035PreGraduationView,certifiedBatch035,B035_CERTIFIED_STATE} from './football-b035-intake.mjs';
import {batch036PreAssignmentView} from './football-b036-intake.mjs';
import {batch037PreAssignmentView} from './football-b037-intake.mjs';
const registry=batch036PreAssignmentView(batch037PreAssignmentView(batch038PreAssignmentView(batch039PreAssignmentView(JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url)))))));
const active=batch035PreGraduationView(registry);
if(registry.batch.state===B035_CERTIFIED_STATE)test('exact immutable audit closure and strictly rejected tampering',()=>{
 assert.ok(certifiedBatch035(registry));
 assert.deepEqual(batch035PreAssignmentView(registry),batch035PreAssignmentView(active));
 assert.equal(batch035PreAssignmentView(registry).schoolRecords.find(x=>x.slug==='mesquite-ptaa').status,'NOT_REVIEWED');assert.equal(batch035LiveEvidenceScope(registry),false);
 for(const m of [r=>r.batch.technicalAcceptance.artifactId++,r=>r.completedBatches.pop(),r=>r.completedBatches.push(r.completedBatches.at(-1)),r=>r.schoolRecords.push(r.schoolRecords.find(x=>x.batch===35)),r=>r.schoolRecords.find(x=>x.batch===35).actualProductionVerified=false,r=>r.schoolRecords.find(x=>x.slug==='mesquite-ptaa').status='VERIFIED',r=>r.schoolRecords.find(x=>x.batch===35).editorialHumanSignoff=true]){
  const c=structuredClone(registry);m(c);assert.equal(certifiedBatch035(c),false);assert.equal(batch035PreAssignmentView(c),c);assert.throws(()=>batch035LiveEvidenceScope(c),/Invalid Batch035/);
 }
});
test('actual protected candidate runs, exact predecessor skips',()=>{
 assert.equal(batch035LiveEvidenceScope(active),true);
 assert.equal(batch035LiveEvidenceScope(batch035PreAssignmentView(active)),false);
});
test('claimed cohort cannot hide as success skipped or omit an assigned row',()=>{
 for(const mutate of [r=>r.batch.number=34,r=>r.batch.state='ASSIGNED_BATCH_034',r=>r.schoolRecords.splice(r.schoolRecords.findIndex(x=>x.batch===35),1)]){
  const c=structuredClone(active);mutate(c);assert.throws(()=>batch035LiveEvidenceScope(c),/Invalid Batch035/);
 }
});
test('wrong, empty, or missing Worker is never accepted',()=>{
 const a='5237f3a2-d01a-401f-a899-31a8972d84cd';
 assert.doesNotThrow(()=>assertBatch035Worker(a,a));
 for(const x of [null,'','00000000-0000-0000-0000-000000000000'])assert.throws(()=>assertBatch035Worker(x,a),/mismatch/);
 assert.throws(()=>assertBatch035Worker('same','same'),/mismatch/);
});

import {readAllenScoreCells,assertAllenPermianFinal} from './football-b035-allen-score-control.mjs';
const exact=['Nov 27, 2026','Odessa Permian','Neutral','W 59–21'];
const mk=(cells=exact,date='2026-11-27')=>({cells:cells.map((textContent,i)=>({
 textContent,querySelector:selector=>i===0&&selector==='time'?{getAttribute:name=>name==='datetime'?date:null}:null
}))});
test('real cell boundaries preserve the exact official result despite concatenated row text',()=>{
 const row=mk();
 assert.equal(row.cells.map(x=>x.textContent).join(''),'Nov 27, 2026Odessa PermianNeutralW 59–21');
 assert.doesNotThrow(()=>assertAllenPermianFinal(readAllenScoreCells([mk(['Dec 4, 2026','Other school','Home','W 10–0'],'2026-12-04'),row])));
});
for(const [label,row] of [
 ['wrong display date',mk(['Nov 28, 2026',...exact.slice(1)])],
 ['wrong semantic date',mk(exact,'2026-11-28')],
 ['wrong opponent',mk([exact[0],'Odessa High',...exact.slice(2)])],
 ['wrong site',mk([exact[0],exact[1],'Home',exact[3]])],
 ['wrong score',mk([...exact.slice(0,3),'W 59–12'])],
 ['wrong outcome',mk([...exact.slice(0,3),'L 59–21'])],
 ['concatenated one-cell row',mk([exact.join('')])],
])test('Allen score control rejects '+label,()=>assert.throws(()=>assertAllenPermianFinal(readAllenScoreCells([row])),{code:'ERR_ASSERTION'}));
test('duplicate Permian rows cannot satisfy the score control',()=>assert.throws(()=>assertAllenPermianFinal(readAllenScoreCells([mk(),mk()])),/exactly one/));

import {B035_EXPECTED_TITLES,batch035ExpectedFromAuthored,assertBatch035SearchTitle} from './football-b035-title-control.mjs';
import {getBatch035FootballEditorial} from '../../src/data/high-school-football/program-editorial-b035.ts';
test('literal publication title expectations match every exact school and both budget modes',()=>{
 assert.deepEqual(Object.keys(B035_EXPECTED_TITLES),active.batch.slugs);
 for(const slug of active.batch.slugs){
   const expected=B035_EXPECTED_TITLES[slug],authored=getBatch035FootballEditorial(slug).seo.title;
   assert.equal(batch035ExpectedFromAuthored(authored),expected,slug);
   assert.doesNotThrow(()=>assertBatch035SearchTitle(expected,expected));
 }
 assert.equal(Object.values(B035_EXPECTED_TITLES).filter(x=>x.endsWith(' | Texas Defined')).length,16);
});
test('52 chars are branded, 53 and 68 stay complete, 69 and embedded branding fail',()=>{
 const at=n=>'F'.repeat(n);
 assert.equal(batch035ExpectedFromAuthored(at(52)),at(52)+' | Texas Defined');
 assert.equal(batch035ExpectedFromAuthored(at(53)),at(53));
 assert.equal(batch035ExpectedFromAuthored(at(68)),at(68));
 for(const invalid of [at(69),'Generic | Texas Defined','','   North Football'])assert.throws(()=>batch035ExpectedFromAuthored(invalid));
});
test('short titles require the correct brand and complete long titles reject forced or duplicate branding',()=>{
 const short=B035_EXPECTED_TITLES['midland-lee'],long=B035_EXPECTED_TITLES['monte-alto'];
 for(const [actual,expected] of [
  [short.replace('Texas Defined','Other Brand'),short],
  [short+' | Texas Defined',short],
  [short.replace(' | Texas Defined',''),short],
  [long+' | Texas Defined',long],
  [long.slice(0,-6),long],
  ['Generic Football Profile',long]
 ])assert.throws(()=>assertBatch035SearchTitle(actual,expected));
});
