#!/usr/bin/env node
// Evidence-only, one-school postflight. No registry or certification mutation.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root='https://texasdefined.com',direct='https://texasdefined-site.freddy-coppola.workers.dev';
const origins=[root,direct], widths=[1366,390,320], school='/texas-high-school-football-teams/canyon-west-plains', county='/county/randall';
const dataFile='src/data/high-school-football/program-editorial-b009.ts';
const sources=[
 'https://www.myplainview.com/canyon/sports/article/west-plains-shuts-ep-ysleta-86-0-class-4a-div-22529663.php',
 'https://wphs.canyonisd.net/event_view?calIDref=webcal.wphs%40canyonisd.net&eventDate=2026-11-19&event_id=_8p1jcd256d1jiba58l24cb9k8cs46ba28cs3eb9i6h13ac9o6ss48e1m84&feed_type=google'
];
const expectedRows=[['Nov 12, 2026','Ysleta','Neutral','W 86-0'],['Nov 19, 2026','Springtown','Neutral','L 23-41']];
const normalize=x=>String(x||'').replace(/\s+/g,' ').trim();
function schoolData(text){
 const b=text.split('const BATCH009_EDITORIAL: Record<string, FootballProgramEditorial> = ')[1];
 return JSON.parse(b.split('\n};')[0]+'\n}')['canyon-west-plains'];
}
function keySource(record){
 assert.equal(record.slug,'canyon-west-plains');
 assert.equal(record.season.games.filter(g=>g.date==='2026-11-12').length,1);
 assert.equal(record.season.games.filter(g=>g.date==='2026-11-19').length,1);
 for(const [i,date] of ['2026-11-12','2026-11-19'].entries()){
  const g=record.season.games.find(x=>x.date===date);
  assert.deepEqual([g.opponent,g.site,g.result],[expectedRows[i][1],expectedRows[i][2],expectedRows[i][3]]);
  assert.notEqual(g.district,true); assert.ok(record.milestones.some(m=>m.date===date&&m.sourceUrl===sources[i]));
 }
}
function check(d,width,record){
 assert.equal(d.viewport,width);assert.ok(d.scroll<=width+1,'document overflow');
 assert.equal(d.mainCount,1);assert.deepEqual(d.h1,['Canyon West Plains Wolves Football']);
 assert.deepEqual(d.canonical,[root+school]);assert.match(d.title,/Canyon West Plains Wolves Football.*Texas Defined/);
 assert.equal(d.description,record.seo.description);
 assert.match(d.robots,/\bindex\b/i);assert.doesNotMatch(d.robots,/\bnoindex\b/i);assert.doesNotMatch(d.googlebot,/\bnoindex\b/i);
 assert.deepEqual(d.rows,expectedRows);assert.deepEqual(d.rawRows,expectedRows);
 const checked=new Date(record.season.verifiedAt+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
 for(const v of [record.season.record,checked,'Jeff Lofton','1,278','4A Division I','Midland','Sweetwater'])assert.ok(d.main.includes(v),v);
 for(const v of [...sources,county])assert.ok(d.links.includes(v)||d.links.includes(root+v),v);
 const schema=JSON.stringify(d.schema);assert.match(schema,/"SportsTeam"/);assert.match(schema,/"FAQPage"/);
 assert.equal(d.brokenImages,0);assert.equal(d.missingAlt,0);
}
function fixtureTest(){
 const r={seo:{description:'A source-dated school football description.'},season:{record:'7-5 overall; 4-1 district',verifiedAt:'2026-11-21'}};
 const a={viewport:320,scroll:320,mainCount:1,h1:['Canyon West Plains Wolves Football'],canonical:[root+school],title:'Canyon West Plains Wolves Football | Texas Defined',description:r.seo.description,robots:'index, follow',googlebot:'',rows:expectedRows,rawRows:expectedRows,main:'7-5 overall; 4-1 district Nov 21, 2026 Jeff Lofton 1,278 4A Division I Midland Sweetwater',links:[...sources,county],schema:[{'@type':'SportsTeam'},{'@type':'FAQPage'}],brokenImages:0,missingAlt:0};
 check(a,320,r);
 const mutations=[d=>d.viewport=390,d=>d.scroll=322,d=>d.h1.push('wrong'),d=>d.canonical=[],d=>d.description='',d=>d.robots='noindex',d=>d.googlebot='noindex',d=>d.rows[0][2]='Home',d=>d.rawRows[1][2]='Away',d=>d.rows[1][3]='L 20-41',d=>d.main='fake',d=>d.links.shift(),d=>d.links.pop(),d=>d.schema=[],d=>d.brokenImages=1,d=>d.missingAlt=1];
 for(const alter of mutations){const d=structuredClone(a);alter(d);assert.throws(()=>check(d,320,r));}
 console.log('One exact fixture passed, sixteen semantic snapshot mutations rejected.');
}
if(process.argv.includes('--self-test')){fixtureTest();process.exit(0);}
const record=schoolData(readFileSync(dataFile,'utf8'));
if(process.argv.includes('--changed-scope')){
 const before=schoolData(execFileSync('git',['show','HEAD^:'+dataFile],{encoding:'utf8'}));
 console.log(JSON.stringify(before)===JSON.stringify(record)?'false':'true');process.exit(0);
}
keySource(record);fixtureTest();
const registry=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
const r=registry.schoolRecords.filter(x=>x.slug==='canyon-west-plains');assert.equal(r.length,1);assert.equal(r[0].status,'VERIFIED');
assert.equal(r[0].batch,9);
const team=readFileSync('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx','utf8'),ct=readFileSync('src/routes/$kind.$slug.lazy.tsx','utf8');
assert.ok(team.includes("'canyon-west-plains': 'randall'"));assert.ok(ct.includes("slug: 'canyon-west-plains'"));
if(process.argv.includes('--check-bootstrap')){console.log('Exact one-school source bootstrap passed; no production access.');process.exit(0);}
const source=process.env.WEST_SOURCE_SHA||'',worker=process.env.WEST_WORKER||'',ledger=process.env.WEST_LEDGER||'',deployRun=process.env.WEST_DEPLOY_RUN||'',attempt=process.env.WEST_DEPLOY_ATTEMPT||'';
assert.match(source,/^[a-f0-9]{40}$/);assert.match(worker,/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
for(const v of [ledger,deployRun,attempt])assert.match(v,/^[1-9][0-9]*$/);
const require=createRequire(import.meta.url),{chromium}=require('/tmp/td-west-plains-chrome/node_modules/playwright-core'),axe=require('/tmp/td-west-plains-chrome/node_modules/axe-core');
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const out='artifacts/west-plains-neutral-chrome';mkdirSync(out,{recursive:true});
const report={scope:'west-plains-neutral-playoff-sites-only',sourceCommit:source,workerVersion:worker,ledgerId:ledger,deployRun,deployAttempt:attempt,opening:[],closing:[],cases:[],county:[],sitemaps:[],failures:[],noGraduation:true};
const save=()=>writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n');
async function get(o,path){
 const r=await fetch(o+path,{redirect:'manual',headers:{'Cache-Control':'no-cache','Pragma':'no-cache'},signal:AbortSignal.timeout(25000)});
 assert.equal(r.status,200);assert.equal(r.headers.get('x-texasdefined-worker-version'),worker);return r;
}
async function proof(){let a=[];for(const o of origins){const r=await get(o,school);await r.body?.cancel();a.push({origin:o,status:200,worker});}return a;}
function digest(v){return createHash('sha256').update(v).digest('hex');}
try{
 report.opening=await proof();save();
 for(const o of origins){
  const x=await get(o,'/sitemap.xml'),xml=await x.text();assert.equal(xml.split('<loc>'+root+school+'</loc>').length-1,1);report.sitemaps.push({origin:o,occurrences:1,worker});
  for(const width of widths){
   const context=await browser.newContext({viewport:{width,height:900},extraHTTPHeaders:{'Cache-Control':'no-cache','Pragma':'no-cache'}});
   const page=await context.newPage(),errors=[],tag=o===root?'public':'worker';const row={origin:o,width,status:null,worker:null,pass:false};
   page.on('pageerror',e=>errors.push(String(e).slice(0,150)));page.on('response',r=>{if(r.status()>=400&&/\.(?:js|css)(?:\?|$)/.test(r.url())&&origins.some(x=>r.url().startsWith(x)))errors.push('Asset HTTP '+r.status());});
   try{
    const r=await page.goto(o+school,{waitUntil:'domcontentloaded',timeout:45000});row.status=r.status();row.worker=r.headers()['x-texasdefined-worker-version'];assert.equal(row.status,200);assert.equal(row.worker,worker);
    const raw=await r.text();await page.locator('main h1').first().waitFor({state:'visible',timeout:20000});await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',null,{timeout:40000});
    const d=await page.evaluate(rawHtml=>{
     const rows=doc=>[...doc.querySelectorAll('main tr')].filter(t=>[...t.querySelectorAll('td')].some(c=>['Ysleta','Springtown'].includes(c.textContent.trim()))).map(t=>[...t.querySelectorAll('td')].map(c=>c.textContent.replace(/\s+/g,' ').trim()));
     return {viewport:innerWidth,scroll:document.documentElement.scrollWidth,mainCount:document.querySelectorAll('main').length,h1:[...document.querySelectorAll('main h1')].map(n=>n.innerText.trim()),main:(document.querySelector('main')?.innerText||'').replace(/\s+/g,' ').trim(),title:document.title,description:document.querySelector('meta[name=description]')?.content||'',robots:document.querySelector('meta[name=robots]')?.content||'',googlebot:document.querySelector('meta[name=googlebot]')?.content||'',canonical:[...document.querySelectorAll('link[rel=canonical]')].map(n=>n.href),rows:rows(document),rawRows:rows(new DOMParser().parseFromString(rawHtml,'text/html')),links:[...document.querySelectorAll('main a[href]')].map(n=>n.getAttribute('href')),schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent)),brokenImages:[...document.images].filter(i=>i.getBoundingClientRect().width&&i.complete&&!i.naturalWidth).length,missingAlt:[...document.querySelectorAll('main img')].filter(i=>!i.hasAttribute('alt')).length};
    },raw);
    check(d,width,record);
    const link=page.locator('main a[href="/county/randall"]').first();await link.focus();await page.keyboard.press('Shift+Tab');await page.keyboard.press('Tab');assert.ok(await link.evaluate(n=>document.activeElement===n),'Keyboard county link focus');
    await page.addScriptTag({content:axe.source});const a11y=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));row.axeViolations=a11y.violations.map(v=>v.id);row.axeIncomplete=a11y.incomplete.map(v=>v.id);assert.deepEqual(row.axeViolations,[]);assert.deepEqual(errors,[]);
    const screenshot=tag+'-west-plains-'+width+'.png';const png=await page.screenshot({path:out+'/'+screenshot,fullPage:true,timeout:30000});
    Object.assign(row,{pass:true,rows:d.rows,rawRows:d.rawRows,canonical:d.canonical[0],robots:d.robots,googlebot:d.googlebot,record:record.season.record,sourceDate:record.season.verifiedAt,description:d.description,sourceLinks:sources,keyboardCountyFocus:true,noOverflow:true,runtimeErrors:errors,bodyTextSha256:digest(d.main),screenshot,screenshotSha256:digest(png)});
   }catch(e){row.error=String(e).slice(0,350);row.runtimeErrors=errors;report.failures.push(row);try{await page.screenshot({path:out+'/failure-'+tag+'-'+width+'.png',fullPage:true,timeout:15000});}catch{}}
   finally{report.cases.push(row);await context.close();save();}
  }
  const ctx=await browser.newContext({viewport:{width:390,height:900},extraHTTPHeaders:{'Cache-Control':'no-cache'}}),p=await ctx.newPage(),tag=o===root?'public':'worker',c={origin:o,pass:false};
  try{const r=await p.goto(o+county,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r.status(),200);assert.equal(r.headers()['x-texasdefined-worker-version'],worker);await p.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',null,{timeout:40000});const link=p.locator('main a[href="'+school+'"]').first();assert.ok(await link.count());await link.focus();await p.keyboard.press('Shift+Tab');await p.keyboard.press('Tab');assert.ok(await link.evaluate(n=>document.activeElement===n));const screenshot=tag+'-randall-390.png',png=await p.screenshot({path:out+'/'+screenshot,fullPage:true,timeout:30000});Object.assign(c,{pass:true,status:200,worker,keyboardReciprocal:true,screenshot,screenshotSha256:digest(png)});}
  catch(e){c.error=String(e).slice(0,350);report.failures.push(c);}finally{report.county.push(c);await ctx.close();save();}
 }
 report.closing=await proof();assert.equal(report.cases.length,6);assert.equal(report.county.length,2);assert.equal(report.sitemaps.length,2);assert.deepEqual(report.failures,[]);
}finally{save();await browser.close();}
