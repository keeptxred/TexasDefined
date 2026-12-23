#!/usr/bin/env node
// B039 held-status production acceptance. Technical evidence only; no registry graduation.
import assert from 'node:assert/strict';
import {assertHeldNoActiveClaims} from './football-b045-held-archive-qualification.mjs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { getB039HeldFootballStatus, getB039HeldFootballProfile } from '../../src/data/high-school-football/b039-held-football-status.ts';
const origins=['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'];
const prefix='/texas-high-school-football-teams/';
const priddy=prefix+'priddy',pathway=prefix+'pathway-academy',pawnee=prefix+'pawnee',ptaa=prefix+'mesquite-ptaa';
const district='/texas-high-school-football-districts/';
const alias=prefix+'san-antonio-legacy',perlita=prefix+'san-perlita';
const cases=[{path:alias,slug:'san-antonio-legacy',county:'bexar',held:true,globalNoindex:true},{path:perlita,slug:'san-perlita',county:'willacy',held:true,globalNoindex:true},{path:'/county/bexar',reciprocal:alias},{path:'/county/willacy',reciprocal:perlita},{path:district+'1a-division-ii-district-16',excluded:perlita,expected:['benavides','pawnee','runge'].map(x=>prefix+x),unlinked:prefix+'westhoff-academy',qualification:"UIL’s June 15 revised alignment lists Benavides, Pawnee, Runge and Westhoff Academy in this district. The directory below links only the three schools with existing Texas Defined profiles. Westhoff Academy is named in the official alignment, but does not have a verified team profile in this directory; no game record, venue or team link is inferred. San Perlita was omitted from the revised alignment and its current varsity tackle activity remains unverified.",revised:'https://www.uiltexas.org/files/alignments/1AD2FB_Rvsd6-15.pdf'},{path:'/texas-high-school-football-teams',finder:true}];
const normalize=s=>s.replace(/\s+/g,' ').trim();
const keyPattern=k=>'(?:["\\x27]'+k+'["\\x27]|\\b'+k+'\\b)\\s*:\\s*';
export function verifyRawHeldPayload(html,slug){
 const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(x=>x[1]);
 const status=getB039HeldFootballStatus(slug);
 const candidate=scripts.filter(s=>s.includes(slug)&&s.includes('profileSummary')&&s.includes('sponsorPlacement'));
 assert.equal(candidate.length,1,'Require exactly one identifiable SSR loader payload, never infer from visible DOM');
 const payload=candidate[0];
 for(const k of ['program','identity','enrollmentLink','districtPath','privateAlignment','privateAdmissions','editorial','sponsorPlacement']){
   assert.match(payload,new RegExp(keyPattern(k)+'null\\b'),slug+' raw null '+k);
   assert.doesNotMatch(payload,new RegExp(keyPattern(k)+'(?!null\\b)[^\\s]'),slug+' non-null duplicate '+k);
 }
 // Seroval compact null/array serialization must be accepted only when
 // its explicit raw representation is understood. Unknown encoding fails closed.
 for(const k of ['districtPeers','venueLinks','quickFacts','faq']){
   const matches=[...payload.matchAll(new RegExp(keyPattern(k),'g'))];
   assert.equal(matches.length,1,slug+' exactly one raw '+k);
   const rhs=payload.slice(matches[0].index+matches[0][0].length);
   if(/^\[\s*\]\s*(?=[,}])/.test(rhs))continue;
   const binding=/^\$R\[(0|[1-9]\d*)\]=\[\s*\]\s*(?=[,}])/.exec(rhs);
   assert.ok(binding&&/;\$_TSR\.router=\(\$R=>/.test(payload),slug+' raw empty '+k);
   assert.equal([...payload.matchAll(new RegExp('\\$R\\['+binding[1]+'\\]\\s*=(?!=)','g'))].length,1,slug+' unique raw empty array binding '+k);
 }
 assert.ok(payload.includes(status.description)||payload.includes(status.description.replaceAll('’','\\u2019')),slug+' raw status summary');
 assert.doesNotMatch(payload,/\b(?:uilEnrollment|verifiedFinals|homeVenueName|districtRecord|currentSeasonGames)\b/,slug+' leaked active football fields');
 return createHash('sha256').update(payload).digest('hex');
}
const bootstrap=process.argv[2]==='--check-bootstrap';
assert.ok(process.argv.length===2||bootstrap&&process.argv.length===3);
if(bootstrap){
 for(const slug of ['san-antonio-legacy','san-perlita']){
  const p={...getB039HeldFootballProfile(slug),sponsorPlacement:null};
  const asHtml=x=>'<script>window.data='+JSON.stringify(x)+'</script>';
  verifyRawHeldPayload(asHtml(p),slug);
  const wire=JSON.stringify(p).replace(/"(districtPeers|venueLinks|quickFacts|faq)":\[\]/g,(_,key,index)=>key+':$R['+(22+index)+']=[]');
  const seroval=s=>'<script>;$_TSR.router=($R=>$R[0]='+s+')(self.$R.tsr);</script>';
  verifyRawHeldPayload(seroval(wire),slug);
  const bound=wire.match(/districtPeers:(\$R\[\d+\])=\[\]/);
  assert.ok(bound);
  for(const invalid of [
   wire.replace(bound[0],bound[0].replace('=[]','=[1]')),
   wire.replace(bound[0],'districtPeers:'+bound[1]),
   wire.replace(bound[0],bound[0]+',districtPeers:[1]'),
   wire.replace(bound[0],bound[0]+',extra:'+bound[1]+'=[1]'),
   wire.replace(bound[0],bound[0]+'||[]'),
  ])assert.throws(()=>verifyRawHeldPayload(seroval(invalid),slug));
  assert.throws(()=>verifyRawHeldPayload('<script>window.data='+wire+'</script>',slug));
  assert.throws(()=>verifyRawHeldPayload(asHtml({...p,program:{uilEnrollment:150}}),slug));
  assert.throws(()=>verifyRawHeldPayload(asHtml({...p,sponsorPlacement:'test'}),slug));
  assert.throws(()=>verifyRawHeldPayload(asHtml({...p,faq:[{question:'fake'}]}),slug));
  assert.throws(()=>verifyRawHeldPayload('<h1>'+slug+'</h1>',slug));
  assert.throws(()=>verifyRawHeldPayload(asHtml(p)+asHtml(p),slug));
 }
 console.log('B045 held browser bootstrap: four valid and twenty-two invalid raw-payload controls passed; no production reads.');
 process.exit(0);
}
const source=process.env.FOOTBALL_CHROME_SOURCE_SHA||'',worker=process.env.FOOTBALL_EXPECTED_WORKER_VERSION||'';
const deployRun=process.env.FOOTBALL_TRIGGER_DEPLOY_RUN||'',deployAttempt=process.env.FOOTBALL_TRIGGER_DEPLOY_ATTEMPT||'',ledgerId=process.env.FOOTBALL_VERIFIED_WORKER_LEDGER||'';
assert.match(source,/^[a-f0-9]{40}$/);assert.equal(process.env.FOOTBALL_TRIGGER_DEPLOY_SHA,source);
assert.match(worker,/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
for(const x of [deployRun,deployAttempt,ledgerId,process.env.GITHUB_RUN_ID||'',process.env.GITHUB_RUN_ATTEMPT||''])assert.match(x,/^[1-9][0-9]*$/);
const require=createRequire(import.meta.url);
const {chromium}=require('/tmp/td-b045-chrome/node_modules/playwright-core');
const axe=require('/tmp/td-b045-chrome/node_modules/axe-core');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const report={scope:'B045-held-status-only',technicalOnly:true,noGraduation:true,sourceCommit:source,workerVersion:worker,deployRun,deployAttempt,ledgerId,evidenceRun:process.env.GITHUB_RUN_ID,evidenceAttempt:process.env.GITHUB_RUN_ATTEMPT,opening:[],closing:[],checks:[],sitemaps:[],failures:[]};
const dir='artifacts/b045-held-chrome-screenshots';mkdirSync(dir,{recursive:true});
const save=()=>writeFileSync('artifacts/b045-held-chrome-report.json',JSON.stringify(report,null,2)+'\n');
function verifyWorker(headers){ assert.equal(headers['x-texasdefined-worker-version'],worker,'Worker drift'); }
async function request(root,path) {
 const r=await fetch(root+path,{redirect:'manual',headers:{'Cache-Control':'no-cache','Pragma':'no-cache'},signal:AbortSignal.timeout(20000)});
 assert.equal(r.status,200,root+path);verifyWorker(Object.fromEntries(r.headers));return r;
}
async function originProof(){return Promise.all(origins.map(async root=>{const r=await request(root,perlita);await r.body?.cancel();return {origin:root,status:r.status,workerVersion:worker};}));}
const allLinks=(data,path)=>data.links.includes(path)||data.links.includes(origins[0]+path);
const verifyStatus=(data,c,headers)=>{
 const st=getB039HeldFootballStatus(c.slug);assert.equal(normalize(data.h1[0]),st.heading);
 assert.equal(data.description,st.description);
 assert.ok(data.title.includes(st.title),'full status title');
 assert.ok(data.main.includes(normalize(st.identity)));
 for(const [h,p] of st.sections){assert.ok(data.main.includes(normalize(h)));assert.ok(data.main.includes(normalize(p)));}
 for(const [,url] of [...st.sources,...st.internal])assert.ok(allLinks(data,url),'source/internal link missing: '+url);
 assert.ok(!data.schema.includes('SportsTeam')&&!data.schema.includes('SportsEvent')&&!data.schema.includes('FAQPage'),'status page must not imply active team');
 assert.ok(data.schema.includes('WebPage'),'status page WebPage schema');
 assert.equal(/\bnoindex\b/i.test(data.robots),c.globalNoindex);
 assert.ok(/\bnoindex\b/i.test(data.googlebot),'Both held status pages remain Google staged');
 const xr=headers['x-robots-tag']||'';
 if(!c.globalNoindex)assert.ok(!/\bnoindex\b/i.test(xr)||/googlebot:\s*noindex/i.test(xr));
 assertHeldNoActiveClaims(data,c.slug);
};
try{
 report.opening=await originProof();save();
 for(const root of origins){
  for(const c of cases){
   let rawHash=null;
   if(c.held){
    const raw=await request(root,c.path);const rawHtml=await raw.text();rawHash=verifyRawHeldPayload(rawHtml,c.slug);
    // Verify meaningful visible HTML with JavaScript entirely disabled.
    const nojs=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:900}});
    try{const r=await nojs.goto(root+c.path,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r.status(),200);verifyWorker(r.headers());await nojs.locator('main h1').waitFor({state:'visible',timeout:20000});assert.equal(normalize(await nojs.locator('main h1').innerText()),getB039HeldFootballStatus(c.slug).heading);}finally{await nojs.close();}
   }
   for(const width of [1366,390,320]){
    const page=await browser.newPage({viewport:{width,height:900},extraHTTPHeaders:{'Cache-Control':'no-cache','Pragma':'no-cache'}});
    const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&/\.(?:js|css)(?:\?|$)/.test(r.url()))errors.push(r.status()+' '+r.url());});
    try{
     const r=await page.goto(root+c.path,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r.status(),200);verifyWorker(r.headers());
     await page.locator('main h1').first().waitFor({state:'visible',timeout:20000});
     await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',null,{timeout:40000});
     const data=await page.evaluate(()=>({main:(document.querySelector('main')?.innerText||'').replace(/\s+/g,' ').trim(),h1:[...document.querySelectorAll('main h1')].map(x=>x.innerText),title:document.title,description:document.querySelector('meta[name=description]')?.content||'',canonical:[...document.querySelectorAll('link[rel=canonical]')].map(x=>x.href),robots:document.querySelector('meta[name=robots]')?.content||'',googlebot:document.querySelector('meta[name=googlebot]')?.content||'',links:[...document.querySelectorAll('main a[href]')].map(x=>x.getAttribute('href')),schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(x=>x.textContent).join(''),scroll:document.documentElement.scrollWidth,activeSeason:document.querySelectorAll('#football-current-season').length,activeLabels:[...document.querySelectorAll('main h1,main h2,main h3,main h4,main h5,main h6,main a,main button,main [role=button]')].map(x=>(x.innerText||'').replace(/\s+/g,' ').trim()),brokenImages:[...document.images].filter(i=>i.getBoundingClientRect().width&&i.complete&&!i.naturalWidth).length}));
     assert.equal(data.h1.length,1);assert.deepEqual(data.canonical,[origins[0]+c.path]);assert.ok(data.scroll<=width+1);assert.equal(data.brokenImages,0);
     if(c.held){verifyStatus(data,c,r.headers());const county='/county/'+c.county;const locator=page.locator('main a[href="'+county+'"]').first();assert.equal(await locator.count(),1);await locator.focus();assert.ok(await locator.evaluate(el=>document.activeElement===el));}
     if(c.reciprocal){assert.ok(allLinks(data,c.reciprocal));const a=page.locator('main a[href="'+c.reciprocal+'"]').first();await a.focus();assert.ok(await a.evaluate(el=>document.activeElement===el));}
     if(c.excluded){assert.ok(!allLinks(data,c.excluded));for(const p of c.expected)assert.ok(allLinks(data,p),p);assert.ok(allLinks(data,c.revised));if(c.unlinked){assert.ok(!allLinks(data,c.unlinked),'No invented Westhoff profile');assert.ok(data.main.includes(c.qualification),'Exact revised membership disclosure');}}
     if(c.listed){assert.ok(allLinks(data,c.listed));assert.ok(data.main.includes(c.qualification));}
     if(c.ptaa){assert.equal(data.h1[0].trim(),'Mesquite PTAA football');assert.ok(/noindex/i.test(data.robots));assert.ok(!data.schema.includes('SportsTeam')&&!data.schema.includes('FAQPage'));}
     if(c.finder){
      const search=page.locator('#football-program-search');
      await search.fill('San Perlita');await search.press('Enter');
      await page.getByText('No current UIL football program matched “San Perlita.” Try the official high-school or ISD name.',{exact:true}).waitFor({state:'visible',timeout:20000});assert.equal(await page.locator('main a[href="'+perlita+'"]').count(),0);
     }
     await page.addScriptTag({content:axe.source});
     const a11y=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));assert.deepEqual(a11y.violations.map(v=>v.id),[]);
     assert.deepEqual(errors,[]);
     const screenshot=dir+'/'+new URL(root).hostname+'-'+c.path.slice(1).replaceAll('/','-')+'-'+width+'.png';
     await page.screenshot({path:screenshot,fullPage:true,timeout:30000});
     report.checks.push({origin:root,path:c.path,width,status:r.status(),workerVersion:worker,rawHash,screenshot,pass:true,disposition:c.held?'STATUS_ONLY_NOT_REVIEWED':'SUPPORT_CONTROL',...(c.held?{slug:c.slug,globalNoindex:c.globalNoindex,googleNoindex:true,activeSeason:false,teamSchema:false,faqSchema:false,sourceUrls:getB039HeldFootballStatus(c.slug).sources.map(([,url])=>url)}:{})});
    }catch(e){report.failures.push({origin:root,path:c.path,width,error:String(e),errors});save();throw e;}finally{await page.close();}
   }
  }
  for(const feed of ['/sitemap.xml','/sitemap-bing-football.xml']){
   const r=await request(root,feed),xml=await r.text();
   const locs=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
   assert.ok(locs.length>0,'Not sitemap XML');
   for(const p of [priddy,pathway,ptaa,alias,perlita])assert.ok(!locs.includes(origins[0]+p),'Removed status in sitemap '+p);
   assert.equal(locs.includes(origins[0]+pawnee),feed.includes('bing'),'Pawnee must remain Bing-staged and excluded from Google');
   report.sitemaps.push({origin:root,feed,locCount:locs.length,workerVersion:worker});
  }
 }
 report.closing=await originProof();assert.equal(report.checks.length,36);assert.equal(report.sitemaps.length,4);save();
}finally{save();await browser.close();}
