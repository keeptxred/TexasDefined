import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('/tmp/texasdefined-wp-qa/node_modules/playwright-core');
const root='src/data/property/city-rates/';
const years=JSON.parse(readFileSync(root+'index.json','utf8')).years;
const current=JSON.parse(readFileSync(root+years.at(-1)+'.json','utf8'));
const houston=current.rows.find(r=>r[0]==='101-124-03');
assert.ok(houston,'Houston municipal ID');
const expected=(300000*houston[3]/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
const path='/texas-city-property-tax-rates';
const origins=['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'];
const report={sourceCommit:process.env.GITHUB_SHA,sourceHash:current.sourceSha256,year:current.year,checks:[]};
mkdirSync('artifacts/city-tax-rate-qa',{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox']});
try{
 for(const origin of origins){
  const sitemap = await fetch(origin+'/sitemap.xml',{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(30000)});
  assert.equal(sitemap.status,200,'primary sitemap '+origin);
  const xml=await sitemap.text();
  assert.equal(xml.split('<loc>https://texasdefined.com'+path+'</loc>').length-1,1,'exact single canonical city tool sitemap entry '+origin);
 }
 // Actual non-JavaScript SSR: source data and accessible labels survive, while
 // every interactive control remains disabled until the route's own effect commits.
 for(const origin of origins){
  const context=await browser.newContext({viewport:{width:390,height:950},javaScriptEnabled:false});
  try {
   const p=await context.newPage();
   const response=await p.goto(origin+path,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(response.status(),200);
   const section=p.locator('[data-city-tax-hydrated="false"]');await section.waitFor();
   const search=section.getByRole('searchbox',{name:'Search city, county or official ID'});
   assert.equal(await search.isDisabled(),true);
   const controls=section.locator('input,select,button');assert.ok(await controls.count()>10);
   assert.equal(await controls.evaluateAll(nodes=>nodes.every(n=>n.disabled)),true);
   assert.equal(await section.getByRole('table',{name:new RegExp(current.year+' official municipal')}).locator('tbody tr').count(),25);
   assert.equal(await p.getByRole('spinbutton',{name:'Taxable property value ($)'}).isDisabled(),true);
  } finally{await context.close()}
 }
 for(const origin of origins) for(const width of [320,390,1366]){
  const context=await browser.newContext({viewport:{width,height:950},acceptDownloads:true});
  const p=await context.newPage();const errors=[];const observations=[];p.on('pageerror',e=>errors.push(e.message));
  try{
   const response=await p.goto(origin+path,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(response.status(),200);
   await p.getByRole('heading',{name:'Texas City Property Tax Rates',exact:true}).waitFor({timeout:30000});
   assert.equal(await p.locator('h1').count(),1);
   assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://texasdefined.com'+path);
   assert.equal(await p.locator('html').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true,'no page horizontal overflow');
   const ready=p.locator('[data-city-tax-hydrated="true"]');await ready.waitFor({timeout:30000});
   const search=ready.getByRole('searchbox',{name:'Search city, county or official ID'});assert.equal(await search.isEnabled(),true);
   observations.push(await p.evaluate(()=>({stage:'route-ready',root:document.documentElement.dataset.tdRootHydrated,query:document.querySelector('input[type=search]')?.value,status:document.getElementById('city-tax-search-status')?.textContent})));
   await search.pressSequentially('101-124-03');
   await ready.getByText(/1 matching records\. Showing 1–1\./).waitFor();
   const table=p.getByRole('table',{name:new RegExp(current.year+' official municipal')});
   const row=table.getByRole('row').filter({hasText:'101-124-03'});await row.waitFor();
   assert.equal(await row.count(),1);assert.equal(await table.locator('tbody tr').count(),1);
   observations.push(await p.evaluate(()=>({stage:'search-filter',root:document.documentElement.dataset.tdRootHydrated,query:document.querySelector('input[type=search]')?.value,status:document.getElementById('city-tax-search-status')?.textContent})));
   const t=await row.innerText();for(const name of ['Fort Bend','Harris','Montgomery'])assert.ok(t.includes(name));
   assert.ok(t.includes(houston[3].toFixed(6))&&t.includes(houston[4].toFixed(6)));
   await row.getByRole('checkbox').check();
   await p.getByText(expected,{exact:false}).first().waitFor();
   await p.getByRole('spinbutton',{name:'Taxable property value ($)'}).fill('0');
   await p.getByText('$0.00',{exact:false}).first().waitFor();
   const downloadPromise=p.waitForEvent('download');
   await p.getByRole('button',{name:'Download filtered CSV (1)'}).click();
   const download=await downloadPromise;
   assert.match(download.suggestedFilename(),new RegExp(''+current.year+'-filtered.csv$'));
   const file=await download.path();const csv=readFileSync(file,'utf8');
   assert.equal(csv.trim().split('\r\n').length,2);assert.ok(csv.includes('101-124-03')&&csv.includes(current.sourceSha256));
   await p.getByRole('combobox',{name:'Tax year',exact:true}).selectOption(String(years[0]));
   await p.getByRole('table',{name:new RegExp(years[0]+' official municipal')}).getByRole('row').filter({hasText:'101-124-03'}).waitFor();
   await p.goto(origin+path+'?county=harris',{waitUntil:'domcontentloaded',timeout:45000});
   await p.locator('[data-city-tax-hydrated="true"]').waitFor({timeout:30000});
   await p.getByRole('combobox',{name:'County',exact:true}).waitFor();assert.equal(await p.getByRole('combobox',{name:'County',exact:true}).inputValue(),'Harris');
   assert.equal(errors.length,0,errors.join('\n'));
   const screenshot='artifacts/city-tax-rate-qa/'+(origin===origins[0]?'canonical':'worker')+'-'+width+'.png';
   await p.screenshot({path:screenshot,fullPage:true});
   report.checks.push({origin,width,status:200,worker:response.headers()['x-texasdefined-worker-version']??null,export:'one exact filtered record with source SHA',observations,screenshot});
  }catch(error){
   const diagnostic=await p.evaluate(()=>({route:document.querySelector('[data-city-tax-hydrated]')?.getAttribute('data-city-tax-hydrated'),root:document.documentElement.dataset.tdRootHydrated,query:document.querySelector('input[type=search]')?.value,status:document.getElementById('city-tax-search-status')?.textContent,rows:[...document.querySelectorAll('table tbody tr')].slice(0,3).map(r=>r.textContent?.slice(0,250))})).catch(()=>null);
   const failureScreenshot='artifacts/city-tax-rate-qa/failure-'+(origin===origins[0]?'canonical':'worker')+'-'+width+'.png';
   await p.screenshot({path:failureScreenshot,fullPage:true}).catch(()=>{});
   report.failure={origin,width,error:String(error),errors,observations,diagnostic,screenshot:failureScreenshot};console.error(JSON.stringify(report.failure));throw error;
  }finally{await context.close()}
 }
}finally{await browser.close();writeFileSync('artifacts/city-tax-rate-qa/report.json',JSON.stringify(report,null,2)+'\n');}
assert.equal(report.checks.length,6);
