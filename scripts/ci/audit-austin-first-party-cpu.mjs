import assert from 'node:assert/strict';
import { SourceMap, createRequire } from 'node:module';
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const sha = input => createHash('sha256').update(input).digest('hex');
const origin = 'http://127.0.0.1:18841';
const pages = ['/destination/mount-bonnell','/destination/congress-avenue-bridge-bats'];
const runs = [1,2];
// Vite route chunks include dotted segments (destination._slug-<hash>.js).
// Allow only nonempty ASCII safe segments; never accept slashes, encoded paths or dot segments.
const validAssetBasename = name => typeof name==='string' && /^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*\.js(?![\s\S])/.test(name);
const category = frame => {
  const url = frame?.url;
  if (!url) return '(native-or-unattributed)';
  try { const u = new URL(url);
    if (u.origin !== origin) return '(non-local)';
    if (/^\/assets\/[^/]+\.js$/.test(u.pathname)) return u.pathname.split('/').at(-1);
    return '(local-other)';
  } catch { return '(native-or-unattributed)'; }
};
function sourceLabel(s) {
  if(typeof s!=='string') return null;
  const normalized=s.replace(/\\/g,'/');
  for(const mark of ['node_modules/','src/']) {
    const p=normalized.lastIndexOf(mark);
    if(p>=0) return normalized.slice(p);
  }
  return null;
}
function durationsFor(deltas) {
  const out=[], stack=[];
  for (const [i,d] of deltas.entries()) {
    assert(Number.isSafeInteger(d), 'non-integer CPU profile delta at sample '+i);
    out.push(Math.max(0,d));
    if(d>0) stack.push(i);
    let debt=Math.max(0,-d);
    while(debt>0) {
      assert(stack.length,'CPU profile timestamp precedes its start at sample '+i);
      const k=stack.at(-1), used=Math.min(debt,out[k]);
      out[k]-=used;debt-=used;
      if(out[k]===0)stack.pop();
    }
  }
  assert.equal(out.reduce((a,b)=>a+b,0),deltas.reduce((a,b)=>a+b,0));
  return out;
}
function attribute(profile,mapFor) {
  const {nodes,samples,timeDeltas}=profile;
  assert(Array.isArray(nodes)&&Array.isArray(samples)&&samples.length>0);
  assert(Array.isArray(timeDeltas)&&samples.length===timeDeltas.length);
  const byId=new Map(nodes.map(n=>[n.id,n.callFrame]));
  assert.equal(byId.size,nodes.length);
  const durations=durationsFor(timeDeltas);
  const result={totalUs:0,mappedUs:0,mainMappedUs:0,mainUnmappedUs:0,sourceUs:{},otherUs:{}};
  for(let i=0;i<samples.length;i++) {
    const t=durations[i], frame=byId.get(samples[i]);assert(frame, 'missing CPU call frame at sample '+i);
    result.totalUs+=t;
    const chunk=category(frame), main=/^main-/.test(chunk);
    let source=null;
    if(chunk.endsWith('.js')&&Number.isInteger(frame.lineNumber)&&frame.lineNumber>=0&&Number.isInteger(frame.columnNumber)&&frame.columnNumber>=0) {
      const e=mapFor(chunk)?.findEntry(frame.lineNumber,frame.columnNumber);
      // Reject a previous-line mapping, or a mapping without exact source.
      if(e?.generatedLine===frame.lineNumber&&e.generatedColumn<=frame.columnNumber&&Number.isInteger(e.originalLine)&&e.originalLine>=0) source=sourceLabel(e.originalSource);
    }
    if(source) {
      result.mappedUs+=t;if(main)result.mainMappedUs+=t;
      result.sourceUs[source]=(result.sourceUs[source]??0)+t;
    } else {
      if(main) result.mainUnmappedUs+=t;
      result.otherUs[chunk]=(result.otherUs[chunk]??0)+t;
    }
  }
  assert(result.totalUs>0);
  assert.equal(result.totalUs,result.mappedUs+Object.values(result.otherUs).reduce((a,b)=>a+b,0));
  return result;
}
function selfTest() {
  const mapping=new SourceMap({version:3,sources:['../../src/a.ts'],names:[],mappings:'AAAA;AACA'});
  const profile={nodes:[{id:1,callFrame:{url:origin+'/assets/main-abc.js',lineNumber:0,columnNumber:0}},
  {id:2,callFrame:{url:origin+'/assets/main-abc.js',lineNumber:9,columnNumber:0}},
  {id:3,callFrame:{url:'https://notlocal.test/assets/main-abc.js',lineNumber:0,columnNumber:0}},
  {id:4,callFrame:{url:origin+'/destination/mount-bonnell',lineNumber:0,columnNumber:0}},
  {id:5,callFrame:{url:'',lineNumber:-1,columnNumber:-1}}],samples:[1,2,3,4,5,1],timeDeltas:[20,30,40,50,60,70]};
  const a=attribute(profile,()=>mapping);
  assert.deepEqual(a,{totalUs:270,mappedUs:90,mainMappedUs:90,mainUnmappedUs:30,sourceUs:{'src/a.ts':90},otherUs:{'main-abc.js':30,'(non-local)':40,'(local-other)':50,'(native-or-unattributed)':60}});
  assert.throws(()=>attribute({...profile,timeDeltas:[1]},()=>mapping));
  assert.throws(()=>attribute({...profile,samples:[99,2,3,4,5,1]},()=>mapping));
  assert.throws(()=>attribute({...profile,timeDeltas:[-1,2,3,4,5,1]},()=>mapping));
  assert.throws(()=>attribute({...profile,timeDeltas:[0,0,0,0,0,0]},()=>mapping));
  assert.equal(sourceLabel('/home/runner/secret.txt'),null);
  assert.equal(sourceLabel('/repo/node_modules/react/index.js'),'node_modules/react/index.js');
  assert.equal(category({url:'http://127.0.0.1:18842/assets/main-abc.js'}),'(non-local)');
  for (const name of ['main-DpXVLzDQ.js','destination._slug-B1rp0HIF.js','destination._slug-DDaFhEoE.js','texas-high-school-football-districts_._slug.lazy-DkZRYGty.js']) assert(validAssetBasename(name),name);
  for (const name of ['../main-abc.js','..js','.hidden.js','a..b.js','a/.b.js','a\\b.js','a%2Fb.js','a.js?x','a.js#x','a.js.map','/main.js','a b.js','a.js\n']) assert(!validAssetBasename(name),name);
  const dotted=attribute({nodes:[{id:1,callFrame:{url:origin+'/assets/destination._slug-DDaFhEoE.js',lineNumber:0,columnNumber:0}}],samples:[1],timeDeltas:[20]},chunk=>{assert(validAssetBasename(chunk));return mapping;});
  assert.equal(dotted.sourceUs['src/a.ts'],20);
  assert.deepEqual(durationsFor([20,30,-35,50,-50,70]),[15,0,0,0,0,70]);
  assert.throws(()=>durationsFor([1,-2]));
  assert.throws(()=>durationsFor([1,0.3]));
  console.log('Austin sampled CPU attribution self test: source map, dotted asset and invalid path controls pass');
}
if(process.argv.includes('--self-test')) {selfTest();process.exit(0);}
selfTest();
assert(process.env.GITHUB_ACTIONS==='true','Native diagnostic only');
const expected=process.env.AUSTIN_PROFILE_SHA;
assert(/^[a-f0-9]{40}$/.test(expected??''));
assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),expected);
const config=JSON.parse(readFileSync('dist/server/wrangler.json','utf8'));
assert.equal(path.basename(config.main??''),'index.js');
delete config.ai;delete config.analytics_engine_datasets;
assert(!/"remote"\s*:\s*true/.test(JSON.stringify(config)),'remote binding refused');
config.main='.local-quality-worker.mjs';
config.assets={...config.assets,binding:'ASSETS'};
const wrapper=readFileSync('scripts/ci/local-audit-worker.mjs','utf8');
const outboundLine='const outboundFetch = globalThis.fetch.bind(globalThis);';
assert(wrapper.includes(outboundLine),'local wrapper changed; re-audit');
writeFileSync('dist/server/.local-quality-worker.mjs',wrapper.replace(outboundLine,'const outboundFetch = async () => { throw new Error("Austin diagnostic refuses external Worker fetch"); };'));
copyFileSync('scripts/ci/local-audit-worker-fetch.mjs','dist/server/.local-quality-worker-fetch.mjs');
writeFileSync('dist/server/.local-quality-wrangler.json',JSON.stringify(config));
const env={PATH:process.env.PATH,HOME:process.env.HOME,CI:'true',WRANGLER_SEND_METRICS:'false',NODE_ENV:'production'};
const dir=path.resolve('dist/client/assets');assert(existsSync(dir),'client asset directory missing');
const maps=new Map(),pins={};
function mapFor(chunk){
  if(maps.has(chunk))return maps.get(chunk);
  assert(validAssetBasename(chunk),`invalid asset basename: ${JSON.stringify(chunk)}`);
  const asset=path.join(dir,chunk),sourceMap=asset+'.map';
  if(!existsSync(sourceMap)) {maps.set(chunk,null);return null;}
  const bytes=readFileSync(asset),raw=readFileSync(sourceMap),data=JSON.parse(raw);
  assert.equal(data.version,3);assert(Array.isArray(data.sources)&&typeof data.mappings==='string');
  if(data.file)assert.equal(path.basename(data.file),chunk);
  pins[chunk]={scriptSha256:sha(bytes),mapSha256:sha(raw)};
  const parser=new SourceMap(data);maps.set(chunk,parser);return parser;
}
const worker=spawn('./node_modules/.bin/wrangler',['dev','--local','--config','dist/server/.local-quality-wrangler.json','--ip','127.0.0.1','--port','18841','--inspector-port','0','--log-level','warn'],{env,stdio:'ignore',detached:true});
let browser;
try {
  let ready=false;const deadline=Date.now()+120000;
  while(Date.now()<deadline&&worker.exitCode===null){try{const r=await fetch(origin+'/ads.txt',{signal:AbortSignal.timeout(2000)});if(r.status===200&&(await r.text()).includes('google.com')){ready=true;break;}}catch{}await delay(500);}
  assert(ready,'built Worker failed readiness');
  const require=createRequire(import.meta.url);
  const {chromium}=require('/tmp/td-austin-cpu/node_modules/playwright-core');
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const cases=[];
  for(const route of pages)for(const trial of runs){
    const context=await browser.newContext({viewport:{width:412,height:823},deviceScaleFactor:1.75,isMobile:true,hasTouch:true,serviceWorkers:'block'});
    try {
      // Local compiled app isolation, not a production security bypass.
      await context.route('**/*', req=>new URL(req.request().url()).origin===origin?req.continue():req.abort());
      const page=await context.newPage(),errors=[];
      page.on('pageerror', e=>errors.push(String(e.message).slice(0,300)));
      await page.addInitScript(()=>{ window.__tdProfileLongTasks=[];new PerformanceObserver(list=>{for(const x of list.getEntries())window.__tdProfileLongTasks.push({startTime:x.startTime,duration:x.duration});}).observe({entryTypes:['longtask']}); });
      const cdp=await context.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
      await cdp.send('Network.enable');
      await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
      await cdp.send('Profiler.enable');
      await cdp.send('Profiler.setSamplingInterval',{interval:1000});
      await cdp.send('Profiler.start');
      const mainResponsePromise=page.waitForResponse(r=>r.url().startsWith(origin+'/assets/main-')&&new URL(r.url()).pathname.endsWith('.js')&&r.status()===200,{timeout:60000});
      const response=await page.goto(origin+route,{waitUntil:'domcontentloaded',timeout:60000});
      assert.equal(response?.status(),200);assert.equal(page.url(),origin+route);
      await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',{},{timeout:60000});
      await page.waitForTimeout(4000);
      const {profile}=await cdp.send('Profiler.stop');
      const pageData=await page.evaluate(()=>({canonical:document.querySelector('link[rel=canonical]')?.href,h1:document.querySelector('h1')?.innerText,longTasks:window.__tdProfileLongTasks,dates:document.body.innerText.match(/\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?) (?:\d{1,2}, )?\d{4}\b/g) ?? [],overflow:document.documentElement.scrollWidth>innerWidth}));
      assert.equal(pageData.canonical,'https://texasdefined.com'+route);
      assert(pageData.h1&&Array.isArray(pageData.longTasks)&&!pageData.overflow);
      assert.equal(errors.length,0,'page runtime errors');
      const mainResponse=await mainResponsePromise;
      const mainChunk=new URL(mainResponse.url()).pathname.split('/').at(-1);
      assert.equal(sha(await mainResponse.body()),sha(readFileSync(path.join(dir,mainChunk))),'browser received different main bytes');
      const attribution=attribute(profile,mapFor);
      assert(attribution.mainMappedUs>0,'main code attribution missing; reject diagnostic');
      cases.push({route,trial,mainChunk,...pageData,attribution});
    } finally {await context.close();}
  }
  assert.equal(cases.length,4);assert(Object.keys(pins).some(k=>/^main-/.test(k)));
  mkdirSync('.artifacts',{recursive:true});
  writeFileSync('.artifacts/austin-first-party-cpu.json',JSON.stringify({sourceSha:expected,node:process.version,browser:browser.version(),method:'Cold context, 4x CPU, local Worker, no external network; sampled exclusive CPU over navigation until 4s after hydration. Long-task observations are separate from CPU attribution, not exact task-level symbols or production Lighthouse score.',pins,cases},null,2));
  console.log('Austin first-party attribution: 4 actual mapped cold local cases');
} finally {await browser?.close();try{process.kill(-worker.pid,'SIGKILL');}catch{}}
