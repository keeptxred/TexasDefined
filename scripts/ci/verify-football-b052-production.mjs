#!/usr/bin/env node
// Batch052: real production Chrome, fail-closed on every ordinary school and separate held status.
import assert from 'node:assert/strict';
import {B052_EXPECTED_TITLES, batch052ExpectedFromAuthored, assertBatch052SearchTitle} from './football-b052-title-control.mjs';
import {readAllenScoreCells,assertAllenPermianFinal} from './football-b035-allen-score-control.mjs';
import { getBatch052FootballEditorial } from '../../src/data/high-school-football/program-editorial-b052.ts';
import {getB052ProgramStatus,isB052ParticipationHold} from '../../src/data/high-school-football/batch052-program-status.ts';
import { BATCH052_RUNTIME, BATCH052_COUNTY_EDGES } from '../../src/data/high-school-football/batch052-county-edges.ts';

import { getVerifiedFootballSchoolIdentity } from '../../src/data/high-school-football/school-identities.ts';
import { B052_ASSIGNMENT, batch052LiveEvidenceScope } from './football-b052-intake.mjs';
import {assertBatch052ReportScope} from './football-b052-report-scope.mjs';
import { createHash } from 'node:crypto';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const origin='https://texasdefined.com';
const directOrigin='https://texasdefined-site.freddy-coppola.workers.dev';
const source=process.env.FOOTBALL_CHROME_SOURCE_SHA||'';
const worker=process.env.FOOTBALL_EXPECTED_WORKER_VERSION||'';
const deployRun=process.env.FOOTBALL_TRIGGER_DEPLOY_RUN||'';
const deployAttempt=process.env.FOOTBALL_TRIGGER_DEPLOY_ATTEMPT||'';
const ledgerId=process.env.FOOTBALL_VERIFIED_WORKER_LEDGER||'';
const evidenceRun=process.env.GITHUB_RUN_ID||'';
const evidenceAttempt=process.env.GITHUB_RUN_ATTEMPT||'';
const assertBatch052Worker=(actual,expected)=>assert.equal(actual,expected,'exact worker');
const B052_IDENTITIES={"west-sabine":{"slug":"west-sabine","mascot":"Tigers","sourceUrl":"https://www.westsabineisd.net/page/west-sabine-high-school","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"westbrook":{"slug":"westbrook","mascot":"Wildcats","sourceUrl":"https://www.westbrookisd.com/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"wharton":{"slug":"wharton","mascot":"Tigers","sourceUrl":"https://whs.whartonisd.net/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"wheeler":{"slug":"wheeler","mascot":"Mustangs","sourceUrl":"https://www.wheelerisd.net/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"white-deer":{"slug":"white-deer","mascot":"Bucks","sourceUrl":"https://whitedeerisd.net/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"white-oak":{"slug":"white-oak","mascot":"Roughnecks","sourceUrl":"https://www.wohs.smartsiteshost.com/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"white-settlement-brewer":{"slug":"white-settlement-brewer","mascot":"Bears","sourceUrl":"https://brewerhighschool.wsisd.com/our-school","sourceLabel":"Brewer High School","verifiedAt":"2026-09-19"},"whiteface":{"slug":"whiteface","mascot":"Antelopes","sourceUrl":"https://www.whitefaceschool.net/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"whitehouse":{"slug":"whitehouse","mascot":"Wildcats","sourceUrl":"https://www.whitehousewildcats.com/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"whitesboro":{"slug":"whitesboro","mascot":"Bearcats","sourceUrl":"https://hs.whitesboroisd.org/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"whitewright":{"slug":"whitewright","mascot":"Tigers","sourceUrl":"https://www.whitewrightisd.com/114013_2","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"whitharral":{"slug":"whitharral","mascot":"Panthers","sourceUrl":"https://www.whitharralisd.org/about-us","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"whitney":{"slug":"whitney","mascot":"Wildcats","sourceUrl":"https://high.whitneyisd.org/about-our-school","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"wichita-falls-city-view":{"slug":"wichita-falls-city-view","mascot":"Mustangs","sourceUrl":"https://cvjshs.cityview-isd.net/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"wichita-falls-legacy":{"slug":"wichita-falls-legacy","mascot":"Leopards","sourceUrl":"https://legacy.wfisd.net/new","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"wichita-falls-memorial":{"slug":"wichita-falls-memorial","mascot":"Mavericks","sourceUrl":"https://memorial.wfisd.net/about","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"wildorado":{"slug":"wildorado","mascot":"Mustangs","sourceUrl":"https://www.wildoradoisd.org/district-directory","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"willis":{"slug":"willis","mascot":"Wildkats","colors":"Purple and White","sourceUrl":"https://whs.willisisd.org/about-us/about-whs","sourceLabel":"Willis High School","verifiedAt":"2026-09-19"},"wimberley":{"slug":"wimberley","mascot":"Texans","sourceUrl":"https://whs.wimberleyisd.net/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"windthorst":{"slug":"windthorst","mascot":"Trojans","sourceUrl":"https://secondary.windthorstisd.com/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"wink":{"slug":"wink","mascot":"Wildcats","sourceUrl":"https://www.wlisd.net/departments/home","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"winnsboro":{"slug":"winnsboro","mascot":"Red Raiders","sourceUrl":"https://www.winnsboroisd.org/page/contact-information","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"winona":{"slug":"winona","mascot":"Wildcats","sourceUrl":"https://www.winonaisd.org/o/whs/page/welcome","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"},"winters":{"slug":"winters","mascot":"Blizzards","sourceUrl":"https://www.wintersisd.org/o/wss/events","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-18"}};
const B052_DEPTH={"west-sabine":[5,6,3],"westbrook":[5,6,3],"wharton":[5,6,3],"wheeler":[5,6,3],"white-deer":[5,6,3],"white-oak":[5,6,3],"white-settlement-brewer":[5,6,3],"whiteface":[5,6,3],"whitehouse":[5,6,3],"whitesboro":[5,6,3],"whitewright":[5,6,3],"whitharral":[5,6,3],"whitney":[5,6,3],"wichita-falls-city-view":[5,6,3],"wichita-falls-legacy":[5,6,3],"wichita-falls-memorial":[5,6,3],"wildorado":[5,6,3],"willis":[5,6,3],"wimberley":[5,6,3],"windthorst":[5,6,3],"wink":[5,6,3],"winnsboro":[5,6,3],"winona":[5,6,3],"winters":[5,6,3]};
const report={batch:null,evidenceRun,evidenceAttempt,deployRun,deployAttempt,ledgerId,sourceCommit:source,workerVersion:worker,schoolSlugs:[],schoolChecks:[],countyChecks:[],identityChecks:[],associationChecks:[],screenshots:[],failures:[],googleDeliveryChecks:[],eligibilityManifestGitBlob:null,manifestPolicy:null,sitemapPolicy:null,technicalOnly:true,noGraduation:true};
// Preserve October's evidence-based, Googlebot-only staging rather than
// treating a passing Chrome render as permission to index thin profiles.
let googleReady;
const bootstrapOnly=process.argv.length===3&&process.argv[2]==='--check-bootstrap';
assert.ok(bootstrapOnly||process.argv.length===2,'Unrecognized runner arguments');
if(!bootstrapOnly) mkdirSync('artifacts/b052-chrome-screenshots',{recursive:true});
const save=()=>{if(!bootstrapOnly)writeFileSync('artifacts/b052-chrome-report.json',JSON.stringify(report,null,2)+'\n');};
const preflight=(name,fn)=>{try{fn();}catch(error){report.failures.push({slug:'preflight',width:0,error:name+': '+String(error.message||error)});save();throw error;}};
const reg=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
report.batch=reg.batch.number;
report.assignedSlugs=[...B052_ASSIGNMENT.slugs];report.heldSlugs=['wilson'];report.schoolSlugs=report.assignedSlugs.filter(s=>!isB052ParticipationHold(s));report.heldStatusChecks=[];
preflight('registry and source boundary',()=>{
 assert.equal(batch052LiveEvidenceScope(reg),true,'strict active Batch052 required');
 assertBatch052ReportScope(report,B052_ASSIGNMENT);
 assert.equal(new Set(report.assignedSlugs).size,25);assert.equal(report.schoolSlugs.length,24);
 assert.equal(reg.schoolRecords.filter(s=>s.status==='VERIFIED').length,1248);
 assert.equal(reg.schoolRecords.filter(s=>s.status==='NOT_REVIEWED').length,44);
 assert.ok(getBatch052FootballEditorial('mesquite-ptaa')===undefined);
 assert.ok(readFileSync('src/data/high-school-football/football-program-profile.server.ts','utf8').includes('getBatch052FootballEditorial(canonicalSlug)'));
});
preflight('exact school mascot identities',()=>{
 assert.equal(new Set(BATCH052_RUNTIME.map(row=>row.nces)).size,24);
 assert.deepEqual(BATCH052_RUNTIME.map(row=>row.slug),report.schoolSlugs);
 assert.equal(Object.keys(B052_IDENTITIES).length,24);
 for(const row of BATCH052_RUNTIME){const id=getVerifiedFootballSchoolIdentity(row.slug);assert.deepEqual(id,B052_IDENTITIES[row.slug],row.slug);assert.equal(id.mascot,row.mascot,row.slug);}
});
preflight('unmodified manually reviewed finals',()=>{
 const bytes=readFileSync('src/data/high-school-football/football-manually-verified-finals-2026.snapshot.json');
 assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),'0afceb186bf2106f4cbf0977c159697c70021732');
 const allen=JSON.parse(bytes).verifiedFinals.filter(x=>x.slug==='allen'&&x.date==='2026-11-27');
 assert.deepEqual(allen.map(x=>[x.opponent,x.pointsFor,x.pointsAgainst]),[['Odessa Permian',59,21]]);
});
if(!bootstrapOnly)preflight('release identity',()=>{
 assert.match(source,/^[a-f0-9]{40}$/);
 assert.match(worker,/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
 for(const id of [deployRun,deployAttempt,ledgerId,evidenceRun,evidenceAttempt])assert.match(id,/^[1-9][0-9]*$/);
 assert.equal(process.env.FOOTBALL_TRIGGER_DEPLOY_SHA,source,'Trigger SHA and accepted live source must match');
});
preflight('eligibility manifest of the pinned source',()=>{
 const manifestBytes=readFileSync('src/data/high-school-football/google-index-eligibility.generated.json');
 const {teamIndexableSlugs}=JSON.parse(manifestBytes.toString('utf8'));
 assert.ok(Array.isArray(teamIndexableSlugs)&&teamIndexableSlugs.length>0,'Missing generated eligibility list');
 assert.ok(teamIndexableSlugs.every(slug=>typeof slug==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)),'Invalid generated eligibility slug');
 googleReady=new Set(teamIndexableSlugs);
 assert.equal(googleReady.size,teamIndexableSlugs.length,'Duplicate eligibility manifest slug');
 report.eligibilityManifestGitBlob=createHash('sha1').update('blob '+manifestBytes.length+'\0').update(manifestBytes).digest('hex');
 assert.equal(report.eligibilityManifestGitBlob,'32f88377aecb637eda76323869aab5f061bce5e0','Pinned unchanged Google eligibility manifest');
 const eligible=report.schoolSlugs.filter(slug=>googleReady.has(slug));
 const staged=report.schoolSlugs.filter(slug=>!googleReady.has(slug));
 assert.deepEqual(eligible,["westbrook","wharton","white-deer","white-oak","white-settlement-brewer","whiteface","whitehouse","whitesboro","whitewright","whitney","wichita-falls-city-view","wichita-falls-legacy","wichita-falls-memorial","willis","wimberley","windthorst","wink","winona","winters"],'exact ordinary eligible roster');
 assert.deepEqual(staged,["west-sabine","wheeler","whitharral","wildorado","winnsboro"],'exact ordinary staged roster');
 assert.ok(!googleReady.has('mesquite-ptaa'),'held campus may not become Google-eligible');
 assert.ok(!googleReady.has('new-braunfels-christian'),'B036 private campus Google staging may not change');
 assert.equal(googleReady.has('wilson'),true,'preserve existing Wilson status-page delivery, not technical certification');
 report.manifestPolicy={eligible,staged};
});
const parsed=BATCH052_COUNTY_EDGES;
preflight('exactly 25 uniquely named campus counties',()=>{assert.equal(parsed.length,24);assert.equal(new Set(parsed.map(x=>x.slug)).size,24);assert.deepEqual(parsed.map(x=>x.slug),report.schoolSlugs);assert.ok(parsed.every(({county})=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(county)),'every campus county must use its canonical route slug');});
const countyBySlug=new Map(parsed.map(({slug,county})=>[slug,county]));
const editorialBySlug=Object.fromEntries(report.schoolSlugs.map(slug=>[slug,getBatch052FootballEditorial(slug)]));

assert.deepEqual(Object.keys(editorialBySlug),report.schoolSlugs);
assert.deepEqual(Object.keys(B052_EXPECTED_TITLES),report.assignedSlugs);
assert.equal(batch052ExpectedFromAuthored(getB052ProgramStatus('wilson').title),B052_EXPECTED_TITLES.wilson);assert.equal(getBatch052FootballEditorial('wilson'),undefined);
assert.equal(new Set(Object.values(B052_EXPECTED_TITLES)).size,25);
for(const slug of report.schoolSlugs){
 const guide=editorialBySlug[slug];
 assert.ok(guide?.seo?.title&&countyBySlug.get(slug),slug+' exact browser bootstrap');
 assert.equal(batch052ExpectedFromAuthored(guide.seo.title),B052_EXPECTED_TITLES[slug],slug+' full governed search/social title');
 assert.deepEqual([guide.overview.length,guide.faq.length,guide.milestones.length],B052_DEPTH[slug],slug+' full profile');
}
if(bootstrapOnly){
 console.log('Batch052 browser bootstrap passed: 24 ordinary identities and 1 held status, county edges, editorial records and manifest policies; no live evidence.');
 process.exit(0);
}
save();
async function proveBothOrigins(){
 return await Promise.all([origin,directOrigin].map(async root=>{
  const r=await fetch(root+'/texas-high-school-football-teams/longview-spring-hill',{redirect:'manual',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)});
  assert.equal(r.status,200,'production origin HTTP '+root);
  assertBatch052Worker(r.headers.get('x-texasdefined-worker-version')?.trim(),worker);
  await r.body?.cancel();
  return {origin:root,status:r.status,workerVersion:worker};
 }));
}
report.openingOriginProof=await proveBothOrigins();
save();
const {chromium}=require('/tmp/td-b052-chrome/node_modules/playwright-core');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 // Allen is an independent existing-result control, not a cohort school.
 report.allenScoreControl=[];
 for(const root of [origin,directOrigin]){
   const control=await browser.newPage({viewport:{width:1366,height:900}});
   try {
    const response=await control.goto(root+'/texas-high-school-football-teams/allen',{waitUntil:'domcontentloaded',timeout:45000});
    assert.equal(response?.status(),200,'Allen score control HTTP');
    assertBatch052Worker(await response.headerValue('x-texasdefined-worker-version'),worker);
    const rows=await control.locator('#football-current-season tbody tr').evaluateAll(readAllenScoreCells);
    assertAllenPermianFinal(rows);
    report.allenScoreControl.push({origin:root,slug:'allen',opponent:'Odessa Permian',score:'W 59-21',workerVersion:worker});
   }finally{await control.close();}
 }
 for(const width of [1366,390,320]){
  const page=await browser.newPage({viewport:{width,height:900}});
  try{
   const slug='wilson', path='/texas-high-school-football-teams/'+slug;
   const response=await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:45000});
   assert.equal(response?.status(),200);assertBatch052Worker(await response.headerValue('x-texasdefined-worker-version'),worker);
   const status=getB052ProgramStatus(slug);const visible=await page.locator('main').innerText();
   assert.ok(visible.includes(status.description)&&visible.includes('does not independently establish a current varsity game'));
   assert.equal(await page.locator('main h1').count(),1);assert.equal(await page.locator('main h1').innerText(),status.heading);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),origin+path);
   assertBatch052SearchTitle(await page.title(),B052_EXPECTED_TITLES[slug]);
   assertBatch052SearchTitle(await page.locator('meta[property="og:title"]').getAttribute('content'),B052_EXPECTED_TITLES[slug]);
   assertBatch052SearchTitle(await page.locator('meta[name="twitter:title"]').getAttribute('content'),B052_EXPECTED_TITLES[slug]);
   const meta=await page.evaluate(()=>({robots:document.querySelector('meta[name=robots]')?.content||'',googlebot:document.querySelector('meta[name=googlebot]')?.content||'',schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>n.textContent).join(''),links:[...document.querySelectorAll('main a[href]')].map(n=>n.getAttribute('href')),scroll:document.documentElement.scrollWidth}));
   assert.ok(!/\bnoindex\b/i.test(meta.robots));assert.equal(/\bnoindex\b/i.test(meta.googlebot),!googleReady.has(slug));
   assert.ok(meta.schema.includes('WebPage')&&!meta.schema.includes('SportsTeam'));assert.ok(!visible.includes('Current season results'));
   for(const [,url] of status.sources)assert.ok(meta.links.includes(url),'Wilson source link '+url);
   assert.ok(meta.links.includes('/county/lynn'));assert.ok(meta.scroll<=width+8);
   report.heldStatusChecks.push({slug,width,pass:true,certification:false,indexableForGoogle:googleReady.has(slug),schema:'WebPage'});
  }finally{await page.close();}
 }
 assert.equal(report.heldStatusChecks.length,3);
 for(const slug of report.schoolSlugs){
  const path='/texas-high-school-football-teams/'+slug;
  for(const width of [1366,390,320]){
   const context=await browser.newContext({viewport:{width,height:900}});
   const errors=[];
   const newSchoolPage=async()=>{
    const p=await context.newPage();
    p.on('pageerror',e=>errors.push('JS '+String(e.message).slice(0,120)));
    p.on('response',r=>{if(r.status()>=400&&/\.(?:js|css)(?:\?|$)/.test(r.url()))errors.push('asset '+r.status());});
    return p;
   };
   let page=await newSchoolPage();
   let phase='school-navigation';
   try{
    phase='school-navigation';
    let response;
    for(let attempt=1;attempt<=2;attempt++){
     try{
      response=await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:45000});
      break;
     }catch(error){
      if(attempt===2||error?.name!=='TimeoutError')throw error;
      console.warn('Retry fresh school page navigation timeout',slug,width);
      await page.close();
      errors.length=0;
      page=await newSchoolPage();
     }
    }
    phase='school-http';
    assert.equal(response?.status(),200,'school HTTP '+slug);
    phase='school-worker';
    assertBatch052Worker(await response.headerValue('x-texasdefined-worker-version'),worker);
    phase='primary-heading-visibility';
    await page.locator('main h1').first().waitFor({state:'visible',timeout:20000});
    phase='dom-snapshot';
    const data=await page.evaluate(()=>({h1:[...document.querySelectorAll('main h1')].map(n=>n.textContent),title:document.title,
      canonical:document.querySelector('link[rel=canonical]')?.href,robots:document.querySelector('meta[name=robots]')?.content||'',
      googlebot:document.querySelector('meta[name=googlebot]')?.content||'',
      links:[...document.querySelectorAll('main a[href]')].map(a=>a.getAttribute('href')),
      scroll:document.documentElement.scrollWidth,
      brokenImages:[...document.images].filter(i=>i.getBoundingClientRect().width&&i.complete&&!i.naturalWidth).length,
      schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>n.textContent).join('') }));
    phase='canonical';
    assert.equal(data.canonical,origin+path,'canonical '+slug);
    // Delivery policy and sitemap consistency ARE checked below, but search
    // engine indexing itself is never inferred from a Chrome response.
    phase='search-delivery';
    const indexableForGoogle=googleReady.has(slug);
    assert.ok(!/\bnoindex\b/i.test(data.robots),'generic noindex would also hide from Bing: '+slug);
    assert.equal(/\bnoindex\b/i.test(data.googlebot),!indexableForGoogle,'Googlebot staging drift: '+slug);
    const xRobots=(await response.headerValue('x-robots-tag'))||'';
    assert.ok(!/\bnoindex\b/i.test(xRobots) || (/googlebot:\s*noindex/i.test(xRobots) && !indexableForGoogle),'generic X-Robots-Tag noindex: '+slug);
    if (width===1366) report.googleDeliveryChecks.push({slug,indexableForGoogle,googlebot:data.googlebot,robots:data.robots,xRobots});
    phase='heading-count';
    assert.equal(data.h1.length,1,'H1 '+slug);
    assert.ok(/football/i.test(data.h1[0]||''),'football H1 '+slug);
    assert.ok(/football/i.test(data.title),'title '+slug+': '+data.title);
    phase='search-title';
    const expectedTitle=B052_EXPECTED_TITLES[slug];
    assertBatch052SearchTitle(data.title,expectedTitle);
    phase='social-title';
    assertBatch052SearchTitle(await page.locator('meta[property="og:title"]').getAttribute('content'),expectedTitle);
    assertBatch052SearchTitle(await page.locator('meta[name="twitter:title"]').getAttribute('content'),expectedTitle);
    phase='mascot-identity';
    const identity=getVerifiedFootballSchoolIdentity(slug);
    assert.ok(identity,'current canonical mascot '+slug);
    assert.ok(data.h1[0].trim().endsWith(' '+identity.mascot+' Football'),'H1 exact mascot '+slug);
    phase='mascot-source-link';
    assert.ok(data.links.includes(identity.sourceUrl),'visible official mascot source link '+slug);
    phase='sports-team-schema';
    const schemaScripts=await page.locator('script[type="application/ld+json"]').allTextContents();
    const teamNodes=schemaScripts.flatMap(raw=>{
      try { const value=JSON.parse(raw); return (value?.['@graph']??[value]); }
      catch { return []; } 
    }).filter(node=>node?.['@type']==='SportsTeam' && node?.['@id']===origin+path+'#football-team');
    assert.equal(teamNodes.length,1,'exact SportsTeam node '+slug);
    assert.ok(teamNodes[0].name.endsWith(' '+identity.mascot),'SportsTeam exact mascot '+slug);
    report.identityChecks.push({slug,width,heading:data.h1[0].trim(),teamName:teamNodes[0].name,visibleOfficialSourceUrl:data.links.find(link=>link===identity.sourceUrl),mascot:identity.mascot,verifiedAt:identity.verifiedAt,pass:true});
    phase='faq-schema';
    assert.ok(data.schema.includes('FAQPage'),'FAQPage '+slug);
    phase='layout-overflow';
    assert.ok(data.scroll<=width+8,'horizontal overflow '+slug+' '+width+' actual '+data.scroll);
    phase='visible-image-decode';
    assert.equal(data.brokenImages,0,'broken image '+slug);
    phase='script-or-asset-integrity';
    assert.deepEqual(errors,[],'browser errors '+slug);
    phase='authored-overview';
    const authored=editorialBySlug[slug];
    const visible=await page.locator('main').innerText();
    const normalize=text=>text.replace(/\s+/g,' ').trim();
    for (const paragraph of authored.overview) assert.ok(normalize(visible).includes(normalize(paragraph)),'school-specific authored overview missing '+slug);
    phase='authored-milestones';
    for (const milestone of authored.milestones) assert.ok(normalize(visible).includes(normalize(milestone.title)),'school-specific timeline missing '+slug);
    phase='authored-faq';
    for (const item of authored.faq) assert.ok(normalize(visible).includes(normalize(item.question)),'school-specific FAQ missing '+slug);
    phase='campus-county-link';
    const expectedCounty=countyBySlug.get(slug);
    const county='/county/'+expectedCounty;
    // School pages can legitimately link to several counties. Require the
    // verified campus county, not whichever county anchor happens to come first.
    assert.ok(data.links.includes(county) || data.links.includes(county+'/'),'missing school-to-campus-county link '+slug+' '+county);
    phase='viewport-screenshot';
    const screenshotPath='artifacts/b052-chrome-screenshots/'+slug+'-'+width+'.png';
    await page.screenshot({path:screenshotPath,fullPage:true,timeout:30000});
    report.screenshots.push({slug,width,path:screenshotPath});
    report.schoolChecks.push({slug,width,pass:true,county});
    if(width===1366){
     // Do not navigate the already-hydrated school page into a county route:
     // the school can have pending XHR, timers, image loads, and unload work.
     // An isolated browser page verifies the real county route, hydration,
     // matching Worker UUID, and actual reciprocal anchor. On a transport
     // timeout try ONE fresh page, never reusing a stuck navigation state.
     let countyAccepted=false;
     for(let attempt=1;attempt<=2&&!countyAccepted;attempt++){
      const countyPage=await context.newPage();
      try{
       phase='county-navigation';
       const countyResponse=await countyPage.goto(origin+county,{waitUntil:'domcontentloaded',timeout:45000});
       phase='county-http';
       assert.equal(countyResponse?.status(),200,'county HTTP '+county);
       phase='county-worker';
       assertBatch052Worker(await countyResponse.headerValue('x-texasdefined-worker-version'),worker);
       phase='county-hydration';
       await countyPage.waitForFunction(
         () => document.documentElement.dataset.tdFootballCountyHydrated === '1',
         null, {timeout:40000}
       );
       phase='county-reciprocal';
       const reciprocalLink=countyPage.locator('main a[href="'+path+'"]');
       await reciprocalLink.first().waitFor({state:'visible',timeout:20000});
       assert.ok(await reciprocalLink.count()>0,'county reciprocal missing '+slug+' '+county);
       report.countyChecks.push({slug,county,pass:true});
       countyAccepted=true;
      }catch(error){
       if(attempt===2 || error?.name!=='TimeoutError')throw error;
       console.warn('Retry isolated county navigation timeout',slug,county,'attempt',attempt);
      }finally{
       await countyPage.close();
      }
     }
     assert.ok(countyAccepted,'county verification not accepted '+slug);
    }
   }catch(e){
    const error=e?.name==='TimeoutError'?'timeout':e?.code==='ERR_ASSERTION'?'assertion':'runtime';
    const httpStatus=(phase==='school-http'||phase==='county-http')&&Number.isInteger(e?.actual)&&e.actual>=100&&e.actual<=599?e.actual:null;
    report.failures.push({slug,width,phase,error,httpStatus});
   }
   finally{await context.close();}
  }
 }
}finally{await browser.close();save();}
if(report.failures.length){
 const keys=new Map();
 for(const {phase,error} of report.failures){const key=phase+':'+error;keys.set(key,(keys.get(key)??0)+1);}
 console.error('Batch052 browser failures by stage: '+JSON.stringify(Object.fromEntries(keys)));
 for(const {slug,width,phase,error,httpStatus} of report.failures.slice(0,12)) console.error('Batch052 browser failure: '+slug+' '+width+' '+phase+' '+error+(httpStatus===null||httpStatus===undefined?'':' HTTP '+httpStatus));
 throw Error('Batch052 Chain: '+report.failures.length+' browser case(s) failed; no acceptance artifact');
}
assert.equal(report.schoolChecks.length,72,'all 72 ordinary viewports required');
assert.equal(report.googleDeliveryChecks.length,24,'all 24 ordinary Google delivery policies required');
assert.equal(report.screenshots.length,72,'all 72 ordinary screenshot artifacts required');
assert.equal(report.identityChecks.length,72,'all 72 ordinary viewport-rendered mascot source and schema checks required');
assert.equal(report.associationChecks.length,0,'B052 ordinary campus cohort has no separate private association scope');
assert.equal(report.countyChecks.length,24,'all 24 ordinary county reciprocal checks required');
assert.deepEqual(report.failures,[],'Batch052 Chrome failure');
// The Google-only sitemap must contain exactly the eligibility manifest's
// cohort members; Bing's supplemental feed must contain the complement.
// Neither feed implies an actual Google indexing decision.
try {
 const checkSitemap=async path=>{
  const url=new URL(path,origin);
  url.searchParams.set('b052_evidence',process.env.GITHUB_RUN_ID||'manual');
  const response=await fetch(url,{redirect:'manual',headers:{'Cache-Control':'no-cache','User-Agent':'TexasDefined-B052-Index-Policy/1.0'},signal:AbortSignal.timeout(30000)});
  assert.equal(response.status,200,'live sitemap HTTP '+path);
  assert.match(response.headers.get('content-type')||'',/xml/i,'live sitemap MIME '+path);
  const version=response.headers.get('x-texasdefined-worker-version');
  if(version)assert.equal(version.trim(),worker,'mixed Worker sitemap '+path);
  const body=await response.text();
  assert.match(body,/<urlset\b/i,'live sitemap XML '+path);
  const urls=[...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>match[1]);
  assert.equal(new Set(urls).size,urls.length,'duplicate URLs in '+path);
  return new Set(urls);
 };
 const [googleUrls,bingUrls]=await Promise.all([checkSitemap('/sitemap.xml'),checkSitemap('/sitemap-bing-football.xml')]);
 for(const slug of report.schoolSlugs){
  const url=origin+'/texas-high-school-football-teams/'+slug;
  const inGoogle=googleUrls.has(url),inBing=bingUrls.has(url);
  assert.equal(inGoogle,googleReady.has(slug),'Google sitemap eligibility drift: '+slug);
  assert.equal(inBing,!googleReady.has(slug),'Bing supplemental eligibility drift: '+slug);
 }
 const holdUrl=origin+'/texas-high-school-football-teams/wilson';assert.equal(googleUrls.has(holdUrl),googleReady.has('wilson'));assert.equal(bingUrls.has(holdUrl),!googleReady.has('wilson'));
 report.heldSitemapPolicy={slug:'wilson',googleEligible:googleReady.has('wilson'),certification:false};
 report.sitemapPolicy={googleEligible:report.manifestPolicy.eligible.length,googleStaged:report.manifestPolicy.staged.length,googleFeed:'/sitemap.xml',bingFeed:'/sitemap-bing-football.xml',checkedAt:new Date().toISOString()};
 save();
}catch(error){
 report.failures.push({slug:'sitemap-index-policy',width:0,error:String(error.message||error).slice(0,400)});
 save();
 throw error;
}

// Accepting screenshots while a new Worker deployment overtakes the live origin
// would be misleading even if every earlier response matched the old UUID.
// Recheck the canonical live Worker after ALL 75/25 cases, outside browser
// caching, and fail closed if release identity has drifted.
try {
 const closingProof=await fetch(origin+'/texas-high-school-football-teams/college-station',{
  redirect:'manual',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(12000)
 });
 assert.equal(closingProof.status,200,'closing live Worker HTTP status');
 const closingWorker=closingProof.headers.get('x-texasdefined-worker-version')?.trim()||'';
 assert.equal(closingWorker,worker,'Worker changed during Batch052 acceptance');
 report.closingProof={status:closingProof.status,workerVersion:closingWorker,checkedAt:new Date().toISOString()};
 report.closingOriginProof=await proveBothOrigins();
 save();
}catch(error){
 report.failures.push({slug:'final-release-identity',width:0,error:String(error.message||error).slice(0,400)});
 save();
 throw error;
}
console.log(`PASS: 72 ordinary Batch052 Chrome viewports and 3 Wilson held-status checks, 24 county reciprocals, 24 source-backed mascot identities, 24 ordinary Googlebot/Bing metadata policies, ${report.sitemapPolicy.googleEligible} Google sitemap entries and ${report.sitemapPolicy.googleStaged} staged Bing feed entries, exact signed Worker/source; GSC indexing and human signoffs unasserted.`);
