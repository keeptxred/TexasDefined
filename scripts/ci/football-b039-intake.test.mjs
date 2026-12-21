import {batch040PreAssignmentView} from './football-b040-intake.mjs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {B039_ASSIGNMENT,B039_HELD_SLUGS,B039_CERTIFIED_BLOB,certifiedBatch039,batch039PreGraduationView,batch039PreAssignmentView,batch039LiveEvidenceScope} from './football-b039-intake.mjs';
import {certifiedBatch038} from './football-b038-intake.mjs';
const current=batch040PreAssignmentView(JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8')));
const reg=batch039PreGraduationView(current);
const prior=batch039PreAssignmentView(reg);
import {createHash} from 'node:crypto';
const blob=x=>{const b=Buffer.from(JSON.stringify(x,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
test('approved immutable B039 exact 23-school split',()=>{
 assert.equal(blob(current),B039_CERTIFIED_BLOB);assert.ok(certifiedBatch039(current));
 assert.notEqual(reg,current);assert.equal(batch039LiveEvidenceScope(current),false);
 assert.deepEqual([current.counts.VERIFIED,current.counts.NOT_REVIEWED,current.completedBatches.length],[952,340,39]);
 assert.deepEqual(current.completedBatches.slice(0,38),reg.completedBatches);
 assert.deepEqual(current.schoolRecords.filter((x,i)=>JSON.stringify(x)!==JSON.stringify(reg.schoolRecords[i])).map(x=>[x.slug,x.status]),B039_ASSIGNMENT.slugs.filter(x=>!B039_HELD_SLUGS.includes(x)).map(x=>[x,'VERIFIED']));
});
for(const [name,mutate] of [
 ['altered historical certificate',r=>r.completedBatches[0].number++],
 ['held approval removed',r=>delete r.batch.oneTimeApproval],
 ['wrong evidence worker',r=>r.batch.technicalAcceptance.worker='wrong'],
 ['extra future assignment',r=>r.batch.noNextBatchAssigned=false],
 ['held graduation',r=>r.schoolRecords.find(x=>x.slug==='pawnee').status='VERIFIED'],
 ['historic PTAA changed',r=>r.schoolRecords.find(x=>x.slug==='mesquite-ptaa').status='VERIFIED']
])test('certified B039 fails closed: '+name,()=>{const r=structuredClone(current);mutate(r);assert.equal(batch039PreGraduationView(r),r);assert.throws(()=>batch039LiveEvidenceScope(r));});
test('exact 25 pending B039 rows, including two unresolved holds, bound to immutable B038',()=>{
 assert.notEqual(prior,reg);assert.ok(certifiedBatch038(prior));assert.deepEqual(reg.counts,prior.counts);assert.deepEqual(reg.completedBatches,prior.completedBatches);
 assert.deepEqual(prior.schoolRecords.filter(x=>x.batch===null&&x.status==='NOT_REVIEWED').slice(0,25).map(x=>x.slug),B039_ASSIGNMENT.slugs);
 assert.equal(reg.schoolRecords.filter((x,i)=>JSON.stringify(x)!==JSON.stringify(prior.schoolRecords[i])).length,25);
 assert.deepEqual(reg.schoolRecords.filter(x=>B039_HELD_SLUGS.includes(x.slug)).map(x=>[x.slug,x.batch,x.status]),[['pathway-academy',39,'NOT_REVIEWED'],['pawnee',39,'NOT_REVIEWED']]);
 assert.equal(reg.schoolRecords.find(x=>x.slug==='mesquite-ptaa').batch,34);
 assert.equal(batch039LiveEvidenceScope(reg),true);assert.equal(batch039LiveEvidenceScope(prior),false);
});
for(const [name,mutate] of [
 ['swap roster',r=>r.batch.slugs.reverse()],
 ['hold promoted',r=>{r.schoolRecords.find(x=>x.slug==='pathway-academy').status='VERIFIED'}],
 ['Pawnee proof forged',r=>{r.schoolRecords.find(x=>x.slug==='pawnee').actualProductionVerified=true}],
 ['wrong counts',r=>r.counts.VERIFIED++],
 ['tampered prior proof',r=>r.completedBatches.at(-1).technicalAcceptance.worker='fake'],
 ['PTAA changed',r=>r.schoolRecords.find(x=>x.slug==='mesquite-ptaa').batch=39],
 ['date changed',r=>r.batch.dateAssigned='2026-01-01'],
 ['waived hold',r=>r.batch.remainingToVerify=23],
 ['prior history omitted',r=>r.completedBatches.pop()],
 ['next batch reserved',r=>r.batch.noNextBatchAssigned=false]
])test('B039 rejects '+name,()=>{const r=structuredClone(reg);mutate(r);assert.equal(batch039PreAssignmentView(r),r);assert.throws(()=>batch039LiveEvidenceScope(r))});
