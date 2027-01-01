// Draft-only local reproduction. Never use a public URL or a remote API.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, existsSync, readFileSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { installPracticalLandmarkTrace } from './flyover-practical-reader-browser-proof.mjs';

export const DRAFT_BRANCH='ops/flyover-concho-local-repro-20270101';
export const COUNTY_PATH='/county/concho';
export const LOCAL_PORT=8797;
export const LOCAL_ORIGIN='http://127.0.0.1:'+LOCAL_PORT;
const MAX_EVENTS=100, MAX_REQUESTS=300;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
export function draftAllowed(env,event){
  return env.GITHUB_EVENT_NAME==='pull_request'&&env.GITHUB_HEAD_REF===DRAFT_BRANCH&&event?.pull_request?.draft===true&&event.pull_request.head.ref===DRAFT_BRANCH&&event.pull_request.base.ref==='main'&&event.pull_request.head.repo?.full_name==='keeptxred/TexasDefined'&&event.pull_request.base.repo?.full_name==='keeptxred/TexasDefined';
}
export function validateNetworkNamespace(links,routes,ipv6Routes=[]){
  assert.equal(links.length,1,'isolated namespace must contain only loopback');
  assert.equal(links[0].ifname,'lo');assert.ok(links[0].flags?.includes('LOOPBACK')&&links[0].flags?.includes('UP'));
  for(const route of [...routes,...ipv6Routes])assert.ok(route.dev==='lo'&&route.dst!=='default','unexpected route outside isolated loopback');
}
export function requestDisposition({url,method,resourceType},fixture,documentCount){
  const u=new URL(url);
  if(u.origin!==LOCAL_ORIGIN||!['GET','HEAD'].includes(method))return 'block';
  if(resourceType==='Document')return documentCount===1&&method==='GET'&&u.pathname===COUNTY_PATH?'allow':'block';
  if(['Script','Stylesheet','Image','Font','Media','Manifest'].includes(resourceType))return 'allow';
  if(fixture&&method==='GET'&&['XHR','Fetch'].includes(resourceType)&&u.pathname==='/api/high-school-football'&&u.searchParams.get('county')==='Concho County'&&u.searchParams.get('limit')==='500'&&u.searchParams.size===2)return 'fixture';
  return 'block';
}
export function firstAndFinalValid(x){
  const valid=d=>d?.main===1&&d.skip===1&&d.rootHydrated===true&&d.countyHydrated===true&&d.h1==='Concho County'&&d.hasEden&&d.hasOfficialSources;
  assert.ok(valid(x.first),'first complete local reader missing');
  assert.ok(valid(x.final),'final complete local reader missing');
  assert.ok(x.trace?.armed&&!x.trace.losses.length,'latched post-ready root loss');
  for(const d of [x.trace.first,x.trace.last])assert.ok(d?.rootHydrated&&d.routeHydrated&&d.mainCount===1&&d.skipTargetCount===1&&d.hasMain,'trace first/final landmark unavailable');
  assert.equal(x.documents,1,'more than one document attempted');
  assert.equal(x.unexpectedNavigations.length,0);
}
export function diagnosticEnvironment(source){
  return {PATH:source.PATH,CI:'true',NO_COLOR:'1',GITHUB_EVENT_NAME:source.GITHUB_EVENT_NAME,GITHUB_HEAD_REF:source.GITHUB_HEAD_REF,GITHUB_EVENT_PATH:source.GITHUB_EVENT_PATH,GITHUB_SHA:source.GITHUB_SHA,WRANGLER_SEND_METRICS:'false'};
}
export function childEnv(home,source=process.env){
  // Do not carry GH_TOKEN, Cloudflare/Supabase credentials, env overrides or developer home auth.
  return {PATH:source.PATH,HOME:home,TMPDIR:home,CI:'true',NO_COLOR:'1',WRANGLER_SEND_METRICS:'false',NODE_ENV:'production'};
}
function command(bin,args){const r=spawnSync(bin,args,{encoding:'utf8',timeout:5000});assert.equal(r.status,0,bin+' network isolation check unavailable');return r.stdout;}
export function assertNoActiveEnvFiles(names){
  assert.ok(!names.some(name=>/^\.env(?:$|\.local$|\.production(?:\.local)?$)|^\.dev\.vars(?:$|\.)/.test(name)),'Active environment file present; refuse local fixture');
}
function verifyIsolation(){
  assert.equal(process.platform,'linux');
  const cookie=process.env.TD_LOCAL_NETNS;
  assert.ok(cookie&&cookie===command('readlink',['/proc/self/ns/net']).trim(),'isolated namespace token missing or changed');
  const links=JSON.parse(command('ip',['-j','link','show']));
  const routes=JSON.parse(command('ip',['-j','route','show']));
  const v6=JSON.parse(command('ip',['-j','-6','route','show']));
  validateNetworkNamespace(links,routes,v6);
}
export function safeDiagnostic(value,max=1000){
  return String(value??'').replace(/https?:\/\/[^\s"'<>]+/g,raw=>{try{const u=new URL(raw);u.search='';u.hash='';u.username='';u.password='';return u.toString();}catch{return '[URL removed]';}})
    .replace(/\bBearer\s+[^\s,;]+/gi,'Bearer [redacted]')
    .replace(/\b(?:authorization|apikey|api_key|access_token|service_role|password|secret|token)\s*[:=]\s*["']?[^\s,"';}]+/gi,'[credential redacted]').slice(0,max);
}
function safeFrames(frames){return frames?.slice(0,12).map(f=>({functionName:safeDiagnostic(f.functionName,150),url:safeDiagnostic(f.url,700),lineNumber:f.lineNumber,columnNumber:f.columnNumber}));}
function diagnosticsInit(){
  const events=[];
  const record=(kind,args)=>{if(events.length>=12)return;const main=document.querySelector('main#main');if(!main||document.documentElement.dataset.tdRootHydrated!=='1'||document.documentElement.dataset.tdFootballCountyHydrated!=='1')return;if(args.some(x=>x===main||x?.contains?.(main)))events.push({kind,stack:String(new Error().stack).slice(0,3000)});};
  const wrap=(prototype,key,select)=>{const original=prototype[key];if(typeof original!=='function')return;prototype[key]=function(...args){record(key,select(this,args));return Reflect.apply(original,this,args);};};
  wrap(Node.prototype,'removeChild',(_,args)=>[args[0]]);
  wrap(Node.prototype,'replaceChild',(_,args)=>[args[1]]);
  wrap(Element.prototype,'remove',self=>[self]);
  wrap(Element.prototype,'replaceChildren',self=>[self]);
  const wrapSetter=(prototype,key)=>{const old=Object.getOwnPropertyDescriptor(prototype,key);if(!old?.set||!old.configurable)return;Object.defineProperty(prototype,key,{...old,set(value){record(key,[this]);return Reflect.apply(old.set,this,[value]);}});};
  wrapSetter(Node.prototype,'textContent');wrapSetter(Element.prototype,'innerHTML');wrapSetter(Element.prototype,'outerHTML');
  window.__tdLocalRootRemovalStacks=()=>events.slice();
}
function snapshot(){
  const main=document.querySelector('main#main'),hrefs=[...(main?.querySelectorAll('a[href]')||[])].map(a=>a.getAttribute('href'));
  return {main:document.querySelectorAll('main').length,skip:document.querySelectorAll('[id="main"]').length,rootHydrated:document.documentElement.dataset.tdRootHydrated==='1',countyHydrated:document.documentElement.dataset.tdFootballCountyHydrated==='1',title:document.title,h1:document.querySelector('h1')?.innerText.trim()??null,hasEden:main?.innerText.includes('actual opening still needs confirmation')??false,hasOfficialSources:['https://conchocounty.hospital/services/wellness-center/','https://conchocounty.hospital/hospitals-wellness-center-widens-availability/'].every(u=>hrefs.includes(u))};
}
async function stop(child){
  if(!child||child.exitCode!==null)return;
  child.kill('SIGTERM');await Promise.race([new Promise(r=>child.once('exit',r)),delay(1200)]);
  if(child.exitCode===null){child.kill('SIGKILL');await Promise.race([new Promise(r=>child.once('exit',r)),delay(800)]);}
}
async function waitFor(fn,timeout,label,child){
  const end=Date.now()+timeout;while(Date.now()<end){if(child?.exitCode!==null&&child?.exitCode!==undefined)throw Error(label+' process exited');const value=await fn();if(value)return value;await delay(100);}throw Error(label+' timed out');
}
async function connectCdp(url,onEvent){
  assert.ok(new URL(url).hostname==='127.0.0.1','CDP must remain local');
  const ws=new WebSocket(url);await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('CDP open timeout')),5000);ws.addEventListener('open',()=>{clearTimeout(t);resolve()},{once:true});ws.addEventListener('error',()=>{clearTimeout(t);reject(Error('CDP connection failed'))},{once:true});});
  let id=0;const pending=new Map();
  function send(method,params={}){return new Promise((resolve,reject)=>{const n=++id;const t=setTimeout(()=>{pending.delete(n);reject(Error('CDP timeout '+method))},10000);pending.set(n,{resolve,reject,t});ws.send(JSON.stringify({id:n,method,params}));});}
  ws.addEventListener('message',event=>{const msg=JSON.parse(String(event.data));const p=pending.get(msg.id);if(p){pending.delete(msg.id);clearTimeout(p.t);if(msg.error)p.reject(Error(msg.error.message));else p.resolve(msg.result);return;}if(msg.method)onEvent(msg.method,msg.params,send);});
  return {send,close:()=>{for(const p of pending.values()){clearTimeout(p.t);p.reject(Error('CDP closed'));}pending.clear();ws.close();}};
}
async function runCase(chromeBin,root,fixture){
  const profile=mkdtempSync(path.join(root,'chrome-'));
  const chrome=spawn(chromeBin,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--disable-sync','--no-first-run','--no-default-browser-check','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{env:childEnv(root),stdio:'ignore'});
  let cdp,docCount=0,requestCount=0,navigationStarted=false;const consoleEvents=[],navigation=[],blocked=[],errors=[],fixtureHits=[];
  const notes=(array,item)=>{if(array.length<MAX_EVENTS)array.push(item);};
  const report={fixture,documents:0,first:null,final:null,trace:null,rootRemovalStacks:[],consoleEvents,navigation,blocked,errors,fixtureHits,unexpectedNavigations:[],valid:false};
  try{
    const active=await waitFor(()=>existsSync(path.join(profile,'DevToolsActivePort'))&&readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0],10000,'Chrome',chrome);
    const targets=await fetch('http://127.0.0.1:'+active+'/json/list',{signal:AbortSignal.timeout(5000)}).then(r=>r.json());
    const target=targets.find(x=>x.type==='page');assert.ok(target?.webSocketDebuggerUrl);
    const wsUrl=new URL(target.webSocketDebuggerUrl);wsUrl.hostname='127.0.0.1';assert.equal(wsUrl.port,active);
    cdp=await connectCdp(wsUrl.toString(),(method,p,send)=>{
      if(method==='Fetch.requestPaused'){
        requestCount++;if(p.resourceType==='Document')docCount++;
        const {url,method:verb}=p.request;const rule=requestCount>MAX_REQUESTS?'block':requestDisposition({url,method:verb,resourceType:p.resourceType},fixture,docCount);
        let result;
        if(rule==='allow')result=send('Fetch.continueRequest',{requestId:p.requestId});
        else if(rule==='fixture'){
          const body=Buffer.from(JSON.stringify({ok:true,programs:[],matchedTotal:0,directoryAvailable:true,historyAvailable:false,allTimeHistoryAvailable:false})).toString('base64');
          notes(fixtureHits,{path:new URL(url).pathname});result=send('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body});
        }else{notes(blocked,{origin:new URL(url).origin,path:new URL(url).pathname,resourceType:p.resourceType,method:verb});result=send('Fetch.failRequest',{requestId:p.requestId,errorReason:'BlockedByClient'});}
        result.catch(e=>notes(errors,safeDiagnostic(e,400)));return;
      }
      if(method==='Runtime.consoleAPICalled'&&['error','warning','assert'].includes(p.type))notes(consoleEvents,{type:p.type,args:p.args.map(a=>safeDiagnostic(a.description??a.value??a.type)),stack:safeFrames(p.stackTrace?.callFrames)});
      if(method==='Runtime.exceptionThrown')notes(errors,{text:safeDiagnostic(p.exceptionDetails.text),description:safeDiagnostic(p.exceptionDetails.exception?.description,3000),stack:safeFrames(p.exceptionDetails.stackTrace?.callFrames)});
      if(method==='Log.entryAdded'&&['error','warning'].includes(p.entry.level))notes(consoleEvents,{type:p.entry.level,source:p.entry.source,text:safeDiagnostic(p.entry.text),stack:safeFrames(p.entry.stackTrace?.callFrames)});
      if(navigationStarted&&method==='Page.frameNavigated'&&!p.frame.parentId)notes(navigation,safeDiagnostic(p.frame.url));
      if(navigationStarted&&method==='Page.navigatedWithinDocument')notes(navigation,safeDiagnostic(p.url));
    });
    const send=cdp.send;
    await send('Page.enable');await send('Runtime.enable');await send('Log.enable');await send('Network.enable');await send('Network.setBypassServiceWorker',{bypass:true});
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:false});
    await send('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
    await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+installPracticalLandmarkTrace.toString()+')({path:'+JSON.stringify(COUNTY_PATH)+',kind:"county"});('+diagnosticsInit.toString()+')();'});
    const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error('Local page evaluation error: '+r.exceptionDetails.text);return r.result.value;};
    navigationStarted=true;
    const result=await send('Page.navigate',{url:LOCAL_ORIGIN+COUNTY_PATH+'?local_fixture=1'});
    assert.ok(!result.errorText,result.errorText);
    const start=Date.now();let first;
    while(Date.now()-start<15000){
      const current=await evaluate('('+snapshot.toString()+')()');
      if(current.main===1&&current.skip===1&&current.rootHydrated&&current.countyHydrated&&current.hasEden&&current.hasOfficialSources){first=current;break;}
      const trace=await evaluate('window.__tdPracticalLandmarkTrace?.()??null');
      if(trace?.losses.length){first=current;break;}await delay(100);
    }
    report.first=first??await evaluate('('+snapshot.toString()+')()');
    // One navigation; do not retry if a loss is observed. Capture state again after async work had time to commit.
    await delay(1000);
    report.final=await evaluate('('+snapshot.toString()+')()');
    report.trace=await evaluate('window.__tdPracticalLandmarkTrace?.()??null');
    report.rootRemovalStacks=(await evaluate('window.__tdLocalRootRemovalStacks?.()??[]')).map(x=>({kind:x.kind,stack:safeDiagnostic(x.stack,3000)}));
    report.documents=docCount;report.requests=requestCount;
    report.unexpectedNavigations=navigation.filter(value=>{const u=new URL(value);return u.origin!==LOCAL_ORIGIN||u.pathname!==COUNTY_PATH;});
    assert.ok(requestCount<=MAX_REQUESTS,'local browser request cap exceeded');
    if(fixture)assert.ok(fixtureHits.length===1,'synthetic county API expected exactly once');
    firstAndFinalValid(report);assert.equal(errors.length,0);report.valid=true;
  }catch(error){
    report.error=safeDiagnostic(error,1200);
    if(cdp)try{
      const diagnostic=await cdp.send('Runtime.evaluate',{expression:'({snapshot:('+snapshot.toString()+')(),trace:window.__tdPracticalLandmarkTrace?.()??null,stacks:window.__tdLocalRootRemovalStacks?.()??[]})',returnByValue:true});
      const value=diagnostic.result.value;
      report.failureSnapshot={...value,stacks:(value?.stacks??[]).map(x=>({kind:x.kind,stack:safeDiagnostic(x.stack,3000)}))};
    }catch(e){report.diagnosticReadError=safeDiagnostic(e,400);}
  }finally{report.documents=docCount;report.requests=requestCount;cdp?.close();await stop(chrome);rmSync(profile,{recursive:true,force:true});}
  return report;
}
async function main(){
  const event=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8'));
  assert.ok(draftAllowed(process.env,event),'Diagnostic requires exact draft PR; cannot run on main, push or ready PR');
  verifyIsolation(); // before compilation or starting compiled Worker and Chrome
  assertNoActiveEnvFiles(readdirSync('.'));
  if(existsSync('dist/server'))assertNoActiveEnvFiles(readdirSync('dist/server'));
  if(process.argv[2]==='--verify-isolation'){console.log('verified exact draft and loopback-only namespace before build');return;}
  const chromeBin=['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);
  assert.ok(chromeBin,'Existing native Chrome unavailable; no download or alternate runner');
  const root=mkdtempSync(path.join(tmpdir(),'td-concho-draft-'));
  let worker;let logs='';
  try{
    const wrangler=path.resolve('node_modules/.bin/wrangler');assert.ok(existsSync(wrangler)&&existsSync('dist/server/wrangler.json'),'Existing compiled Worker unavailable');
    worker=spawn(wrangler,['dev','--config','dist/server/wrangler.json','--local','--ip','127.0.0.1','--port',String(LOCAL_PORT),'--inspector-port','0'],{env:childEnv(root),stdio:['ignore','pipe','pipe']});
    const capture=chunk=>{logs=(logs+chunk.toString()).slice(-5000);};worker.stdout.on('data',capture);worker.stderr.on('data',capture);
    await waitFor(()=>logs.includes('Ready on '+LOCAL_ORIGIN),45000,'isolated compiled Worker',worker);
    const strict=await runCase(chromeBin,root,false);
    const fixture=await runCase(chromeBin,root,true);
    console.log('[CONCHO-LOCAL-REPRO] '+JSON.stringify({strict,fixture}));
    assert.ok(strict.valid&&fixture.valid,'One or both isolated actual browser snapshots failed; retain exact diagnostics for causal review');
  }finally{await stop(worker);rmSync(root,{recursive:true,force:true});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
