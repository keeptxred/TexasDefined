import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {validatePins} from './property-live-mobile-pins.mjs';
export const origins=['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'];
export const widths=[320,390,1366];
export const paths=['/texas-rental-property-calculator','/texas-brrrr-calculator'];
export const holdKeys=['years','rentGrowth','costGrowth','valueGrowth','sellingCostRate'];
const canonicalOrigin=origins[0];
export function checkCase(row,worker){
 assert.ok(origins.includes(row.origin));assert.ok(widths.includes(row.width));assert.ok(paths.includes(row.path));
 assert.equal(row.status,200);assert.equal(row.worker,worker);assert.equal(row.location,row.origin+row.path);
 assert.equal(row.canonical,canonicalOrigin+row.path);assert.equal(row.h1,1);assert.ok(row.title.length>10&&row.description.length>=80);
 assert.equal(row.robotsNoindex,false);assert.equal(row.googleNoindex,false);for(const type of ['WebPage','WebApplication','BreadcrumbList'])assert.ok(row.schemaTypes.includes(type));
 assert.ok(row.links.length>=3);assert.deepEqual(row.linkChecks,['/decide/financial-tools','/property',row.path===paths[0]?paths[1]:paths[0]]);assert.equal(row.overflow,false);
 assert.deepEqual(row.errors,[]);assert.deepEqual(row.axe,[]);assert.ok(row.baseline);
 if(row.path===paths[0]){assert.equal(row.hold,true);assert.equal(row.blank,true);assert.equal(row.rows,5);assert.equal(row.negative,true);assert.equal(row.cash,true);assert.equal(row.guard,true);assert.equal(row.cleared,true);assert.equal(row.baseUnchanged,true);assert.equal(row.sources,3);}
 else {assert.equal(row.hold,false);}
 assert.equal(row.png,'rental-'+(row.origin===origins[0]?'apex':'worker')+'-'+(row.path===paths[0]?'rental':'brrrr')+'-'+row.width+'.png');
}
export function checkReport(report){
 const {worker,cases,opening,closing}=report;
 for(const witness of [opening,closing]){assert.equal(witness.length,2);assert.deepEqual(witness.map(x=>x.origin),origins);for(const x of witness){assert.equal(x.status,200);assert.equal(x.worker,worker);}}
 assert.equal(report.inbound.length,4);const inbound=new Set();for(const x of report.inbound){assert.ok(origins.includes(x.origin));assert.ok(['/decide/financial-tools','/property'].includes(x.path));assert.equal(x.status,200);assert.equal(x.worker,worker);assert.deepEqual(x.links,paths);const key=x.origin+x.path;assert.ok(!inbound.has(key));inbound.add(key);}assert.equal(cases.length,12);const seen=new Set();for(const r of cases){checkCase(r,worker);const k=[r.origin,r.path,r.width].join('|');assert.ok(!seen.has(k));seen.add(k);}
}
async function main(){
 const e=process.env;const pins={repo:e.GITHUB_REPOSITORY,ref:e.GITHUB_REF,event:e.GITHUB_EVENT_NAME,checkout:e.GITHUB_SHA,sha:e.EXPECTED_SOURCE_SHA,run:e.EXPECTED_DEPLOY_RUN,attempt:e.EXPECTED_DEPLOY_ATTEMPT,ledger:e.EXPECTED_LEDGER,worker:e.EXPECTED_WORKER};validatePins(pins);
 const {calculateRental,calculateBrrrr,rentalDefaults,brrrrDefaults}=await import('../../src/lib/financial/rental-investment.ts');
 const {calculateRentalHold}=await import('../../src/lib/financial/rental-hold.ts');
 const require=createRequire(import.meta.url);const {chromium}=require('/tmp/td-rental-hold-live/node_modules/playwright-core');const axePath=require.resolve('/tmp/td-rental-hold-live/node_modules/axe-core/axe.min.js');
 const dir='artifacts/rental-hold-live';await mkdir(dir,{recursive:true});
 const currency=(n,d=2)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:d}).format(n);
 const round=n=>currency(n,0);
 const worker=pins.worker;const witness=async()=>Promise.all(origins.map(async origin=>{const r=await fetch(origin+paths[0],{redirect:'manual',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)});assert.equal(r.status,200);assert.equal(r.headers.get('x-texasdefined-worker-version'),worker);await r.body?.cancel();return {origin,status:r.status,worker};}));
 const report={sourceSha:pins.sha,deployRun:pins.run,deployAttempt:pins.attempt,ledger:pins.ledger,worker,opening:await witness(),closing:[],cases:[],inbound:[]};
 for(const origin of origins)for(const path of ['/decide/financial-tools','/property']){const r=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'Cache-Control':'no-cache'}});assert.equal(r.status,200);assert.equal(r.headers.get('x-texasdefined-worker-version'),worker);const html=await r.text();const links=paths.filter(target=>html.includes('href="'+target+'"')||html.includes('href="'+canonicalOrigin+target+'"'));assert.deepEqual(links,paths);report.inbound.push({origin,path,status:r.status,worker,links});}
 const browser=await chromium.launch({headless:true,executablePath:e.CHROME_BIN,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const origin of origins)for(const width of widths)for(const path of paths){
   const context=await browser.newContext({viewport:{width,height:950},serviceWorkers:'block',extraHTTPHeaders:{'Cache-Control':'no-cache'}});
   try{
    const page=await context.newPage();const errors=[];page.on('pageerror',x=>errors.push(String(x.message)));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin)&&/\.(?:js|css)(?:\?|$)/.test(r.url()))errors.push('Asset '+r.status());});
    const res=await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:45000});assert.ok(res);
    await page.locator('section[data-hydrated="true"]').waitFor({timeout:45000});
    const rental=path===paths[0],defaults=rental?rentalDefaults:brrrrDefaults,base=(rental?calculateRental:calculateBrrrr)(defaults).result;
    const marker=page.getByText('Monthly cash flow after debt and reserve:',{exact:false});await marker.waitFor();
    const expectedBase=currency(base.monthlyCashFlow);assert.ok((await marker.innerText()).includes(expectedBase));
    const row={origin,width,path,status:res.status(),worker:res.headers()['x-texasdefined-worker-version'],location:page.url(),canonical:await page.locator('link[rel=canonical]').getAttribute('href'),h1:await page.locator('h1').count(),title:await page.title(),description:await page.locator('meta[name=description]').getAttribute('content'),baseline:true};
    assert.equal(await page.locator('link[rel=canonical]').count(),1);assert.equal(await page.locator('meta[name=description]').count(),1);
    const head=await page.evaluate(()=>{const meta=n=>[...document.querySelectorAll('meta[name="'+n+'"]')].map(x=>x.content).join(' ');const types=[];function scan(x){if(!x||typeof x!=='object')return;if(x['@type'])types.push(...[].concat(x['@type']));if(Array.isArray(x))x.forEach(scan);else if(x['@graph'])scan(x['@graph']);}for(const s of document.querySelectorAll('script[type="application/ld+json"]'))scan(JSON.parse(s.textContent));return {robots:meta('robots'),google:meta('googlebot'),types,links:[...document.querySelectorAll('main a[href]')].map(x=>x.getAttribute('href'))};});
    row.robotsNoindex=/\bnoindex\b/i.test(head.robots+' '+(res.headers()['x-robots-tag']||''));row.googleNoindex=/\bnoindex\b/i.test(head.google);row.schemaTypes=head.types;row.links=head.links.filter(x=>x.startsWith('/'));row.linkChecks=[];
    for(const href of ['/decide/financial-tools','/property',rental?paths[1]:paths[0]]){assert.ok(row.links.includes(href),'related link '+href);row.linkChecks.push(href);}
    const hold=page.locator('[data-rental-hold-projection]');row.hold=await hold.count()===1;
    if(rental){
     assert.equal(await hold.count(),1);assert.equal(await hold.getAttribute('open'),null);await hold.locator('summary').click();
     const inputs=holdKeys.map(k=>hold.locator('#rental-hold-'+k));for(const input of inputs){assert.equal(await input.inputValue(),'');assert.equal(await input.isEnabled(),true);}
     await hold.getByText('Enter all five assumptions to see the multi-year scenario.').waitFor();assert.equal(await hold.locator('tbody tr').count(),0);row.blank=true;
     const scenario={years:5,rentGrowth:0,costGrowth:0,valueGrowth:-50,sellingCostRate:6};
     for(const key of holdKeys)await hold.locator('#rental-hold-'+key).fill(String(scenario[key]));
     const model=calculateRentalHold(defaults,scenario).rows;assert.equal(model.length,5);assert.ok(model.at(-1).netResult<0);
     const summary=hold.getByText('At year 5:',{exact:false});await summary.waitFor();const value=await summary.innerText();for(const n of [model.at(-1).cumulativeCashFlow,model.at(-1).netSale,model.at(-1).netResult])assert.ok(value.includes(round(n)));
     const tr=await hold.locator('tbody tr').all();assert.equal(tr.length,5);
     for(let j=0;j<5;j++){const cells=await tr[j].locator('td').allTextContents();const m=model[j];for(const [i,k] of ['monthlyRent','annualOperatingAndReserve','debt','annualCashFlow','cumulativeCashFlow','value','endingBalance','equity','sellingCosts','netSale','netResult'].entries())assert.equal(cells[i].trim(),round(m[k]));}
     row.rows=tr.length;row.negative=true;row.cash=true;row.baseUnchanged=(await marker.innerText()).includes(expectedBase);
     await hold.locator('#rental-hold-years').fill('21');await hold.getByRole('alert').waitFor();assert.equal(await hold.locator('tbody tr').count(),0);row.guard=true;
     await hold.getByRole('button',{name:'Clear hold assumptions'}).click();for(const input of inputs)assert.equal(await input.inputValue(),'');await hold.getByText('Enter all five assumptions to see the multi-year scenario.').waitFor();row.cleared=true;assert.ok((await marker.innerText()).includes(expectedBase));
     const sourceUrls=['https://www.consumerfinance.gov/ask-cfpb/how-does-paying-down-a-mortgage-work-en-1943/','https://www.consumerfinance.gov/ask-cfpb/what-is-a-payoff-amount-and-is-it-the-same-as-my-current-balance-en-205/','https://www.irs.gov/publications/p527'];for(const url of sourceUrls)assert.equal(await hold.locator('a[href="'+url+'"]').count(),1);row.sources=3;
     for(const key of holdKeys)await hold.locator('#rental-hold-'+key).fill(String(scenario[key]));await summary.waitFor();
    }else assert.equal(await hold.count(),0);
    await page.addScriptTag({path:axePath});row.axe=await page.evaluate(async()=>{const a=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));});
    row.overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);row.errors=errors;row.png='rental-'+(origin===origins[0]?'apex':'worker')+'-'+(rental?'rental':'brrrr')+'-'+width+'.png';
    await page.screenshot({path:dir+'/'+row.png,fullPage:true});checkCase(row,worker);report.cases.push(row);
   }finally{await context.close()}
  }
 }finally{await browser.close()}
 report.closing=await witness();checkReport(report);await writeFile(dir+'/report.json',JSON.stringify(report,null,2)+'\n');console.log('Exact rental hold and BRRRR reader cases: '+report.cases.length);
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])await main();
