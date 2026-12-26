// One-off live property acceptance; run only when the expected signed Worker is current.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const worker=process.env.EXPECTED_WORKER;
assert(/^[0-9a-f-]{36}$/.test(worker??''),'provide latest signed Worker');
const publicOrigin='https://texasdefined.com';
const direct='https://texasdefined-site.freddy-coppola.workers.dev';
const paths=['/learn/appraisal-districts','/browse/cities','/texas-investor-property-screener','/texas-investor-market-finder','/property'];
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--disable-dev-shm-usage','--no-sandbox']});
const evidence=[];
try{
 for(const width of [320,390]){
  const context=await b.newContext({viewport:{width,height:950},serviceWorkers:'block'});
  try{
   const page=await context.newPage();let errors=[];page.on('pageerror',e=>errors.push(String(e.message)));
   for(const path of paths){
    errors=[];const res=await page.goto(publicOrigin+path,{waitUntil:'domcontentloaded',timeout:45000});
    assert.equal(res.status(),200);assert.equal(res.headers()['x-texasdefined-worker-version'],worker);assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('link[rel=canonical]').count(),1);assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),publicOrigin+path);
    const directRes=width===320?await context.request.get(direct+path,{timeout:20000,maxRedirects:0}):null;
    if(directRes){assert.equal(directRes.status(),200);assert.equal(directRes.headers()['x-texasdefined-worker-version'],worker);}
    if(path===paths[0]||path===paths[1]){const expected=path===paths[0]?"Find official appraisal-district contacts for all 254 Texas counties. Check property records, appraisal notices, exemptions and protest deadlines.":"Browse Texas cities and towns by county and region. Search 1,230 legal municipalities and compare historical Census housing and household data.";assert.equal(await page.locator('meta[name="description"]').count(),1);assert.equal(await page.locator('meta[name="description"]').getAttribute('content'),expected);}
    if(path===paths[0])assert.equal(await page.getByRole('link',{name:/^Official .* County appraisal-district contact directory \(Texas Comptroller\)$/}).count(),254);
    if(path===paths[1]){
     const root=page.locator('[data-statewide-municipality-explorer][data-hydrated="true"]');await root.waitFor({timeout:45000});
     await root.getByLabel('Place name or GEOID',{exact:true}).fill('4835000');assert.match(await root.getByRole('status').innerText(),/^1 matching legal places/);
     assert.match(await root.locator('[data-municipality-geoid]').innerText(),/27\.2 minutes/);await root.getByRole('button',{name:'Compare Houston city 4835000'}).click();assert.match(await root.innerText(),/64,813/);
    }
    if(path===paths[2]){
     const root=page.locator('[aria-labelledby="county-housing-value-title"][data-hydrated="true"]');await root.waitFor({timeout:45000});const toggle=root.locator('button[aria-controls="county-housing-value-controls"]');const panel=root.locator('#county-housing-value-controls');assert.equal(await toggle.count(),1);assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert.equal(await root.getByRole('button',{name:'Open free county value screener',exact:true}).count(),1);assert.equal(await root.getByRole('button',{name:'Hide county value screener',exact:true}).count(),0);assert.equal(await panel.isVisible(),false);await toggle.click();assert.equal(await toggle.getAttribute('aria-expanded'),'true');assert.equal(await root.getByRole('button',{name:'Open free county value screener',exact:true}).count(),0);assert.equal(await root.getByRole('button',{name:'Hide county value screener',exact:true}).count(),1);assert.equal(await panel.isVisible(),true);
     await root.getByRole('combobox',{name:'County',exact:true}).selectOption('48085');const result=root.getByTestId('county-value-count-48085');assert.match(await result.innerText(),/22,896/);
     await root.getByRole('spinbutton',{name:'Minimum reported value ($, optional)'}).fill('250000');await root.getByRole('spinbutton',{name:'Reported value strictly below ($)'}).fill('400000');assert.match(await result.innerText(),/65,439/);await toggle.click();assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert.equal(await panel.isVisible(),false);assert.equal(await root.getByRole('button',{name:'Open free county value screener',exact:true}).count(),1);
    }
    if(path===paths[3]){
     await page.locator('[aria-labelledby="market-data-title"][data-hydrated="true"]').waitFor({timeout:45000});
     await page.getByLabel(/Search place name or Census GEOID/).fill('0500000US48201');assert.match(await page.locator('table').first().innerText(),/Harris County/);assert.match(await page.locator('table').first().innerText(),/1,401/);
     const root=page.locator('details[data-market-context]');await root.locator('summary').click();await page.locator('[data-market-context-body][data-hydrated="true"]').waitFor({timeout:45000});await root.getByRole('combobox',{name:'Benchmark county',exact:true}).selectOption('48201');
     assert.match(await root.innerText(),/1,497 \/ month/);
    }
    if(path===paths[4])for(const href of paths.slice(0,4))assert.ok(await page.locator('a[href="'+href+'"]').count(),href);
    const dimensions=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);assert.equal(dimensions[0],width);assert(dimensions[1]<=width+1);assert.deepEqual(errors,[]);
    evidence.push({width,path,status:res.status(),worker:res.headers()['x-texasdefined-worker-version'],directStatus:directRes?.status()??null,dimensions});
   }
  }finally{await context.close()}
 }
 // Recheck both actual origins at close so a same-source Worker redeploy cannot silently supersede the evidence.
 const closing=await b.newContext({serviceWorkers:'block'});
 try{
  for(const origin of [publicOrigin,direct]){
   const res=await closing.request.get(origin+'/property',{timeout:20000,maxRedirects:0,headers:{'Cache-Control':'no-cache'}});
   assert.equal(res.status(),200);assert.equal(res.headers()['x-texasdefined-worker-version'],worker,'closing Worker drift');
  }
 }finally{await closing.close()}
 console.log(JSON.stringify({sourceSha:process.env.EXPECTED_SOURCE_SHA,deployRun:process.env.EXPECTED_DEPLOY_RUN,deployAttempt:process.env.EXPECTED_DEPLOY_ATTEMPT,ledger:process.env.EXPECTED_LEDGER,worker,evidence},null,2));
}finally{await b.close()}
