#!/usr/bin/env node
// Batch045: real production Chrome, fail-closed on every assigned school and viewport.
import assert from 'node:assert/strict';
import {B045_EXPECTED_TITLES, batch045ExpectedFromAuthored, assertBatch045SearchTitle} from './football-b045-title-control.mjs';
import {readAllenScoreCells,assertAllenPermianFinal} from './football-b035-allen-score-control.mjs';
import { getBatch045FootballEditorial } from '../../src/data/high-school-football/program-editorial-b045.ts';
import { BATCH045_RUNTIME, BATCH045_COUNTY_EDGES } from '../../src/data/high-school-football/batch045-county-edges.ts';

import { getVerifiedFootballSchoolIdentity } from '../../src/data/high-school-football/school-identities.ts';
import { B045_ASSIGNMENT, batch045LiveEvidenceScope } from './football-b045-intake.mjs';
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
const assertBatch045Worker=(actual,expected)=>assert.equal(actual,expected,'exact worker');
const B045_IDENTITIES={"san-antonio-lee":{"slug":"san-antonio-lee","mascot":"Volunteers","sourceUrl":"https://lee.neisd.net/Discover-Our-Campus/About-Us/Our-Campus/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-antonio-macarthur":{"slug":"san-antonio-macarthur","mascot":"Brahmas","sourceUrl":"https://macarthur.neisd.net/Discover-Our-Campus/About-Us/Our-Campus/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-antonio-madison":{"slug":"san-antonio-madison","mascot":"Mavericks","sourceUrl":"https://madison.neisd.net/Discover-Our-Campus/About-Us/Our-Campus/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-antonio-mccollum":{"slug":"san-antonio-mccollum","mascot":"Cowboys","sourceUrl":"https://www.harlandale.net/o/kms/article/3214208","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-antonio-memorial":{"slug":"san-antonio-memorial","mascot":"Minutemen","sourceUrl":"https://memorial.eisd.net/o/mhs/live_feeds/13004402","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-antonio-reagan":{"slug":"san-antonio-reagan","mascot":"Rattlers","sourceUrl":"https://reagan.neisd.net/Discover-Our-Campus/About-Us/Our-Campus/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-antonio-roosevelt":{"slug":"san-antonio-roosevelt","mascot":"Rough Riders","sourceUrl":"https://roosevelt.neisd.net/Discover-Our-Campus/About-Us/Our-Campus/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-antonio-southside":{"slug":"san-antonio-southside","mascot":"Cardinals","sourceUrl":"https://southsideisd.org/shs/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-antonio-southwest":{"slug":"san-antonio-southwest","mascot":"Dragons","sourceUrl":"https://swhs.swisd.net/apps/spotlightmessages/14080","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-antonio-veterans-memorial":{"slug":"san-antonio-veterans-memorial","mascot":"Patriots","sourceUrl":"https://veteransmemorial.judsonisd.org/o/veteransmemorial/live_feeds/11869513","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-antonio-wagner":{"slug":"san-antonio-wagner","mascot":"Thunderbirds","sourceUrl":"https://www.thunderbirdsathletics.org/sport/football/boys/?tab=schedule","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-antonio-young-mens-leadership":{"slug":"san-antonio-young-mens-leadership","mascot":"Lions","sourceUrl":"https://www.saisd.net/o/ymla/live_feeds/12971033","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-augustine":{"slug":"san-augustine","mascot":"Wolves","sourceUrl":"https://www.saisd.us/apps/pages/index.jsp?pREC_ID=1989236&type=d&uREC_ID=230539","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-benito":{"slug":"san-benito","mascot":"Greyhounds","sourceUrl":"https://www.sbcisd.net/p/~board/district-news/post/2026-2027-football-schedule","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-diego":{"slug":"san-diego","mascot":"Vaqueros","sourceUrl":"https://www.sdisd.us/o/sdhs/live_feeds/12572058","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-elizario":{"slug":"san-elizario","mascot":"Eagles","sourceUrl":"https://fan.hudl.com/usa/tx/san-elizario/organization/7768/san-elizario-high-school/team/19069/boys-varsity-football/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-marcos":{"slug":"san-marcos","mascot":"Rattlers","sourceUrl":"https://www.smcisd.net/hidden-resources/district-news/~board/aasmnews/post/de-zavala-classrooms-in-action","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"san-saba":{"slug":"san-saba","mascot":"Armadillos","sourceUrl":"https://fan.hudl.com/usa/tx/san-saba/organization/7151/san-saba-high-school/team/17882/boys-varsity-football","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"sanderson":{"slug":"sanderson","mascot":"Eagles","sourceUrl":"https://www.terrell.esc18.net/departments/athletics/high-school-football","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"sanford-fritch":{"slug":"sanford-fritch","mascot":"Eagles","sourceUrl":"https://www.sfisd.net/76675_2","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"sanger":{"slug":"sanger","mascot":"Indians","sourceUrl":"https://www.sangerisd.net/departments/athletics/game-schedules","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"santa-anna":{"slug":"santa-anna","mascot":"Mountaineers","sourceUrl":"https://www.santaannaisd.net/football","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"},"santa-fe":{"slug":"santa-fe","mascot":"Indians","sourceUrl":"https://fan.hudl.com/usa/tx/santa-fe/organization/7052/santa-fe-high-school/team/17705/boys-varsity-football/","sourceLabel":"Official school or district mascot evidence","verifiedAt":"2026-12-17"}};
const report={batch:45,evidenceRun,evidenceAttempt,deployRun,deployAttempt,ledgerId,sourceCommit:source,workerVersion:worker,schoolSlugs:[],schoolChecks:[],countyChecks:[],identityChecks:[],screenshots:[],failures:[],googleDeliveryChecks:[],eligibilityManifestGitBlob:null,manifestPolicy:null,sitemapPolicy:null,technicalOnly:true,noGraduation:true};
// Preserve October's evidence-based, Googlebot-only staging rather than
// treating a passing Chrome render as permission to index thin profiles.
let googleReady;
const bootstrapOnly=process.argv.length===3&&process.argv[2]==='--check-bootstrap';
assert.ok(bootstrapOnly||process.argv.length===2,'Unrecognized runner arguments');
if(!bootstrapOnly) mkdirSync('artifacts/b045-chrome-screenshots',{recursive:true});
const save=()=>{if(!bootstrapOnly)writeFileSync('artifacts/b045-chrome-report.json',JSON.stringify(report,null,2)+'\n');};
const preflight=(name,fn)=>{try{fn();}catch(error){report.failures.push({slug:'preflight',width:0,error:name+': '+String(error.message||error)});save();throw error;}};
const reg=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
report.assignedSlugs=[...B045_ASSIGNMENT.slugs];report.heldSlugs=['san-antonio-legacy','san-perlita'];report.schoolSlugs=report.assignedSlugs.filter(x=>!report.heldSlugs.includes(x));
preflight('registry and source boundary',()=>{
 assert.equal(batch045LiveEvidenceScope(reg),true,'strict active Batch045 required');
 assert.equal(report.batch,45);
 assert.equal(new Set(report.schoolSlugs).size,23);
 assert.equal(reg.schoolRecords.filter(s=>s.status==='VERIFIED').length,1076);
 assert.ok(getBatch045FootballEditorial('mesquite-ptaa')===undefined);
 assert.ok(readFileSync('src/data/high-school-football/football-program-profile.server.ts','utf8').includes('getBatch045FootballEditorial(canonicalSlug)'));
});
preflight('exact school mascot identities',()=>{
 assert.equal(new Set(BATCH045_RUNTIME.map(row=>row.nces)).size,23);
 assert.deepEqual(BATCH045_RUNTIME.map(row=>row.slug),report.schoolSlugs);
 assert.equal(Object.keys(B045_IDENTITIES).length,23);
 for(const row of BATCH045_RUNTIME){const id=getVerifiedFootballSchoolIdentity(row.slug);assert.deepEqual(id,B045_IDENTITIES[row.slug],row.slug);assert.equal(id.mascot,row.mascot,row.slug);}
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
 assert.equal(report.eligibilityManifestGitBlob,'32f88377aecb637eda76323869aab5f061bce5e0','Pinned exact alias-only eligibility manifest');
 const eligible=report.schoolSlugs.filter(slug=>googleReady.has(slug));
 const staged=report.schoolSlugs.filter(slug=>!googleReady.has(slug));
 assert.deepEqual(eligible,["san-antonio-lee","san-antonio-macarthur","san-antonio-mccollum","san-antonio-memorial","san-antonio-reagan","san-antonio-roosevelt","san-antonio-southside","san-antonio-southwest","san-antonio-veterans-memorial","san-antonio-wagner","san-augustine","san-benito","san-marcos","sanger","santa-fe"],'exact current Google-eligible roster');
 assert.deepEqual(staged,["san-antonio-madison","san-antonio-young-mens-leadership","san-diego","san-elizario","san-saba","sanderson","sanford-fritch","santa-anna"],'exact current Googlebot-staged roster');
 for(const slug of ['san-antonio-legacy','san-perlita']){assert.ok(!googleReady.has(slug));assert.equal(getBatch045FootballEditorial(slug),undefined);}assert.ok(googleReady.has('southwest-legacy'));assert.ok(!googleReady.has('mesquite-ptaa'),'held campus may not become Google-eligible');
 assert.ok(!googleReady.has('new-braunfels-christian'),'B036 private campus Google staging may not change');
 report.manifestPolicy={eligible,staged};
});
const parsed=BATCH045_COUNTY_EDGES;
preflight('exactly 23 uniquely named campus counties',()=>{assert.equal(parsed.length,23);assert.equal(new Set(parsed.map(x=>x.slug)).size,23);assert.deepEqual(parsed.map(x=>x.slug),report.schoolSlugs);assert.ok(parsed.every(({county})=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(county)),'every campus county must use its canonical route slug');});
const countyBySlug=new Map(parsed.map(({slug,county})=>[slug,county]));
const editorialBySlug=Object.fromEntries(report.schoolSlugs.map(slug=>[slug,getBatch045FootballEditorial(slug)]));
assert.deepEqual(Object.keys(editorialBySlug),report.schoolSlugs);
assert.deepEqual(Object.keys(B045_EXPECTED_TITLES),report.schoolSlugs);
assert.equal(new Set(Object.values(B045_EXPECTED_TITLES)).size,23);
for(const slug of report.schoolSlugs){
 const guide=editorialBySlug[slug];
 assert.ok(guide?.seo?.title&&countyBySlug.get(slug),slug+' exact browser bootstrap');
 assert.equal(batch045ExpectedFromAuthored(guide.seo.title),B045_EXPECTED_TITLES[slug],slug+' full governed search/social title');
 assert.deepEqual([guide.overview.length,guide.faq.length,guide.milestones.length],[5,6,3],slug+' full profile');
}
if(bootstrapOnly){
 console.log('Batch045 browser bootstrap passed: 23 ordinary identities, county edges, editorial records and manifest policies; no live evidence.');
 process.exit(0);
}
save();
async function proveBothOrigins(){
 return await Promise.all([origin,directOrigin].map(async root=>{
  const r=await fetch(root+'/texas-high-school-football-teams/longview-spring-hill',{redirect:'manual',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)});
  assert.equal(r.status,200,'production origin HTTP '+root);
  assertBatch045Worker(r.headers.get('x-texasdefined-worker-version')?.trim(),worker);
  await r.body?.cancel();
  return {origin:root,status:r.status,workerVersion:worker};
 }));
}
report.openingOriginProof=await proveBothOrigins();
save();
const {chromium}=require('/tmp/td-b045-chrome/node_modules/playwright-core');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 // Allen is an independent existing-result control, not a cohort school.
 report.allenScoreControl=[];
 for(const root of [origin,directOrigin]){
   const control=await browser.newPage({viewport:{width:1366,height:900}});
   try {
    const response=await control.goto(root+'/texas-high-school-football-teams/allen',{waitUntil:'domcontentloaded',timeout:45000});
    assert.equal(response?.status(),200,'Allen score control HTTP');
    assertBatch045Worker(await response.headerValue('x-texasdefined-worker-version'),worker);
    const rows=await control.locator('#football-current-season tbody tr').evaluateAll(readAllenScoreCells);
    assertAllenPermianFinal(rows);
    report.allenScoreControl.push({origin:root,slug:'allen',opponent:'Odessa Permian',score:'W 59-21',workerVersion:worker});
   }finally{await control.close();}
 }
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
    assertBatch045Worker(await response.headerValue('x-texasdefined-worker-version'),worker);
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
    const expectedTitle=B045_EXPECTED_TITLES[slug];
    assertBatch045SearchTitle(data.title,expectedTitle);
    phase='social-title';
    assertBatch045SearchTitle(await page.locator('meta[property="og:title"]').getAttribute('content'),expectedTitle);
    assertBatch045SearchTitle(await page.locator('meta[name="twitter:title"]').getAttribute('content'),expectedTitle);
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
    const screenshotPath='artifacts/b045-chrome-screenshots/'+slug+'-'+width+'.png';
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
       assertBatch045Worker(await countyResponse.headerValue('x-texasdefined-worker-version'),worker);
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
    report.failures.push({slug,width,phase,error});
   }
   finally{await context.close();}
  }
 }
}finally{await browser.close();save();}
if(report.failures.length){
 const keys=new Map();
 for(const {phase,error} of report.failures){const key=phase+':'+error;keys.set(key,(keys.get(key)??0)+1);}
 console.error('Batch045 browser failures by stage: '+JSON.stringify(Object.fromEntries(keys)));
 for(const {slug,width,phase,error} of report.failures.slice(0,12)) console.error('Batch045 browser failure: '+slug+' '+width+' '+phase+' '+error);
 throw Error('Batch045 Chain: '+report.failures.length+' browser case(s) failed; no acceptance artifact');
}
assert.equal(report.schoolChecks.length,69,'all 69 viewports required');
assert.equal(report.googleDeliveryChecks.length,23,'all 23 Google delivery policies required');
assert.equal(report.screenshots.length,69,'all 69 screenshot artifacts required');
assert.equal(report.identityChecks.length,69,'all 69 viewport-rendered mascot source and schema checks required');
assert.equal(report.countyChecks.length,23,'all 23 county reciprocal checks required');
assert.deepEqual(report.failures,[],'Batch045 Chrome failure');
// The Google-only sitemap must contain exactly the eligibility manifest's
// cohort members; Bing's supplemental feed must contain the complement.
// Neither feed implies an actual Google indexing decision.
try {
 const checkSitemap=async path=>{
  const url=new URL(path,origin);
  url.searchParams.set('b045_evidence',process.env.GITHUB_RUN_ID||'manual');
  const response=await fetch(url,{redirect:'manual',headers:{'Cache-Control':'no-cache','User-Agent':'TexasDefined-B045-Index-Policy/1.0'},signal:AbortSignal.timeout(30000)});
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
 report.sitemapPolicy={googleEligible:report.manifestPolicy.eligible.length,googleStaged:report.manifestPolicy.staged.length,googleFeed:'/sitemap.xml',bingFeed:'/sitemap-bing-football.xml',checkedAt:new Date().toISOString()};
 save();
}catch(error){
 report.failures.push({slug:'sitemap-index-policy',width:0,error:String(error.message||error).slice(0,400)});
 save();
 throw error;
}

// Accepting screenshots while a new Worker deployment overtakes the live origin
// would be misleading even if every earlier response matched the old UUID.
// Recheck the canonical live Worker after ALL 69/23 cases, outside browser
// caching, and fail closed if release identity has drifted.
try {
 const closingProof=await fetch(origin+'/texas-high-school-football-teams/college-station',{
  redirect:'manual',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(12000)
 });
 assert.equal(closingProof.status,200,'closing live Worker HTTP status');
 const closingWorker=closingProof.headers.get('x-texasdefined-worker-version')?.trim()||'';
 assert.equal(closingWorker,worker,'Worker changed during Batch045 acceptance');
 report.closingProof={status:closingProof.status,workerVersion:closingWorker,checkedAt:new Date().toISOString()};
 report.closingOriginProof=await proveBothOrigins();
 save();
}catch(error){
 report.failures.push({slug:'final-release-identity',width:0,error:String(error.message||error).slice(0,400)});
 save();
 throw error;
}
console.log(`PASS: 69 Batch045 Chrome viewports, 23 county reciprocals, 23 source-backed mascot identities, 23 Googlebot/Bing metadata policies, ${report.sitemapPolicy.googleEligible} Google sitemap entries and ${report.sitemapPolicy.googleStaged} staged Bing feed entries, exact signed Worker/source; GSC indexing and human signoffs unasserted.`);
