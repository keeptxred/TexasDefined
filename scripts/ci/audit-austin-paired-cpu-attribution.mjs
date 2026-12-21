#!/usr/bin/env node
// Focused Chrome CPU attribution. Not Lighthouse, not a score, not a security bypass.
// Keep profile and request data in process only; output solely sanitized aggregates.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp,readFile,rm,mkdir,writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
function summarize(profile) {
 assert.equal(profile.samples.length,profile.timeDeltas.length);
 assert.ok(profile.samples.length>0,'CPU profile missing samples');
 const nodes=new Map(profile.nodes.map(n=>[n.id,n]));
 assert.equal(nodes.size,profile.nodes.length);
 const parents=new Map();
 for(const n of nodes.values())for(const c of n.children||[]) {assert.ok(nodes.has(c));assert.ok(!parents.has(c));parents.set(c,n.id)}
 const groups={},frames=new Map();let total=0;
 for(let i=0;i<profile.samples.length;i++) {
  let id=profile.samples[i], us=profile.timeDeltas[i];
  assert.ok(Number.isFinite(us)&&us>=0&&nodes.has(id));total+=us;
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
 return {samples:profile.samples.length,totalSampledMs:total/1000,groupsMs:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v/1000])),topFirstPartyFrames:[...frames.values()].sort((a,b)=>b.us-a.us).slice(0,35).map(({us,...x})=>({...x,sampledMs:us/1000}))};
}
if(process.argv.includes('--self-test')){
 const sample={nodes:[{id:1,callFrame:{url:''},children:[2,4]},{id:2,callFrame:{url:origin+'/assets/main-DEMO.js?secret=x',functionName:'hydrate',lineNumber:0,columnNumber:15},children:[3]},{id:3,callFrame:{url:''}},{id:4,callFrame:{url:origin+'/cdn-cgi/challenge-platform/js?ray=secret'}}],samples:[2,3,4,1],timeDeltas:[1000,2000,3000,4000]};
 const x=summarize(sample);assert.equal(x.totalSampledMs,10);assert.equal(x.groupsMs['first-party-main:self'],1);assert.equal(x.groupsMs['first-party-main:ancestor-only'],2);assert.equal(x.groupsMs['cloudflare-security:self'],3);assert.equal(x.groupsMs['native-or-unattributed:self'],4);assert.equal(x.topFirstPartyFrames[0].column,15);assert.ok(!JSON.stringify(x).includes('secret'));
 assert.throws(()=>summarize({...sample,timeDeltas:[1]}));assert.throws(()=>summarize({...sample,samples:[99,3,4,1]}));
 console.log('AUSTIN_CPU_ATTRIBUTION_SELF_TEST_PASS weighted samples, unknown/native, ancestor-only, security, generated location, query redaction, invalid samples');process.exit(0);
}
const expected=fixtureMode?fixtureWorker:process.env.TD_EXPECTED_WORKER_VERSION||'';
const source=fixtureMode?'0'.repeat(40):process.env.TD_SOURCE_SHA||'';
const deploy=fixtureMode?'0':process.env.TD_SIGNED_DEPLOY_RUN||'';
const ledger=fixtureMode?'0':process.env.TD_SIGNED_LEDGER||'';
assert.match(expected,/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(source,/^[0-9a-f]{40}$/);assert.match(deploy,/^[0-9]+$/);assert.match(ledger,/^[0-9]+$/);
const chrome=process.env.CHROME_BIN||'/usr/bin/google-chrome';
async function livePin(path) {const r=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(10000),headers:{'Cache-Control':'no-cache'}});try{assert.equal(r.status,200);assert.equal(r.headers.get('x-texasdefined-worker-version'),expected)}finally{await r.body?.cancel()}}
async function capture(path) {
 const dir=await mkdtemp(join(tmpdir(),'td-austin-cpu-'));let socket,proc;
 try{
  proc=spawn(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
  let spawnError;proc.on('error',e=>{spawnError=e});
  let port;for(let i=0;i<100&&!port;i++){if(spawnError)throw spawnError;if(proc.exitCode!==null)throw Error('Chrome exited');try{port=Number((await readFile(join(dir,'DevToolsActivePort'),'utf8')).split('\n')[0]);}catch{}if(!port)await pause(100)}
  assert.ok(port,'Chrome debugger did not start');
  const tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(5000)})).json();
  const target=tabs.find(x=>x.type==='page'&&x.url==='about:blank');assert.ok(target?.webSocketDebuggerUrl);
  socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('CDP connection timeout')),5000);socket.addEventListener('open',()=>{clearTimeout(t);resolve()},{once:true});socket.addEventListener('error',()=>{clearTimeout(t);reject(Error('CDP connection error'))},{once:true})});
  let sequence=0;const pending=new Map(),documents=[],mainAssets=new Set();
  socket.addEventListener('message',ev=>{const m=JSON.parse(ev.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);clearTimeout(p.t);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}} else if(m.method==='Network.responseReceived'){const r=m.params.response;if(m.params.type==='Document')documents.push({frameId:m.params.frameId,url:r.url,status:r.status,worker:Object.entries(r.headers).find(([k])=>k.toLowerCase()==='x-texasdefined-worker-version')?.[1]});if(identify(r.url).kind==='first-party-main'&&r.status===200)mainAssets.add(identify(r.url).url)}});
  const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;const t=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method))},10000);pending.set(id,{resolve,reject,t});socket.send(JSON.stringify({id,method,params}))});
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
 }finally{try{socket?.close()}catch{}if(proc&&proc.exitCode===null){proc.kill('SIGTERM');await pause(500);if(proc.exitCode===null)proc.kill('SIGKILL')}await rm(dir,{recursive:true,force:true})}
}
const results=[];try{await livePin(paths[0]);
for(const path of paths)results.push(await capture(path));
await livePin(paths[0]);assert.equal(results[0].mainAsset,results[1].mainAsset);
const report={type:'paired-mobile-cpu-attribution-only',source,deploy,ledger,worker:expected,viewport:390,cpuThrottling:4,samplingIntervalUs:1000,notes:'Pins supplied by signed deployment owner. Not Lighthouse/TBT, not CrUX; one fresh browser per URL. No request interception, no disabled security or analytics. Compare direct sampled execution and ancestor-only separately; generated JS positions are zero-based, not original source.',results};
if(fixtureMode){assert.ok(results.every(x=>x.mainAsset===origin+'/assets/main-fixture.js'&&x.groupsMs['first-party-main:self']>0),'fixture did not capture app execution');console.log('AUSTIN_PAIRED_CPU_CHROME_FIXTURE_PASS');}
else{await mkdir('.artifacts',{recursive:true});await writeFile('.artifacts/austin-paired-cpu-attribution.json',JSON.stringify(report,null,2)+'\n');console.log('AUSTIN_PAIRED_CPU_ATTRIBUTION_COMPLETE');}
}finally{fixtureServer?.close()}
