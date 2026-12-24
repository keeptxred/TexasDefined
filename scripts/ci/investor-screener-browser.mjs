import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {createRequire} from 'node:module';import {parseScreeningCsv,exampleCsv,template} from '../../src/lib/financial/investor-scenario-screener.ts';
const {chromium}=createRequire('/tmp/texasdefined-screen-qa/package.json')('playwright-core'),origin='http://127.0.0.1:8796';
const route='/texas-investor-property-screener';
const worker=spawn('node_modules/.bin/wrangler',['dev','--config','dist/server/wrangler.json','--local','--ip','127.0.0.1','--port','8796','--inspector-port','0'],{stdio:'inherit',env:{...process.env,CI:'true'}});
try{
 const end=Date.now()+180000;while(Date.now()<end){try{if((await fetch(origin+route,{signal:AbortSignal.timeout(10000)})).status===200)break}catch{}await new Promise(r=>setTimeout(r,2000))}
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox']});
 try{for(const width of [320,390,1366]){const p=await b.newPage({viewport:{width,height:950},acceptDownloads:true});
 try{assert.equal((await p.goto(origin+route,{waitUntil:'domcontentloaded',timeout:90000})).status(),200);
 const count=p.getByTestId('scenario-count');await count.waitFor();await p.locator('section[aria-label="Local scenario screener"][data-hydrated="true"]').waitFor({timeout:90000});assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://texasdefined.com'+route);assert.equal(await p.locator('h1').count(),1);
 assert.equal(await count.innerText(),'2 of 2 valid scenarios shown');const rows=parseScreeningCsv(exampleCsv).rows;const a=p.getByRole('region',{name:'Screened scenario results'}).getByRole('article').filter({has:p.getByRole('heading',{name:'Example A',exact:true})});assert.ok((await a.innerText()).includes(rows[0].grossYield.toFixed(2)+'%'));
 await p.getByLabel('Search scenario or county').fill('Example A');assert.equal(await count.innerText(),'1 of 2 valid scenarios shown');
 await p.getByLabel('Minimum monthly cash flow ($)').fill('999999');assert.equal(await count.innerText(),'0 of 2 valid scenarios shown');
 await p.getByRole('button',{name:'Reset filters'}).click();assert.equal(await count.innerText(),'2 of 2 valid scenarios shown');
 const data=template+exampleCsv.split('\n')[1].replace('Example A','Local upload');
 const csv=p.getByLabel('Open a user-created CSV file on this device');await csv.setInputFiles({name:'scenario.csv',mimeType:'text/csv',buffer:Buffer.from(data)});await p.getByRole('heading',{name:'Local upload'}).waitFor();assert.equal(await count.innerText(),'1 of 1 valid scenarios shown');
 await p.getByLabel('Paste or edit scenario CSV data').fill(template+'broken');assert.equal(await count.innerText(),'Results paused');await p.getByRole('button',{name:'Analyze scenarios'}).click();await p.getByText('Invalid rows excluded from results').waitFor();assert.equal(await count.innerText(),'0 of 0 valid scenarios shown');
 await p.getByRole('button',{name:'Load illustrative examples'}).click();const download=p.waitForEvent('download');await p.getByRole('button',{name:'Export screened metrics CSV'}).click();assert.equal((await download).suggestedFilename(),'screened-scenarios.csv');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));console.log('PASS',width,'SSR canonical, engine parity, filter, local file, bad row, export, no overflow');
 }finally{await p.close()}}}finally{await b.close()}
}finally{worker.kill('SIGTERM')}
