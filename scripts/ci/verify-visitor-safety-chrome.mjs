#!/usr/bin/env node
// Reader acceptance for the four routes corrected by #8501–8503. No writes.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
const root='https://texasdefined.com', direct='https://texasdefined-site.freddy-coppola.workers.dev';
const origins=[root,direct], widths=[1366,390,320];
const camp='/best-places-to-go-camping-in-texas', cooper='/destination/cooper-lake-state-park', mineral='/destination/lake-mineral-wells-state-park', concho='/event/concho-christmas-tour-of-lights';
const cooperSource='https://tpwd.texas.gov/state-parks/cooper-lake/alert', mineralSource='https://tpwd.texas.gov/state-parks/lake-mineral-wells';
const cases=[
 {path:cooper,title:'Cooper Lake State Park | Texas State Park Guide | Texas Defined',description:'Plan Cooper Lake State Park visits: choose Doctors Creek or South Sulphur, compare camping and boat ramps, and check TPWD closures and fire rules.',heading:/Cooper Lake State Park/i,noindex:false,source:cooperSource,county:'/county/hopkins',markers:[/Doctors Creek/i,/South Sulphur/i,/January 8|Jan\.?\s*8/i,/January 11|Jan\.?\s*11/i,/2027/,/charcoal/i,/contained.fuel/i]},
 {path:mineral,title:'Lake Mineral Wells State Park & Trailway | Texas State Park Guide',description:'Plan Lake Mineral Wells State Park and Trailway: explore climbing, camping and trails, and check TPWD access notices and primitive fire restrictions.',heading:/Lake Mineral Wells State Park/i,noindex:false,source:mineralSource,county:'/county/parker',markers:[/December 16, 2026/i,/rechecked December 25\b/i,/ground fires?/i,/primitive/i,/burn ban/i]},
 {path:concho,title:'Concho Christmas Celebration Tour of Lights 2026 | Texas Defined',description:'Concho Christmas Celebration Tour of Lights 2026 in San Angelo, Texas: dates, official sources and practical trip planning.',heading:/Concho Christmas Celebration Tour of Lights/i,noindex:true,source:'https://www.conchochristmascelebration.com/tour-of-lights',county:'/county/tom-green',markers:[/December 31|Dec\.?\s*31/i,/2026/,/\$8/,/voluntary|donation/i]},
 {path:camp,title:'Best Places to Go Camping in Texas | Parks, Beaches & Campgrounds',description:'Find the best places to go camping in Texas, from Hill Country rivers and Gulf beaches to canyon, forest and desert campsites. Compare verified campgrounds.',heading:/^Best Places to Go Camping in Texas$/,noindex:false,source:cooperSource,markers:[/72 researched campground profiles|72 verified profiles/i,/separate Birch Creek, Nails Creek and Trailway/i,/official sources/i,/Editorial comparison updated November 4, 2026/i]}
];
const cards=[
 {name:'Cooper State Park — Doctors Creek & South Sulphur',source:cooperSource,markers:['VERIFIED 2026-11-19','15 walk-in tent-only water sites','South Sulphur (Nov. 25, 2026) permits supervised charcoal grills','Doctors Creek (Dec. 13) permits only contained-fuel fires','Dec. 24–25, 2026 headquarters-only holiday notice stated the park remains open','does not establish office hours for other dates','Honey Creek ramp is closed at low water','Coyote Run scheduled hunt closure ended Dec. 21','10 p.m. Jan. 8 to 8 a.m. Jan. 11, 2027','Check the official alert for current conditions']},
 {name:'Lake Mineral Wells State Park & Trailway',source:mineralSource,markers:['VERIFIED 2026-11-19','emerald ash borer quarantine restrictions','at least two hours before dusk','prohibits ground fires','December 16, 2026','no park-wide burn ban; this does not lift the primitive-area ground-fire rule','Check current alerts and office hours before travel.']}
];
const normalize=s=>String(s).replace(/\s+/g,' ').trim();
function link(d,value){return d.links.includes(value)||d.links.includes(root+value)||d.links.includes(direct+value)}
export function validate(d,s,w){
 assert.equal(d.status,200);assert.equal(d.worker,d.expectedWorker);assert.equal(d.width,w);
 assert.equal(d.h1.length,1);assert.match(d.h1[0],s.heading);
 assert.equal(d.title,s.title);assert.equal(d.description,s.description);
 assert.deepEqual(d.canonical,[root+s.path]);assert.equal(/\bnoindex\b/i.test(d.robots),s.noindex);assert.match(d.robots,/\bfollow\b/i);
 assert.ok(d.overflow<=1,'Horizontal document overflow');assert.equal(d.mainCount,1);assert.equal(d.hydrated,true);assert.deepEqual(d.pageErrors,[]);assert.deepEqual(d.violations,[]);
 assert.ok(d.main.length>800);for(const m of s.markers)assert.match(d.main,m);
 if(s.source)assert.ok(link(d,s.source),'Missing official source');if(s.county)assert.ok(link(d,s.county),'Missing county link');
 if(s.path===camp){assert.equal(d.cardCount,72);assert.equal(d.cards.length,2);for(const c of cards){const a=d.cards.find(x=>x.name===c.name);assert.ok(a);assert.ok(a.visible);assert.ok(a.links.includes(c.source));for(const m of c.markers)assert.ok(normalize(a.text).includes(m),m);}}

}
export function validateVisitorContainerContract(event){
 // Exactly four named, reviewed event routes share the root main. Any
 // future addition must also update this exact contract with fresh proof.
 const lines=[...event.matchAll(/^\s*const VisitorContainer = ([^\r\n]+);$/gm)];
 assert.equal(lines.length,1,'Expected one named event container selection');
 const expression=lines[0][1];
 const grammar=/^(page\.slug === "[a-z0-9]+(?:-[a-z0-9]+)*")(?: \|\| page\.slug === "[a-z0-9]+(?:-[a-z0-9]+)*")* \? "div" : "main"$/;
 assert.match(expression,grammar,'Only explicit named div exclusions and default main are permitted');
 const slugs=[...expression.matchAll(/page\.slug === "([^"]+)"/g)].map(m=>m[1]);
 const expected=['concho-christmas-tour-of-lights','fulton-oysterfest','galveston-island-shrimp-festival','gaylord-texan-ice'];
 assert.deepEqual([...slugs].sort(),[...expected].sort(),'Exactly four previously reviewed named event exceptions required');
 for(const slug of expected){
  assert.ok(slugs.includes(slug),'Missing previously accepted event landmark exclusion: '+slug);
  assert.equal(runInNewContext(expression,{page:{slug}}),'div');
 }
 for(const slug of ['unrelated-event-contract-control','concho-christmas-tour-of-lights-extra','gaylord-texan-ice-extra']){
  assert.ok(!slugs.includes(slug),'Control must remain unrelated');
  assert.equal(runInNewContext(expression,{page:{slug}}),'main');
 }
}
export function validateOutletContracts(read=path=>readFileSync(path,'utf8')){
 const camping=read('src/routes/best-places-to-go-camping-in-texas.lazy.tsx'), event=read('src/routes/event.$slug.lazy.tsx'), rootSource=read('src/routes/__root.tsx');
 assert.match(rootSource,/<main id="main"/);
 assert.doesNotMatch(camping,/<\/?main(?:\s|>)/);
 assert.match(camping,/<div ref=\{guideRef\}>/);
 assert.match(camping,/useEffect\(\(\) => \{[\s\S]*?guide\.dataset\.tdCampingGuideHydrated = "1";[\s\S]*?window\.dispatchEvent\(new Event\("texasdefined:camping-guide-hydrated"\)\);[\s\S]*?delete guide\.dataset\.tdCampingGuideHydrated;[\s\S]*?\}, \[\]\);/);
 assert.match(camping,/<div data-stay-nearby-slot role="group" aria-label="Places to stay before or after a Texas camping trip" \/>/);
 validateVisitorContainerContract(event);
 assert.match(event,/<VisitorContainer className=/);assert.match(event,/<\/VisitorContainer>/);
 for(const path of ['public/expedia-travel.js','public/stay-affiliate-options.js']){
  const text=read(path), guard=text.match(/  function campingOutletPending\(\) \{[\s\S]*?\n  \}/)?.[0];
  assert.ok(guard,path+' exact readiness guard missing');
  for(const [pathname,ready,expected] of [
   [camp,false,true],[camp,true,false],[camp+'/',false,true],[camp+'/',true,false],
   ['/destination/cooper-lake-state-park',false,false],['/event/concho-christmas-tour-of-lights',false,false],['/county/hopkins',false,false],['/events',false,false]]) {
   const value=runInNewContext(guard+'\ncampingOutletPending()',{
    normalizePath:()=>pathname.replace(/\/+$/,''),
    window:{location:{pathname}},document:{querySelector:q=>q==='[data-td-camping-guide-hydrated="1"]'&&ready?{}:null}});
   assert.equal(value,expected,path+' '+pathname+' ready='+ready);
  }
  assert.match(text,/window\.addEventListener\("texasdefined:camping-guide-hydrated", scheduleSync\)/);
  if(path==='public/expedia-travel.js'){
   assert.match(text,/async function syncSurface\(\) \{[\s\S]*?if \(campingOutletPending\(\)\) return;[\s\S]*?const version = \+\+syncVersion;/);
   assert.match(text,/async function mountStayNearby\(context, target\) \{\s*if \(!isMonetizationEligible\(\)\) return false;\s*if \(campingOutletPending\(\)\) return false;[\s\S]*?if \(!selection\.length \|\| !isMonetizationEligible\(\)\) return false;\s*if \(campingOutletPending\(\)\) return false;/);
  }else{
   assert.match(text,/function sync\(\) \{[\s\S]*?if \(campingOutletPending\(\)\) return;[\s\S]*?addStyles\(\);\s*syncBookingChoice\(\);\s*syncOwnerReferral\(\);/);
  }
 }
}
function bootstrap(){
 assert.deepEqual(widths,[1366,390,320]);assert.equal(cases.length,4);assert.equal(new Set(cases.map(s=>s.path)).size,4);assert.equal(origins.length,2);
 const s=cases[3],w=320,token='d0dab876-5239-4560-94fd-170270f2099e';
 const d={status:200,worker:token,expectedWorker:token,width:w,h1:['Best Places to Go Camping in Texas'],title:s.title,description:s.description,canonical:[root+s.path],robots:'index, follow',overflow:0,mainCount:1,hydrated:true,pageErrors:[],violations:[],main:'72 researched campground profiles separate Birch Creek, Nails Creek and Trailway official sources Editorial comparison updated November 4, 2026 '+ 'A'.repeat(900),links:[cooperSource],cardCount:72,cards:cards.map(c=>({name:c.name,visible:true,links:[c.source],text:c.markers.join(' ')}))};
 validate(d,s,w);
 for(const mutate of [x=>x.status=500,x=>x.worker='wrong',x=>x.width=390,x=>x.h1.push('duplicate'),x=>x.title='wrong',x=>x.description='cut',x=>x.canonical=[],x=>x.robots='noindex, follow',x=>x.overflow=2,x=>x.hydrated=false,x=>x.pageErrors=['error'],x=>x.violations=[{id:'contrast'}],x=>x.main='thin',x=>x.links=[],x=>x.cardCount=71,x=>x.cards[0].visible=false,x=>x.cards[0].links=[],x=>x.cards[0].text=x.cards[0].text.replace(cards[0].markers[8],''),x=>x.cards[1].text=x.cards[1].text.replace(cards[1].markers[5],'')]){const test=structuredClone(d);mutate(test);assert.throws(()=>validate(test,s,w));}
 validateOutletContracts();
 const event=readFileSync('src/routes/event.$slug.lazy.tsx','utf8');
 const line=event.match(/^\s*const VisitorContainer = ([^\r\n]+);$/m)[0];
 const extended=event.replace(line,line.replace(' ? "div"',' || page.slug === "reviewed-additional-event" ? "div"'));assert.throws(()=>validateVisitorContainerContract(extended));
 for(const mutate of [
  x=>x.replace(' || page.slug === "fulton-oysterfest"',''),
  x=>x.replace(' || page.slug === "galveston-island-shrimp-festival"',''),
  x=>x.replace(' || page.slug === "gaylord-texan-ice"',''),
  x=>x.replace('page.slug === "concho-christmas-tour-of-lights"','page.slug === "unrelated-event-contract-control"'),
  x=>x.replace(' ? "div" : "main"',' ? "main" : "div"'),
  x=>x.replace(' ? "div"',' || true ? "div"'),
  x=>x.replace(' ? "div"',' || page.slug === "fulton-oysterfest" ? "div"'),
  x=>x.replace(' ? "div"',' || page.slug.startsWith("concho") ? "div"'),
  x=>x+'\n'+x])assert.throws(()=>validateVisitorContainerContract(event.replace(line,()=>mutate(line))));
 console.log('PASS exact 24 case matrix, 19 fail-closed controls, 16 exact outlet guard cases and ten event landmark mutation negatives');
}
if(process.argv.includes('--self-test')){bootstrap();process.exit(0)}
bootstrap();
const source=process.env.VISITOR_SOURCE_SHA, worker=process.env.VISITOR_WORKER, ledger=process.env.VISITOR_LEDGER_ID, deploy=process.env.VISITOR_DEPLOY_RUN, attempt=process.env.VISITOR_DEPLOY_ATTEMPT;
assert.match(source||'',/^[a-f0-9]{40}$/);assert.match(worker||'',/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/);for(const n of [ledger,deploy,attempt,process.env.GITHUB_RUN_ID,process.env.GITHUB_RUN_ATTEMPT])assert.match(n||'',/^[1-9][0-9]*$/);
const require=createRequire(import.meta.url);const {chromium}=require('/tmp/td-visitor-safety-chrome/node_modules/playwright-core');const axe=require.resolve('/tmp/td-visitor-safety-chrome/node_modules/axe-core/axe.min.js');
const output='artifacts/visitor-safety-chrome';await mkdir(output,{recursive:true});
const report={source,worker,ledger,deploy,attempt,evidenceRun:process.env.GITHUB_RUN_ID,evidenceAttempt:process.env.GITHUB_RUN_ATTEMPT,opening:[],closing:[],checks:[],county:[],failures:[]};
async function probe(o,p,suffix){const r=await fetch(o+p+'?td_visitor_proof='+suffix+process.env.GITHUB_RUN_ID,{redirect:'manual',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(30000)});const actual=r.headers.get('x-texasdefined-worker-version');assert.equal(r.status,200);assert.equal(actual,worker);return {origin:o,path:p,status:r.status,worker:actual,html:await r.text()}}
async function proof(phase){for(const o of origins){const {html,...r}=await probe(o,camp,phase);assert.ok(html.includes('Best Places to Go Camping in Texas'));report[phase].push(r)}}
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 await proof('opening');
 for(const o of origins)for(const s of cases)if(s.county){const {html,...r}=await probe(o,s.county,'county');assert.ok(html.includes('href="'+s.path+'"')||html.includes('href="'+root+s.path+'"'),'Missing reciprocal '+s.path);report.county.push({...r,target:s.path})}
 for(const o of origins)for(const s of cases)for(const width of widths){
  const ctx=await browser.newContext({viewport:{width,height:width===1366?900:844},deviceScaleFactor:1,isMobile:width!==1366,hasTouch:width!==1366});
  await ctx.route(/googletagmanager|google-analytics|doubleclick\.net|connect\.facebook\.net|facebook\.com\/tr|\/api\/analytics|\/api\/track/i,r=>r.abort());
  const page=await ctx.newPage(),pageErrors=[];
  page.on('pageerror',e=>pageErrors.push(e.message.slice(0,250)));
  const row={origin:o,path:s.path,width};report.checks.push(row);
  try{
   const response=await page.goto(o+s.path+'?td_visitor_chrome='+process.env.GITHUB_RUN_ID+'-'+width,{waitUntil:'domcontentloaded',timeout:45000});
   await page.waitForFunction(()=>{const toggle=document.querySelector('button[aria-controls="mobile-main-menu"]');return toggle instanceof HTMLButtonElement&&!toggle.disabled},null,{timeout:25000});
   await page.locator('main h1').first().waitFor({state:'visible',timeout:20000});
   await page.waitForFunction(text=>document.querySelector('meta[name=description]')?.content===text,s.description,{timeout:15000});
   const cardProof=[];
   if(s.path===camp){await page.locator('[data-td-camping-guide-hydrated="1"]').waitFor({state:'attached',timeout:20000});for(const c of cards){const card=page.getByRole('article').filter({hasText:c.name});assert.equal(await card.count(),1);await card.getByText('Facilities, reservations & site rules',{exact:true}).click();const detail=card.getByText(c.markers[2],{exact:false});await detail.first().waitFor({state:'visible',timeout:20000});const cardImage=await card.screenshot();const cardName=(o===root?'apex':'worker')+'-camp-card-'+(c.source===cooperSource?'cooper':'mineral')+'-'+width+'.png';await writeFile(output+'/'+cardName,cardImage);cardProof.push({name:c.name,visible:await detail.first().isVisible(),text:await card.innerText(),links:await card.locator('a[href]').evaluateAll(xs=>xs.map(x=>x.getAttribute('href'))),screenshot:cardName,sha256:createHash('sha256').update(cardImage).digest('hex')})}}
   else {
    try{await page.waitForFunction(patterns=>patterns.every(x=>new RegExp(x[0],x[1]).test(document.querySelector('main')?.innerText||'')),s.markers.map(x=>[x.source,x.flags]),{timeout:25000})}
    catch(e){row.markerDiagnostic=await page.evaluate(patterns=>patterns.map(x=>({pattern:x[0],matched:new RegExp(x[0],x[1]).test(document.querySelector('main')?.innerText||'')})),s.markers.map(x=>[x.source,x.flags]));throw e}
   }
   await page.addScriptTag({path:axe});
   const axeResult=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
   const snapshot=await page.evaluate(()=>({width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,mainCount:document.querySelectorAll('main').length,h1:[...document.querySelectorAll('h1')].map(e=>e.innerText.trim()),title:document.title,description:document.querySelector('meta[name=description]')?.content,canonical:[...document.querySelectorAll('link[rel=canonical]')].map(e=>e.href),robots:document.querySelector('meta[name=robots]')?.content,main:document.querySelector('main')?.innerText.replace(/\s+/g,' ').trim()||'',links:[...document.querySelectorAll('main a[href]')].map(a=>a.getAttribute('href')),cardCount:document.querySelectorAll('#camping-results article').length,hydrated:!document.querySelector('button[aria-controls="mobile-main-menu"]')?.disabled}));
   const d={...snapshot,status:response?.status(),worker:response?.headers()['x-texasdefined-worker-version'],expectedWorker:worker,pageErrors,violations:axeResult.violations.map(x=>({id:x.id,impact:x.impact,nodes:x.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),cards:cardProof};
   row.data={...d,main:d.main.slice(0,30000)};
   const png=await page.screenshot({fullPage:false});const name=(o===root?'apex':'worker')+'-'+s.path.replace(/^\/+/,'').replaceAll('/','-')+'-'+width+'.png';await writeFile(output+'/'+name,png);row.screenshot=name;row.sha256=createHash('sha256').update(png).digest('hex');
   validate(d,s,width);row.pass=true;
  }catch(e){row.pass=false;report.failures.push({origin:o,path:s.path,width,error:String(e).slice(0,1000)});}finally{await ctx.close()}
 }
 await proof('closing');
 assert.equal(report.checks.length,24);assert.equal(report.county.length,6);assert.deepEqual(report.failures,[]);assert.ok(report.checks.every(x=>x.pass&&x.screenshot));console.log('PASS 24/24 actual browser cases; 6/6 county reciprocals; both Worker opening/closing');
}finally{await browser.close();await writeFile(output+'/report.json',JSON.stringify(report,null,2))}
