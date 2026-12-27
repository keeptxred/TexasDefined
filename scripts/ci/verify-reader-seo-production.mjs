import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { readerSeoPaths, readerSeoDescriptionValid, READER_SEO_LANDMARKS } from './reader-seo-release-scope.mjs';
const require=createRequire(import.meta.url);
const plan=JSON.parse(readFileSync('.artifacts/production-change-plan.json','utf8'));
const sha=process.env.GITHUB_SHA, expectedWorker=process.env.EXPECTED_DEPLOYED_WORKER_VERSION;
assert.match(sha||'',/^[a-f0-9]{40}$/i); assert.ok(expectedWorker);
assert.equal(plan.head,sha);
const paths=readerSeoPaths(plan.changedFiles);
assert.deepEqual(plan.readerSeoPages,paths);
assert.ok(paths.length>0&&paths.length<=15);
const apex='https://texasdefined.com', worker='https://texasdefined-site.freddy-coppola.workers.dev';
const specs=paths.map(path=>({path,origin:apex,width:1366}));
if(paths.includes('/corporate-events')) specs.push({path:'/corporate-events',origin:apex,width:390},{path:'/corporate-events',origin:worker,width:1366},{path:'/corporate-events',origin:worker,width:390});
assert.ok(specs.length<=18);
const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH||'/tmp/texasdefined-five-hub-qa/node_modules/playwright-core');
const out='artifacts/scoped-reader-seo-responsive';mkdirSync(out,{recursive:true});
const report={sha,expectedWorker,planPaths:paths,cases:[],failures:[],note:'Dallas count is tested against actual metadata wording and native source count contract, not claimed independently reconstructed from page results. Alias statuses are separate existing ordinary redirect evidence.'};
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try {
  for(const spec of specs){
    const context=await browser.newContext({viewport:{width:spec.width,height:900},serviceWorkers:'block'});
    await context.route('**/*',route=>{const u=new URL(route.request().url());return (u.origin===spec.origin||u.origin===apex)?route.continue():route.abort();});
    const rec={...spec,checks:[]};
    try {
      const page=await context.newPage();
      const res=await page.goto(spec.origin+spec.path+'?__td_reader_seo='+sha,{waitUntil:'domcontentloaded',timeout:30000});
      assert.ok(res); assert.equal(res.status(),200); assert.equal(new URL(res.url()).origin,spec.origin);assert.equal(new URL(res.url()).pathname,spec.path);
      rec.worker=res.headers()['x-texasdefined-worker-version'];assert.equal(rec.worker,expectedWorker);
      await page.locator('h1').first().waitFor({state:'visible',timeout:10000});
      rec.h1=await page.locator('h1').first().innerText(); rec.h1Count=await page.locator('h1').count();assert.equal(rec.h1Count,1);assert.ok(rec.h1.trim());
      rec.title=await page.title(); assert.ok(rec.title.trim()); assert.equal(await page.locator('head title').count(),1);
      const canonical=await page.locator('head link[rel="canonical"]').all();assert.equal(canonical.length,1);rec.canonical=await canonical[0].getAttribute('href');assert.equal(rec.canonical,apex+spec.path);
      rec.robots=await page.locator('head meta[name="robots"]').getAttribute('content');assert.ok(rec.robots&&!/noindex|nofollow/i.test(rec.robots));
      const description=await page.locator('head meta[name="description"]').getAttribute('content');
      assert.ok(description&&readerSeoDescriptionValid(spec.path,description),spec.path+' exact description mismatch');
      rec.description=description;
      if(READER_SEO_LANDMARKS.includes(spec.path)){rec.mainCount=await page.locator('main').count();rec.skipTargetCount=await page.locator('[id="main"]').count();assert.equal(rec.mainCount,1);assert.equal(rec.skipTargetCount,1);}
      if(spec.path==='/corporate-events') await page.locator('main#main [data-corporate-hydrated="true"]').waitFor({state:'visible',timeout:15000});
      rec.screenshot=spec.path.slice(1).replaceAll('/','-')+'-'+(spec.origin===apex?'apex':'worker')+'-'+spec.width+'.png';
      await page.screenshot({path:out+'/'+rec.screenshot,animations:'disabled',fullPage:false,timeout:15000});
      rec.checks=['exact Worker and URL','HTTP 200','one H1/title','canonical and robots','exact scoped search description or nonempty unchanged description','required landmark and corporate hydration when applicable','screenshot'];rec.pass=true;
    }catch(e){rec.pass=false;report.failures.push({...spec,error:String(e).slice(0,400)});}
    finally{report.cases.push(rec);await context.close();}
  }
}finally{await browser.close();writeFileSync(out+'/report.json',JSON.stringify(report,null,2));}
assert.equal(report.cases.length,specs.length);assert.equal(new Set(report.cases.map(c=>c.path+'|'+c.origin+'|'+c.width)).size,specs.length);assert.ok(report.cases.every(c=>c.pass&&c.screenshot));assert.equal(report.failures.length,0);
