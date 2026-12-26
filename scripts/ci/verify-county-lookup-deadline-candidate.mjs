import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {spawn} from "node:child_process";
import {createRequire} from "node:module";
import {createHash} from "node:crypto";
const require=createRequire(import.meta.url),{chromium}=require("/tmp/td-county-deadline/node_modules/playwright-core");
const origin="http://127.0.0.1:8797",output="artifacts/county-lookup-deadline-candidate";
const sourceCommit=process.env.CANDIDATE_SOURCE_SHA;assert.match(sourceCommit,/^[a-f0-9]{40}$/);
await mkdir(output,{recursive:true});const rows=[],failures=[];let browser,log="";
const server=spawn("node_modules/.bin/wrangler",["dev","--no-bundle","--config","dist/server/wrangler.json","--local","--ip","127.0.0.1","--port","8797"],{env:{...process.env,CI:"true",NO_COLOR:"1"},stdio:["ignore","pipe","pipe"],detached:true});
for(const stream of [server.stdout,server.stderr])stream.on("data",b=>log=(log+b.toString()).slice(-20000));const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const taxFallback="Detailed rate tables are unavailable right now.",footballTimeout="The county football lookup timed out.",taxSpinner="Checking finalized local tax rates…",footballSpinner="Loading current UIL football programs…";
const testTax={ready:true,summary:{year:2099,county:[],cities:[],schoolDistricts:[],specialDistricts:[]}};
const testFootball={ok:true,programs:[{schoolName:"Candidate-only fixture program",profilePath:"/texas-high-school-football-teams/candidate-only-fixture",classification:"1A",division:1,district:1,footballType:"6-Man",alignmentCycle:"2026-28",countyName:"Local fixture county",sourceUrl:"https://example.invalid/fixture"}],matchedTotal:1,directoryAvailable:true,historyAvailable:true,allTimeHistoryAvailable:true};
try{
 const start=Date.now();while(!log.includes("Ready on "+origin)&&Date.now()-start<120000){if(server.exitCode!==null)throw Error("Local Worker exited");await sleep(200)}assert.ok(log.includes("Ready on "+origin));
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,args:["--no-sandbox","--disable-dev-shm-usage"]});
 for(const scenario of [{county:"van-zandt",mode:"held"},{county:"anderson",mode:"success"},{county:"anderson",mode:"immediate"}]){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true}),page=await ctx.newPage(),events=[],errors=[],row={...scenario,pass:false,events};
  page.on("pageerror",e=>errors.push(String(e).slice(0,250)));
  const times={tax:[],football:[]};
  async function intercept(route,key){
   const at=Date.now();times[key].push(at);events.push({key,event:"intercept",at});
   if(scenario.mode==="immediate"){await route.abort("failed");return}
   if(scenario.mode==="held")await sleep(24000);
   try{await route.fulfill({status:200,contentType:"application/json",body:JSON.stringify(key==="tax"?testTax:testFootball)});events.push({key,event:"fixture-fulfilled",at:Date.now()})}
   catch{events.push({key,event:"browser-cancelled-before-fixture",at:Date.now()})}
  }
  await page.route("**/api/property-tax-rates?**",r=>intercept(r,"tax"));await page.route("**/api/high-school-football?**",r=>intercept(r,"football"));
  const visible=()=>page.evaluate(()=>document.body.innerText);
  try{
   const path="/county/"+scenario.county,r=await page.goto(origin+path,{waitUntil:"domcontentloaded",timeout:90000});assert.equal(r?.status(),200);
   await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==="1"&&document.documentElement.dataset.tdFootballCountyHydrated==="1",null,{timeout:60000});
   if(scenario.mode==="held"){
    await page.waitForFunction(({a,b})=>document.body.innerText.includes(a)&&document.body.innerText.includes(b),{a:taxFallback,b:footballTimeout},{timeout:23500});
    const observed=Date.now();for(const k of ["tax","football"]){assert.ok(times[k].length,k+" not intercepted");const elapsed=observed-times[k].at(-1);events.push({key:k,event:"fallback-observed",at:observed,elapsed});assert.ok(elapsed>=14800&&elapsed<=23500,k+" fallback elapsed "+elapsed)}
    const fallbackScreenshot="held-fallback-observed.png",png=await page.screenshot({path:output+"/"+fallbackScreenshot});row.fallbackScreenshot=fallbackScreenshot;row.fallbackScreenshotSha256=createHash("sha256").update(png).digest("hex");
    const latest=Math.max(...times.tax,...times.football);await sleep(Math.max(0,latest+26000-Date.now()));const b=await visible();assert.ok(b.includes(taxFallback)&&b.includes(footballTimeout));assert.ok(!b.includes("2099 finalized statewide file")&&!b.includes("Candidate-only fixture program"),"late result overwrote fallback");
   }else if(scenario.mode==="success"){
    await page.waitForFunction(()=>document.body.innerText.includes("2099 finalized statewide file")&&document.body.innerText.includes("Candidate-only fixture program"),null,{timeout:23500});const b=await visible();assert.ok(!b.includes(taxFallback)&&!b.includes(footballTimeout));
   }else{
    await page.waitForFunction(a=>document.body.innerText.includes(a)&&/Failed to fetch|Football programs could not be loaded/i.test(document.body.innerText),taxFallback,{timeout:10000});const b=await visible();assert.ok(!b.includes(footballTimeout),"immediate failure wrongly classified timeout");
   }
   const b=await visible();assert.ok(!b.includes(taxSpinner)&&!b.includes(footballSpinner));assert.ok(times.tax.length&&times.football.length);assert.deepEqual(errors,[]);
   row.pass=true;
  }catch(e){row.error=String(e).slice(0,500);failures.push(row)}
  finally{
   row.final=await page.evaluate(({a,b,c,d})=>({title:document.title,h1:document.querySelector("h1")?.innerText,taxFallback:document.body.innerText.includes(a),footballTimeout:document.body.innerText.includes(b),taxSpinner:document.body.innerText.includes(c),footballSpinner:document.body.innerText.includes(d),fixtureTax:document.body.innerText.includes("2099 finalized statewide file"),fixtureFootball:document.body.innerText.includes("Candidate-only fixture program")} ),{a:taxFallback,b:footballTimeout,c:taxSpinner,d:footballSpinner}).catch(()=>null);
   const screenshot=scenario.county+"-"+scenario.mode+".png",png=await page.screenshot({path:output+"/"+screenshot}).catch(()=>null);if(png){row.screenshot=screenshot;row.screenshotSha256=createHash("sha256").update(png).digest("hex")}rows.push(row);await ctx.close();
  }
 }
 assert.equal(rows.length,3);assert.deepEqual(failures,[]);
}finally{await writeFile(output+"/report.json",JSON.stringify({candidateLocalOnly:true,sourceCommit,apiInputs:"synthetic isolated presentation fixtures, no production data claim",rows,failures},null,2));if(browser)await browser.close();try{process.kill(-server.pid,"SIGTERM")}catch{}}
