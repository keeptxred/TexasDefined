#!/usr/bin/env node
// Exact two held readers; local diagnostic only, no deployment or workflow dispatch.
// Requires installed pinned Playwright-core 1.56.1 and axe-core 4.10.3, real Chromium.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {accessSync,constants} from 'node:fs';
const ORIGIN='https://texasdefined.com';
const SHA='588febd32a5fdcf2b657d61974955f8a24d12c0b';
const WORKER='9e8e9b09-30a2-40ec-9b78-b5e12909ee87';
const PATHS=['/article/james-bowie-texas-alamo-life-legend','/article/audie-murphy-texas-war-hero-actor'];
const WIDTHS=[1366,390];
const SPECS=PATHS.flatMap(path=>WIDTHS.map(width=>({path,width})));
const EXPECTED_HERO={
 [PATHS[0]]:{1366:{file:'held-bowie-knife-1200.webp',bytes:204272},390:{file:'held-bowie-knife-640.webp',bytes:61724}},
 [PATHS[1]]:{1366:{file:'held-audie-murphy-1104.webp',bytes:218602},390:{file:'held-audie-murphy-640.webp',bytes:97772}},
};
const expectedHero=(spec)=>EXPECTED_HERO[spec.path]?.[spec.width];
export function validateLocalHero(d,spec) {
 const hero=expectedHero(spec);
 assert.ok(hero);
 assert.equal(d.heroCurrentSrc,ORIGIN+'/images/editorial/optimized/'+hero.file);
 assert.equal(d.heroResource?.decodedBodySize,hero.bytes);
 assert.ok([d.heroResource.startTime,d.heroResource.responseStart,d.heroResource.responseEnd].every(Number.isFinite));
 assert.ok(d.heroResource.startTime<=d.heroResource.responseStart&&d.heroResource.responseStart<=d.heroResource.responseEnd);
 assert.ok(d.heroNaturalWidth>0&&d.heroNaturalHeight>0);
 assert.ok(d.synthetic?.supported.includes('largest-contentful-paint'));
 assert.ok(Number.isFinite(d.synthetic?.LCP)&&d.synthetic.LCP>0);
 assert.ok(Number.isFinite(d.nav?.responseStart)&&d.nav.responseStart>0);
 assert.ok(d.nav.responseEnd>=d.nav.responseStart);
 return true;
}
const ASSET_TYPES=new Set(['script','stylesheet','image','font','media','manifest']);
export function requestAllowed({method,url,kind,documentAttempts,path}){
 const u=new URL(url);
 if(!['GET','HEAD'].includes(method)||u.origin!==ORIGIN||u.username||u.password)return false;
 if(kind==='document') return method==='GET'&&documentAttempts===1&&u.pathname===path&&u.searchParams.get('__td_held_diagnostic')===SHA&&[...u.searchParams].length===1;
 return ASSET_TYPES.has(kind)&&!/^\/(?:api|admin|auth|private|preview|draft|email)(?:\/|$)/i.test(u.pathname);
}
export function maxSessionCLS(entries){
 let max=0,sum=0,first=-Infinity,last=-Infinity;
 for(const e of entries.filter(x=>!x.hadRecentInput).sort((a,b)=>a.startTime-b.startTime)){
  if(e.startTime-last>=1000||e.startTime-first>=5000){sum=0;first=e.startTime;}
  last=e.startTime;sum+=e.value;max=Math.max(max,sum);
 }
 return max;
}
export function validateContrast(result){
 assert.deepEqual(result.map(x=>x.mode),['light','dark']);
 assert.notEqual(result[0].backgroundColor,result[1].backgroundColor,'theme colors must actually differ');
 for(const mode of result){
  assert.equal(mode.panelCount,1);assert.equal(mode.solidAlpha,255);assert.equal(mode.backgroundImage,'none');assert.equal(mode.panelOpacity,1);
  assert.equal(mode.targets.length,3);
  for(const target of mode.targets){
   assert.equal(target.alpha,255);assert.ok(Number.isFinite(target.ratio)&&target.ratio>=4.5);
  }
 }
 return true;
}
export function validateReader(d,spec){
 assert.ok(PATHS.includes(spec.path)&&WIDTHS.includes(spec.width));
 assert.equal(d.status,200);assert.equal(d.worker,WORKER);
 assert.equal(d.finalUrl,ORIGIN+spec.path+'?__td_held_diagnostic='+SHA);
 assert.equal(d.documentAttempts,1);assert.equal(d.viewport,spec.width);
 assert.deepEqual(d.canonicals,[ORIGIN+spec.path]);
 const tokens=d.robots.flatMap(x=>x.toLowerCase().split(',').map(y=>y.trim()));
 assert.ok(tokens.includes('noindex')&&tokens.includes('follow')&&!tokens.includes('index')&&!tokens.includes('nofollow'));
 const header=d.xRobots?.toLowerCase().split(',').map(x=>x.trim())??[];
 assert.ok(!header.includes('index')&&!header.includes('nofollow'));
 assert.equal(d.h1,1);assert.equal(d.main,1);assert.equal(d.overflow,false);
 assert.equal(d.skipFocused,true);assert.equal(d.skipReached,true);
 assert.equal(d.heroLoaded,true);assert.equal(d.pageErrors.length,0);
 assert.ok(d.allowedStatic<=70);assert.equal(d.staticCapExceeded,false);assert.ok(validateContrast(d.contrast));assert.ok(validateLocalHero(d,spec));
 return true;
}
export function summarizeAxe(a){
 assert.equal(a.testEngine.name,'axe-core');
 assert.equal(a.testEngine.version,'4.10.3');
 return {version:a.testEngine.version,violations:a.violations.map(x=>({id:x.id,impact:x.impact,targets:x.nodes.map(y=>y.target)})),incomplete:a.incomplete.map(x=>({id:x.id,targets:x.nodes.map(y=>y.target)})),passes:a.passes.length,inapplicable:a.inapplicable.length};
}
function selfTest(){
 assert.equal(SPECS.length,4);assert.equal(new Set(SPECS.map(s=>s.path+':'+s.width)).size,4);
 const path=PATHS[0],url=ORIGIN+path+'?__td_held_diagnostic='+SHA;
 const ok={method:'GET',url,kind:'document',documentAttempts:1,path};
 assert.ok(requestAllowed(ok));
 for(const change of [{method:'POST'},{method:'HEAD'},{documentAttempts:2},{url:ORIGIN+PATHS[1]},{url:url+'&bad=1'},{url:url.replace('texasdefined.com','example.com')},{url:url.replace(SHA,'a'.repeat(40))},{kind:'fetch'},{kind:'xhr'}]) assert.equal(requestAllowed({...ok,...change}),false);
 assert.ok(requestAllowed({...ok,url:ORIGIN+'/assets/main.js',kind:'script'}));
 assert.equal(requestAllowed({...ok,url:'https://example.com/image.jpg',kind:'image'}),false);
 assert.equal(maxSessionCLS([{startTime:0,value:.02},{startTime:500,value:.03},{startTime:600,value:.7,hadRecentInput:true},{startTime:1800,value:.08}]),.08);
 assert.equal(requestAllowed({...ok,url:ORIGIN+'/api/anything',kind:'script'}),false);
 const contrast=['light','dark'].map(mode=>({mode,panelCount:1,backgroundColor:mode==='light'?'rgb(30 20 10)':'rgb(20 10 5)',solidAlpha:255,backgroundImage:'none',panelOpacity:1,targets:Array(3).fill({alpha:255,ratio:12})}));
 assert.ok(validateContrast(contrast));assert.throws(()=>validateContrast([{...contrast[0],solidAlpha:200},contrast[1]]));assert.throws(()=>validateContrast([{...contrast[0],targets:Array(3).fill({alpha:255,ratio:3})},contrast[1]]));
 const d={status:200,worker:WORKER,finalUrl:url,documentAttempts:1,viewport:1366,canonicals:[ORIGIN+path],robots:['noindex, follow'],h1:1,main:1,overflow:false,skipFocused:true,skipReached:true,heroLoaded:true,pageErrors:[],contrast,allowedStatic:40,staticCapExceeded:false,heroCurrentSrc:ORIGIN+'/images/editorial/optimized/held-bowie-knife-1200.webp',heroNaturalWidth:1200,heroNaturalHeight:1721,heroResource:{decodedBodySize:204272,startTime:2500,responseStart:2700,responseEnd:2713},synthetic:{supported:['largest-contentful-paint'],LCP:2800},nav:{responseStart:2490,responseEnd:2501}};
 assert.ok(validateReader(d,SPECS[0]));
 for(const bad of [{worker:'wrong'},{documentAttempts:2},{robots:['index,follow']},{xRobots:'index'},{overflow:true},{skipReached:false},{heroLoaded:false},{pageErrors:['error']},{viewport:390},{canonicals:[]},{heroCurrentSrc:ORIGIN+'/media/remote'},{heroResource:{...d.heroResource,decodedBodySize:777300}},{heroNaturalHeight:0},{synthetic:{supported:[],LCP:null}},{nav:{responseStart:0,responseEnd:1}}]) assert.throws(()=>validateReader({...d,...bad},SPECS[0]));
 for(const spec of SPECS){const hero=expectedHero(spec);assert.ok(validateLocalHero({...d,heroCurrentSrc:ORIGIN+'/images/editorial/optimized/'+hero.file,heroResource:{...d.heroResource,decodedBodySize:hero.bytes}},spec));}
 const axe={testEngine:{name:'axe-core',version:'4.10.3'},violations:[],incomplete:[{id:'contrast',nodes:[{target:['#sample']}]}],passes:[{}],inapplicable:[]};
 assert.equal(summarizeAxe(axe).incomplete.length,1);assert.throws(()=>summarizeAxe({...axe,testEngine:{name:'axe-core',version:'4.1'}}));
 console.log('PASS exact four-case scope, GET-only request controls, Worker and hold gates, responsive local hero identity and decoded bytes, valid timing, CLS grouping, axe engine and unresolved checks');
}
async function run(){
 assert.match(SHA,/^[0-9a-f]{40}$/,'Require exact signed source before any navigation');
 assert.match(WORKER,/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,'Require exact signed Worker before any navigation');
 // Fail before any navigation if exact local dependencies or executable are unavailable.
 const req=createRequire(import.meta.url);
 const playwrightPath=process.env.PLAYWRIGHT_CORE_PATH||'playwright-core';
 const axePath=process.env.AXE_CORE_PATH||'axe-core';
 const chrome=process.env.CHROME_BIN;
 assert.ok(chrome,'CHROME_BIN must be an existing Chromium executable');
 accessSync(chrome,constants.X_OK);
 const {chromium}=req(playwrightPath), axe=req(axePath);
 assert.equal(req(requirePackageJson(playwrightPath)).version,'1.56.1');
 assert.equal(axe.version,'4.10.3');
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const cases=[],browserVersion=browser.version();
 try {
  for(const spec of SPECS){
   const context=await browser.newContext({viewport:{width:spec.width,height:900},serviceWorkers:'block',extraHTTPHeaders:{'Cache-Control':'no-cache'}});
   const record={...spec,documentAttempts:0,allowedStatic:0,staticCapExceeded:false,blockedByType:{},pageErrors:[]};
   let networkFrozen=false;
   try{
    await context.route('**/*',async route=>{
     const q=route.request(),kind=q.resourceType();
     if(kind==='document')record.documentAttempts++;
     if(!networkFrozen&&requestAllowed({method:q.method(),url:q.url(),kind,documentAttempts:record.documentAttempts,path:spec.path})){
      if(kind==='document')return route.continue();
      if(record.allowedStatic<70){record.allowedStatic++;return route.continue();}
      record.staticCapExceeded=true;
     }
     record.blockedByType[kind]=(record.blockedByType[kind]??0)+1;
     return route.abort();
    });
    const page=await context.newPage();
    page.on('pageerror',e=>record.pageErrors.push(String(e).slice(0,300)));
    await page.addInitScript(()=>{
     const r={lcp:[],cls:[],longtask:[],supported:[]};window.__heldDiagnostic=r;
     for(const type of ['largest-contentful-paint','layout-shift','longtask']){
      if(!PerformanceObserver.supportedEntryTypes.includes(type))continue;
      r.supported.push(type);
      new PerformanceObserver(list=>{
       for(const e of list.getEntries()){
        if(type==='largest-contentful-paint')r.lcp.push({startTime:e.startTime,size:e.size,tag:e.element?.tagName??null,id:e.element?.id??null,resource:e.url?new URL(e.url,location.href).origin===location.origin?new URL(e.url,location.href).pathname:null:null});
        else if(type==='layout-shift')r.cls.push({startTime:e.startTime,value:e.value,hadRecentInput:e.hadRecentInput});
        else r.longtask.push({startTime:e.startTime,duration:e.duration});
       }
      }).observe({type,buffered:true});
     }
    });
    const res=await page.goto(ORIGIN+spec.path+'?__td_held_diagnostic='+SHA,{waitUntil:'domcontentloaded',timeout:30000});
    record.status=res?.status();record.worker=res?.headers()['x-texasdefined-worker-version'];
    record.xRobots=res?.headers()['x-robots-tag']??null;record.finalUrl=page.url();
    // Do not perform additional reads or enter other routes after a failed identity.
    assert.equal(record.status,200);assert.equal(record.worker,WORKER);
    await page.locator('main h1').waitFor({state:'visible',timeout:10000});
    await page.waitForFunction(()=>{const i=document.querySelector('main img');return i?.complete&&i.naturalWidth>0},{},{timeout:10000});
    // Fixed bounded observation window before keyboard interaction; synthetic, not field CWV.
    await page.waitForTimeout(3000);
    const d=await page.evaluate(()=>{
     const n=performance.getEntriesByType('navigation')[0], p=window.__heldDiagnostic;
     const image=document.querySelector('main img');
     const rt=image?.currentSrc?performance.getEntriesByName(image.currentSrc,'resource').at(-1):null;
     return {heroCurrentSrc:image?.currentSrc??null,heroNaturalWidth:image?.naturalWidth??0,heroNaturalHeight:image?.naturalHeight??0,heroResource:rt?{startTime:rt.startTime,responseStart:rt.responseStart,responseEnd:rt.responseEnd,transferSize:rt.transferSize,decodedBodySize:rt.decodedBodySize}:null,viewport:innerWidth,h1:document.querySelectorAll('h1').length,main:document.querySelectorAll('main').length,overflow:document.documentElement.scrollWidth>innerWidth+1,canonicals:[...document.querySelectorAll('link[rel=canonical]')].map(x=>x.href),robots:[...document.querySelectorAll('meta[name=robots]')].map(x=>x.content),heroLoaded:!!image?.naturalWidth,nav:n?{responseStart:n.responseStart,domContentLoadedEventEnd:n.domContentLoadedEventEnd,transferSize:n.transferSize,responseEnd:n.responseEnd}:null,observations:p,resourceCount:performance.getEntriesByType('resource').length};
    });
    Object.assign(record,d);
    const obs=d.observations;
    record.synthetic={timing:d.nav,supported:obs.supported,LCP:obs.lcp.at(-1)?.startTime??null,LCPDetail:obs.lcp.at(-1)??null,CLS:obs.supported.includes('layout-shift')?maxSessionCLS(obs.cls):null,longTaskCount:obs.supported.includes('longtask')?obs.longtask.length:null,longTaskTotalMs:obs.supported.includes('longtask')?obs.longtask.reduce((a,e)=>a+e.duration,0):null,notINPOrFieldCWV:true};
    delete record.observations;
    networkFrozen=true; // No further requests for contrast, keyboard, or injected axe.
    record.contrast=await page.evaluate(()=>{
     const root=document.documentElement,hadDark=root.classList.contains('dark');
     const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
     const ctx=canvas.getContext('2d',{willReadFrequently:true});
     const px=value=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=value;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data]};
     const lum=rgb=>rgb.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
     const result=[];
     try{
      for(const mode of ['light','dark']){
       root.classList.toggle('dark',mode==='dark');
       const panels=document.querySelectorAll('[data-held-history-opaque-title="true"]'),panel=panels[0];
       if(!panel)throw Error('Missing held history title panel');
       const cs=getComputedStyle(panel),bg=px(cs.backgroundColor),bgl=lum(bg);
       const targets=['.eyebrow','h1','p.max-w-2xl'].map(selector=>{
        const element=panel.querySelector(selector);if(!element)throw Error('Missing title target '+selector);
        const color=getComputedStyle(element).color,fg=px(color),fgl=lum(fg);
        return {selector,color,alpha:fg[3],ratio:(Math.max(bgl,fgl)+.05)/(Math.min(bgl,fgl)+.05)};
       });
       result.push({mode,panelCount:panels.length,backgroundColor:cs.backgroundColor,solidAlpha:bg[3],backgroundImage:cs.backgroundImage,panelOpacity:Number(cs.opacity),targets});
      }
     }finally{root.classList.toggle('dark',hadDark)}
     return result;
    });
    await page.keyboard.press('Tab');
    record.skipFocused=await page.evaluate(()=>document.activeElement?.getAttribute('href')==='#main'&&document.activeElement.getBoundingClientRect().width>0);
    await page.keyboard.press('Enter');
    record.skipReached=await page.evaluate(()=>location.hash==='#main'&&(document.activeElement?.id==='main'||document.querySelector('main')?.contains(document.activeElement)));
    // Browser URL hash can now differ; identity refers only to the original document request.
    await page.addScriptTag({content:axe.source});
    assert.equal(await page.evaluate(()=>window.axe?.version),'4.10.3');
    const a=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
    record.axe=summarizeAxe(a);
    record.scopePass=validateReader(record,spec);
    record.accessibilityNeedsReview=record.axe.violations.length>0||record.axe.incomplete.length>0;
    cases.push(record);
   }catch(e){record.error=String(e);cases.push(record);break;}
   finally{await context.close()}
  }
 }finally{await browser.close()}
 console.log(JSON.stringify({source:SHA,expectedWorker:WORKER,browser:'Chromium',browserVersion,expectedCases:4,cases,completed:cases.length===4&&cases.every(x=>x.scopePass),limitations:'Single synthetic sample per viewport, no Lighthouse score or field CWV, no INP, request-fenced same-origin assets only; axe incomplete requires manual review; no reindex or automatic certification'},null,2));
 if(cases.length!==4||!cases.every(x=>x.scopePass))process.exitCode=1;
}
function requirePackageJson(p){
 // Existing pinned package may be specified as an absolute package directory.
 return p.endsWith('/')?p+'package.json':p+'/package.json';
}
if(process.argv.includes('--self-test'))selfTest();else await run();
