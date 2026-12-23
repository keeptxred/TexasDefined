#!/usr/bin/env node
// Focused Chrome CPU attribution. Not Lighthouse, not a score, not a security bypass.
// Keep profile and request data in process only; output solely sanitized aggregates.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir,writeFile } from 'node:fs/promises';
const fixtureMode=process.argv.includes('--fixture');
let origin='https://texasdefined.com',fixtureServer;
const fixtureWorker='11111111-1111-1111-1111-111111111111';
if(fixtureMode){
 const {createServer}=await import('node:http');
 fixtureServer=createServer((req,res)=>{
  const host='http://127.0.0.1:'+fixtureServer.address().port;
  res.setHeader('x-texasdefined-worker-version',fixtureWorker);
  if(req.url==='/assets/main-fixture.js'){
   res.setHeader('Content-Type','text/javascript');
   res.end("function fixtureBusy(){const t=performance.now();while(performance.now()-t<160){Math.sqrt(2)}} fixtureBusy();document.documentElement.dataset.tdRootHydrated='1'");return
  }
  if(!['/destination/mount-bonnell','/destination/congress-avenue-bridge-bats'].includes(req.url)){res.statusCode=404;res.end();return}
  res.setHeader('Content-Type','text/html');
  res.end('<html><head><link rel="canonical" href="'+host+req.url+'"></head><body><main><h1>Fixture</h1></main><script src="/assets/main-fixture.js"></script></body></html>');
 });
 await new Promise(r=>fixtureServer.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+fixtureServer.address().port;
}
const paths=['/destination/mount-bonnell','/destination/congress-avenue-bridge-bats'];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
function identify(raw) {
 if(!raw)return {kind:'native-or-unattributed',url:''};
 let u;try{u=new URL(raw)}catch{return {kind:'native-or-unattributed',url:''}}
 if(u.origin===origin) {
  const kind=u.pathname.startsWith('/cdn-cgi/')?'cloudflare-security':/^\/assets\/main-[^/]+\.js$/.test(u.pathname)?'first-party-main':u.pathname.startsWith('/assets/')&&u.pathname.endsWith('.js')?'first-party-chunk':u.pathname.endsWith('.js')?'first-party-script':'first-party-document';
  return {kind,url:u.origin+u.pathname};
 }
 return {kind:u.hostname==='static.cloudflareinsights.com'?'cloudflare-beacon':'third-party',url:u.origin};
}
// Retain bounded individual CDP commands on the already initialized session.
async function boundedCdpCommand(session,method,params={},timeout=10000){
 let timer;
 try{return await Promise.race([session.send(method,params),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('CDP timeout '+method)),timeout)})]);}
 finally{clearTimeout(timer);}
}
function summarize(profile) {
 assert.equal(profile.samples.length,profile.timeDeltas.length);
 assert.ok(profile.samples.length>0,'CPU profile missing samples');
 const nodes=new Map(profile.nodes.map(n=>[n.id,n]));
 assert.equal(nodes.size,profile.nodes.length);
 const parents=new Map();
 for(const n of nodes.values())for(const c of n.children||[]) {assert.ok(nodes.has(c));assert.ok(!parents.has(c));parents.set(c,n.id)}
 // CDP encodes actual timestamps as signed deltas. Chrome DevTools itself
 // reconstructs timestamps and sorts samples by time before rendering profiles.
 // Keep each sample attached to its actual node; never abs()/clamp negative
 // deltas or invent duration. Attribute only intervals between observed samples,
 // assigning each interval to its earlier sample; omit unobserved boundary tails.
 assert.ok(Number.isFinite(profile.startTime)&&Number.isFinite(profile.endTime)&&profile.endTime>profile.startTime,'invalid CDP profile bounds');
 assert.ok(profile.samples.length>=2,'CPU profile requires at least two observed samples');
 let elapsed=0,negativeDeltas=0;
 const observed=profile.samples.map((id,i)=>{
  const delta=profile.timeDeltas[i];
  assert.ok(Number.isSafeInteger(delta),'non-integer CDP delta at sample '+i);
  assert.ok(nodes.has(id),'CDP sample references unknown node at index '+i);
  if(delta<0)negativeDeltas++;
  elapsed+=delta;assert.ok(Number.isSafeInteger(elapsed),'invalid reconstructed CDP timestamp at sample '+i);
  return {id,elapsed,index:i};
 }).sort((a,b)=>a.elapsed-b.elapsed||a.index-b.index);
 const first=observed[0].elapsed,last=observed.at(-1).elapsed,span=last-first;
 assert.ok(span>0,'no observed CPU sample time span');
 // Guard against gross clock or data corruption while allowing at most one
 // configured 1ms sample interval of edge jitter on either profile boundary.
 assert.ok(first>=-1000&&last<=profile.endTime-profile.startTime+1000,'CDP sample timestamps outside profile bounds');
 const groups={},frames=new Map();let total=0;
 for(let i=0;i<observed.length-1;i++) {
  let id=observed[i].id, us=observed[i+1].elapsed-observed[i].elapsed;
  assert.ok(Number.isSafeInteger(us)&&us>=0,'invalid sorted interval');total+=us;
  // The leaf's own URL is direct self time; a native leaf can inherit the
  // nearest attributed JS ancestor but is explicitly classified as ancestor-only.
  let frame=nodes.get(id).callFrame, a=identify(frame.url),mode='self';
  if(!a.url){let seen=new Set([id]);while(parents.has(id)) {id=parents.get(id);assert.ok(!seen.has(id));seen.add(id);let p=nodes.get(id).callFrame, v=identify(p.url);if(v.url){frame=p;a=v;mode='ancestor-only';break}}}
  const kind=a.kind+':'+mode;
  groups[kind]=(groups[kind]||0)+us;
  if(a.url && a.kind.startsWith('first-party-')) {
   const safeName=/^[\w.$<> -]{1,100}$/.test(frame.functionName||'')?frame.functionName:'(anonymous or redacted)';
   const loc={url:a.url,mode,name:safeName,line:frame.lineNumber,column:frame.columnNumber};
   const key=JSON.stringify(loc), prior=frames.get(key)||{...loc,us:0};prior.us+=us;frames.set(key,prior);
  }
 }
 assert.equal(total,span,'observed interval conservation');
 return {samples:profile.samples.length,totalSampledMs:total/1000,timing:{method:'sorted observed adjacent interval attributed to earlier sample; boundary tails excluded',negativeDeltas,firstOffsetUs:first,lastOffsetUs:last,declaredDurationUs:profile.endTime-profile.startTime,observedSpanUs:span},groupsMs:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v/1000])),topFirstPartyFrames:[...frames.values()].sort((a,b)=>b.us-a.us).slice(0,35).map(({us,...x})=>({...x,sampledMs:us/1000}))};
}
if(process.argv.includes('--self-test')){
 const sample={startTime:1000000,endTime:1010000,nodes:[{id:1,callFrame:{url:''},children:[2,4]},{id:2,callFrame:{url:origin+'/assets/main-DEMO.js?secret=x',functionName:'hydrate',lineNumber:0,columnNumber:15},children:[3]},{id:3,callFrame:{url:''}},{id:4,callFrame:{url:origin+'/cdn-cgi/challenge-platform/js?ray=secret'}}],samples:[2,3,4,1],timeDeltas:[1000,2000,3000,4000]};
 const x=summarize(sample);assert.equal(x.totalSampledMs,9);assert.equal(x.groupsMs['first-party-main:self'],2);assert.equal(x.groupsMs['first-party-main:ancestor-only'],3);assert.equal(x.groupsMs['cloudflare-security:self'],4);assert.equal(x.timing.negativeDeltas,0);assert.equal(x.topFirstPartyFrames[0].column,15);assert.ok(!JSON.stringify(x).includes('secret'));
 assert.throws(()=>summarize({...sample,timeDeltas:[1]}));assert.throws(()=>summarize({...sample,samples:[99,3,4,1]}),/unknown node/);
 // The same exact samples at 1000/3000/6000/10000us, delivered out of
 // order: 1000,6000,3000,10000, including one legitimate negative delta.
 const reordered=summarize({...sample,samples:[2,4,3,1],timeDeltas:[1000,5000,-3000,7000]});
 assert.equal(reordered.timing.negativeDeltas,1);assert.equal(reordered.totalSampledMs,x.totalSampledMs);assert.deepEqual(reordered.groupsMs,x.groupsMs);assert.deepEqual(reordered.topFirstPartyFrames,x.topFirstPartyFrames);
 const early=summarize({...sample,timeDeltas:[-500,3500,3000,4000]});assert.equal(early.timing.firstOffsetUs,-500);assert.equal(early.totalSampledMs,10.5);
 assert.throws(()=>summarize({...sample,timeDeltas:[1000,NaN,3000,4000]}),/non-integer CDP delta/);
 assert.throws(()=>summarize({...sample,timeDeltas:[-5000,8000,3000,4000]}),/outside profile bounds/);
 assert.throws(()=>summarize({...sample,timeDeltas:[1000,0,0,0]}),/no observed/);
 assert.throws(()=>summarize({...sample,endTime:sample.startTime}),/invalid CDP profile bounds/);
 const commandLog=[],mock={send:async(method,params)=>{commandLog.push([method,params]);return {ok:true}}};
 assert.deepEqual(await boundedCdpCommand(mock,'Profiler.stop',{fixture:true}),{ok:true});assert.deepEqual(commandLog,[['Profiler.stop',{fixture:true}]]);
 await assert.rejects(boundedCdpCommand({send:async()=>{throw Error('CDP fixture refusal')}},'Profiler.start'),/fixture refusal/);
 await assert.rejects(boundedCdpCommand({send:()=>new Promise(()=>{})},'Page.navigate',{},5),/CDP timeout Page.navigate/);
 console.log('AUSTIN_CPU_ATTRIBUTION_SELF_TEST_PASS weighted samples, unknown/native, ancestor-only, security, generated location, query redaction, invalid samples, bounded CDP resolve/refusal/timeout');process.exit(0);
}
const expected=fixtureMode?fixtureWorker:process.env.TD_EXPECTED_WORKER_VERSION||'';
const source=fixtureMode?'0'.repeat(40):process.env.TD_SOURCE_SHA||'';
const deploy=fixtureMode?'0':process.env.TD_SIGNED_DEPLOY_RUN||'';
const ledger=fixtureMode?'0':process.env.TD_SIGNED_LEDGER||'';
assert.match(expected,/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(source,/^[0-9a-f]{40}$/);assert.match(deploy,fixtureMode?/^0$/:/^[1-9][0-9]*$/);assert.match(ledger,fixtureMode?/^0$/:/^[1-9][0-9]*$/);
const chrome=process.env.CHROME_BIN||'/usr/bin/google-chrome';
async function livePin(path) {const r=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(10000),headers:{'Cache-Control':'no-cache'}});try{assert.equal(r.status,200);assert.equal(r.headers.get('x-texasdefined-worker-version'),expected)}finally{await r.body?.cancel()}}
async function capture(path) {
 // The same pinned Playwright driver used by successful signed site Chrome
 // workflows launches a system Chrome via its private debugging pipe. Do not
 // depend on Chrome creating a DevToolsActivePort file or public TCP endpoint.
 const require=createRequire(import.meta.url);
 const {chromium}=require('/tmp/td-austin-cpu-chrome/node_modules/playwright-core');
 let browser,context,session;
 try{
  browser=await chromium.launch({headless:true,executablePath:chrome,args:['--no-sandbox','--disable-dev-shm-usage'],timeout:30000});
  context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const page=await context.newPage();
  session=await context.newCDPSession(page);
  const documents=[],mainAssets=new Set();
  session.on('Network.responseReceived',m=>{const r=m.response;if(m.type==='Document')documents.push({frameId:m.frameId,url:r.url,status:r.status,worker:Object.entries(r.headers).find(([k])=>k.toLowerCase()==='x-texasdefined-worker-version')?.[1]});if(identify(r.url).kind==='first-party-main'&&r.status===200)mainAssets.add(identify(r.url).url)});
  const send=(method,params={})=>boundedCdpCommand(session,method,params);
  await send('Page.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true});
  await send('Emulation.setCPUThrottlingRate',{rate:4});await send('Profiler.enable');await send('Profiler.setSamplingInterval',{interval:1000});await send('Profiler.start');
  const started=Date.now();const nav=await send('Page.navigate',{url:origin+path});assert.ok(!nav.errorText);
  let state;while(Date.now()-started<15000){
   try{const e=await send('Runtime.evaluate',{expression:'JSON.stringify({url:location.href,hydrated:document.documentElement.dataset.tdRootHydrated===\u00221\u0022,canonical:document.querySelector(\u0022link[rel=canonical]\u0022)?.href,h1:document.querySelectorAll(\u0022main h1\u0022).length,ready:document.readyState})',returnByValue:true});state=JSON.parse(e.result.value);if(state.hydrated&&state.ready==='complete')break}catch{}await pause(250)
  }
  assert.equal(state?.url,origin+path);assert.equal(state?.canonical,origin+path);assert.equal(state?.h1,1);assert.equal(state?.hydrated,true);assert.equal(state?.ready,'complete');
  await pause(1000);const {profile}=await send('Profiler.stop');
  const exact=documents.filter(d=>d.frameId===nav.frameId);assert.equal(exact.length,1);assert.equal(exact[0].url,origin+path);assert.equal(exact[0].status,200);assert.equal(exact[0].worker,expected);assert.equal(mainAssets.size,1);
  return {path,worker:expected,mainAsset:[...mainAssets][0],navigationMs:Date.now()-started,...summarize(profile)}
 }finally{try{await session?.detach()}catch{}try{await context?.close()}catch{}await browser?.close()}
}
const results=[];try{await livePin(paths[0]);
for(const path of paths)results.push(await capture(path));
await livePin(paths[0]);assert.equal(results[0].mainAsset,results[1].mainAsset);
const report={type:'paired-mobile-cpu-attribution-only',source,deploy,ledger,worker:expected,viewport:390,cpuThrottling:4,samplingIntervalUs:1000,notes:'Pins supplied by signed deployment owner. Not Lighthouse/TBT, not CrUX; one fresh system Chrome browser per URL, initialized by Playwright private pipe. No request interception, no disabled security or analytics. Compare direct sampled execution and ancestor-only separately; weights are actual sorted observed intervals, not exact CPU time or TBT; boundary tails excluded; generated JS positions are zero-based, not original source.',results};
if(fixtureMode){assert.ok(results.every(x=>x.mainAsset===origin+'/assets/main-fixture.js'&&x.groupsMs['first-party-main:self']>0),'fixture did not capture app execution');console.log('AUSTIN_PAIRED_CPU_CHROME_FIXTURE_PASS');}
else{await mkdir('.artifacts',{recursive:true});await writeFile('.artifacts/austin-paired-cpu-attribution.json',JSON.stringify(report,null,2)+'\n');console.log('AUSTIN_PAIRED_CPU_ATTRIBUTION_COMPLETE');}
}finally{fixtureServer?.close()}
