import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import { BATCH052_RUNTIME } from '../../src/data/high-school-football/batch052-county-edges.ts';
import { getBatch052FootballEditorial } from '../../src/data/high-school-football/program-editorial-b052.ts';
const require=createRequire(import.meta.url),{chromium}=require('/tmp/td-b052-qa/node_modules/playwright-core');
const origin='http://127.0.0.1:8797',output='artifacts/b052-draft-preview';
await mkdir(output,{recursive:true});
const results=[]; let browser,log='';
const server=spawn('node_modules/.bin/wrangler',['dev','--no-bundle','--config','dist/server/wrangler.json','--local','--ip','127.0.0.1','--port','8797'],{env:{...process.env,CI:'true',NO_COLOR:'1'},stdio:['ignore','pipe','pipe'],detached:true});
for(const stream of [server.stdout,server.stderr])stream.on('data',b=>log=(log+b.toString()).slice(-20000));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const start=Date.now();while(!log.includes('Ready on '+origin)&&Date.now()-start<90000){if(server.exitCode!==null)throw Error('Local worker exited');await sleep(200)}
 assert.ok(log.includes('Ready on '+origin),'Local preview did not start');
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--disable-dev-shm-usage']});
 const failures=[];
 for(const width of [320,390,1366]){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  for(const row of BATCH052_RUNTIME){
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
   try{
    const path='/texas-high-school-football-teams/'+row.slug,ed=getBatch052FootballEditorial(row.slug);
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
 assert.equal(results.length,72);
 assert.ok(!BATCH052_RUNTIME.some(r=>String(r.slug)==='wilson'));
 assert.equal(getBatch052FootballEditorial('wilson'),undefined);
 assert.deepEqual(failures,[]);
}finally{
 await writeFile(output+'/report.json',JSON.stringify({draftOnly:true,results},null,2));
 if(browser)await browser.close();
 try{process.kill(-server.pid,'SIGTERM')}catch{}
}
