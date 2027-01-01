import assert from "node:assert/strict";
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import { fishingPostsignScope, FISHING_SCOPE, carryFishingPostsignScope, resolveFishingPostsignScope } from "./fishing-postsign-scope.mjs";
import { resolveFishingWorkerReceipt, requireFishingDocument, parseFishingReceipt, observeFishingDocuments, verifyFishingDocuments } from "./fishing-worker-witness.mjs";
import { compareIncludesSource, protectedProductionState, shouldScanProtectedAncestor } from "./fishing-access-deployment-source.mjs";

test("only same or ahead commits qualify as source descendants", () => {
  assert.equal(compareIncludesSource({ status: "ahead", ahead_by: 1 }), true);
  assert.equal(compareIncludesSource({ status: "identical" }), true);
  for (const status of ["behind", "diverged", "unknown", "", null]) {
    assert.equal(compareIncludesSource({ status }), false);
  }
});
test("never mistake unrelated or incomplete checks for protected production", () => {
  assert.equal(protectedProductionState({state:"success",statuses:[]}), "missing");
  assert.equal(protectedProductionState({statuses:[{context:"test",state:"success"}]}), "missing");
  assert.equal(protectedProductionState({statuses:[{context:"texasdefined-production",state:"pending"}]}), "pending");
  assert.equal(protectedProductionState({statuses:[{context:"texasdefined-production",state:"failure"}]}), "failure");
  assert.equal(protectedProductionState({statuses:[{context:"texasdefined-production",state:"success"}]}), "success");
});

test("the final bounded observation checks a successful source ancestor", () => {
  const scans=[];let last=0;
  for(let attempt=1;attempt<=144;attempt++){
    if(shouldScanProtectedAncestor(attempt,last,144)){scans.push(attempt);last=attempt;}
  }
  assert.deepEqual(scans,[...Array.from({length:24},(_,i)=>1+6*i),144]);
  assert.equal(shouldScanProtectedAncestor(143,139,144),false);
  assert.equal(shouldScanProtectedAncestor(144,139,144),true);
  assert.equal(shouldScanProtectedAncestor(145,144,150),false);
  const source="source", main="main";
  const receipt=(candidate,status,compare)=>({candidate,status:protectedProductionState(status),includes:candidate===source||compareIncludesSource(compare)});
  const success={statuses:[{context:"texasdefined-production",state:"success"}]};
  const pending={statuses:[{context:"texasdefined-production",state:"pending"}]};
  const unsigned={statuses:[{context:"unrelated",state:"success"}]};
  const qualifies=x=>x.includes&&x.status==="success";
  assert.ok(qualifies(receipt(source,success,null)));
  assert.ok(qualifies(receipt(main,success,{status:"ahead"})));
  assert.ok(!qualifies(receipt(source,pending,null)));
  assert.ok(!qualifies(receipt(main,unsigned,{status:"ahead"})));
  assert.ok(!qualifies(receipt(main,success,{status:"behind"})));
  assert.ok(!qualifies(receipt(main,success,{status:"diverged"})));
});

test("actual bounded waiter observes signed ancestor at final scan without accepting late, unsigned or unrelated status", () => {
 const waiterUrl=new URL("./wait-for-fishing-access-protected-production.mjs",import.meta.url).href;
 const cases=[
  ["final",0,/Protected successful deployed ancestor accepted/],
  ["late",1,/No successful protected descendant deployment after 144 attempts/],
  ["unsigned",1,/No successful protected descendant deployment after 144 attempts/],
  ["diverged",1,/is not a descendant/],
  ["tip-failed",1,/failed protected production/],
  ["main-drift",1,/Main changed during exact Worker receipt binding/],
  ["wrong-ledger",1,/AssertionError/],
 ];
 for(const [mode,code,marker] of cases){
  const child=spawnSync(process.execPath,["--input-type=module","--eval",mockWaiterSource(waiterUrl,mode)],{encoding:"utf8",timeout:10000});
  assert.equal(child.status,code,mode+" "+child.stderr);
  assert.match(child.stdout+child.stderr,marker,mode);
  if(mode==="final"){assert.match(child.stdout,/144\/144/);assert.match(child.stdout,/BOUND_RECEIPT /);assert.match(child.stdout,/metadataReads=3/);}else assert.doesNotMatch(child.stdout,/BOUND_RECEIPT /);
 }
});
function mockWaiterSource(waiterUrl,mode){
 return `
 const source="a".repeat(40),main="b".repeat(40),older="c".repeat(40),drift="d".repeat(40);
 delete process.env.FISHING_PROTECTED_CALL_SHA;process.env.GITHUB_EVENT_NAME="workflow_dispatch";process.env.PRODUCTION_COMMIT_SHA=source;process.env.GITHUB_REPOSITORY="fixture/repo";process.env.GH_TOKEN="fixture-only";process.env.GITHUB_ENV="fixture-env";
 const fs=(await import("node:fs")).default;const {syncBuiltinESMExports}=await import("node:module");fs.appendFileSync=(path,text)=>{if(path!=="fixture-env")throw Error("unexpected env path");const value=JSON.parse(text.slice("FISHING_WORKER_RECEIPT=".length));if(value.sourceSha!==source||value.workerVersion!==worker||value.ledgerId!=="12")throw Error("invalid fixture receipt");console.log("BOUND_RECEIPT "+value.sourceSha+" metadataReads="+metadataReads);};syncBuiltinESMExports();
 const worker="93b6f68e-c0eb-4a8e-8fe1-38a74ae1fc81",environment="texasdefined-verified-worker";let metadataReads=0;
 const mode=${JSON.stringify(mode)};let attempt=0,sourceSeen=false;
 globalThis.setTimeout=(fn)=>{queueMicrotask(fn);return 0;};
 const status=(state,s)=>({sha:s,statuses:state==="missing"?[]:[{context:state==="unsigned"?"unrelated":"texasdefined-production",state:state==="unsigned"?"success":state,target_url:"https://github.com/fixture/repo/actions/runs/11"}]});
 globalThis.fetch=async url=>{
  const path=new URL(url).pathname.replace("/repos/fixture/repo","");
  let payload;
  if(path==="/branches/main") payload={commit:{sha:mode==="main-drift"&&sourceSeen?drift:main}};
  else if(path.startsWith("/compare/")) payload={status:mode==="diverged"||path.endsWith(older)?"diverged":"ahead"};
  else if(path==="/commits") payload=[{sha:main},{sha:source},{sha:older}];
  else if(path==="/commits/"+main+"/status"){
   // The main status is read once by the loop and sometimes again by ancestor scan.
   // Branch call counter is authoritative; only one branch call per iteration until a candidate is accepted.
   payload=status(mode==="tip-failed"&&branchCalls===144?"failure":"missing",main);
  }
  else if(path==="/commits/"+source+"/status"){
   const ready=branchCalls>=144&&(mode==="final"||mode==="main-drift"||mode==="wrong-ledger");
   if(ready)sourceSeen=true;
   payload=status(mode==="unsigned"?"unsigned":ready?"success":"pending",source);
  }
  else if(path==="/actions/runs/11"){metadataReads++;payload={id:11,head_sha:source,head_branch:"main",head_repository:{full_name:"fixture/repo"},name:"Deploy TexasDefined production",event:"push",status:"completed",conclusion:"success",run_attempt:1};}
  else if(path==="/deployments"){metadataReads++;payload=[{id:12,sha:source,ref:source,task:"verified-worker-ledger",environment,payload:{commit_sha:source,worker_version:mode==="wrong-ledger"?"mismatch":worker,source_run_id:"11",source_run_attempt:"1",verified_at:"2026-12-27T18:28:46.705Z"}}];}
  else if(path==="/deployments/12/statuses"){metadataReads++;payload=[{state:"success",environment,environment_url:"https://texasdefined-site.freddy-coppola.workers.dev",description:"Complete TexasDefined production verification passed"}];}
  else throw new Error("Unexpected mock request "+path);
  return {ok:true,json:async()=>payload};
 };
 let branchCalls=0;const fetchBase=globalThis.fetch;
 globalThis.fetch=async url=>{if(new URL(url).pathname.endsWith("/branches/main"))branchCalls++;return fetchBase(url);};
 await import(${JSON.stringify(waiterUrl)});
 `;
}

test('exact Worker ledger and document header positive/negative controls', async()=>{
const repo='keeptxred/TexasDefined',source='a'.repeat(40),worker='93b6f68e-c0eb-4a8e-8fe1-38a74ae1fc81',env='texasdefined-verified-worker',direct='https://texasdefined-site.freddy-coppola.workers.dev';
const good={commit:{sha:source,statuses:[{context:'other',state:'success'},{context:'texasdefined-production',state:'success',target_url:'https://github.com/'+repo+'/actions/runs/11'}]},run:{id:11,head_sha:source,head_branch:'main',head_repository:{full_name:repo},name:'Deploy TexasDefined production',event:'push',status:'completed',conclusion:'success',run_attempt:1},rows:[{id:12,sha:source,ref:source,task:'verified-worker-ledger',environment:env,payload:{commit_sha:source,worker_version:worker,source_run_id:'11',source_run_attempt:'1',verified_at:'2026-12-27T18:28:46.705Z'}}],status:[{state:'success',environment:env,environment_url:direct,description:'Complete TexasDefined production verification passed'}]};
async function go(f){const calls=[];const receipt=await resolveFishingWorkerReceipt(repo,source,f.commit,async path=>{calls.push(path);if(path==='/actions/runs/11')return f.run;if(path.startsWith('/deployments?'))return f.rows;if(path==='/deployments/12/statuses?per_page=1')return f.status;throw Error('unexpected '+path)});assert.equal(calls.length,3);return receipt;}
const receipt=await go(good);assert.deepEqual(receipt,{sourceSha:source,workerVersion:worker,ledgerId:'12',deployRun:'11',deployAttempt:'1',verifiedAt:'2026-12-27T18:28:46.705Z',ordinaryCompleted:true});
const running=structuredClone(good);running.run.status='in_progress';running.run.conclusion=null;assert.equal((await go(running)).ordinaryCompleted,false);
const string=structuredClone(good);string.rows[0].payload=JSON.stringify(string.rows[0].payload);assert.deepEqual(await go(string),receipt);
const mutations=[x=>x.commit.sha='b'.repeat(40),x=>x.commit.statuses[1].state='pending',x=>x.commit.statuses[1].target_url='https://evil.example/actions/runs/11',x=>x.commit.statuses[1].target_url+='?attempt=2',x=>x.run.head_sha='b'.repeat(40),x=>x.run.head_branch='draft',x=>x.run.head_repository.full_name='fork/repo',x=>x.run.name='Other',x=>x.run.event='pull_request',x=>x.run.conclusion='failure',x=>x.run.run_attempt=2,x=>x.rows=[],x=>x.rows.push(x.rows[0]),x=>x.rows[0].sha='b'.repeat(40),x=>x.rows[0].ref='main',x=>x.rows[0].environment='other',x=>x.rows[0].task='other',x=>x.rows[0].payload.commit_sha='b'.repeat(40),x=>x.rows[0].payload.worker_version='bad',x=>x.rows[0].payload.verified_at='bad',x=>x.rows[0].payload='bad',x=>x.status[0].state='failure',x=>x.status[0].environment_url='https://evil.example/',x=>x.status[0].description='Other',x=>x.status=[]];
for(const mutate of mutations){const f=structuredClone(good);mutate(f);await assert.rejects(()=>go(f));}
assert.equal(requireFishingDocument(worker,{'x-texasdefined-worker-version':worker}),worker);
assert.throws(()=>requireFishingDocument(worker,{}));assert.throws(()=>requireFishingDocument(worker,{'x-texasdefined-worker-version':'other'}));assert.throws(()=>requireFishingDocument('bad',{}));console.log('source/run/ledger fixture positives3, negatives'+mutations.length+'; document header 1 positive/3 negatives');

});

test('observed opening and closing documents preserve actual apex navigation evidence without requests',()=>{
 const ww='93b6f68e-c0eb-4a8e-8fe1-38a74ae1fc81',origin='https://texasdefined.com',receipt={workerVersion:ww},ok={origin,path:'/fishing/lakes',status:200,worker:ww,query:''};
 const first={...ok},last={...ok,path:'/fishing/compare'};const verified=verifyFishingDocuments([first,last],origin,receipt,['/fishing/lakes']);assert.deepEqual(verified.openingObservedDocument,first);assert.deepEqual(verified.closingObservedDocument,last);
 for(const rows of [[],[{...ok,worker:null}],[{...ok,worker:'other'}],[{...ok,status:503}],[{...ok,origin:'https://wrong.example'}],[{...ok,path:'/other'}],[ok,{...last,status:302}],[{...ok,status:302,worker:"other"},last],[{...ok,path:"/other"},ok]])assert.throws(()=>verifyFishingDocuments(rows,origin,receipt,['/fishing/lakes']));
 const full={requestedSourceSha:'a'.repeat(40),sourceSha:'a'.repeat(40),acceptanceMainSha:'b'.repeat(40),workerVersion:ww,ledgerId:'12',deployRun:'11',deployAttempt:'1',verifiedAt:'2026-12-27T18:28:46.705Z',ordinaryCompleted:true};
 assert.deepEqual(parseFishingReceipt({FISHING_WORKER_RECEIPT:JSON.stringify(full),GITHUB_SHA:full.requestedSourceSha}),full);
 assert.throws(()=>parseFishingReceipt({FISHING_WORKER_RECEIPT:JSON.stringify(full),GITHUB_SHA:'c'.repeat(40)}));assert.throws(()=>parseFishingReceipt({}));
});

test('event observation records only actual main-frame documents and rejects an unreadable observation',()=>{
 const frame={},subframe={};let listen;const page={mainFrame:()=>frame,on:(event,fn)=>{assert.equal(event,'response');listen=fn;}};
 const origin='https://texasdefined.com',ww='93b6f68e-c0eb-4a8e-8fe1-38a74ae1fc81',r={workerVersion:ww};const docs=observeFishingDocuments(page,origin,r);
 const response=(path,type='document',f=frame)=>({request:()=>({resourceType:()=>type,frame:()=>f}),url:()=>origin+path,status:()=>200,headers:()=>({'x-texasdefined-worker-version':ww})});
 listen(response('/fishing/lakes'));listen(response('/asset.js','script'));listen(response('/iframe','document',subframe));listen(response('/fishing/compare?a=1'));
 assert.equal(docs.length,2);assert.equal(verifyFishingDocuments(docs,origin,r,['/fishing/lakes']).closingObservedDocument.query,'?a=1');
 listen({request:()=>({resourceType:()=> 'document',frame:()=>{throw Error('unreadable frame')}})});
 assert.throws(()=>verifyFishingDocuments(docs,origin,r,['/fishing/lakes']));
});

test('post-signing scope exactly preserves prior path-owned fishing coverage, including inherited changes',()=>{
 const base='a'.repeat(40),head='b'.repeat(40);
 const decide=changedFiles=>fishingPostsignScope({baseline:base,head,changedFiles},head);
 const actual=[[".github/workflows/deploy-production.yml","scripts/ci/production-change-scope.mjs","scripts/ci/update-scan-policy.test.mjs","scripts/ci/verify-five-authority-responsive.mjs"],[".github/workflows/deploy-production.yml","scripts/ci/production-change-scope.mjs","scripts/ci/reader-seo-release-scope.mjs","scripts/ci/update-scan-policy.test.mjs","scripts/ci/verify-reader-seo-production.mjs"],["ops/editorial/event-ticketing-verification-ledger.json","ops/editorial/ticketmaster-authority-candidates.json","src/data/generated/ticketmaster-events.json"]];
 assert.deepEqual(decide(actual[0]),{lakes:true,access:false},'actual #8550 change plan');
 assert.deepEqual(decide(actual[1]),{lakes:true,access:false},'actual #8552 change plan');
 assert.deepEqual(decide(actual[2]),{lakes:false,access:false},'actual unrelated Ticketmaster change plan');
 assert.deepEqual(decide([...new Set([...actual[0],...actual[2]])]),{lakes:true,access:false},'inherited production scope');
 for(const [kind,paths] of Object.entries(FISHING_SCOPE))for(const path of paths) {
  assert.equal(decide([path])[kind],true,path);
  const other=kind==='lakes'?'access':'lakes';
  assert.equal(decide([path])[other],FISHING_SCOPE[other].includes(path),path);
 }
 assert.deepEqual(decide([]),{lakes:false,access:false});
 assert.deepEqual(decide(['src/routes/fishing.lakes.tsx.bak','scripts/ci/fishing-worker-witness.mjs.old']),{lakes:false,access:false});
 for(const plan of [null,{head},{head,baseline:'bad',changedFiles:[]},{head:'c'.repeat(40),baseline:base,changedFiles:[]},{head,baseline:base,changedFiles:['src/a','src/a']},{head,baseline:base,changedFiles:['../escape']},{head,baseline:base,changedFiles:[null]},{head,baseline:base,changedFiles:['/src/a']}])assert.throws(()=>fishingPostsignScope(plan,head));
 assert.deepEqual(fishingPostsignScope({baseline:null,head,changedFiles:[...new Set([...FISHING_SCOPE.lakes,...FISHING_SCOPE.access])]},head),{lakes:true,access:true});
});

test('actual reusable ordinary waiter accepts only exact successful current caller without polling',()=>{
 const waiterUrl=new URL("./wait-for-fishing-access-protected-production.mjs",import.meta.url).href;
 const cases=[['good',0,/Exact signed ordinary fishing caller accepted/],['queued',0,/Exact signed ordinary fishing caller accepted/],['waiting',0,/Exact signed ordinary fishing caller accepted/],['pending-run',0,/Exact signed ordinary fishing caller accepted/],['requested',0,/Exact signed ordinary fishing caller accepted/],['unknown-lifecycle',1,/Ineligible ordinary lifecycle/],['failed-parent',1,/Ineligible ordinary lifecycle/],['wrong-job',1,/Exactly one ordinary deployment job required/],['duplicate-job',1,/Exactly one ordinary deployment job required/],['partial-jobs',1,/Incomplete ordinary attempt job evidence/],['wrong-job-source',1,/AssertionError/],['wrong-job-run',1,/AssertionError/],['wrong-job-attempt',1,/AssertionError/],['failed-job',1,/AssertionError/],['pending-job',1,/AssertionError/],['bad-step',1,/AssertionError/],['missing-step',1,/Missing exact protected deployment step/],['job-before-ledger',1,/newer than its completed deployment job/],['superseded',1,/Main superseded/],['drift',1,/Main changed during/],['pending',1,/no successful protected/],['failed',1,/no successful protected/],['cancelled',1,/AssertionError/],['wrong-run',1,/caller does not match/],['wrong-attempt',1,/caller does not match/],['wrong-source',1,/Invalid reusable ordinary/],['wrong-ref',1,/Invalid reusable ordinary/],['wrong-event',1,/Invalid reusable ordinary/],['missing-run',1,/Invalid reusable ordinary/],['missing-source',1,/Missing exact reusable ordinary/],['wrong-repo',1,/Invalid reusable ordinary/]];
 for(const [mode,code,marker] of cases){
  const child=spawnSync(process.execPath,['--input-type=module','--eval',mockOrdinaryCall(waiterUrl,mode)],{encoding:'utf8',timeout:10000});
  assert.equal(child.status,code,mode+' '+child.stderr);
  assert.match(child.stdout+child.stderr,marker,mode);
  if(['good','queued','waiting','pending-run','requested'].includes(mode)){assert.match(child.stdout,/CALL_RECEIPT reads=7/);assert.doesNotMatch(child.stdout,/attempts|144\//);}
  else assert.doesNotMatch(child.stdout,/CALL_RECEIPT/);
 }
});
function mockOrdinaryCall(waiterUrl,mode){
 return `
 const mode=${JSON.stringify(mode)},source='a'.repeat(40),other='b'.repeat(40),worker='93b6f68e-c0eb-4a8e-8fe1-38a74ae1fc81',env='texasdefined-verified-worker';
 Object.assign(process.env,{FISHING_PROTECTED_CALL_SHA:mode==='wrong-source'?other:mode==='missing-source'?'':source,PRODUCTION_COMMIT_SHA:source,GITHUB_SHA:source,GITHUB_REF:mode==='wrong-ref'?'refs/heads/draft':'refs/heads/main',GITHUB_EVENT_NAME:mode==='wrong-event'?'pull_request':'push',GITHUB_RUN_ID:mode==='wrong-run'?'13':mode==='missing-run'?'':'11',GITHUB_RUN_ATTEMPT:mode==='wrong-attempt'?'3':'1',GITHUB_REPOSITORY:mode==='wrong-repo'?'fixture/repo':'keeptxred/TexasDefined',GH_TOKEN:'fixture-only',GITHUB_ENV:'fixture-env'});
 const fs=(await import('node:fs')).default;const {syncBuiltinESMExports}=await import('node:module');let reads=0,branches=0;
 fs.appendFileSync=(path,text)=>{if(path!=='fixture-env')throw Error('wrong env');const r=JSON.parse(text.slice('FISHING_WORKER_RECEIPT='.length));if(r.requestedSourceSha!==source||r.acceptanceMainSha!==source||r.sourceSha!==source||r.workerVersion!==worker||r.ledgerId!=='12'||r.protectedDeployJobId!=='14'||r.ordinaryCompleted!==false)throw Error('wrong receipt');console.log('CALL_RECEIPT reads='+reads);};syncBuiltinESMExports();
 globalThis.setTimeout=()=>{throw Error('a reusable caller must never poll');};
 globalThis.fetch=async url=>{reads++;const path=new URL(url).pathname.replace('/repos/keeptxred/TexasDefined','');let p;
 if(path==='/branches/main'){branches++;p={commit:{sha:mode==='superseded'||mode==='drift'&&branches===2?other:source}};}
 else if(path==='/commits/'+source+'/status')p={sha:source,statuses:[{context:'texasdefined-production',state:mode==='pending'?'pending':mode==='failed'?'failure':'success',target_url:'https://github.com/keeptxred/TexasDefined/actions/runs/11'}]};
 else if(path==='/actions/runs/11')p={id:11,head_sha:source,head_branch:'main',head_repository:{full_name:'keeptxred/TexasDefined'},name:'Deploy TexasDefined production',event:'push',status:mode==='cancelled'||mode==='failed-parent'?'completed':mode==='pending-run'?'pending':['queued','waiting','requested'].includes(mode)?mode:mode==='unknown-lifecycle'?'not-a-real-state':'in_progress',conclusion:mode==='cancelled'?'cancelled':mode==='failed-parent'?'failure':null,run_attempt:1};
 else if(path==='/actions/runs/11/attempts/1/jobs'){
 const j={id:14,run_id:mode==='wrong-job-run'?13:11,run_attempt:mode==='wrong-job-attempt'?2:1,head_sha:mode==='wrong-job-source'?other:source,name:mode==='wrong-job'?'other':'deploy',status:mode==='pending-job'?'in_progress':'completed',conclusion:mode==='failed-job'?'failure':'success',completed_at:mode==='job-before-ledger'?'2026-12-27T18:00:00Z':'2026-12-27T18:28:48.000Z',steps:[{name:'Record verified Worker recovery target',status:'completed',conclusion:mode==='bad-step'?'failure':'success'},...(mode==='missing-step'?[]:[{name:'Publish final production status',status:'completed',conclusion:'success'}])]};
 const jobs=mode==='duplicate-job'?[j,j]:[j];p={total_count:mode==='partial-jobs'?2:jobs.length,jobs};}

 else if(path==='/deployments')p=[{id:12,sha:source,ref:source,task:'verified-worker-ledger',environment:env,payload:{commit_sha:source,worker_version:worker,source_run_id:'11',source_run_attempt:'1',verified_at:'2026-12-27T18:28:46.705Z'}}];
 else if(path==='/deployments/12/statuses')p=[{state:'success',environment:env,environment_url:'https://texasdefined-site.freddy-coppola.workers.dev',description:'Complete TexasDefined production verification passed'}];
 else throw Error('Unexpected caller request '+path);
 return {ok:true,json:async()=>p};};
 await import(${JSON.stringify(waiterUrl)});
 `;
}


// Exact Script2 browser helper contracts, no extra network or browser invocation.
test("fishing Script2 measurements and indexability reject missing or noindex documents",async()=>{
 const {readFileSync}=await import("node:fs");const source=readFileSync(new URL("./verify-fishing-access-browser.mjs",import.meta.url),"utf8");
 const start=source.indexOf("async function inspectA11y("),end=source.indexOf("const origin =",start);assert.ok(start>=0&&end>start);
 const {measureFishingDocument,assertIndexableDocument,inspectA11y}=new Function("assert","axePath",source.slice(start,end)+"\nreturn {measureFishingDocument,assertIndexableDocument,inspectA11y}")(assert,"/fixture/axe.js");
 let added=0;const good={html:"<html>fishing</html>",headers:()=>({})};const response={body:async()=>Buffer.from(good.html),headers:good.headers};
 const nav={transferSize:123,encodedBodySize:100,decodedBodySize:good.html.length,domContentLoaded:12,load:20};
 const make=(robots="",canonical="https://texasdefined.com/fishing",timing=nav)=>({evaluate:async()=>timing,locator:sel=>sel.includes("canonical")?{getAttribute:async()=>canonical}:{evaluateAll:async()=>robots},addScriptTag:async({path})=>{assert.equal(path,"/fixture/axe.js");added++}});
 const page=make();const measurement=await measureFishingDocument(page,response);assert.equal(measurement.htmlBytes,Buffer.byteLength(good.html));assert.deepEqual(measurement.navigationSizes,nav);assert.equal(measurement.html,good.html);
 await assert.rejects(()=>measureFishingDocument(page,{body:async()=>Buffer.alloc(0)}));await assert.rejects(()=>measureFishingDocument(make("","https://texasdefined.com/fishing",null),response));
 await assertIndexableDocument(page,response,"https://texasdefined.com/fishing");
 await assert.rejects(()=>assertIndexableDocument(make("noindex, follow"),response,"https://texasdefined.com/fishing"));
 await assert.rejects(()=>assertIndexableDocument(page,{headers:()=>({"x-robots-tag":"Googlebot: noindex"})},"https://texasdefined.com/fishing"));
 await assert.rejects(()=>assertIndexableDocument(make("","https://wrong.example/fishing"),response,"https://texasdefined.com/fishing"));
 const mockAxe=make();mockAxe.evaluate=async()=>({violations:[],incomplete:[{id:"contrast",count:1}]});const result=await inspectA11y(mockAxe);assert.equal(added,1);assert.deepEqual(result,{violations:[],incomplete:[{id:"contrast",count:1}]});
 const head="a".repeat(40);for(const path of ["src/data/fishing/access-directory-data.server.ts","src/routes/fishing.access.tsx","src/routes/fishing.tsx","src/components/fishing/FishingHub.tsx"]){assert.deepEqual(fishingPostsignScope({baseline:null,head,changedFiles:[path]},head),{lakes:false,access:true});assert.deepEqual(fishingPostsignScope({baseline:null,head,changedFiles:[path+".bak"]},head),{lakes:false,access:false});}
});

test("fishing hub canonical target accepts relative or absolute equivalent anchors, rejects aliases, markup and external targets",async()=>{
 const {readFileSync}=await import("node:fs");
 const source=readFileSync(new URL("./verify-fishing-access-browser.mjs",import.meta.url),"utf8");
 const start=source.indexOf("  function hubCanonicalTarget("),end=source.indexOf("\n  const read=",start);
 assert.ok(start>=0&&end>start);
 const matches=new Function(source.slice(start,end)+"\nreturn hubCanonicalTarget;")();
 const root="https://texasdefined.com/fishing",path="/fishing/access";
 for(const raw of [path,"https://texasdefined.com/fishing/access","./fishing/access"])assert.equal(matches(raw,root,path,root),true);
 for(const raw of [path+"/",path+"?kind=pier",path+"#map","https://other.example"+path,"http://texasdefined.com"+path,"javascript:alert(1)","<a href='"+path+"'>"])assert.equal(matches(raw,root,path,root),false);
 assert.equal(matches(path,"https://other.example/fishing",path,root),false);
 const hub=readFileSync(new URL("../../src/components/fishing/FishingHub.tsx",import.meta.url),"utf8");
 assert.ok(hub.includes('<a href="/fishing/access" data-fishing-access-hub-entry="primary"'));
 assert.ok(hub.includes('<Resource href="/fishing/access" title="Fishing access"'));
 assert.ok(source.includes('assert.ok(links.mounted.primary>0&&links.original.primary>0'));
 assert.ok(source.includes('assert.ok(links.mounted.counts[path]>0'));
 assert.ok(source.includes('assert.ok(links.original.counts[path]>0'));
 assert.ok(source.includes('hubAttempts.push('));
 // Execute the actual witness against controlled old/new mounted and original
 // DOM fixtures. Browser DOMParser/real hydration remain mandatory in CI.
 const anchor=(href,text,primary=false)=>({getAttribute:key=>key==="href"?href:key==="data-fishing-access-hub-entry"&&primary?"primary":null,textContent:text});
 const doc=(anchors)=>({querySelectorAll:selector=>selector==="a[href]"?anchors:[],querySelector:()=>null,documentElement:{dataset:{tdRootHydrated:"1"}},baseURI:root});
 const old=[anchor("https://other.example/fishing/access","Wrong"),anchor("/fishing/access?kind=pier","Filtered")];
 const fresh=[anchor("https://texasdefined.com/fishing/access","Find fishing access",true)];
 const sourceStart=source.indexOf("function hubLinkWitness("),sourceEnd=source.indexOf("const origin =",sourceStart);
 const fixtureWitness=(raw,mount)=>new Function("DOMParser","document",source.slice(sourceStart,sourceEnd)+"\nreturn hubLinkWitness;")(class{parseFromString(){return doc(raw);}},doc(mount))({html:"fixture",expected:[path],canonical:root});
 assert.deepEqual(fixtureWitness(old,fresh).original.counts,{[path]:0});
 assert.deepEqual(fixtureWitness(fresh,old).mounted.counts,{[path]:0});
 const good=fixtureWitness(fresh,fresh);
 assert.equal(good.original.counts[path],1);assert.equal(good.mounted.counts[path],1);assert.equal(good.original.primary,1);assert.equal(good.mounted.primary,1);
});

test("fishing hub uses the router-owned preload before hydration and keeps descendant Outlet isolation",async()=>{
 const {readFileSync}=await import("node:fs");
 const read=path=>readFileSync(new URL("../../"+path,import.meta.url),"utf8");
 const route=read("src/routes/fishing.tsx"),helper=read("src/lib/fishing-hub-route-module.tsx"),hub=read("src/components/fishing/FishingHub.tsx"),leaf=read("src/lib/leaf-only-parent-routes.tsx");
 assert.ok(route.includes('import { FishingHubRouteComponent } from "@/lib/fishing-hub-route-module"'));
 assert.ok(route.includes('component: FishingHubRouteComponent'));
 assert.ok(helper.includes('const loadFishingHubModule = () => fishingHubPromise ??= import("@/components/fishing/FishingHub")'));
 assert.ok(helper.includes("export const FishingHubRouteComponent = Object.assign(FishingHubPreloadedPage, { preload: preloadFishingHubRoute })"));
 assert.ok(!route.includes('import { lazy, Suspense }')&&!route.includes('<Suspense'));
 assert.ok(route.includes('pendingComponent: () => <div')&&route.includes('role="status">Loading Texas fishing guide…</div>'));
 assert.ok(route.indexOf('if (location.pathname !== "/fishing" && location.pathname !== "/fishing/") return { nested: true as const };')<route.indexOf('const { fishSpeciesQuery'));
 assert.ok(route.includes('head: ({ loaderData })')&&route.includes('if (loaderData && "nested" in loaderData) return { meta: [] };'));
 assert.ok(hub.includes('const hubRoute = getRouteApi("/fishing");'));
 assert.ok(hub.includes('if ("nested" in data) return <Outlet />;'));
 assert.ok(hub.includes('<FishingHub lakes={lakes} species={species} lakeSpecies={lakeSpecies} resourceAvailability={resourceAvailability} />'));
 let hubData={nested:true};const hubStart=hub.indexOf("export function FishingHubRoutePage()"),hubEnd=hub.indexOf("interface FishingHubProps",hubStart);
 assert.ok(hubStart>=0&&hubEnd>hubStart);
 const hubCode=hub.slice(hubStart,hubEnd).replace("export function","function").replace("<Outlet />","Outlet()")
   .replace("<FishingHub lakes={lakes} species={species} lakeSpecies={lakeSpecies} resourceAvailability={resourceAvailability} />","FishingHub({lakes,species,lakeSpecies,resourceAvailability})");
 const page=new Function("hubRoute","Outlet","FishingHub",hubCode+"\nreturn FishingHubRoutePage;")({useLoaderData:()=>hubData},()=>({kind:"outlet"}),data=>({kind:"hub",data}));
 assert.deepEqual(page(),{kind:"outlet"});
 hubData={lakes:[1],species:[2],lakeSpecies:[3],resourceAvailability:{access:true}};
 assert.deepEqual(page(),{kind:"hub",data:hubData});
 // Exercise the exact source's dynamic module cache rather than only testing
 // the wrapper's stale preload marker. Resolve the real module late and
 // require the router await to remain pending until that actual import.
 const {stripTypeScriptTypes}=await import("node:module");
 const moduleStart=helper.indexOf("type FishingHubModule ="),moduleEnd=helper.length;
 const moduleCode=stripTypeScriptTypes(helper.slice(moduleStart,moduleEnd),{mode:"strip"}).replace("export async function","async function").replace("export const FishingHubRouteComponent","const FishingHubRouteComponent").replace('import("@/components/fishing/FishingHub")',"loadModule()");
 const build=new Function("loadModule","createElement","lazyRouteComponent",moduleCode+"\nreturn {preloadFishingHubRoute,FishingHubRouteComponent};");
 let loadCalls=0,resolveModule,fallbackCalls=0;
 const delayed=new Promise(resolve=>{resolveModule=resolve});
 const mockLazy=()=>Object.assign(()=>({kind:"fallback"}),{preload:async()=>{fallbackCalls++}});
 const live=()=>({kind:"loaded"});
 const actual=build(()=>{loadCalls++;return delayed},c=>c(),mockLazy);
 let actualSettled=false;const p1=actual.preloadFishingHubRoute().then(()=>{actualSettled=true});
 const p2=actual.FishingHubRouteComponent.preload();
 await Promise.resolve();assert.equal(loadCalls,1);assert.equal(actualSettled,false);
 assert.deepEqual(actual.FishingHubRouteComponent(),{kind:"fallback"});
 resolveModule({FishingHubRoutePage:live});await Promise.all([p1,p2]);
 assert.equal(actualSettled,true);assert.equal(loadCalls,1);assert.equal(fallbackCalls,0);
 assert.deepEqual(actual.FishingHubRouteComponent(),{kind:"loaded"});
 await actual.preloadFishingHubRoute();assert.equal(loadCalls,1);
 const failed=build(()=>Promise.reject(Error("module unavailable")),c=>c(),mockLazy);
 await failed.preloadFishingHubRoute();assert.equal(fallbackCalls,1);
 assert.deepEqual(failed.FishingHubRouteComponent(),{kind:"fallback"});
 const start=leaf.indexOf("function makeLeafOnlyParent("),end=leaf.indexOf("const LEAF_ONLY_PARENT_ROUTES",start);
 assert.ok(start>=0&&end>start);
 const code=leaf.slice(start,end).replace("route: any","route")
   .replace(" as PreloadableRouteComponent | undefined","").replace(" as ((context: any) => unknown) | undefined","").replace("(context: any)","(context)")
   .replaceAll("<Outlet />","createElement(Outlet)");
 let childMatches=[],preloads=0,release,releaseOuter;
 const pending=new Promise(resolve=>{release=resolve;});
 const actualHubPreload=()=>{preloads++;return pending;};
 const outerPending=new Promise(resolve=>{releaseOuter=resolve;});
 const original=()=>({kind:"hub"});
 original.preload=()=>{preloads++;return outerPending;};
 const make=()=>({options:{component:original,head:()=>({title:"hub"})},update(options){Object.assign(this.options,options);}});
 const fishing=make(),access=make(),other=make(),patched=new WeakSet();
 const outlet=()=>({kind:"outlet"}),createElement=component=>component();
 const patch=new Function("patchedRoutes","fishingRoute","fishingAccessRoute","preloadFishingHubRoute","Outlet","useChildMatches","createElement",code+"\nreturn makeLeafOnlyParent;")(patched,fishing,access,actualHubPreload,outlet,()=>childMatches,createElement);
 patch(fishing);patch(access);patch(other);patch(fishing);
 assert.notEqual(fishing.options.component.preload,actualHubPreload);
 assert.equal(access.options.component.preload,original.preload);
 assert.equal(other.options.component.preload,undefined);
 let settled=false;const awaiting=fishing.options.component.preload().then(()=>{settled=true;});
 await Promise.resolve();assert.equal(settled,false);assert.equal(preloads,2);
 release();await Promise.resolve();await Promise.resolve();assert.equal(settled,false);
 releaseOuter();await awaiting;assert.equal(settled,true);
 assert.deepEqual(fishing.options.component(),{kind:"hub"});
 assert.deepEqual(fishing.options.head({match:{id:"hub"},matches:[{id:"hub"}]}),{title:"hub"});
 childMatches=[{id:"child"}];
 assert.deepEqual(fishing.options.component(),{kind:"outlet"});
 assert.deepEqual(fishing.options.head({match:{id:"hub"},matches:[{id:"hub"},{id:"child"}]}),{});
});

test("hub accepts only observed hydrated content and never forgets transient post-root link loss",async()=>{
 const {readFileSync}=await import("node:fs");
 const source=readFileSync(new URL("./verify-fishing-access-browser.mjs",import.meta.url),"utf8");
 const start=source.indexOf("function installHubHydrationWitness("),end=source.indexOf("const origin =",start);
 assert.ok(start>=0&&end>start);
 const expected=["/fishing/access","/fishing/lakes","/fishing/plan","/fishing/regulations","/corrections-policy"],canonical="https://texasdefined.com/fishing";
 const fixture=()=>{
  const state={root:false,heading:"Fishing in Texas",pending:null,paths:[...expected],primary:true};
  let listener,callback,disconnected=false,removed=false;
  const document={get documentElement(){return {dataset:{tdRootHydrated:state.root?"1":undefined}};},baseURI:canonical,
    getElementById:()=>({querySelector:sel=>{const text=sel==="h1"?state.heading:state.pending;return text===null?null:{textContent:text}}}),
    querySelectorAll:()=>state.paths.map(path=>({getAttribute:key=>key==="href"?path:key==="data-fishing-access-hub-entry"&&path==="/fishing/access"&&state.primary?"primary":null}))};
  const window={addEventListener:(name,f)=>{assert.equal(name,"texasdefined:root-hydrated");listener=f;},removeEventListener:(name,f)=>{assert.equal(f,listener);removed=true}};
  class Observer{constructor(f){callback=f}observe(){}disconnect(){disconnected=true}}
  const install=new Function("document","window","MutationObserver","performance",source.slice(start,end)+"\nreturn installHubHydrationWitness;")(document,window,Observer,{now:()=>1});
  install({expected,canonical});
  return {state,mutate:()=>callback(),hydrate:()=>{state.root=true;listener()},finish:()=>{const r=window.__tdFishingHubHydrationWitness.finish();assert.ok(disconnected&&removed);return r}};
 };
 const good=fixture();good.state.heading=null;good.state.paths=[];good.mutate();
 good.state.heading="Fishing in Texas";good.state.paths=[...expected];good.hydrate();
 let report=good.finish();assert.equal(report.rootSeen,true);assert.ok(report.afterRootSamples>0);assert.equal(report.lossCount,0);
 const lost=fixture();lost.hydrate();lost.state.heading=null;lost.state.pending="Loading Texas fishing guide…";lost.state.paths=[];lost.mutate();
 lost.state.heading="Fishing in Texas";lost.state.pending=null;lost.state.paths=[...expected];lost.mutate();
 report=lost.finish();assert.equal(report.lossCount,1);
 const alias=fixture();alias.hydrate();alias.state.paths=expected.map(p=>p==="/fishing/access"?p+"?kind=pier":p);alias.mutate();assert.equal(alias.finish().lossCount,1);
 const noPrimary=fixture();noPrimary.hydrate();noPrimary.state.primary=false;noPrimary.mutate();assert.equal(noPrimary.finish().lossCount,1);
 const notHydrated=fixture();report=notHydrated.finish();assert.equal(report.rootSeen,false);assert.equal(report.afterRootSamples,0);
 assert.ok(source.includes('await page.addInitScript(installHubHydrationWitness'));
 assert.ok(source.includes('assert.equal(links.rootHydrated,"1"'));
 assert.ok(source.includes('assert.equal(attempt.hydrationTrace.lossCount,0'));
});

test("unfinished fishing Chrome obligations survive unrelated signed descendants without weakening receipt",async()=>{
 const head="2".repeat(40),baseline="1".repeat(40),id=123,attempt=1,repo="keeptxred/TexasDefined";
 const plan={baseline,head,changedFiles:["src/data/hunting/deer-season-dates.json"]};
 const run={id,run_attempt:attempt,head_sha:baseline,head_branch:"main",head_repository:{full_name:repo},name:"Deploy TexasDefined production",event:"workflow_dispatch",status:"completed",conclusion:"failure"};
 const step=name=>({name,status:"completed",conclusion:"success"});
 const meta={head_sha:baseline,run_id:id,run_attempt:attempt,status:"completed"};
 const deploy={...meta,name:"deploy",conclusion:"success",steps:[step("Record verified Worker recovery target"),step("Publish final production status")]};
 const access={...meta,name:"Verify changed fishing access after signed production / browser",conclusion:"success",steps:[step("Inspect ordinary access page in desktop/mobile real Chrome")]};
 const lake={...meta,name:"Verify changed fishing lakes after signed production / Live desktop and mobile fishing lakes directory acceptance",conclusion:"success",steps:[step("Check real visitor filters, sorting, comparison, safety notices and SEO metadata")]};
 const pack=(...jobs)=>({total_count:jobs.length,jobs});
 const local={lakes:false,access:false};
 assert.deepEqual(fishingPostsignScope(plan,head),local);
 assert.deepEqual(carryFishingPostsignScope(local,baseline,run,pack(deploy,{...access,conclusion:"failure"},{...lake,conclusion:"failure"})),{lakes:true,access:true});
 assert.deepEqual(carryFishingPostsignScope(local,baseline,run,pack(deploy,access,lake)),local);
 assert.deepEqual(carryFishingPostsignScope(local,baseline,run,pack(deploy,access,{...lake,status:"queued",conclusion:null})),{lakes:true,access:false});
 assert.deepEqual(carryFishingPostsignScope(local,baseline,run,pack(deploy,{...access,conclusion:"skipped"},{...lake,conclusion:"skipped"})),local);
 const parentAccess={...access,name:"Verify changed fishing access after signed production",conclusion:"skipped",steps:[]};
 const parentLake={...lake,name:"Verify changed fishing lakes after signed production",conclusion:"skipped",steps:[]};
 assert.deepEqual(carryFishingPostsignScope(local,baseline,{...run,conclusion:"success"},pack(deploy,parentAccess,parentLake)),local);
 assert.deepEqual(carryFishingPostsignScope(local,baseline,{...run,conclusion:"success"},pack(deploy,parentAccess,lake)),local);
 assert.deepEqual(carryFishingPostsignScope(local,baseline,run,pack(deploy,{...parentAccess,conclusion:"success"},lake)),{lakes:false,access:true});
 assert.deepEqual(carryFishingPostsignScope(local,baseline,{...run,conclusion:"cancelled"},pack(deploy,parentAccess,parentLake)),{lakes:true,access:true});
 assert.throws(()=>carryFishingPostsignScope(local,baseline,run,pack(deploy,parentAccess,access,lake)));
 assert.deepEqual(carryFishingPostsignScope(local,baseline,run,pack(deploy,{...access,steps:[]},lake)),{lakes:false,access:true});
 assert.deepEqual(carryFishingPostsignScope(local,baseline,{...run,status:"completed",conclusion:"cancelled"},pack(deploy,{...access,conclusion:"skipped"},lake)),{lakes:false,access:true});
 assert.deepEqual(carryFishingPostsignScope(local,baseline,{...run,status:"in_progress",conclusion:null},pack(deploy)),{lakes:true,access:true});
 assert.throws(()=>carryFishingPostsignScope(local,baseline,run,pack(deploy,{...access,head_sha:head},lake)));
 assert.throws(()=>carryFishingPostsignScope(local,baseline,run,pack({...deploy,conclusion:"failure"},access,lake)));
 assert.throws(()=>carryFishingPostsignScope(local,baseline,run,{total_count:4,jobs:[deploy,access,lake]}));
 let requested=[];
 const request=async path=>{requested.push(path);
  if(path==="/commits/"+baseline+"/status")return {sha:baseline,statuses:[{context:"texasdefined-production",state:"success",target_url:"https://github.com/"+repo+"/actions/runs/"+id}]};
  if(path==="/actions/runs/"+id)return run;
  if(path==="/actions/runs/"+id+"/attempts/"+attempt+"/jobs?per_page=100")return pack(deploy,{...access,conclusion:"failure"},lake);
  throw Error("unexpected API path");
 };
 assert.deepEqual(await resolveFishingPostsignScope(plan,head,request),{lakes:false,access:true});assert.equal(requested.length,3);
 requested=[];assert.deepEqual(await resolveFishingPostsignScope({...plan,changedFiles:["scripts/ci/fishing-postsign-scope.mjs"]},head,request),{lakes:true,access:true});assert.equal(requested.length,0);
 assert.deepEqual(await resolveFishingPostsignScope(plan,head,async()=>{throw Error("transport failure")}),{lakes:true,access:true});
 assert.deepEqual(await resolveFishingPostsignScope({...plan,baseline:head},head,request),{lakes:true,access:true});
 assert.deepEqual(await resolveFishingPostsignScope(plan,head,async()=>({sha:baseline,statuses:[{context:"texasdefined-production",state:"pending"}]})),{lakes:true,access:true});
});


test("fishing exact metadata accepts object graphs and top-level arrays but rejects invalid SSR or mounted evidence",async()=>{
 const {readFileSync}=await import("node:fs");
 const source=readFileSync(new URL("./verify-fishing-access-browser.mjs",import.meta.url),"utf8");
 const start=source.indexOf("function fishingMetadataWitness("),end=source.indexOf("// Observe the existing root hydration marker",start);
 assert.ok(start>=0&&end>start);
 const canonical="https://texasdefined.com/fishing/access",reciprocal="https://texasdefined.com/fishing",prefix=canonical+"/";
 const title="Texas Fishing Access",description="Find a source-backed fishing access location.",h1="Texas Fishing Access";
 const expected={canonical,title,description,h1,minItems:1,exactItems:1,breadcrumbCount:2};
 const collection={"@type":"CollectionPage",url:canonical,description};
 const items={"@type":"ItemList",itemListElement:[{position:1,name:"Park",url:prefix+"park"}]};
 const crumbs={"@type":"BreadcrumbList",itemListElement:[{position:1,name:"Fishing",item:reciprocal},{position:2,name:"Access",item:canonical}]};
 const validArray=[collection,items,crumbs],validGraph={"@context":"https://schema.org","@graph":validArray};
 const el=(attrs={},content="")=>({getAttribute:n=>attrs[n]??null,textContent:content});
 function doc(o={}){
  const head={querySelectorAll:s=>{
   if(s==="title")return (o.titles??[title]).map(t=>el({},t));
   if(s.includes('meta[name="description"]'))return (o.descriptions??[description]).map(content=>el({content}));
   if(s.includes('link[rel="canonical"]'))return (o.canonicals??[canonical]).map(href=>el({href}));
   if(s.includes('meta[name="robots"]'))return (o.robots??[{name:"robots",content:"index, follow"},{name:"googlebot",content:"index, follow"}]).map(a=>el(a));
   return [];
  }};
  const main={querySelectorAll:s=>s==="h1"?(o.h1s??[h1]).map(t=>el({},t)):s==="article h2 a[href]"?(o.visibleItems??[{url:prefix+"park",name:"Park"}]).map(x=>el({href:x.url},x.name)):(o.links??[reciprocal]).map(href=>el({href}))};
  return {querySelector:s=>s==="head"?head:main,querySelectorAll:s=>s.includes("application/ld+json")?[el({},o.raw??JSON.stringify(o.schema??validArray))]:[]};
 }
 const witness=(original,mounted)=>new Function("DOMParser","document","URL","assert",source.slice(start,end)+"\nreturn {fishingMetadataWitness,assertFishingMetadataEvidence};")(
   class{parseFromString(){return doc(original);}},doc(mounted),URL,assert);
 const run=(original,mounted)=>{const f=witness(original,mounted);return f.assertFishingMetadataEvidence(f.fishingMetadataWitness({html:"fixture",canonical,reciprocal,itemPrefix:prefix,itemSelector:"article h2 a[href]"}),expected);};
 run({schema:validArray},{schema:validGraph});run({schema:validGraph},{schema:validArray});
 for(const bad of [
  {titles:[title,title]}, {descriptions:["clipped"]}, {canonicals:[reciprocal]}, {h1s:[]}, {links:[reciprocal+"?alias=1"]},
  {robots:[{name:"robots",content:"noindex,follow"},{name:"googlebot",content:"index,follow"}]},
  {raw:"{"}, {schema:[collection,items]}, {schema:[collection,{...items,itemListElement:[{position:1,name:"Park",url:"https://example.invalid/park"}]},crumbs]},
  {schema:[collection,{...items,numberOfItems:2},crumbs]}, {schema:[collection,items,{...crumbs,itemListElement:[{position:1,name:"Other",item:reciprocal},{position:2,name:"Wrong",item:"https://example.invalid/"}]}]},
  {visibleItems:[]}, {visibleItems:[{url:prefix+"wrong",name:"Park"}]}, {visibleItems:[{url:prefix+"park",name:"Wrong"}]}, {visibleItems:[{url:prefix+"park?alias=1",name:"Park"}]},
  {schema:[collection,{...items,itemListElement:[{position:1,name:"Park",url:prefix+"park"},{position:2,name:"Hidden",url:prefix+"hidden"}]},crumbs]},
 ]){assert.throws(()=>run(bad,{schema:validArray}));assert.throws(()=>run({schema:validGraph},bad));}
});

test("fishing hub ItemList is limited to the same six featured reader cards and never substitutes a hidden later lake",async()=>{
 const {readFileSync}=await import("node:fs");
 const source=readFileSync(new URL("../../src/routes/fishing.tsx",import.meta.url),"utf8");
 const hub=readFileSync(new URL("../../src/components/fishing/FishingHub.tsx",import.meta.url),"utf8");
 assert.match(hub,/const featuredLakes = lakes\.slice\(0, 6\);/);
 const start=source.indexOf("  head: ({ loaderData }) => {"),end=source.indexOf("  // Router-owned preload",start);
 assert.ok(start>=0&&end>start);
 const headSource=source.slice(start,end).trim().replace(/^head:\s*/,"").replace(/,$/,"");
 const brand={identity:{domain:"texasdefined.com"}};
 const head=new Function("texasDefinedBrand","buildMeta","canonicalLink","return ("+headSource+");")(brand,()=>[],()=>({}));
 const lakes=Array.from({length:12},(_,i)=>({name:"Lake "+(i+1),slug:"lake-"+(i+1),verifiedAt:"2026-12-31",sources:[{url:"https://example.invalid/source"}]}));
 const list=rows=>JSON.parse(head({loaderData:{lakes:rows}}).scripts[0].children)["@graph"].find(n=>n["@type"]==="ItemList");
 const all=list(lakes);assert.equal(all.numberOfItems,6);
 assert.deepEqual(all.itemListElement,lakes.slice(0,6).map((l,i)=>({"@type":"ListItem",position:i+1,name:l.name,url:"https://texasdefined.com/fishing/lakes/"+l.slug})));
 const missing=list(lakes.map((lake,i)=>i===1?{...lake,sources:[]}:lake));
 assert.equal(missing.numberOfItems,5);assert.ok(!missing.itemListElement.some(x=>x.url.endsWith("/lake-2")||x.url.endsWith("/lake-7")));
});

test("fishing baseline lab observer captures only existing canonical navigation and rejects fake or post-input metrics",async()=>{
 const {readFileSync}=await import("node:fs");
 const source=readFileSync(new URL("./verify-fishing-access-browser.mjs",import.meta.url),"utf8");
 const start=source.indexOf("function installFishingLabWitness()"),end=source.indexOf("// Compare actual canonical destinations",start);
 assert.ok(start>=0&&end>start);
 const canonical="https://texasdefined.com/fishing/access",window={},listeners={};
 const queues={"largest-contentful-paint":[{startTime:2100,size:4200,element:{tagName:"H1"},url:""}],"layout-shift":[{startTime:100,value:.04,hadRecentInput:false},{startTime:500,value:.06,hadRecentInput:false},{startTime:600,value:.8,hadRecentInput:true},{startTime:1800,value:.03,hadRecentInput:false}]};
 class Observer{
  static supportedEntryTypes=["largest-contentful-paint","layout-shift"];
  constructor(callback){this.callback=callback;}
  observe({type,buffered}){assert.equal(buffered,true);this.type=type;}
  takeRecords(){const records=queues[this.type];queues[this.type]=[];return records;}
 }
 const loc={pathname:"/fishing/access",search:"",href:canonical,origin:"https://texasdefined.com"};
 const doc={addEventListener(type,cb){listeners[type]=cb;}};
 const perf={now:()=>3000,getEntriesByType:type=>{assert.equal(type,"navigation");return [{name:canonical,responseStart:100}];}};
 const f=new Function("window","location","document","performance","PerformanceObserver","innerWidth","URL","assert",source.slice(start,end)+"\nreturn {installFishingLabWitness,assertFishingLabEvidence,readFishingLab};")(window,loc,doc,perf,Observer,390,URL,assert);
 f.installFishingLabWitness();const lab=window.__tdFishingLabWitness.snapshot();
 assert.equal(lab.lcp,2100);assert.equal(lab.cls,.1);assert.equal(lab.layoutShiftSamples,4);assert.equal(f.assertFishingLabEvidence(lab,canonical,390),lab);
 assert.equal(await f.readFishingLab({evaluate:async()=>lab},canonical,390),lab);
 listeners.keydown({isTrusted:false});assert.equal(window.__tdFishingLabWitness.snapshot().trustedInputObserved,false);
 listeners.pointerdown({isTrusted:true});assert.throws(()=>f.assertFishingLabEvidence(window.__tdFishingLabWitness.snapshot(),canonical,390));
 for(const invalid of [
  null,{...lab,provenance:"field"},{...lab,lcp:NaN},{...lab,lcp:0},{...lab,lcp:null},{...lab,cls:-.1},{...lab,cls:Infinity},
  {...lab,responseStart:0},{...lab,responseStart:2200},{...lab,observedUntil:2000},{...lab,lcpDetail:{...lab.lcpDetail,size:0}},
  {...lab,lcpSamples:0},{...lab,layoutShiftSamples:0},{...lab,supported:["layout-shift"]},{...lab,navigationUrl:canonical+"?kind=pier"},
  {...lab,viewport:1366},{...lab,trustedInputObserved:true},{...lab,fieldCWV:true},{...lab,inp:25}
 ])assert.throws(()=>f.assertFishingLabEvidence(invalid,canonical,390));
 delete window.__tdFishingLabWitness;loc.search="?kind=pier";f.installFishingLabWitness();assert.equal(window.__tdFishingLabWitness,undefined);
});
