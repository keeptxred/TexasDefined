import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ROWS,validateInventory,due,nextDue,pendingMilestones,assessSource,probe,runReview,queueReport} from './review-flyover-practical-sources.mjs';
const row=k=>ROWS.find(r=>r.key===k);
const sourceText=new Map();
for(const r of ROWS)for(const [url,markers] of r.sources)sourceText.set(url,[...(sourceText.get(url)??[]),...markers]);
const html=markers=>'<main>'+('Official source public facts. '.repeat(5))+markers.join(' ')+'</main>';
const response=s=>new Response(s,{status:200,headers:{'content-type':'text/html'}});
test('exact 4 routes, ten inventory sources, bounded at five per ordinary or launch date',()=>{
 assert.ok(validateInventory());assert.equal(ROWS.length,4);assert.equal(new Set(ROWS.flatMap(r=>r.sources.map(s=>s[0]))).size,10);
 assert.equal(due(row('eden-wellness'),'2027-01-02'),true);assert.equal(due(row('eden-wellness'),'2027-01-04'),true);assert.equal(due(row('eden-wellness'),'2027-01-05'),true);assert.equal(due(row('eden-wellness'),'2027-01-06'),true);assert.equal(due(row('eden-wellness'),'2027-01-07'),false);assert.equal(due(row('san-antonio-senior-planet'),'2027-01-05'),true);assert.equal(due(row('san-antonio-senior-planet'),'2027-01-04'),false);
 assert.deepEqual(pendingMilestones(row('eden-wellness'),'2027-01-04'),['2027-01-04']);assert.deepEqual(pendingMilestones({...row('eden-wellness'),reviewedThrough:'2027-01-04'},'2027-01-05'),[]);
 for(let d=1;d<=365;d++){const date=new Date(Date.UTC(2027,0,d)).toISOString().slice(0,10);assert.ok(new Set(ROWS.filter(r=>due(r,date)).flatMap(r=>r.sources.map(s=>s[0]))).size<=5,date);}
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
 assert.equal(calls.length,5);assert.equal(tue.rows.find(r=>r.key==='txdmv-id').sources[0].accepted,old.accepted);assert.match(queueReport(tue,'run'),/Correction not present in source file/);
 await assert.rejects(runReview({date:'2027-01-12',previous:{version:1,rows:[]},fetchFn,readFn}),/Prior exact/);
});

test('legacy exact receipt preserves old state, queues unobserved new sources, and rejects lost, duplicate or mutated owners',async()=>{
 const actualCopy=new Map(ROWS.flatMap(r=>r.files.map(f=>[f,r.copy.join('\n')])));
 const calls=[];const fetchFn=async u=>{calls.push(u);return response(html(sourceText.get(u)))};
 const readFn=async f=>actualCopy.get(f);
 const previous4=await runReview({date:'2027-01-01',fetchFn,readFn});
 const previous2={...previous4,rows:previous4.rows.filter(r=>['txdmv-id','dps-virtual'].includes(r.key))};
 previous2.rows.find(r=>r.key==='dps-virtual').sources[0].concerns=['source fingerprint changed; protected fact review required'];
 calls.length=0;
 const migrated=await runReview({date:'2027-01-02',previous:previous2,fetchFn,readFn});
 assert.equal(calls.length,4);assert.equal(migrated.rows.length,4);assert.equal(migrated.previousLoaded,true);
 assert.match(queueReport(migrated,'run'),/initial scheduled exact source check pending/);
 assert.ok(migrated.rows.find(r=>r.key==='txdmv-id').sources[0].accepted);
 assert.deepEqual(migrated.rows.find(r=>r.key==='dps-virtual').sources[0].concerns,['source fingerprint changed; protected fact review required']);
 const next=await runReview({date:'2027-01-05',previous:migrated,fetchFn,readFn});
 assert.equal(next.attempted,5);assert.ok(next.rows.find(r=>r.key==='san-antonio-senior-planet').sources.every(s=>s.accepted));
 assert.match(queueReport(next,'run'),/Date-sensitive fact must be independently rechecked after 2027-01-04/);
 const bad=structuredClone(previous2);bad.rows[0].sources[0].url='https://other.example/';await assert.rejects(runReview({date:'2027-01-02',previous:bad,fetchFn,readFn}),/Prior exact source URL mismatch/);
 await assert.rejects(runReview({date:'2027-01-02',previous:{...previous2,rows:[previous2.rows[0]]},fetchFn,readFn}),/Prior exact/);
 await assert.rejects(runReview({date:'2027-01-02',previous:{...previous2,rows:[previous2.rows[0],previous2.rows[0]]},fetchFn,readFn}),/duplicate keys/);
});

test('checked-in reader owners contain exact operator links, eligibility caveats and active source workflow dates',async()=>{
 const concho=await readFile(row('eden-wellness').files[0],'utf8');
 const relocation=await readFile(row('san-antonio-senior-planet').files[0],'utf8');
 const stub=await readFile('src/data/fixtures/lazy-migrated-editorial.ts','utf8');
 const workflow=await readFile('.github/workflows/review-resident-service-sources.yml','utf8');
 const citySegment=relocation.slice(relocation.indexOf('const sanAntonio ='),relocation.indexOf('const elPaso ='));
 assert.ok(citySegment.includes('Senior Planet from AARP'));assert.ok(!relocation.slice(0,relocation.indexOf('const sanAntonio =')).includes('Senior Planet from AARP'));
 for(const [url] of row('eden-wellness').sources)assert.ok(concho.includes(url));
 for(const [url] of row('san-antonio-senior-planet').sources)assert.ok(citySegment.includes(url));
 for(const mark of row('eden-wellness').copy)assert.ok(concho.includes(mark));
 for(const mark of row('san-antonio-senior-planet').copy)assert.ok(citySegment.includes(mark));
 assert.match(concho,/not a general walk-in fitness facility/);
 assert.match(concho,/planned, not confirmed completed/);
 assert.match(citySegment,/not automatically identical/);
 assert.match(citySegment,/December class that has already passed/);
 assert.match(citySegment,/updatedAt: "2026-12-31"/);
 assert.match(stub,/stub\(13, \{ slug: "moving-to-san-antonio-guide"[^\n]+updatedAt: "2026-12-31"/);
 assert.equal(workflow.split("37 13 1,2,3,4,6,8,9,10,11 1 *").length-1,3);
 assert.ok(workflow.includes("37 13 * * 2"));
 assert.ok(!workflow.includes('37 13 1,2,3,8,9,10,11 1 *'));
 for(const file of [...row('eden-wellness').files,...row('san-antonio-senior-planet').files])assert.ok(workflow.includes(file));
});
