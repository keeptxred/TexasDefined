#!/usr/bin/env node
// Batch051: real production Chrome, fail-closed on every assigned school and viewport.
import assert from 'node:assert/strict';
import {B051_EXPECTED_TITLES, batch051ExpectedFromAuthored, assertBatch051SearchTitle} from './football-b051-title-control.mjs';
import {readAllenScoreCells,assertAllenPermianFinal} from './football-b035-allen-score-control.mjs';
import { getBatch051FootballEditorial } from '../../src/data/high-school-football/batch051-runtime-prep.ts';
import { BATCH051_RUNTIME, BATCH051_COUNTY_EDGES } from '../../src/data/high-school-football/batch051-runtime-prep.ts';

import { getVerifiedFootballSchoolIdentity } from '../../src/data/high-school-football/school-identities.ts';
import { B051_ASSIGNMENT, batch051LiveEvidenceScope } from './football-b051-intake.mjs';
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
const assertBatch051Worker=(actual,expected)=>assert.equal(actual,expected,'exact worker');
const B051_IDENTITIES={"waco":{"slug":"waco","mascot":"Lions","sourceUrl":"https://ath.wacoisd.org/schools/waco-high-school/overview","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"waco-connally":{"slug":"waco-connally","mascot":"Cadets","sourceUrl":"https://highschool.connally.org/","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"waco-la-vega":{"slug":"waco-la-vega","mascot":"Pirates","sourceUrl":"https://www.lavegaisd.org/departments/athletics","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"waco-midway":{"slug":"waco-midway","mascot":"Panthers","sourceUrl":"https://www.midwayisd.org/businesses-organizations","sourceLabel":"Midway ISD branding","verifiedAt":"2026-09-19"},"waco-university":{"slug":"waco-university","mascot":"Trojans","sourceUrl":"https://ath.wacoisd.org/schools/university-high-school/overview-uhs-trojans","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"wall":{"slug":"wall","mascot":"Hawks","sourceUrl":"https://www.wallisd.net/live_feeds/14006927/","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"waller":{"slug":"waller","mascot":"Bulldogs","sourceUrl":"https://whs.wallerisd.net/","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"wallis-brazos":{"slug":"wallis-brazos","mascot":"Cougars","sourceUrl":"https://www.brazosisd.net/upload/common/02%20Sports%20Schedules%202025-2026/2025%20Football%20Schedule.pdf#page=1","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"walnut-springs":{"slug":"walnut-springs","mascot":"Hornets","sourceUrl":"https://www.walnutspringsisd.net/about","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"warren":{"slug":"warren","mascot":"Warriors","sourceUrl":"https://www.warrenisd.net/live-feed?page_no=3","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"waskom":{"slug":"waskom","mascot":"Wildcats","sourceUrl":"https://www.waskomisd.net/57647_4","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"water-valley":{"slug":"water-valley","mascot":"Wildcats","sourceUrl":"https://www.wvisd.net/article/2600209","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"waxahachie":{"slug":"waxahachie","mascot":"Indians","colors":"Green and White","sourceUrl":"https://www.wisd.org/departments/public-relations","sourceLabel":"Waxahachie ISD","verifiedAt":"2026-09-19"},"waxahachie-life":{"slug":"waxahachie-life","mascot":"Mustangs","sourceUrl":"https://lifeschool.net/life-school-news/mustangs-on-the-rise-life-waxahachie-football-builds-a-turnaround-worth-celebrating-builtdifferent","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"weatherford":{"slug":"weatherford","mascot":"Kangaroos","colors":"Roo Blue and White","sourceUrl":"https://www.weatherfordisd.com/apps/pages/index.jsp?pREC_ID=923739&type=d&uREC_ID=423370","sourceLabel":"Weatherford ISD mascot history","verifiedAt":"2026-09-19"},"weimar":{"slug":"weimar","mascot":"Wildcats","sourceUrl":"https://www.weimarisd.org/live-feed","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"welch-dawson":{"slug":"welch-dawson","mascot":"Dragons","sourceUrl":"https://www.dawsonisd.us/football-3","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"wellington":{"slug":"wellington","mascot":"Skyrockets","sourceUrl":"https://www.wellingtonisd.net/live-feed?page_no=2","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"wellman-union":{"slug":"wellman-union","mascot":"Wildcats","sourceUrl":"https://wellman.esc17.net/","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"weslaco":{"slug":"weslaco","mascot":"Panthers","sourceUrl":"https://www.wisd.us/about-us/history","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"weslaco-east":{"slug":"weslaco-east","mascot":"Wildcats","sourceUrl":"https://www.wisd.us/about-us/history","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"west":{"slug":"west","mascot":"Trojans","sourceUrl":"https://hs.westisd.net/trojan-academy","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"west-columbia-columbia":{"slug":"west-columbia-columbia","mascot":"Roughnecks","sourceUrl":"https://www.cbisd.com/live_feeds/12407063","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"},"west-mesquite":{"slug":"west-mesquite","mascot":"Wranglers","colors":"Burnt Orange and White","sourceUrl":"https://westmesquitehighschool.mesquiteisd.org/who-we-are","sourceLabel":"West Mesquite High School","verifiedAt":"2026-09-19"},"west-orange-stark":{"slug":"west-orange-stark","mascot":"Mustangs","sourceUrl":"https://www.woccisd.net/o/hs/article/3150847","sourceLabel":"Official school, district, or governing-body mascot evidence","verifiedAt":"2026-12-17"}};
const B051_DEPTH={"waco":[5,6,3],"waco-connally":[5,6,3],"waco-la-vega":[5,6,3],"waco-midway":[5,6,3],"waco-university":[5,6,3],"wall":[5,6,3],"waller":[5,6,3],"wallis-brazos":[5,6,3],"walnut-springs":[5,6,3],"warren":[5,6,3],"waskom":[5,6,3],"water-valley":[5,6,3],"waxahachie":[5,6,3],"waxahachie-life":[5,6,3],"weatherford":[5,6,3],"weimar":[5,6,3],"welch-dawson":[5,6,3],"wellington":[5,6,3],"wellman-union":[5,6,3],"weslaco":[5,6,3],"weslaco-east":[5,6,3],"west":[5,6,3],"west-columbia-columbia":[5,6,3],"west-mesquite":[5,6,3],"west-orange-stark":[5,6,3]};
const report={batch:51,evidenceRun,evidenceAttempt,deployRun,deployAttempt,ledgerId,sourceCommit:source,workerVersion:worker,schoolSlugs:[],schoolChecks:[],countyChecks:[],identityChecks:[],associationChecks:[],screenshots:[],failures:[],googleDeliveryChecks:[],eligibilityManifestGitBlob:null,manifestPolicy:null,sitemapPolicy:null,technicalOnly:true,noGraduation:true};
// Preserve October's evidence-based, Googlebot-only staging rather than
// treating a passing Chrome render as permission to index thin profiles.
let googleReady;
const bootstrapOnly=process.argv.length===3&&process.argv[2]==='--check-bootstrap';
assert.ok(bootstrapOnly||process.argv.length===2,'Unrecognized runner arguments');
if(!bootstrapOnly) mkdirSync('artifacts/b051-chrome-screenshots',{recursive:true});
const save=()=>{if(!bootstrapOnly)writeFileSync('artifacts/b051-chrome-report.json',JSON.stringify(report,null,2)+'\n');};
const preflight=(name,fn)=>{try{fn();}catch(error){report.failures.push({slug:'preflight',width:0,error:name+': '+String(error.message||error)});save();throw error;}};
const reg=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
report.schoolSlugs=[...B051_ASSIGNMENT.slugs];
preflight('registry and source boundary',()=>{
 assert.equal(batch051LiveEvidenceScope(reg),true,'strict active Batch051 required');
 assert.equal(report.batch,51);
 assert.equal(new Set(report.schoolSlugs).size,25);
 assert.equal(reg.schoolRecords.filter(s=>s.status==='VERIFIED').length,1223);
 assert.equal(reg.schoolRecords.filter(s=>s.status==='NOT_REVIEWED').length,69);
 assert.ok(getBatch051FootballEditorial('mesquite-ptaa')===undefined);
 assert.ok(readFileSync('src/data/high-school-football/football-program-profile.server.ts','utf8').includes('getBatch051FootballEditorial(canonicalSlug)'));
});
preflight('exact school mascot identities',()=>{
 assert.equal(new Set(BATCH051_RUNTIME.map(row=>row.nces)).size,25);
 assert.deepEqual(BATCH051_RUNTIME.map(row=>row.slug),report.schoolSlugs);
 assert.equal(Object.keys(B051_IDENTITIES).length,25);
 for(const row of BATCH051_RUNTIME){const id=getVerifiedFootballSchoolIdentity(row.slug);assert.deepEqual(id,B051_IDENTITIES[row.slug],row.slug);assert.equal(id.mascot,row.mascot,row.slug);}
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
 assert.deepEqual(eligible,["waco","waco-connally","waco-midway","waco-university","wall","waller","warren","waskom","water-valley","waxahachie","waxahachie-life","weatherford","weimar","welch-dawson","weslaco","weslaco-east","west","west-columbia-columbia","west-mesquite","west-orange-stark"],'exact current Google-eligible roster');
 assert.deepEqual(staged,["waco-la-vega","wallis-brazos","walnut-springs","wellington","wellman-union"],'exact current Googlebot-staged roster');
 assert.ok(!googleReady.has('mesquite-ptaa'),'held campus may not become Google-eligible');
 assert.ok(!googleReady.has('new-braunfels-christian'),'B036 private campus Google staging may not change');
 report.manifestPolicy={eligible,staged};
});
const parsed=BATCH051_COUNTY_EDGES;
preflight('exactly 25 uniquely named campus counties',()=>{assert.equal(parsed.length,25);assert.equal(new Set(parsed.map(x=>x.slug)).size,25);assert.deepEqual(parsed.map(x=>x.slug),report.schoolSlugs);assert.ok(parsed.every(({county})=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(county)),'every campus county must use its canonical route slug');});
const countyBySlug=new Map(parsed.map(({slug,county})=>[slug,county]));
const editorialBySlug=Object.fromEntries(report.schoolSlugs.map(slug=>[slug,getBatch051FootballEditorial(slug)]));

assert.deepEqual(Object.keys(editorialBySlug),report.schoolSlugs);
assert.deepEqual(Object.keys(B051_EXPECTED_TITLES),report.schoolSlugs);
assert.equal(new Set(Object.values(B051_EXPECTED_TITLES)).size,25);
for(const slug of report.schoolSlugs){
 const guide=editorialBySlug[slug];
 assert.ok(guide?.seo?.title&&countyBySlug.get(slug),slug+' exact browser bootstrap');
 assert.equal(batch051ExpectedFromAuthored(guide.seo.title),B051_EXPECTED_TITLES[slug],slug+' full governed search/social title');
 assert.deepEqual([guide.overview.length,guide.faq.length,guide.milestones.length],B051_DEPTH[slug],slug+' full profile');
}
if(bootstrapOnly){
 console.log('Batch051 browser bootstrap passed: 25 assigned identities, county edges, editorial records and manifest policies; no live evidence.');
 process.exit(0);
}
save();
async function proveBothOrigins(){
 return await Promise.all([origin,directOrigin].map(async root=>{
  const r=await fetch(root+'/texas-high-school-football-teams/longview-spring-hill',{redirect:'manual',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)});
  assert.equal(r.status,200,'production origin HTTP '+root);
  assertBatch051Worker(r.headers.get('x-texasdefined-worker-version')?.trim(),worker);
  await r.body?.cancel();
  return {origin:root,status:r.status,workerVersion:worker};
 }));
}
report.openingOriginProof=await proveBothOrigins();
save();
const {chromium}=require('/tmp/td-b051-chrome/node_modules/playwright-core');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 // Allen is an independent existing-result control, not a cohort school.
 report.allenScoreControl=[];
 for(const root of [origin,directOrigin]){
   const control=await browser.newPage({viewport:{width:1366,height:900}});
   try {
    const response=await control.goto(root+'/texas-high-school-football-teams/allen',{waitUntil:'domcontentloaded',timeout:45000});
    assert.equal(response?.status(),200,'Allen score control HTTP');
    assertBatch051Worker(await response.headerValue('x-texasdefined-worker-version'),worker);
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
    assertBatch051Worker(await response.headerValue('x-texasdefined-worker-version'),worker);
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
    const expectedTitle=B051_EXPECTED_TITLES[slug];
    assertBatch051SearchTitle(data.title,expectedTitle);
    phase='social-title';
    assertBatch051SearchTitle(await page.locator('meta[property="og:title"]').getAttribute('content'),expectedTitle);
    assertBatch051SearchTitle(await page.locator('meta[name="twitter:title"]').getAttribute('content'),expectedTitle);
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
    const screenshotPath='artifacts/b051-chrome-screenshots/'+slug+'-'+width+'.png';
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
       assertBatch051Worker(await countyResponse.headerValue('x-texasdefined-worker-version'),worker);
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
 console.error('Batch051 browser failures by stage: '+JSON.stringify(Object.fromEntries(keys)));
 for(const {slug,width,phase,error} of report.failures.slice(0,12)) console.error('Batch051 browser failure: '+slug+' '+width+' '+phase+' '+error);
 throw Error('Batch051 Chain: '+report.failures.length+' browser case(s) failed; no acceptance artifact');
}
assert.equal(report.schoolChecks.length,75,'all 75 viewports required');
assert.equal(report.googleDeliveryChecks.length,25,'all 25 Google delivery policies required');
assert.equal(report.screenshots.length,75,'all 75 screenshot artifacts required');
assert.equal(report.identityChecks.length,75,'all 75 viewport-rendered mascot source and schema checks required');
assert.equal(report.associationChecks.length,0,'B051 ordinary campus cohort has no separate private association scope');
assert.equal(report.countyChecks.length,25,'all 25 county reciprocal checks required');
assert.deepEqual(report.failures,[],'Batch051 Chrome failure');
// The Google-only sitemap must contain exactly the eligibility manifest's
// cohort members; Bing's supplemental feed must contain the complement.
// Neither feed implies an actual Google indexing decision.
try {
 const checkSitemap=async path=>{
  const url=new URL(path,origin);
  url.searchParams.set('b051_evidence',process.env.GITHUB_RUN_ID||'manual');
  const response=await fetch(url,{redirect:'manual',headers:{'Cache-Control':'no-cache','User-Agent':'TexasDefined-B051-Index-Policy/1.0'},signal:AbortSignal.timeout(30000)});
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
// Recheck the canonical live Worker after ALL 75/25 cases, outside browser
// caching, and fail closed if release identity has drifted.
try {
 const closingProof=await fetch(origin+'/texas-high-school-football-teams/college-station',{
  redirect:'manual',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(12000)
 });
 assert.equal(closingProof.status,200,'closing live Worker HTTP status');
 const closingWorker=closingProof.headers.get('x-texasdefined-worker-version')?.trim()||'';
 assert.equal(closingWorker,worker,'Worker changed during Batch051 acceptance');
 report.closingProof={status:closingProof.status,workerVersion:closingWorker,checkedAt:new Date().toISOString()};
 report.closingOriginProof=await proveBothOrigins();
 save();
}catch(error){
 report.failures.push({slug:'final-release-identity',width:0,error:String(error.message||error).slice(0,400)});
 save();
 throw error;
}
console.log(`PASS: 75 Batch051 Chrome viewports, 25 county reciprocals, 25 source-backed mascot identities, 25 Googlebot/Bing metadata policies, ${report.sitemapPolicy.googleEligible} Google sitemap entries and ${report.sitemapPolicy.googleStaged} staged Bing feed entries, exact signed Worker/source; GSC indexing and human signoffs unasserted.`);
