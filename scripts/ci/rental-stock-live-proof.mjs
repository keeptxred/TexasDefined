import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {validatePins} from './property-live-mobile-pins.mjs';
export const origins=['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'];
export const widths=[320,390,1366];
export const path='/texas-investor-market-finder';
export const sourceLinks=['https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-b25003.dat','https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-b25004.dat','https://www2.census.gov/programs-surveys/acs/tech_docs/subject_definitions/2024_ACSSubjectDefinitions.pdf','https://www2.census.gov/programs-surveys/acs/tech_docs/statistical_testing/2025_Instructions_for_Stat_Testing_ACS.pdf'];
export function checkReport(r){
 for(const witness of [r.opening,r.closing]){assert.equal(witness.length,2);assert.deepEqual(witness.map(x=>x.origin),origins);for(const x of witness){assert.equal(x.status,200);assert.equal(x.worker,r.worker);}}
 assert.equal(r.inbound.length,4);const inSeen=new Set();for(const x of r.inbound){assert.ok(origins.includes(x.origin));assert.ok(['/decide/financial-tools','/property'].includes(x.path));assert.equal(x.status,200);assert.equal(x.worker,r.worker);assert.equal(x.link,path);const k=x.origin+x.path;assert.ok(!inSeen.has(k));inSeen.add(k);}
 assert.equal(r.cases.length,6);const seen=new Set();
 for(const x of r.cases){assert.ok(origins.includes(x.origin));assert.ok(widths.includes(x.width));const key=x.origin+x.width;assert.ok(!seen.has(key));seen.add(key);
  assert.equal(x.status,200);assert.equal(x.worker,r.worker);assert.equal(x.location,x.origin+path);assert.equal(x.canonical,origins[0]+path);assert.equal(x.h1,1);assert.ok(x.title.length>10&&x.description.length>=80);assert.equal(x.noindex,false);assert.equal(x.googleNoindex,false);for(const t of ['WebPage','WebApplication','BreadcrumbList'])assert.ok(x.types.includes(t));
  assert.equal(x.lazy,true);assert.equal(x.stateRate,'7.67%');assert.equal(x.harrisRate,'9.28%');assert.equal(x.harrisCount,'795,727');assert.equal(x.loving,'unstable-denominator');assert.equal(x.stateReappears,true);assert.equal(x.dealUnchanged,true);assert.equal(x.hud,'1,497 / month');assert.deepEqual(x.sources,sourceLinks);assert.equal(x.method,true);assert.equal(x.overflow,false);assert.deepEqual(x.errors,[]);assert.deepEqual(x.axe,[]);assert.equal(x.png,'stock-'+(x.origin===origins[0]?'apex':'worker')+'-'+x.width+'.png');
 }
}
async function main(){
 const e=process.env,pins={repo:e.GITHUB_REPOSITORY,ref:e.GITHUB_REF,event:e.GITHUB_EVENT_NAME,checkout:e.GITHUB_SHA,sha:e.EXPECTED_SOURCE_SHA,run:e.EXPECTED_DEPLOY_RUN,attempt:e.EXPECTED_DEPLOY_ATTEMPT,ledger:e.EXPECTED_LEDGER,worker:e.EXPECTED_WORKER};validatePins(pins);
 const require=createRequire(import.meta.url);const {chromium}=require('/tmp/td-rental-stock-live/node_modules/playwright-core');const axePath=require.resolve('/tmp/td-rental-stock-live/node_modules/axe-core/axe.min.js');
 const dir='artifacts/rental-stock-live';await mkdir(dir,{recursive:true});const worker=pins.worker;
 const witness=async()=>Promise.all(origins.map(async origin=>{const res=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'Cache-Control':'no-cache'}});assert.equal(res.status,200);assert.equal(res.headers.get('x-texasdefined-worker-version'),worker);await res.body?.cancel();return {origin,status:200,worker};}));
 const report={sourceSha:pins.sha,deployRun:pins.run,deployAttempt:pins.attempt,ledger:pins.ledger,worker,opening:await witness(),closing:[],inbound:[],cases:[]};
 for(const origin of origins)for(const hub of ['/decide/financial-tools','/property']){const res=await fetch(origin+hub,{redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'Cache-Control':'no-cache'}});assert.equal(res.status,200);assert.equal(res.headers.get('x-texasdefined-worker-version'),worker);const html=await res.text();assert.ok(html.includes('href="'+path+'"')||html.includes('href="'+origins[0]+path+'"'));report.inbound.push({origin,path:hub,status:200,worker,link:path});}
 const browser=await chromium.launch({headless:true,executablePath:e.CHROME_BIN,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{for(const origin of origins)for(const width of widths){
  const context=await browser.newContext({viewport:{width,height:950},serviceWorkers:'block',extraHTTPHeaders:{'Cache-Control':'no-cache'}});
  try{const page=await context.newPage(),errors=[];page.on('pageerror',x=>errors.push(String(x.message)));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin)&&/\.(?:js|css)(?:\?|$)/.test(r.url()))errors.push('Asset '+r.status());});
   const res=await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:45000});assert.ok(res);await page.locator('[aria-labelledby="market-data-title"][data-hydrated="true"]').waitFor({timeout:45000});
   const deal=page.locator('[aria-labelledby="deal-inputs"][data-hydrated="true"]');await deal.waitFor();const inputs=await deal.locator('input').all();assert.equal(inputs.length,3);for(const [i,v] of ['200000','1500','7'].entries())await inputs[i].fill(v);const prior=await Promise.all(inputs.map(x=>x.inputValue()));const priorText=await deal.innerText();
   const item={origin,width,status:res.status(),worker:res.headers()['x-texasdefined-worker-version'],location:page.url(),canonical:await page.locator('link[rel=canonical]').getAttribute('href'),h1:await page.locator('h1').count(),title:await page.title(),description:await page.locator('meta[name=description]').getAttribute('content')};
   assert.equal(await page.locator('link[rel=canonical]').count(),1);assert.equal(await page.locator('meta[name=description]').count(),1);
   const meta=await page.evaluate(()=>{const get=n=>[...document.querySelectorAll('meta[name="'+n+'"]')].map(x=>x.content).join(' ');const types=[];function scan(x){if(!x||typeof x!=='object')return;if(x['@type'])types.push(...[].concat(x['@type']));if(Array.isArray(x))x.forEach(scan);else if(x['@graph'])scan(x['@graph']);}for(const s of document.querySelectorAll('script[type="application/ld+json"]'))scan(JSON.parse(s.textContent));return {robots:get('robots'),google:get('googlebot'),types};});
   item.noindex=/\bnoindex\b/i.test(meta.robots+' '+(res.headers()['x-robots-tag']||''));item.googleNoindex=/\bnoindex\b/i.test(meta.google);item.types=meta.types;
   for(const href of ['/browse/cities','/decide/financial-tools','/property'])assert.ok(await page.locator('a[href="'+href+'"]').count(),href);
   const search=page.getByLabel(/Search place name or Census GEOID/);await search.fill('0500000US48201');assert.match(await page.locator('table').first().innerText(),/Harris County/);
   const stock=page.locator('details[data-rental-stock-context]');assert.equal(await stock.count(),1);assert.equal(await stock.getAttribute('open'),null);assert.equal(await stock.locator('[data-rental-stock-ready]').count(),0);item.lazy=true;await stock.locator('summary').click();await stock.locator('[data-rental-stock-ready="true"]').waitFor();
   const state=stock.locator('[data-rental-stock-geoid="0400000US48"]');await state.waitFor();assert.match(await state.locator('[data-rental-vacancy-rate]').innerText(),/^7\.67%/);assert.match(await state.innerText(),/4,113,561/);item.stateRate='7.67%';
   await page.getByRole('button',{name:'Compare Harris County, Texas',exact:true}).click();const harris=stock.locator('[data-rental-stock-geoid="0500000US48201"]');await harris.waitFor();assert.match(await harris.locator('[data-rental-vacancy-rate]').innerText(),/^9\.28%/);assert.match(await harris.innerText(),/795,727/);assert.equal(await state.count(),0);item.harrisRate='9.28%';item.harrisCount='795,727';
   await page.getByRole('button',{name:'Clear comparison',exact:true}).click();await state.waitFor();
   await search.fill('0500000US48301');await page.getByRole('button',{name:'Compare Loving County, Texas',exact:true}).click();const loving=stock.locator('[data-rental-stock-geoid="0500000US48301"]');await loving.waitFor();item.loving=await loving.locator('[data-rental-vacancy-rate]').getAttribute('data-rental-vacancy-rate');assert.equal(item.loving,'unstable-denominator');assert.match(await loving.innerText(),/lower 90% confidence bound includes zero/);
   await page.getByRole('button',{name:'Clear comparison',exact:true}).click();await state.waitFor();item.stateReappears=true;
   const method=await stock.innerText();for(const phrase of ['2020–2024 ACS 5-Year Estimates','not an inventory of available properties','not the Census Data Profile DP04','never fills any property scenario'])assert.ok(method.includes(phrase),phrase);item.method=true;
   item.sources=[];for(const href of sourceLinks){assert.equal(await stock.locator('a[href="'+href+'"]').count(),1);item.sources.push(href);}
   const hud=page.locator('details[data-market-context]');await hud.locator('summary').click();await page.locator('[data-market-context-body][data-hydrated="true"]').waitFor();const county=hud.getByRole('combobox',{name:'Benchmark county',exact:true});assert.equal(await county.inputValue(),'');await county.selectOption('48201');await hud.getByText(/1,497 \/ month/).first().waitFor();item.hud='1,497 / month';
   assert.deepEqual(await Promise.all(inputs.map(x=>x.inputValue())),prior);assert.equal(await deal.innerText(),priorText);item.dealUnchanged=true;
   await page.addScriptTag({path:axePath});item.axe=await page.evaluate(async()=>{const a=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));});
   item.overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);item.errors=errors;item.png='stock-'+(origin===origins[0]?'apex':'worker')+'-'+width+'.png';await page.screenshot({path:dir+'/'+item.png,fullPage:true});report.cases.push(item);
  }finally{await context.close()}
 }}finally{await browser.close()}
 report.closing=await witness();checkReport(report);await writeFile(dir+'/report.json',JSON.stringify(report,null,2)+'\n');console.log('Exact rental stock reader cases: '+report.cases.length);
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])await main();
