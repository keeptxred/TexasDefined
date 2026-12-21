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

  const arm=process.env.MATCHUP_ARM; assert(['baseline','candidate'].includes(arm));
  const routeTree=readFileSync('src/routeTree.gen.ts','utf8');
  for(const stem of ['texas-high-school-football-matchups','texas-high-school-football-matchups_.$slug','texas-high-school-football-playoff-brackets']){
    assert(routeTree.includes('./routes/'+stem+"'"),'missing eager route '+stem);
    assert.equal(routeTree.includes('./routes/'+stem+".lazy'"),arm==='candidate','lazy registration '+stem);
  }
  const snapshot=JSON.parse(readFileSync('src/data/high-school-football/football-matchups.snapshot.json','utf8'));
  const known=snapshot.games.find(x=>x.status==='final');assert(known&&/^[a-z0-9-]+$/.test(known.slug));
  const hub='/texas-high-school-football-matchups', bracket='/texas-high-school-football-playoff-brackets', detail=hub+'/'+known.slug;
  const cases=[];
  for(const route of [...pages,hub,detail,bracket,hub+'/no-such-matchup-fixture-zzzz']){
    const context=await browser.newContext({viewport:{width:412,height:823},serviceWorkers:'block'});
    try{
      await context.route('**/*',req=>new URL(req.request().url()).origin===origin?req.continue():req.abort());
      const page=await context.newPage(),errors=[],assets=new Map();
      page.on('pageerror',e=>errors.push(e.message.slice(0,180)));
      page.on('response',r=>{const u=new URL(r.url());if(u.origin===origin&&u.pathname.startsWith('/assets/')&&u.pathname.endsWith('.js'))assets.set(u.pathname.split('/').at(-1),r);});
      const response=await page.goto(origin+route,{waitUntil:'networkidle',timeout:60000});
      const missing=route.endsWith('fixture-zzzz');
      assert.equal(response.status(),missing?404:200);
      if(!missing) await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',{},{timeout:45000});
      const get=()=>page.evaluate(()=>({heading:[...document.querySelectorAll('h1')].map(x=>x.innerText),title:document.title,description:document.querySelector('meta[name=description]')?.content??null,canonical:document.querySelector('link[rel=canonical]')?.href??null,robots:document.querySelector('meta[name=robots]')?.content??null,sportsSchema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(x=>JSON.parse(x.textContent)).filter(x=>x['@type']==='SportsEvent'),detail:document.querySelector('[data-football-matchup]')?.innerText??null,bracket:document.querySelector('section[aria-live=polite]')?.innerText??null}));
      const initial=await get();
      const sr=await response.text();
      const ssr=await page.evaluate(html=>{
        const doc=new DOMParser().parseFromString(html,'text/html');
        return {title:doc.title,canonical:doc.querySelector('link[rel=canonical]')?.getAttribute('href')??null,description:doc.querySelector('meta[name=description]')?.getAttribute('content')??null,robots:doc.querySelector('meta[name=robots]')?.getAttribute('content')??null,heading:[...doc.querySelectorAll('h1')].map(x=>x.textContent.trim()),sportsSchema:[...doc.querySelectorAll('script[type="application/ld+json"]')].map(x=>JSON.parse(x.textContent)).filter(x=>x['@type']==='SportsEvent')};
      },sr);
      if(!missing){assert.equal(ssr.canonical,initial.canonical);assert.equal(ssr.title,initial.title);assert.deepEqual(ssr.heading,initial.heading);if(route===detail)assert.equal(ssr.sportsSchema.length,1);}

      assert(initial.heading.length===1&&initial.heading[0]);
      if(!missing)assert.equal(initial.canonical,'https://texasdefined.com'+route);
      if(route===detail){assert(initial.detail?.includes('Reported final score'));assert.equal(initial.sportsSchema.length,1);}
      let selection=null;
      if(route===bracket){
        const c=page.getByRole('button',{name:'6A',exact:true}),d=page.getByRole('button',{name:'Division II',exact:true});
        await c.click();await d.click();assert.equal(await c.getAttribute('aria-pressed'),'true');assert.equal(await d.getAttribute('aria-pressed'),'true');
        selection=(await get()).bracket;assert(selection&&selection!==initial.bracket);
      }
      const matches=[], assetPins={};
      if(pages.includes(route)){
        assert([...assets.keys()].some(x=>/^main-/.test(x)),'cold main not observed');
        for(const [chunk,r] of assets){assert(validAssetBasename(chunk));assert.equal(r.status(),200);const asset=path.join(dir,chunk), bytes=readFileSync(asset), raw=readFileSync(asset+'.map');assert.equal(sha(await r.body()),sha(bytes),'different served bytes');const map=JSON.parse(raw);assert.equal(map.version,3);assert(Array.isArray(map.sources)&&typeof map.mappings==='string');assetPins[chunk]={script:sha(bytes),map:sha(raw)};
          if(map.sources.some(s=>/football-matchups(?:\.snapshot\.json|\.ts)$/.test(s)))matches.push(chunk);
        }
        assert.equal(matches.length>0,arm==='baseline','matchup snapshot or initializer in unexpected cold arm');
      }
      assert.deepEqual(errors,[]);
      cases.push({route,status:response.status(),initial,ssr,selection,matches,assetPins});
    }finally{await context.close();}
  }
  mkdirSync('.artifacts',{recursive:true});
  writeFileSync('.artifacts/matchups-'+arm+'.json',JSON.stringify({sourceSha:expected,arm,node:process.version,browser:browser.version(),cases},null,2));
} finally {await browser?.close();try{process.kill(-worker.pid,'SIGKILL');}catch{}}
