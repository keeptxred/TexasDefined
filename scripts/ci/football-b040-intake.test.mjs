import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {B040_ASSIGNMENT,batch040PreAssignmentView,batch040LiveEvidenceScope} from './football-b040-intake.mjs';
import {certifiedBatch039} from './football-b039-intake.mjs';
const r=JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8'));
test('exact B040 restores immutable B039 and no earlier hold is touched',()=>{
 const p=batch040PreAssignmentView(r);assert.notEqual(p,r);assert.ok(certifiedBatch039(p));assert.ok(batch040LiveEvidenceScope(r));assert.equal(batch040LiveEvidenceScope(p),false);
 assert.deepEqual(r.counts,p.counts);assert.deepEqual(r.completedBatches,p.completedBatches);
 assert.deepEqual(r.schoolRecords.filter((a,i)=>JSON.stringify(a)!==JSON.stringify(p.schoolRecords[i])).map(a=>a.slug),B040_ASSIGNMENT.slugs);
 for(const [slug,batch] of [['pathway-academy',39],['pawnee',39],['mesquite-ptaa',34]])assert.deepEqual(r.schoolRecords.filter(a=>a.slug===slug).map(a=>[a.status,a.batch]),[['NOT_REVIEWED',batch]]);
});
const cases={wrongCounts:x=>x.counts.VERIFIED++,wrongOrder:x=>x.batch.slugs.reverse(),duplicate:x=>x.batch.slugs[1]=x.batch.slugs[0],changedHistory:x=>x.completedBatches.pop(),heldReassigned:x=>x.schoolRecords.find(a=>a.slug==='pawnee').batch=40,forgedEvidence:x=>x.schoolRecords.find(a=>a.slug==='pettus').actualProductionVerified=true,nextBatch:x=>x.batch.noNextBatchAssigned=false,changedDate:x=>x.batch.dateAssigned='2026-01-01'};
for(const [label,fn] of Object.entries(cases))test('reject '+label,()=>{const x=structuredClone(r);fn(x);assert.equal(batch040PreAssignmentView(x),x);assert.throws(()=>batch040LiveEvidenceScope(x));});
