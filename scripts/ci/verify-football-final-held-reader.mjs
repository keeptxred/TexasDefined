#!/usr/bin/env node
// Post-final eight held-status pages and one distinct canonical team. Evidence only.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {getB039HeldFootballStatus} from '../../src/data/high-school-football/b039-held-football-status.ts';
import {getB050ReaderProgramStatus as getB050ProgramStatus} from '../../src/data/high-school-football/b050-utopia-reader-status.ts';
import {getB052ProgramStatus} from '../../src/data/high-school-football/batch052-program-status.ts';
import {MESQUITE_PTAA_FOOTBALL_STATUS} from '../../src/data/high-school-football/mesquite-ptaa-football-status.ts';
const root='https://texasdefined.com',direct='https://texasdefined-site.freddy-coppola.workers.dev',prefix='/texas-high-school-football-teams/';
const cases=[
 ['mesquite-ptaa','dallas',true,true],['pathway-academy','howard',true,true],['pawnee','bee',false,true],
 ['priddy','mills',true,true],['san-antonio-legacy','bexar',true,true],['san-perlita','willacy',true,true],
 ['utopia','uvalde',false,true],['wilson','lynn',false,false],['southwest-legacy','bexar',false,false]
].map(([slug,county,globalNoindex,googleNoindex])=>({slug,county,globalNoindex,googleNoindex,held:slug!=='southwest-legacy'}));
const widths=[1366,390,320], normalize=s=>s.replace(/\s+/g,' ').trim();
const statusFor=s=>getB039HeldFootballStatus(s)??getB050ProgramStatus(s)??getB052ProgramStatus(s);
// Update this exact repeated-contact set only from confirmed sent receipts.
const repeatedContactSlugs=new Set([]);
const contactFacts={
 'mesquite-ptaa':['972-375-9672','infomesquiteoates@ptaa.org','https://texas.ptaa.org/mesquite/contact/'],
 'pathway-academy':['432-213-6986','info@pathwayhc.org','https://www.pathwayhc.org/contact-us'],
 'pawnee':['361-456-7256','pawnee@pawneeisd.net','https://pawneeisd.net/contact'],
 'priddy':['325-966-3323','david.coker@priddyisd.net','https://www.priddyisd.net/page/superintendent'],
 'san-perlita':['956-248-5250','asoliz@spisd.org','https://www.spisd.org/29730_1'],
 'utopia':['830-333-9989','utopiaisd2@utopiaisd.net','https://www.utopiaisd.net/documents'],
 'wilson':['806-628-6261','szaragoza@wilsonisd.org','https://www.wilson.esc17.net/staff?page_no=2']
};
export function validateContactNotice(d,c){
 const facts=contactFacts[c.slug],base='Texas Defined requested clarification';
 const single=base+' and had not received a response as of December 31, 2026.';
 const repeated=base+' more than once and had not received a response as of December 31, 2026.';
 if(!facts){assert.ok(!d.main.includes(base),'Contact notice on unrelated canonical or alias');return;}
 const expected=repeatedContactSlugs.has(c.slug)?repeated:single;
 assert.equal(d.main.split(base).length,2,'Exactly one visible contact notice');
 assert.ok(d.main.includes(expected),'Exact dated, evidence-backed outreach notice');
 const paragraph=d.main.slice(d.main.indexOf(expected),d.main.indexOf(expected)+600);
 assert.ok(paragraph.includes(facts[0])&&paragraph.includes(facts[1]),'Public phone and email not visible with notice');
 assert.ok(d.links.includes(facts[2]),'Official public contact source missing');
}

export function validateStatusSnapshot(d,c,width){
 assert.equal(d.h1.length,1);assert.deepEqual(d.canonical,[root+prefix+c.slug]);assert.ok(d.scroll<=width+1,'Horizontal document overflow');assert.equal(d.viewport,width);
 assert.equal(d.mainCount,1);assert.equal(d.brokenImages,0);assert.ok(d.title.length<=90&&d.title.includes('Texas Defined'));assert.ok(d.description.length>=50&&d.description.length<=160,'Meta description outside bounds');
 assert.equal(/\bnoindex\b/i.test(d.robots),c.globalNoindex);assert.equal(/\bnoindex\b/i.test(d.googlebot),c.googleNoindex);
 const link=u=>d.links.includes(u)||d.links.includes(root+u);
 validateContactNotice(d,c);
 assert.ok(link('/county/'+c.county),'County return missing');
 if(c.held){
  assert.equal(d.activeSeason,0);assert.ok(d.schema.includes('WebPage')&&!d.schema.includes('SportsTeam')&&!d.schema.includes('FAQPage'));
  assert.doesNotMatch(d.main,/\b(?:Shop team gear|Sponsor this team|Current season record)\b/i);
  const st=statusFor(c.slug);
  if(st){
   assert.equal(normalize(d.h1[0]),st.heading);assert.equal(d.description,st.description);assert.ok(d.title.includes(st.title));
   assert.ok(d.main.includes(normalize(st.identity)));
   for(const [h,p] of st.sections){assert.ok(d.main.includes(normalize(h)));assert.ok(d.main.includes(normalize(p)),h);}
   for(const [,u] of [...st.sources,...st.internal])assert.ok(link(u),u);
  }else{
   assert.equal(c.slug,'mesquite-ptaa');assert.equal(d.h1[0].trim(),'Mesquite PTAA football');
   assert.equal(d.description,MESQUITE_PTAA_FOOTBALL_STATUS.description);assert.ok(d.title.includes(MESQUITE_PTAA_FOOTBALL_STATUS.title));
   for(const u of ['originalAlignment','alignmentRevisionIndex','revisedAlignment','schoolSource','schoolDirectory','reporting','volleyballBracket','volleyballResults','boardArchive','campusContact','physicalEducation'])assert.ok(link(MESQUITE_PTAA_FOOTBALL_STATUS[u]),u);
   assert.match(d.main,/April 1 revision/);assert.match(d.main,/do not establish every 2026 game/);assert.match(d.main,/separate volleyball record is not football participation/);assert.match(d.main,/No school-issued varsity game record confirms either date/);assert.match(d.main,/campus address is not a confirmed football stadium/);assert.match(d.main,/physical education curriculum/);assert.match(d.main,/not a campus varsity football schedule or record/);
  }
  if(['mesquite-ptaa','pathway-academy','pawnee','priddy','san-antonio-legacy','san-perlita','utopia'].includes(c.slug))assert.match(d.main,/evidence reviewed: December 25, 2026 UTC/);
  if(c.held)assert.match(d.main,/Targeted visitor and source review: December 27, 2026 UTC/);
  if(c.slug==='san-antonio-legacy')assert.ok(link(prefix+'southwest-legacy'));
 }else{
  assert.match(d.h1[0],/Southwest Legacy Titans Football/i);assert.equal(d.title,'Southwest Legacy Titans Football: UIL & Schedule | Texas Defined');assert.ok(d.schema.includes('SportsTeam'));
 }
}
const district16Path='/texas-high-school-football-districts/1a-division-ii-district-16';
const district16Description='District 16-1A Division II football: four schools in UIL’s June 15 revised alignment, three linked profiles, and clear limits on unverified game records.';
const district16Links=['benavides','pawnee','runge'].map(s=>prefix+s);
export function validateDistrict16Reader(d){
 assert.equal(d.canonical,root+district16Path);assert.equal(d.description,district16Description);assert.equal(d.linked,'3');assert.equal(d.uil,'4');assert.deepEqual(d.activeLinks.slice().sort(),district16Links.slice().sort());assert.match(d.note,/Westhoff Academy/);assert.match(d.note,/San Perlita was omitted/);assert.ok(d.statusLink);assert.equal(d.schemaCount,3);assert.equal(d.schemaLinks,3);assert.ok(d.scroll<=391);
}
export function validateDistrict16Directory(d){assert.match(d.card,/3 linked profiles \(4 UIL-listed\)/);assert.equal(d.cardCount,1);assert.ok(d.scroll<=391);}
export function bootstrap(){
 const reg=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));assert.equal(reg.counts.VERIFIED,1284);assert.equal(reg.counts.NOT_REVIEWED,8);assert.equal(reg.batch.number,53);assert.equal(reg.schoolRecords.filter(x=>x.status==='NOT_REVIEWED').length,8);
 for(const c of cases){const r=reg.schoolRecords.filter(x=>x.slug===c.slug);assert.equal(r.length,1);assert.equal(r[0].status,c.held?'NOT_REVIEWED':'VERIFIED');if(c.held)assert.ok(c.slug==='mesquite-ptaa'||statusFor(c.slug));}
 assert.equal(new Set(cases.map(x=>x.slug)).size,9);assert.deepEqual(widths,[1366,390,320]);
 const c=cases[1],s=statusFor(c.slug);const d={h1:[s.heading],canonical:[root+prefix+c.slug],scroll:320,viewport:320,mainCount:1,brokenImages:0,title:s.title+' | Texas Defined',description:s.description,robots:'noindex, follow',googlebot:'noindex, follow',schema:'WebPage',activeSeason:0,main:normalize([s.identity,...s.sections.flat(),'Targeted evidence reviewed: December 25, 2026 UTC','Targeted visitor and source review: December 27, 2026 UTC'].join(' ')),links:[...s.sources,...s.internal].map(x=>x[1])};validateStatusSnapshot(d,c,320);
 for(const mutate of [x=>x.scroll=400,x=>x.viewport=390,x=>x.h1.push('duplicate'),x=>x.canonical=[],x=>x.schema+=' SportsTeam',x=>x.activeSeason=1,x=>x.robots='index',x=>x.googlebot='index',x=>x.links.pop(),x=>x.description='',x=>x.main='fake',x=>x.main=x.main.replace('Targeted visitor and source review: December 27, 2026 UTC',''),x=>x.mainCount=0,x=>x.brokenImages=1]){const b=structuredClone(d);mutate(b);assert.throws(()=>validateStatusSnapshot(b,c,320));}
 // Exact contact evidence, negative controls and alias/canonical exemption.
 for(const [slug,facts] of Object.entries(contactFacts)){
  const c=cases.find(x=>x.slug===slug),st=statusFor(slug);
  const body=st?normalize(st.sections.flat().join(' ')):normalize(readFileSync('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx','utf8').split('function MesquitePtaaStatus()')[1].split('function StandardFootballPage()')[0]);
  const links=st?st.sources.map(x=>x[1]):[MESQUITE_PTAA_FOOTBALL_STATUS.campusContact];
  const snapshot={main:body,links};validateContactNotice(snapshot,c);
  const notice='Texas Defined requested clarification';
  for(const alter of [
   x=>x.main=x.main.replace(notice,'Unverified outreach'),
   x=>x.main=x.main.replaceAll(facts[0],'000-000-0000'),
   x=>x.main=x.main.replaceAll(facts[1],'wrong@example.invalid'),
   x=>x.links=x.links.filter(y=>y!==facts[2]),
   x=>x.main=repeatedContactSlugs.has(slug)?x.main.replace('requested clarification more than once','requested clarification'):x.main.replace('requested clarification and','requested clarification more than once and')
  ]){const bad=structuredClone(snapshot);alter(bad);assert.throws(()=>validateContactNotice(bad,c));}
 }
 for(const slug of ['san-antonio-legacy','southwest-legacy']){
  const c=cases.find(x=>x.slug===slug),st=statusFor(slug);const d={main:st?normalize(st.sections.flat().join(' ')):'Southwest Legacy Titans Football',links:[]};validateContactNotice(d,c);
  assert.throws(()=>validateContactNotice({...d,main:d.main+' Texas Defined requested clarification'},c));
 }
 const alias=statusFor('san-antonio-legacy');assert.ok(alias.sections.some(([,p])=>p.includes('not a varsity schedule, verified win–loss record, or certification of a second team')));
 const lazy=readFileSync('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx','utf8');const mesquite=lazy.slice(lazy.indexOf('function MesquitePtaaStatus()'),lazy.indexOf('function StandardFootballPage()'));assert.match(mesquite,/<article className=/);assert.doesNotMatch(mesquite,/<\/?main(?:\s|>)/);
 const head=readFileSync('src/routes/texas-high-school-football-teams_.$slug.tsx','utf8');assert.ok(head.includes('title: editorial?.seo?.title ?? defaultTitle'));assert.ok(!head.includes("slug === 'southwest-legacy' ?"));
 const authored=readFileSync('src/data/high-school-football/batch047-authority-fourth-five.ts','utf8');assert.ok(authored.includes('"title": "Southwest Legacy Titans Football: UIL & Schedule"'));
 const districtHead=readFileSync('src/routes/texas-high-school-football-districts_.$slug.tsx','utf8'),districtBody=readFileSync('src/routes/texas-high-school-football-districts_.$slug.lazy.tsx','utf8'),districtDirectory=readFileSync('src/routes/texas-high-school-football-districts.lazy.tsx','utf8');
 assert.ok(districtHead.includes(district16Description));assert.match(districtHead,/numberOfItems: loaderData.programCount/);assert.match(districtBody,/Linked school profiles/);assert.match(districtBody,/UIL-listed schools/);assert.match(districtBody,/not a current district member link/);assert.match(districtDirectory,/linked profiles \(4 UIL-listed\)/);
 const districtFixture={canonical:root+district16Path,description:district16Description,linked:'3',uil:'4',activeLinks:district16Links,note:'Westhoff Academy; San Perlita was omitted',statusLink:true,schemaCount:3,schemaLinks:3,scroll:390};validateDistrict16Reader(districtFixture);
 for(const alter of [x=>x.linked='4',x=>x.uil='3',x=>x.description='3 teams',x=>x.activeLinks=x.activeLinks.concat(prefix+'san-perlita'),x=>x.note='four teams',x=>x.statusLink=false,x=>x.schemaCount=4,x=>x.schemaLinks=4,x=>x.scroll=450]){const bad=structuredClone(districtFixture);alter(bad);assert.throws(()=>validateDistrict16Reader(bad));}
 validateDistrict16Directory({card:'District 16 3 linked profiles (4 UIL-listed)',cardCount:1,scroll:390});assert.throws(()=>validateDistrict16Directory({card:'3 programs',cardCount:1,scroll:390}));
 console.log('Exact nine cases, three widths, fourteen fail-closed snapshot controls, reader repairs and District 16 count controls passed; no production access.');
}
if(process.argv.includes('--check-bootstrap')){bootstrap();process.exit(0);}
bootstrap();
const source=process.env.HELD_SOURCE_SHA||'',worker=process.env.HELD_WORKER||'',ledger=process.env.HELD_LEDGER_ID||'',deployRun=process.env.HELD_DEPLOY_RUN||'',deployAttempt=process.env.HELD_DEPLOY_ATTEMPT||'';
assert.match(source,/^[a-f0-9]{40}$/);assert.match(worker,/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);for(const x of [ledger,deployRun,deployAttempt])assert.match(x,/^[1-9][0-9]*$/);
const require=createRequire(import.meta.url);const {chromium}=require('/tmp/td-held-final-chrome/node_modules/playwright-core');const axe=require('/tmp/td-held-final-chrome/node_modules/axe-core');
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const out='artifacts/held-final-chrome';mkdirSync(out,{recursive:true});const report={scope:'all-eight-held-status-plus-distinct-canonical',sourceCommit:source,workerVersion:worker,ledgerId:ledger,deployRun,deployAttempt,opening:[],closing:[],cases:[],countySupport:[],districtSupport:[],failures:[],noGraduation:true};
const save=()=>writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n');
async function proof(){const results=[];for(const o of [root,direct]){const r=await fetch(o+prefix+'pathway-academy',{redirect:'manual',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(25000)});assert.equal(r.status,200);assert.equal(r.headers.get('x-texasdefined-worker-version'),worker);await r.body?.cancel();results.push({origin:o,status:200,worker});}return results;}
try{
 report.opening=await proof();save();
 for(const c of cases)for(const width of widths){
  const page=await browser.newPage({viewport:{width,height:900},extraHTTPHeaders:{'Cache-Control':'no-cache','Pragma':'no-cache'}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&/\.(?:js|css)(?:\?|$)/.test(r.url())&&r.url().startsWith(root))errors.push('Asset HTTP '+r.status());});
  try{
   const r=await page.goto(root+prefix+c.slug,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r.status(),200);assert.equal(r.headers()['x-texasdefined-worker-version'],worker);await page.locator('main h1').first().waitFor({state:'visible',timeout:20000});await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',null,{timeout:40000});
   const d=await page.evaluate(()=>({main:(document.querySelector('main')?.innerText||'').replace(/\s+/g,' ').trim(),mainCount:document.querySelectorAll('main').length,h1:[...document.querySelectorAll('main h1')].map(x=>x.innerText),title:document.title,description:document.querySelector('meta[name=description]')?.content||'',canonical:[...document.querySelectorAll('link[rel=canonical]')].map(x=>x.href),robots:document.querySelector('meta[name=robots]')?.content||'',googlebot:document.querySelector('meta[name=googlebot]')?.content||'',links:[...document.querySelectorAll('main a[href]')].map(x=>x.getAttribute('href')),schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(x=>x.textContent).join(''),scroll:document.documentElement.scrollWidth,viewport:innerWidth,activeSeason:document.querySelectorAll('#football-current-season').length,brokenImages:[...document.images].filter(i=>i.getBoundingClientRect().width&&i.complete&&!i.naturalWidth).length}));
   validateStatusSnapshot(d,c,width);const county=page.locator('main a[href="/county/'+c.county+'"]').first();await county.focus();assert.ok(await county.evaluate(x=>document.activeElement===x),'County keyboard focus');
   await page.addScriptTag({content:axe.source});const a11y=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));assert.deepEqual(a11y.violations.map(v=>v.id),[]);assert.deepEqual(errors,[]);
   const screenshot=c.slug+'-'+width+'.png';await page.screenshot({path:out+'/'+screenshot,fullPage:true,timeout:30000});
   report.cases.push({slug:c.slug,width,status:200,worker,pass:true,visibleWords:d.main.split(' ').length,sourceLinks:d.links.filter(x=>x.startsWith('https://')&&!x.startsWith(root)).length,canonical:d.canonical[0],robots:d.robots,googlebot:d.googlebot,axeViolations:0,keyboardCountyFocus:true,noOverflow:true,brokenImages:0,bodyTextSha256:createHash('sha256').update(d.main).digest('hex'),screenshot});
  }catch(e){report.failures.push({slug:c.slug,width,error:String(e).slice(0,320),errors:errors.map(x=>x.slice(0,100))});try{await page.screenshot({path:out+'/failure-'+c.slug+'-'+width+'.png',fullPage:true,timeout:10000});}catch{}}finally{await page.close();save();}
 }
 // Verify every county backlink in a hydrated browser once, including separate canonical control.
 for(const county of new Set(cases.map(c=>c.county))){
  const p=await browser.newPage({viewport:{width:390,height:900},extraHTTPHeaders:{'Cache-Control':'no-cache'}});
  try{const r=await p.goto(root+'/county/'+county,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r.status(),200);assert.equal(r.headers()['x-texasdefined-worker-version'],worker);await p.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',null,{timeout:40000});const need=cases.filter(c=>c.county===county);for(const c of need){const link=p.locator('main a[href="'+prefix+c.slug+'"]').first();assert.ok(await link.count(),c.slug+' county reciprocal missing');}report.countySupport.push({county,slugCount:need.length,pass:true});}catch(e){report.failures.push({county,error:String(e).slice(0,320)});}finally{await p.close();save();}
 }
 // One exact district detail and one static directory observation: the linked
 // profile count must never be presented as the revised UIL member count.
 for(const kind of ['detail','directory']){
  const p=await browser.newPage({viewport:{width:390,height:900},extraHTTPHeaders:{'Cache-Control':'no-cache'}});
  try{const path=kind==='detail'?district16Path:'/texas-high-school-football-districts';const r=await p.goto(root+path,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r.status(),200);assert.equal(r.headers()['x-texasdefined-worker-version'],worker);await p.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',null,{timeout:40000});
   const result=await p.evaluate(({kind,path})=>{
    if(kind==='directory'){const cards=[...document.querySelectorAll('main a[href="'+path+'"]')];return {card:cards[0]?.innerText||'',cardCount:cards.length,scroll:document.documentElement.scrollWidth};}
    const facts=Object.fromEntries([...document.querySelectorAll('main dt')].map(el=>[el.textContent.trim().toLowerCase(),el.nextElementSibling?.textContent.trim()||'']));
    const note=document.querySelector('[data-b045-district-membership-note]');
    const schema=[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(el=>{try{const j=JSON.parse(el.textContent||'{}');return j['@graph']||[j];}catch{return []}}).find(j=>j['@type']==='CollectionPage');
    return {canonical:document.querySelector('link[rel=canonical]')?.href,description:document.querySelector('meta[name=description]')?.content,linked:facts['linked school profiles'],uil:facts['uil-listed schools'],activeLinks:[...document.querySelectorAll('nav[aria-labelledby="football-district-team-directory"] a')].map(el=>el.getAttribute('href')),note:note?.innerText||'',statusLink:!!note?.querySelector('a[href="/texas-high-school-football-teams/san-perlita"]'),schemaCount:schema?.numberOfItems,schemaLinks:schema?.mainEntity?.itemListElement?.length,scroll:document.documentElement.scrollWidth};
   },{kind,path:district16Path});
   if(kind==='detail')validateDistrict16Reader(result);else validateDistrict16Directory(result);
   const screenshot='district16-'+kind+'-390.png';await p.screenshot({path:out+'/'+screenshot,fullPage:true,timeout:30000});report.districtSupport.push({kind,pass:true,screenshot,worker,...result});
  }catch(e){report.failures.push({district:'1a-division-ii-district-16',kind,error:String(e).slice(0,320)});}finally{await p.close();save();}
 }
 report.closing=await proof();assert.equal(report.cases.length,27);assert.equal(report.countySupport.length,8);assert.equal(report.districtSupport.length,2);assert.deepEqual(report.failures,[]);
}finally{save();await browser.close();}
