import {batch041PreAssignmentView} from './football-b041-intake.mjs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {B040_ASSIGNMENT,batch040PreAssignmentView,batch040LiveEvidenceScope,batch040PreGraduationView,certifiedBatch040} from './football-b040-intake.mjs';
import {certifiedBatch039} from './football-b039-intake.mjs';
const current=batch041PreAssignmentView(JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8')));
const r=batch040PreGraduationView(current);
test('exact B040 restores immutable B039 and no earlier hold is touched',()=>{
 const p=batch040PreAssignmentView(r);assert.notEqual(p,r);assert.ok(certifiedBatch039(p));assert.ok(batch040LiveEvidenceScope(r));assert.equal(batch040LiveEvidenceScope(p),false);
 assert.deepEqual(r.counts,p.counts);assert.deepEqual(r.completedBatches,p.completedBatches);
 assert.deepEqual(r.schoolRecords.filter((a,i)=>JSON.stringify(a)!==JSON.stringify(p.schoolRecords[i])).map(a=>a.slug),B040_ASSIGNMENT.slugs);
 for(const [slug,batch] of [['pathway-academy',39],['pawnee',39],['mesquite-ptaa',34]])assert.deepEqual(r.schoolRecords.filter(a=>a.slug===slug).map(a=>[a.status,a.batch]),[['NOT_REVIEWED',batch]]);
});
const cases={wrongCounts:x=>x.counts.VERIFIED++,wrongOrder:x=>x.batch.slugs.reverse(),duplicate:x=>x.batch.slugs[1]=x.batch.slugs[0],changedHistory:x=>x.completedBatches.pop(),heldReassigned:x=>x.schoolRecords.find(a=>a.slug==='pawnee').batch=40,forgedEvidence:x=>x.schoolRecords.find(a=>a.slug==='pettus').actualProductionVerified=true,nextBatch:x=>x.batch.noNextBatchAssigned=false,changedDate:x=>x.batch.dateAssigned='2026-01-01'};
for(const [label,fn] of Object.entries(cases))test('reject '+label,()=>{const x=structuredClone(r);fn(x);assert.equal(batch040PreAssignmentView(x),x);assert.throws(()=>batch040LiveEvidenceScope(x));});

test('B040 exact current certified projection and all prior certificates intact',()=>{
 assert.ok(certifiedBatch040(current));assert.notEqual(r,current);assert.equal(batch040LiveEvidenceScope(current),false);assert.ok(batch040LiveEvidenceScope(r));
 assert.deepEqual([current.counts.VERIFIED,current.counts.NOT_REVIEWED,current.completedBatches.length],[977,315,40]);
 assert.deepEqual(current.completedBatches.slice(0,-1),r.completedBatches);
 assert.deepEqual(current.schoolRecords.filter((x,i)=>JSON.stringify(x)!==JSON.stringify(r.schoolRecords[i])).map(x=>[x.slug,x.status]),B040_ASSIGNMENT.slugs.map(x=>[x,'VERIFIED']));
});
for(const [name,mutate] of Object.entries({
 wrongWorker:x=>x.batch.technicalAcceptance.worker='wrong',wrongRun:x=>x.batch.technicalAcceptance.chromeRunId++,wrongLedger:x=>x.batch.technicalAcceptance.ledgerId++,wrongManifest:x=>x.batch.technicalAcceptance.manifestGitBlob='wrong',wrongRefresh:x=>x.batch.technicalAcceptance.officialSourceWatchGitBlob='wrong',missingRow:x=>x.schoolRecords.splice(x.schoolRecords.findIndex(x=>x.slug==='pettus'),1),wrongRow:x=>x.schoolRecords.find(x=>x.slug==='pettus').status='NOT_REVIEWED',forgedPhoto:x=>x.schoolRecords.find(x=>x.slug==='pettus').schoolPhotoReuseRightsAccepted=true,duplicateRow:x=>x.schoolRecords[x.schoolRecords.findIndex(x=>x.slug==='pflugerville')]=x.schoolRecords.find(x=>x.slug==='pettus'),wrongCount:x=>x.counts.VERIFIED++,changedHistory:x=>x.completedBatches[38].technicalAcceptance.worker='wrong',changedHold:x=>x.schoolRecords.find(x=>x.slug==='pawnee').status='VERIFIED'
}))test('B040 rejects forged certified '+name,()=>{const x=structuredClone(current);mutate(x);assert.equal(batch040PreGraduationView(x),x);assert.equal(certifiedBatch040(x),false);assert.throws(()=>batch040LiveEvidenceScope(x));});
