import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {B039_ASSIGNMENT,B039_HELD_SLUGS,batch039PreAssignmentView,batch039LiveEvidenceScope} from './football-b039-intake.mjs';
import {certifiedBatch038} from './football-b038-intake.mjs';
const reg=JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8'));
const prior=batch039PreAssignmentView(reg);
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
