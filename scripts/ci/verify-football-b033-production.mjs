#!/usr/bin/env node
// Batch033: real production Chrome, fail-closed on every assigned school and viewport.
import assert from 'node:assert/strict';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_FIRST_FIVE as p_first} from '../../src/data/high-school-football/program-editorial-b033-first-five.ts';
import {BATCH033_FIRST_FIVE_COUNTY_EDGES as e_first} from '../../src/data/high-school-football/batch033-first-five-county-evidence.ts';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_SECOND_FIVE as p_second} from '../../src/data/high-school-football/program-editorial-b033-second-five.ts';
import {BATCH033_SECOND_FIVE_COUNTY_EDGES as e_second} from '../../src/data/high-school-football/batch033-second-five-county-evidence.ts';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_THIRD_FIVE as p_third} from '../../src/data/high-school-football/program-editorial-b033-third-five.ts';
import {BATCH033_THIRD_FIVE_COUNTY_EDGES as e_third} from '../../src/data/high-school-football/batch033-third-five-county-evidence.ts';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_FOURTH_FIVE as p_fourth} from '../../src/data/high-school-football/program-editorial-b033-fourth-five.ts';
import {BATCH033_FOURTH_FIVE_COUNTY_EDGES as e_fourth} from '../../src/data/high-school-football/batch033-fourth-five-county-evidence.ts';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_FIFTH_FIVE as p_fifth} from '../../src/data/high-school-football/program-editorial-b033-fifth-five.ts';
import {BATCH033_FIFTH_FIVE_COUNTY_EDGES as e_fifth} from '../../src/data/high-school-football/batch033-fifth-five-county-evidence.ts';

import { getVerifiedFootballSchoolIdentity } from '../../src/data/high-school-football/school-identities.ts';
import { B033_ASSIGNMENT, batch033PreAssignmentView } from './football-b033-intake.mjs';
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
const report={batch:33,evidenceRun,evidenceAttempt,deployRun,deployAttempt,ledgerId,sourceCommit:source,workerVersion:worker,schoolSlugs:[],schoolChecks:[],countyChecks:[],identityChecks:[],screenshots:[],failures:[],googleDeliveryChecks:[],eligibilityManifestGitBlob:null,manifestPolicy:null,sitemapPolicy:null,technicalOnly:true};
// Preserve October's evidence-based, Googlebot-only staging rather than
// treating a passing Chrome render as permission to index thin profiles.
let googleReady;
const bootstrapOnly=process.argv.length===3&&process.argv[2]==='--check-bootstrap';
assert.ok(bootstrapOnly||process.argv.length===2,'Unrecognized runner arguments');
if(!bootstrapOnly) mkdirSync('artifacts/b033-chrome-screenshots',{recursive:true});
const save=()=>{if(!bootstrapOnly)writeFileSync('artifacts/b033-chrome-report.json',JSON.stringify(report,null,2)+'\n');};
const preflight=(name,fn)=>{try{fn();}catch(error){report.failures.push({slug:'preflight',width:0,error:name+': '+String(error.message||error)});save();throw error;}};
const reg=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
report.schoolSlugs=[...reg.batch.slugs];
preflight('registry and source boundary',()=>{
 assert.deepEqual(reg.batch,B033_ASSIGNMENT,'exact Batch033 assignment');
 assert.notEqual(batch033PreAssignmentView(reg),reg,'unchanged protected registry and prior certifications');
 assert.equal(report.batch,33,'Batch033 evidence must identify Batch033, not prior batch');
 assert.equal(new Set(report.schoolSlugs).size,25,'exact 25 distinct canonical slugs');
 assert.equal(reg.schoolRecords.filter(s=>s.status==='VERIFIED').length,780,'preserve 780 historical certifications before Batch033 graduation');
 for(const slug of report.schoolSlugs)assert.equal(reg.schoolRecords.find(s=>s.slug===slug)?.status,'NOT_REVIEWED','no source-only production graduation: '+slug);
 const authored=readFileSync('src/data/high-school-football/football-program-profile.server.ts','utf8');
 assert.ok(authored.includes('(FOOTBALL_PROGRAM_EDITORIAL_B033_FIRST_FIVE as Partial<Record<string, FootballProgramEditorial>>)[canonicalSlug]'),'missing authored SSR first slice');
 assert.ok(authored.includes('(FOOTBALL_PROGRAM_EDITORIAL_B033_SECOND_FIVE as Partial<Record<string, FootballProgramEditorial>>)[canonicalSlug]'),'missing authored SSR second slice');
 assert.ok(authored.includes('(FOOTBALL_PROGRAM_EDITORIAL_B033_THIRD_FIVE as Partial<Record<string, FootballProgramEditorial>>)[canonicalSlug]'),'missing authored SSR third slice');
 assert.ok(authored.includes('(FOOTBALL_PROGRAM_EDITORIAL_B033_FOURTH_FIVE as Partial<Record<string, FootballProgramEditorial>>)[canonicalSlug]'),'missing authored SSR fourth slice');
 assert.ok(authored.includes('(FOOTBALL_PROGRAM_EDITORIAL_B033_FIFTH_FIVE as Partial<Record<string, FootballProgramEditorial>>)[canonicalSlug]'),'missing authored SSR fifth slice');
});
preflight('exact school mascot identities before release acceptance',()=>{
  const rows=["first","second","third","fourth","fifth"].flatMap(slice=>JSON.parse(readFileSync('docs/football-authority/preparation/BATCH033-'+slice.toUpperCase()+'-FIVE-RUNTIME-EVIDENCE.json','utf8')).records);
  assert.equal(new Set(rows.map(row=>row.campusId)).size,25);
  assert.deepEqual(rows.map(row=>row.slug),reg.batch.slugs);
  for(const row of rows){const id=getVerifiedFootballSchoolIdentity(row.slug);assert.ok(id?.mascot?.length,row.slug);assert.equal(id?.sourceUrl,row.identitySource,row.slug);assert.ok(id.sourceUrl.startsWith('https://'),row.slug);}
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
 const eligible=report.schoolSlugs.filter(slug=>googleReady.has(slug));
 const staged=report.schoolSlugs.filter(slug=>!googleReady.has(slug));
 assert.deepEqual([eligible.length,staged.length],[18,7],'Exact B033 policy partition under committed manifest');
 report.manifestPolicy={eligible,staged};
});
const parsed=[...e_first,...e_second,...e_third,...e_fourth,...e_fifth].map(({slug,county})=>({slug,county}));
preflight('exactly 25 uniquely named campus counties',()=>{assert.equal(parsed.length,25);assert.equal(new Set(parsed.map(x=>x.slug)).size,25);assert.deepEqual(parsed.map(x=>x.slug),report.schoolSlugs);});
const countyBySlug=new Map(parsed.map(({slug,county})=>[slug,county]));
const editorialBySlug=Object.assign({},p_first,p_second,p_third,p_fourth,p_fifth);
assert.deepEqual(Object.keys(editorialBySlug),report.schoolSlugs);
for(const slug of report.schoolSlugs){
 const guide=editorialBySlug[slug];
 assert.ok(guide?.seo?.title&&countyBySlug.get(slug),slug+' exact browser bootstrap');
 assert.deepEqual([guide.overview.length,guide.faq.length,guide.milestones.length],[5,6,3],slug+' full profile');
}
if(bootstrapOnly){
 console.log('Batch033 browser bootstrap passed: 25 assigned identities, county edges, editorial records and manifest policies; no live evidence.');
 process.exit(0);
}
save();
async function proveBothOrigins(){
 return await Promise.all([origin,directOrigin].map(async root=>{
  const r=await fetch(root+'/texas-high-school-football-teams/longview-spring-hill',{redirect:'manual',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)});
  assert.equal(r.status,200,'production origin HTTP '+root);
  assert.equal(r.headers.get('x-texasdefined-worker-version')?.trim(),worker,'different Worker '+root);
  await r.body?.cancel();
  return {origin:root,status:r.status,workerVersion:worker};
 }));
}
report.openingOriginProof=await proveBothOrigins();
save();
const {chromium}=require('/tmp/td-b033-chrome/node_modules/playwright-core');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
try{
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
   try{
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
    assert.equal(response?.status(),200,'school HTTP '+slug);
    assert.equal(await response.headerValue('x-texasdefined-worker-version'),worker,'mixed Worker '+slug);
    await page.locator('main h1').first().waitFor({state:'visible',timeout:20000});
    const data=await page.evaluate(()=>({h1:[...document.querySelectorAll('main h1')].map(n=>n.textContent),title:document.title,
      canonical:document.querySelector('link[rel=canonical]')?.href,robots:document.querySelector('meta[name=robots]')?.content||'',
      googlebot:document.querySelector('meta[name=googlebot]')?.content||'',
      links:[...document.querySelectorAll('main a[href]')].map(a=>a.getAttribute('href')),
      scroll:document.documentElement.scrollWidth,
      brokenImages:[...document.images].filter(i=>i.getBoundingClientRect().width&&i.complete&&!i.naturalWidth).length,
      schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>n.textContent).join('') }));
    assert.equal(data.canonical,origin+path,'canonical '+slug);
    // Delivery policy and sitemap consistency ARE checked below, but search
    // engine indexing itself is never inferred from a Chrome response.
    const indexableForGoogle=googleReady.has(slug);
    assert.ok(!/\bnoindex\b/i.test(data.robots),'generic noindex would also hide from Bing: '+slug);
    assert.equal(/\bnoindex\b/i.test(data.googlebot),!indexableForGoogle,'Googlebot staging drift: '+slug);
    const xRobots=(await response.headerValue('x-robots-tag'))||'';
    assert.ok(!/\bnoindex\b/i.test(xRobots) || (/googlebot:\s*noindex/i.test(xRobots) && !indexableForGoogle),'generic X-Robots-Tag noindex: '+slug);
    if (width===1366) report.googleDeliveryChecks.push({slug,indexableForGoogle,googlebot:data.googlebot,robots:data.robots,xRobots});
    assert.equal(data.h1.length,1,'H1 '+slug);
    assert.ok(/football/i.test(data.h1[0]||''),'football H1 '+slug);
    assert.ok(/football/i.test(data.title),'title '+slug+': '+data.title);
    const expectedTitle=editorialBySlug[slug].seo.title+' | Texas Defined';
    assert.equal(data.title,expectedTitle,'exact single-branded program title '+slug);
    assert.equal(await page.locator('meta[property="og:title"]').getAttribute('content'),expectedTitle);
    assert.equal(await page.locator('meta[name="twitter:title"]').getAttribute('content'),expectedTitle);
    const identity=getVerifiedFootballSchoolIdentity(slug);
    assert.ok(identity,'current canonical mascot '+slug);
    assert.ok(data.h1[0].trim().endsWith(' '+identity.mascot+' Football'),'H1 exact mascot '+slug);
    assert.ok(data.links.includes(identity.sourceUrl),'visible official mascot source link '+slug);
    const schemaScripts=await page.locator('script[type="application/ld+json"]').allTextContents();
    const teamNodes=schemaScripts.flatMap(raw=>{
      try { const value=JSON.parse(raw); return (value?.['@graph']??[value]); }
      catch { return []; } 
    }).filter(node=>node?.['@type']==='SportsTeam' && node?.['@id']===origin+path+'#football-team');
    assert.equal(teamNodes.length,1,'exact SportsTeam node '+slug);
    assert.ok(teamNodes[0].name.endsWith(' '+identity.mascot),'SportsTeam exact mascot '+slug);
    report.identityChecks.push({slug,width,heading:data.h1[0].trim(),teamName:teamNodes[0].name,visibleOfficialSourceUrl:data.links.find(link=>link===identity.sourceUrl),mascot:identity.mascot,verifiedAt:identity.verifiedAt,pass:true});
    assert.ok(data.schema.includes('FAQPage'),'FAQPage '+slug);
    assert.ok(data.scroll<=width+8,'horizontal overflow '+slug+' '+width+' actual '+data.scroll);
    assert.equal(data.brokenImages,0,'broken image '+slug);
    assert.deepEqual(errors,[],'browser errors '+slug);
    const authored=editorialBySlug[slug];
    const visible=await page.locator('main').innerText();
    const normalize=text=>text.replace(/\s+/g,' ').trim();
    for (const paragraph of authored.overview) assert.ok(normalize(visible).includes(normalize(paragraph)),'school-specific authored overview missing '+slug);
    for (const milestone of authored.milestones) assert.ok(normalize(visible).includes(normalize(milestone.title)),'school-specific timeline missing '+slug);
    for (const item of authored.faq) assert.ok(normalize(visible).includes(normalize(item.question)),'school-specific FAQ missing '+slug);
    const expectedCounty=countyBySlug.get(slug);
    const county='/county/'+expectedCounty;
    // School pages can legitimately link to several counties. Require the
    // verified campus county, not whichever county anchor happens to come first.
    assert.ok(data.links.includes(county) || data.links.includes(county+'/'),'missing school-to-campus-county link '+slug+' '+county);
    const screenshotPath='artifacts/b033-chrome-screenshots/'+slug+'-'+width+'.png';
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
       const countyResponse=await countyPage.goto(origin+county,{waitUntil:'domcontentloaded',timeout:45000});
       assert.equal(countyResponse?.status(),200,'county HTTP '+county);
       assert.equal(await countyResponse.headerValue('x-texasdefined-worker-version'),worker,'mixed county Worker '+county);
       await countyPage.waitForFunction(
         () => document.documentElement.dataset.tdFootballCountyHydrated === '1',
         null, {timeout:40000}
       );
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
   }catch(e){report.failures.push({slug,width,error:String(e.message||e).slice(0,400)});}
   finally{await context.close();}
  }
 }
}finally{await browser.close();save();}
assert.equal(report.schoolChecks.length,75,'all 75 viewports required');
assert.equal(report.googleDeliveryChecks.length,25,'all 25 Google delivery policies required');
assert.equal(report.screenshots.length,75,'all 75 screenshot artifacts required');
assert.equal(report.identityChecks.length,75,'all 75 viewport-rendered mascot source and schema checks required');
assert.equal(report.countyChecks.length,25,'all 25 county reciprocal checks required');
assert.deepEqual(report.failures,[],'Batch033 Chrome failure');
// The Google-only sitemap must contain exactly the eligibility manifest's
// cohort members; Bing's supplemental feed must contain the complement.
// Neither feed implies an actual Google indexing decision.
try {
 const checkSitemap=async path=>{
  const url=new URL(path,origin);
  url.searchParams.set('b033_evidence',process.env.GITHUB_RUN_ID||'manual');
  const response=await fetch(url,{redirect:'manual',headers:{'Cache-Control':'no-cache','User-Agent':'TexasDefined-B033-Index-Policy/1.0'},signal:AbortSignal.timeout(30000)});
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
 assert.equal(closingWorker,worker,'Worker changed during Batch033 acceptance');
 report.closingProof={status:closingProof.status,workerVersion:closingWorker,checkedAt:new Date().toISOString()};
 report.closingOriginProof=await proveBothOrigins();
 save();
}catch(error){
 report.failures.push({slug:'final-release-identity',width:0,error:String(error.message||error).slice(0,400)});
 save();
 throw error;
}
console.log(`PASS: 75 Batch033 Chrome viewports, 25 county reciprocals, 25 source-backed mascot identities, 25 Googlebot/Bing metadata policies, ${report.sitemapPolicy.googleEligible} Google sitemap entries and ${report.sitemapPolicy.googleStaged} staged Bing feed entries, exact signed Worker/source; GSC indexing and human signoffs unasserted.`);
