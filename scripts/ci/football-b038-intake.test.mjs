import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { B038_ASSIGNMENT, batch038PreAssignmentView, batch038LiveEvidenceScope, assertBatch038Worker } from './football-b038-intake.mjs';
import { certifiedBatch037 } from './football-b037-intake.mjs';
const reg=JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8'));
const prior=batch038PreAssignmentView(reg);
test('exact B038 pins actual prior protected B037 historical inventory',()=>{
 assert.notEqual(prior,reg);
 assert.ok(certifiedBatch037(prior));
 assert.deepEqual(prior.schoolRecords.filter(x=>x.batch===null&&x.status==='NOT_REVIEWED').slice(0,25).map(x=>x.slug),B038_ASSIGNMENT.slugs);
 assert.deepEqual(reg.counts,prior.counts);
 assert.deepEqual(reg.completedBatches,prior.completedBatches);
 assert.equal(reg.schoolRecords.filter((x,i)=>JSON.stringify(x)!==JSON.stringify(prior.schoolRecords[i])).length,25);
 assert.equal(reg.schoolRecords.find(x=>x.slug==='mesquite-ptaa').batch,34);
 assert.equal(batch038LiveEvidenceScope(prior),false);
 assert.equal(batch038LiveEvidenceScope(reg),true);
});
const row=(r,slug)=>r.schoolRecords.find(x=>x.slug===slug);
for(const [name,mutate] of [
 ['reordered roster',r=>r.batch.slugs.reverse()],
 ['missing assignment',r=>{row(r,'northwest-nelson').batch=null;}],
 ['duplicate slug',r=>{row(r,'palmer').slug='northwest-nelson';}],
 ['premature promotion',r=>{row(r,'palmer').status='VERIFIED';}],
 ['premature implementation',r=>{row(r,'palmer').status='IMPLEMENTED';}],
 ['held PTAA',r=>{row(r,'mesquite-ptaa').batch=null;}],
 ['B037 signed Worker mutation',r=>{r.completedBatches.at(-1).technicalAcceptance.worker='00000000-0000-0000-0000-000000000000';}],
 ['B037 prior verified school mutation',r=>{row(r,'newton').verifiedGithubWorkerLedgerDeploymentId=0;}],
 ['earlier signed history mutation',r=>{r.completedBatches[33].state='false';}],
 ['unscoped later batch',r=>{r.batch.number=39;}],
])test('B038 fails closed: '+name,()=>{
 const mutant=structuredClone(reg); mutate(mutant);
 assert.equal(batch038PreAssignmentView(mutant),mutant);
 assert.throws(()=>batch038LiveEvidenceScope(mutant));
});
test('B038 Worker version must exactly match a pinned UUID',()=>{
 const worker='01234567-0123-0123-0123-0123456789ab';
 assert.doesNotThrow(()=>assertBatch038Worker(worker,worker));
 assert.throws(()=>assertBatch038Worker(worker,worker.replace('67','68')));
 assert.throws(()=>assertBatch038Worker(worker,'not-a-worker'));
});
