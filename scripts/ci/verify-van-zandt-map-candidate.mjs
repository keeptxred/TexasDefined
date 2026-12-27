import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {spawn} from "node:child_process";
import {createRequire} from "node:module";
import {createHash} from "node:crypto";
const require=createRequire(import.meta.url),{chromium}=require("/tmp/td-van-zandt-map/node_modules/playwright-core");
const mode=process.env.MAP_FIXTURE_MODE;assert.ok(["normal","missing-coordinates"].includes(mode));assert.match(process.env.CANDIDATE_SOURCE_SHA,/^[a-f0-9]{40}$/);
const origin="http://127.0.0.1:8798",output="artifacts/van-zandt-map-candidate/"+mode,path="/county/van-zandt",canonical="https://texasdefined.com"+path,href="https://www.google.com/maps/search/?api=1&query=Van%20Zandt%20County%2C%20Texas";
await mkdir(output,{recursive:true});
const rows=[],failures=[];let browser,log="";
const server=spawn("node_modules/.bin/wrangler",["dev","--no-bundle","--config","dist/server/wrangler.json","--local","--ip","127.0.0.1","--port","8798"],{env:{...process.env,CI:"true",NO_COLOR:"1"},stdio:["ignore","pipe","pipe"],detached:true});
for(const stream of [server.stdout,server.stderr])stream.on("data",b=>log=(log+b.toString()).slice(-20000));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const start=Date.now();while(!log.includes("Ready on "+origin)&&Date.now()-start<120000){if(server.exitCode!==null)throw Error("Local Worker exited");await sleep(200)}
 assert.ok(log.includes("Ready on "+origin),"Candidate preview did not start");
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,args:["--no-sandbox","--disable-dev-shm-usage"]});
 for(const width of [1366,390,320]){
  const ctx=await browser.newContext({viewport:{width,height:900}}),page=await ctx.newPage(),errors=[],row={width,pass:false};
  page.on("pageerror",e=>errors.push(String(e).slice(0,250)));
  try{
   const r=await page.goto(origin+path,{waitUntil:"domcontentloaded",timeout:90000});assert.equal(r?.status(),200);
   await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==="1"&&document.documentElement.dataset.tdFootballCountyHydrated==="1",null,{timeout:60000});
   const map=page.locator('main a[href*="google.com/maps/search/?api=1&query="]');await map.first().waitFor({state:"visible",timeout:30000});assert.equal(await map.count(),1);
   const d=await page.evaluate(()=>({title:document.title,h1:[...document.querySelectorAll("main h1")].map(x=>x.innerText),canonical:document.querySelector('link[rel="canonical"]')?.href,description:document.querySelector('meta[name="description"]')?.content,robots:document.querySelector('meta[name="robots"]')?.content,mainCount:document.querySelectorAll("main").length,geo:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent)).flatMap(n=>n["@graph"]??[n]).find(n=>n["@id"]==="https://texasdefined.com/county/van-zandt#entity")?.geo??null,scroll:document.documentElement.scrollWidth,mapLinks:[...document.querySelectorAll('main a[href*="google.com/maps/search/?api=1&query="]')].map(n=>({href:n.getAttribute("href"),text:n.innerText})),retiredGrid:document.querySelectorAll('[data-van-zandt-community-map],a[href*="openstreetmap.org/search?query="]').length,retiredHeading:[...document.querySelectorAll("h2,h3")].some(n=>n.innerText==="Places on the map"),links:[...document.querySelectorAll("main a[href]")].map(n=>n.getAttribute("href"))}));
   Object.assign(row,d);assert.equal(d.canonical,canonical);assert.deepEqual(d.h1,["Van Zandt County"]);assert.ok(d.title.includes("Van Zandt County")&&d.description?.length>50);assert.doesNotMatch(d.robots,/noindex/i);assert.equal(d.mainCount,1);assert.ok(d.scroll<=width+3);assert.equal(d.retiredGrid,0);assert.equal(d.retiredHeading,false);
   if(mode==="missing-coordinates")assert.equal(d.geo,null,"fixture must remove only exact county geo");const expected=d.geo?("https://www.google.com/maps/search/?api=1&query="+d.geo.latitude+","+d.geo.longitude):href;assert.deepEqual(d.mapLinks,[{href:expected,text:"Open in maps ↗"}]);for(const required of ["grandsalinesaltpalace.com","atlas.thc.texas.gov/Details/4302000092","/destination/wills-point-depot-museum","/texas-high-school-football-teams/wills-point"])assert.ok(d.links.some(x=>x.includes(required)),required);
   await map.focus();assert.ok(await map.evaluate(n=>document.activeElement===n));await page.keyboard.press("Shift+Tab");assert.ok(!(await map.evaluate(n=>document.activeElement===n)));await page.keyboard.press("Tab");assert.ok(await map.evaluate(n=>document.activeElement===n));assert.deepEqual(errors,[]);
   const screenshot="van-zandt-"+width+".png",png=await page.screenshot({path:output+"/"+screenshot});Object.assign(row,{pass:true,...d,keyboard:true,screenshot,screenshotSha256:createHash("sha256").update(png).digest("hex")});
  }catch(error){row.error=String(error).slice(0,400);row.dom=await page.evaluate(()=>({title:document.title,heading:document.querySelector("h1")?.textContent,mapLinks:[...document.querySelectorAll('a[href*="google.com/maps/search/?api=1&query="]')].map(n=>({href:n.getAttribute("href"),text:n.innerText})),geo:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent)).flatMap(n=>n["@graph"]??[n]).find(n=>n["@id"]==="https://texasdefined.com/county/van-zandt#entity")?.geo??null})).catch(()=>null);failures.push(row)}finally{rows.push(row);await ctx.close()}
 }
 assert.equal(rows.length,3);assert.deepEqual(failures,[]);
}finally{await writeFile(output+"/report.json",JSON.stringify({candidateLocalOnly:true,fixtureMode:mode,sourceCommit:process.env.CANDIDATE_SOURCE_SHA,rows,failures},null,2));if(browser)await browser.close();try{process.kill(-server.pid,"SIGTERM")}catch{}}
