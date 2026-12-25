import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import { BATCH049_CANDIDATES, BATCH049_HOLDS } from '../../src/data/high-school-football/batch049-county-edges.ts';
import { getBatch049AcceptedFootballEditorial, BATCH049_ACCEPTED_COUNTY_EDGES } from '../../src/data/high-school-football/batch049-program-scope.ts';
const BATCH049_RUNTIME=BATCH049_CANDIDATES.map(r=>({...r,county:BATCH049_ACCEPTED_COUNTY_EDGES.find(x=>x.slug===r.slug).county}));
const require=createRequire(import.meta.url),{chromium}=require('/tmp/td-b049-qa/node_modules/playwright-core');
const origin='http://127.0.0.1:8798',output='artifacts/b049-draft-preview';
await mkdir(output,{recursive:true});
const results=[],reverseCountyResults=[]; let browser,log='';
const server=spawn('node_modules/.bin/wrangler',['dev','--no-bundle','--config','dist/server/wrangler.json','--local','--ip','127.0.0.1','--port','8798'],{env:{...process.env,CI:'true',NO_COLOR:'1'},stdio:['ignore','pipe','pipe'],detached:true});
for(const stream of [server.stdout,server.stderr])stream.on('data',b=>log=(log+b.toString()).slice(-20000));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const start=Date.now();while(!log.includes('Ready on '+origin)&&Date.now()-start<90000){if(server.exitCode!==null)throw Error('Local worker exited');await sleep(200)}
 assert.ok(log.includes('Ready on '+origin),'Local preview did not start');
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--disable-dev-shm-usage']});
 const failures=[];
 for(const width of [320,390,1366]){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  for(const row of BATCH049_RUNTIME){
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
   try{
    const path='/texas-high-school-football-teams/'+row.slug,ed=getBatch049AcceptedFootballEditorial(row.slug);
    const res=await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:35000});
    assert.equal(res?.status(),200);
    await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',null,{timeout:30000});
    await page.locator('main').getByText(ed.overview[0],{exact:false}).first().waitFor({timeout:15000});
    const visible=await page.evaluate(({county,schedule})=>({h1:[...document.querySelectorAll('main h1')].map(x=>x.textContent.trim()),county:[...document.querySelectorAll('main a')].some(a=>a.getAttribute('href')==='/county/'+county),schedule:[...document.querySelectorAll('main a')].some(a=>a.getAttribute('href')===schedule),overflow:document.documentElement.scrollWidth-innerWidth}),{county:row.county,schedule:row.schedule});
    assert.equal(visible.h1.length,1);assert.ok(visible.h1[0].includes(row.mascot),visible.h1.join(' '));assert.ok(visible.county,'county link missing');assert.ok(visible.schedule,'schedule source link missing');assert.ok(visible.overflow<=10,'overflow '+visible.overflow);assert.deepEqual(errors,[]);
    results.push({slug:row.slug,width,pass:true,h1:visible.h1[0]});
   }catch(e){results.push({slug:row.slug,width,pass:false,error:String(e)});failures.push(row.slug+'/'+width+': '+e.message)}
   finally{await page.close()}
  }
  await ctx.close()
 }
 assert.equal(results.length,75);
 // Independently exercise the reverse edge on the actual county reader, not a static map.
 const countyContext=await browser.newContext({viewport:{width:1366,height:900}});
 for(const county of new Set(BATCH049_RUNTIME.map(row=>row.county))){
  const rows=BATCH049_RUNTIME.filter(row=>row.county===county);
  const page=await countyContext.newPage();
  try{
   const res=await page.goto(origin+'/county/'+county,{waitUntil:'domcontentloaded',timeout:35000});
   assert.equal(res?.status(),200);
   await page.waitForFunction(()=>document.documentElement.dataset.tdFootballCountyHydrated==='1',null,{timeout:30000});
   const section=page.locator('section[aria-label="Independent football histories from this county"]');
   for(const row of rows){
    const href='/texas-high-school-football-teams/'+row.slug;
    try{
     const link=section.locator('a[href="'+href+'"]');
     await link.first().waitFor({state:'visible',timeout:15000});
     assert.equal(await link.count(),1,'exact one researched county link required');
     assert.ok((await link.innerText()).includes(row.mascot),'county link identity missing');
     reverseCountyResults.push({slug:row.slug,county,width:1366,href,pass:true});
    }catch(e){reverseCountyResults.push({slug:row.slug,county,width:1366,href,pass:false,error:String(e)});failures.push('reverse '+row.slug+': '+e.message)}
   }
  }catch(e){for(const row of rows){reverseCountyResults.push({slug:row.slug,county,width:1366,pass:false,error:String(e)});failures.push('reverse '+row.slug+': '+e.message)}}
  finally{await page.close()}
 }
 await countyContext.close();
 assert.equal(reverseCountyResults.length,25);
 assert.equal(new Set(reverseCountyResults.map(row=>row.slug)).size,25);
 assert.equal(BATCH049_HOLDS.length,2);
 for(const h of BATCH049_HOLDS)assert.ok(getBatch049AcceptedFootballEditorial(h.slug));
 assert.deepEqual(failures,[]);
}finally{
 await writeFile(output+'/report.json',JSON.stringify({draftOnly:true,results,reverseCountyResults},null,2));
 if(browser)await browser.close();
 try{process.kill(-server.pid,'SIGTERM')}catch{}
}
