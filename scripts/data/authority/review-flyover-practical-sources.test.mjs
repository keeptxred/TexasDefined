import test from 'node:test';
import assert from 'node:assert/strict';
import {ROWS,validateInventory,due,nextDue,pendingMilestones,assessSource,probe,runReview,queueReport} from './review-flyover-practical-sources.mjs';
const row=k=>ROWS.find(r=>r.key===k);
const sourceText=new Map();
for(const r of ROWS)for(const [url,markers] of r.sources)sourceText.set(url,[...(sourceText.get(url)??[]),...markers]);
const html=markers=>'<main>'+('Official source public facts. '.repeat(5))+markers.join(' ')+'</main>';
const response=s=>new Response(s,{status:200,headers:{'content-type':'text/html'}});
test('urgent exact 2 routes, five sources and no Tuesday duplication',()=>{
 assert.ok(validateInventory());assert.equal(ROWS.length,2);assert.equal(new Set(ROWS.flatMap(r=>r.sources.map(s=>s[0]))).size,5);
 assert.equal(due(row('txdmv-id'),'2027-01-01'),true);assert.equal(due(row('txdmv-id'),'2027-01-03'),true);assert.equal(due(row('txdmv-id'),'2027-01-05'),false);
 assert.equal(due(row('dps-virtual'),'2027-01-08'),true);assert.equal(due(row('dps-virtual'),'2027-01-10'),true);assert.equal(due(row('dps-virtual'),'2027-01-11'),true);assert.equal(due(row('dps-virtual'),'2027-01-12'),false);
 assert.equal(nextDue(row('dps-virtual'),'2027-01-01'),'2027-01-08');
 assert.deepEqual(pendingMilestones(row('dps-virtual'),'2027-01-10'),['2027-01-10']);assert.deepEqual(pendingMilestones({...row('dps-virtual'),reviewedThrough:'2027-01-10'},'2027-01-12'),[]);
});
test('source change survives repeated unchanged new text until explicit accepted hash',()=>{
 const r=row('txdmv-id'), [url,markers]=r.sources[0], old=assessSource(r,url,markers,html(markers));
 assert.equal(old.concerns.length,0);assert.ok(old.baselineOnly);
 const changed=assessSource(r,url,markers,html([...markers,'Changed scope']),old);
 assert.match(changed.concerns.join(' '),/fingerprint changed/);assert.equal(changed.accepted,old.accepted);
 const later=assessSource(r,url,markers,html([...markers,'Changed scope']),changed);
 assert.match(later.concerns.join(' '),/fingerprint changed/);
 const repaired=assessSource({...r,acceptedFingerprints:{[url]:changed.fingerprint}},url,markers,html([...markers,'Changed scope']),changed);
 assert.equal(repaired.concerns.length,0);
 assert.match(assessSource(r,url,markers,html(['wrong facts']),old).concerns.join(' '),/fact anchor changed/);
});
test('single GET manual redirect, transport and thin-body fail closed',async()=>{
 let calls=0;
 const result=await probe('https://example.com/x',async(_url,opt)=>{calls++;assert.equal(opt.method,'GET');assert.equal(opt.redirect,'manual');return new Response(null,{status:302,headers:{location:'https://other.example'}})});
 assert.equal(calls,1);assert.equal(result.ok,false);
 assert.equal((await probe('https://example.com/x',async()=>response('thin'))).ok,false);
 assert.equal((await probe('https://example.com/x',async()=>new Response(html(['test']),{status:200,headers:{'content-length':'2000001'}}))).ok,false);
});
test('actual bounded dates, prior pending evidence retained without duplicate Tuesday requests',async()=>{
 const calls=[];const readFn=async f=>ROWS.filter(r=>r.files.includes(f)).flatMap(r=>r.copy).join('\n');const fetchFn=async u=>{calls.push(u);return response(html(sourceText.get(u)))};
 const jan1=await runReview({date:'2027-01-01',fetchFn,readFn});assert.equal(calls.length,2);assert.ok(queueReport(jan1,'run').includes('https://texasdefined.com/texas-vehicle-registration-renewal'));
 calls.length=0;const jan10=await runReview({date:'2027-01-10',previous:jan1,fetchFn,readFn});assert.equal(calls.length,3);assert.equal(new Set(calls).size,3);assert.ok(jan10.previousLoaded);
 const old=jan10.rows.find(r=>r.key==='txdmv-id').sources[0];calls.length=0;const tue=await runReview({date:'2027-01-12',previous:jan10,fetchFn,readFn:async()=>'unapplied'});
 assert.equal(calls.length,0);assert.equal(tue.rows.find(r=>r.key==='txdmv-id').sources[0].accepted,old.accepted);assert.match(queueReport(tue,'run'),/Correction not present in source file/);
 await assert.rejects(runReview({date:'2027-01-12',previous:{version:1,rows:[]},fetchFn,readFn}),/Prior exact/);
});
