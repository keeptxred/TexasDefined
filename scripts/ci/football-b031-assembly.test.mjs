import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {B031_SLUGS,checkB031Registry} from './football-b031-source-state.mjs';
import {assertBatch031Identities} from './football-b031-identity-contract.mjs';
import {getBatch031Editorial} from '../../src/data/high-school-football/program-editorial-b031-loader.ts';
import {BATCH031_COUNTY_EDGES} from '../../src/data/high-school-football/batch031-county-edges.ts';
import {VERIFIED_FOOTBALL_SCHOOL_IDENTITIES as rows,getVerifiedFootballSchoolIdentity as lookup} from '../../src/data/high-school-football/school-identities.ts';
const read=path=>readFileSync(path,'utf8');
const evidence=JSON.parse(read('docs/football-authority/preparation/BATCH031-CAMPUS-IDENTITIES.json'));
const literal=read('src/data/high-school-football/school-identities.ts');
import {batch032PreAssignmentView} from './football-b032-preassignment.mjs';
const registry=batch032PreAssignmentView(JSON.parse(read('docs/football-authority/REGISTRY.json')));
test('authoring does not assign or certify a new batch',()=>{
 if(registry.batch.number!==31){
  assert.equal(checkB031Registry(registry),'unassigned-preview');
  assert.throws(()=>checkB031Registry(registry,{requireAssigned:true}),/protected assignment/);
 } else if(registry.batch.state==='VERIFIED_BATCH_031_COMPLETE'){
   assert.equal(checkB031Registry(registry),'historical-certified');
   assert.throws(()=>checkB031Registry(registry,{requireAssigned:true}),/protected assignment/);
 } else assert.equal(checkB031Registry(registry,{requireAssigned:true}),'protected-intake');
 const fabricated={...registry,completedBatches:registry.completedBatches.filter(row=>row.number!==30),batch:{number:31,state:'ASSIGNED_BATCH_031',slugs:[...B031_SLUGS],individuallyVerified:0}};
 assert.throws(()=>checkB031Registry(fabricated,{requireAssigned:true}),/independently audited Batch030/);
});
test('25 exact identities, no duplicate, and independent mascot/source negatives',()=>{
 const input={batch:registry.batch,literal,evidence,rows,lookup};
 assert.ok(assertBatch031Identities(input));
 const stagedWithoutPrimaryProof={...input,batch:{number:31,state:'ASSIGNED_BATCH_031',slugs:B031_SLUGS},loadRequired:true};
 if(evidence.some(row=>row.directSourceStatus.startsWith('pending'))) {
   assert.throws(()=>assertBatch031Identities(stagedWithoutPrimaryProof),/direct mascot source confirmation pending/);
 } else {
   assert.ok(assertBatch031Identities(stagedWithoutPrimaryProof));
 }
 assert.throws(()=>assertBatch031Identities({...input,rows:[...rows,lookup(B031_SLUGS[0])]}),/runtime mascot/);
 assert.throws(()=>assertBatch031Identities({...input,lookup:slug=>({...lookup(slug),mascot:'Wrong'})}),/differs/);
 assert.throws(()=>assertBatch031Identities({...input,lookup:slug=>({...lookup(slug),sourceUrl:'https://example.com/'})}),/differs/);
});
test('app copy, per-program source, TAPPS boundary and campus reciprocals',()=>{
 assert.deepEqual(BATCH031_COUNTY_EDGES.map(row=>row.slug),B031_SLUGS);
 for(const slug of B031_SLUGS){
  const row=getBatch031Editorial(slug);
  assert.ok(row?.seo && row.schedule.sourceUrl.startsWith('https://') && !row.season,slug);
  assert.equal(row.overview.length,5,slug);
  assert.equal(row.faq.length,6,slug);
  assert.ok(row.milestones.length>=3,slug);
 }
 const liberty=getBatch031Editorial('liberty-christian-argyle');
 assert.match(liberty.overview.join(' '),/TAPPS/);
 assert.match(liberty.seo.title,/Warriors/);
 assert.doesNotMatch(liberty.seo.title+' '+liberty.seo.description,/\bUIL\b|district standings|playoff berth/i);
 for(const path of ['src/routes/$kind.$slug.lazy.tsx','src/routes/texas-high-school-football-teams_.$slug.lazy.tsx']) assert.match(read(path),/BATCH031_COUNTY_EDGES\./);
});

import {validateLedger} from '../data/check-football-authority-official-sources.mjs';
test('exact URLs share the existing bounded watch, with normal evidence-field validation',()=>{
 const ledger=JSON.parse(read('docs/football-authority/official-source-watch.json'));
 assert.ok(validateLedger(ledger,registry,'2026-12-17'));
 for(const slug of B031_SLUGS){
  const rows=ledger.sources.filter(row=>row.slug===slug);
  assert.equal(rows.length,1,slug);
  assert.equal(rows[0].url,getBatch031Editorial(slug).schedule.sourceUrl);
 }
});

import {certifiedBatch031,batch031AssignedHistoryView,assertExactBatch031Graduation} from './football-b031-preassignment.mjs';
test('exact graduation reverses to assigned blob and cannot accept tampered audit, school or unrelated data',()=>{
 if(registry.batch.state!=='VERIFIED_BATCH_031_COMPLETE')return;
 const prior=batch031AssignedHistoryView(registry);
 assertExactBatch031Graduation(prior,registry);
 for(const mutate of [r=>{r.batch.technicalAcceptance.independentArtifactAuditRunId++},r=>{r.schoolRecords[0].name+=' changed'},r=>{r.schoolRecords.find(x=>x.slug===B031_SLUGS[0]).technicalBrowserRun++}]){
  const bad=structuredClone(registry); mutate(bad); assert.equal(certifiedBatch031(bad),false);
 }
});
