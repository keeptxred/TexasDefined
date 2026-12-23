// Production-only bounded Bryan visitor QA. No claim of manual WCAG or Google indexing certification.
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { evergreenTargets, readBryanCommittedGuideDates } from '../events/refresh-bryan-evergreen.mjs';
import { bryanContrastAudit } from './bryan-contrast-audit.mjs';
import { deriveBryanCalendarScope, verifyBryanCalendarWitness } from './bryan-qa-calendar-scope.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require('/tmp/td-bryan-qa/node_modules/playwright-core');
const axe=require('/tmp/td-bryan-qa/node_modules/axe-core');
const origin='https://texasdefined.com',out='artifacts/bryan-production';

const centralDate = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const expectedWorker=(process.env.BRYAN_EXPECTED_WORKER??'').trim();
const archiveProvenance=expectedWorker?{
 sourceSha:process.env.BRYAN_SOURCE_SHA,deployRun:process.env.BRYAN_DEPLOY_RUN,deployAttempt:process.env.BRYAN_DEPLOY_ATTEMPT,ledgerId:process.env.BRYAN_LEDGER,worker:expectedWorker
}:null;
if(expectedWorker&&(!/^[a-f0-9-]{36}$/i.test(expectedWorker)||!/^[a-f0-9]{40}$/.test(archiveProvenance.sourceSha??'')||![archiveProvenance.deployRun,archiveProvenance.deployAttempt,archiveProvenance.ledgerId].every(v=>/^[1-9][0-9]*$/.test(v??''))))throw Error('Incomplete signed Worker evidence identity');
const committedEvents=readFileSync('src/data/events/bryan-first-friday-2027.server.ts','utf8');
const datedScope=deriveBryanCalendarScope(committedEvents,centralDate,{expanded:!!expectedWorker});

const bryanCalendarHub='/events?location=county%3Abrazos#calendar';
const expectedGuideDates=expectedWorker ? readBryanCommittedGuideDates(Object.fromEntries(Object.keys(evergreenTargets).map(path=>[path,readFileSync(path,'utf8')]))) : null;
const acceptedGuideData={
 '/city/bryan':{
   title:'Bryan, Texas: Downtown History, Things to Do & Travel Guide',
   description:'Explore downtown Bryan history tours, museums, Lake Walk, Midtown Park, the Taco Trail and local events with source-checked visitor planning.',
   markers:['1860 land sale','county seat moved in 1866','first train arrived in 1867','139 marked two-hour','city-approved special events'],
   hrefs:['/county/brazos','/destination/downtown-bryan-historic-district',bryanCalendarHub,'https://www.bryantx.gov/downtownparking/','https://150.bryantx.gov/timeline-pre-1871/'],
 },
 '/county/brazos':{
   title:'Brazos County, Texas: Bryan, College Station & Aggieland',
   description:'Explore Brazos County, Texas: Bryan’s railroad history, College Station and Texas A&M, the Brazos and Navasota rivers, museums and local events.',
   markers:['$3,200','six students and six faculty','Corps of Cadets history instead records forty students'],
   hrefs:['/city/bryan','/destination/downtown-bryan-historic-district',bryanCalendarHub,'https://www.tamu.edu/about/history.html','https://corps.tamu.edu/corps-of-cadets-history/'],
 },
 '/destination/downtown-bryan-historic-district':{
   title:'Downtown Bryan Historic District | Texas Historic Site Guide',
   description:"Explore Downtown Bryan's 37-acre National Register district: railroad history, a 35-stop walking tour, historic landmarks and current parking advice.",
   markers:['MP100012600','January 22, 2026','139 marked two-hour','8 a.m.–5 p.m.','Parking for a short walk or half-day visit'],
   hrefs:['/city/bryan','/county/brazos',bryanCalendarHub,'https://www.nps.gov/subjects/nationalregister/weekly-list-2026-01-23.htm','https://www.bryantx.gov/downtownparking/'],
 },
};
const targets=[
  {path:'/city/bryan',types:['City'],markers:['a railroad town with a life beyond Aggie gameday','35 stops','18 stops','Legends Event Center','Bryan Taco Trail'],links:['/county/brazos','/destination/downtown-bryan-historic-district','/destination/brazos-valley-museum-natural-history-bryan','https://www.destinationbryan.com/history/'],index:true},
  {path:'/county/brazos',types:['AdministrativeArea'],markers:['Plan a Brazos County visit around three different centers'],links:['/city/bryan','/destination/downtown-bryan-historic-district'],index:true},
  {path:'/destination/downtown-bryan-historic-district',types:['TouristAttraction','Place','LandmarksOrHistoricalBuildings'],markers:['35 stops','18-stop driving route'],links:['/city/bryan','https://www.destinationbryan.com/history/'],index:true,sitemap:'/sitemap-explore.xml'},
  ...datedScope.map(({path,events})=>({path,markers:[],calendarExpected:events,links:[],index:false})),
];
await mkdir(out,{recursive:true});
const report={checkedAt:new Date().toISOString(),centralDate,archiveProvenance,publicOrigin:origin,closingWorker:null,datedScope,rows:[],sourceLinks:[],sitemap:[],failures:[]};
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
const seenLinks=new Set();
try{
 for(const target of targets){
  for(const mode of [{name:'desktop',width:1440,height:900,js:true},{name:'mobile',width:390,height:844,js:true},...(target.index?[{name:'ssr',width:1280,height:900,js:false}]:[])]){
   const row={path:target.path,mode:mode.name,errors:[],checks:{}};report.rows.push(row);
   const context=await browser.newContext({viewport:{width:mode.width,height:mode.height},javaScriptEnabled:mode.js,deviceScaleFactor:1});
   const page=await context.newPage();page.on('pageerror',e=>row.errors.push('JS: '+e.message));
   if(mode.js)await page.addInitScript(()=>{window.__lcp=null;try{new PerformanceObserver(l=>{for(const e of l.getEntries()){window.__lcp=e.startTime;window.__lcpEntry={startTime:e.startTime,loadTime:e.loadTime,renderTime:e.renderTime,size:e.size,url:e.url||null,tag:e.element?.tagName??null,selector:e.element?.id||null}}}).observe({type:'largest-contentful-paint',buffered:true})}catch{}});
   try{
    const res=await page.goto(origin+target.path,{waitUntil:'domcontentloaded',timeout:55000});
    row.checks.http=res?.status()===200;row.workerVersion=res?.headers()['x-texasdefined-worker-version'];
    if(expectedWorker)row.checks.authenticatedWorker=row.workerVersion===expectedWorker;
    await page.locator('h1').first().waitFor({state:'visible',timeout:30000});
    await page.waitForLoadState('load',{timeout:25000}).catch(()=>{});
    if(mode.js)await page.waitForTimeout(2500);
    row.details=await page.evaluate(()=>{
      const schemas=[];let invalid=0;
      for(const s of document.querySelectorAll('script[type="application/ld+json"]'))try{const v=JSON.parse(s.textContent);schemas.push(...(Array.isArray(v)?v:v['@graph']??[v]))}catch{invalid++}
      return {metaModified:document.querySelector('meta[property="article:modified_time"]')?.content??'',modified:schemas.filter(node=>[node['@type']].flat().includes('WebPage')).map(node=>node.dateModified).filter(Boolean),title:document.title,description:document.querySelector('meta[name=description]')?.content??'',canonical:document.querySelector('link[rel=canonical]')?.href,robots:document.querySelector('meta[name=robots]')?.content??'',h1:[...document.querySelectorAll('h1')].map(e=>e.innerText),types:schemas.flatMap(v=>[v['@type']].flat()),invalid,body:document.body.innerText,links:[...document.querySelectorAll('main a[href]')].map(a=>a.href),overflow:document.documentElement.scrollWidth-innerWidth,missingAlt:[...document.querySelectorAll('main img:not([alt])')].length,lcpMs:window.__lcp??null,lcpEntry:window.__lcpEntry??null,navMs:performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd??null,navigation:(()=>{const n=performance.getEntriesByType('navigation')[0];return n?{responseStart:n.responseStart,responseEnd:n.responseEnd,domInteractive:n.domInteractive,domContentLoadedEventEnd:n.domContentLoadedEventEnd}:null})(),lcpResource:(()=>{const u=window.__lcpEntry?.url;if(!u)return null;const r=performance.getEntriesByName(u,'resource').at(-1);return r?{startTime:r.startTime,responseStart:r.responseStart,responseEnd:r.responseEnd,duration:r.duration,transferSize:r.transferSize}:null})()};
    });
    const d=row.details;
    row.checks.h1=d.h1.length===1;
    row.checks.metadata=!!d.title&&d.description.length>30&&!!d.canonical;
    row.checks.overflow=d.overflow<=10;
    row.checks.alt=d.missingAlt===0;
    row.checks.jsonld=d.invalid===0;
    row.missingMarkers=target.markers.filter(m=>!d.body.toLowerCase().includes(m.toLowerCase()));
    row.checks.visibleContent=!row.missingMarkers.length;
    row.missingLinks=target.links.filter(l=>!d.links.includes(new URL(l,origin).href));
    row.checks.requiredLinks=!row.missingLinks.length;
    if(target.index){
     row.checks.canonical=d.canonical===origin+target.path;
     row.checks.indexable=!/noindex/i.test(d.robots+' '+(res.headers()['x-robots-tag']??''));
     row.checks.entitySchema=target.types.some(t=>d.types.includes(t));
     if(expectedWorker){
      const guide=acceptedGuideData[target.path];
      row.checks.exactSearchTitle=d.title===guide.title;
      row.checks.exactSearchDescription=d.description===guide.description;
      row.missingGuideMarkers=guide.markers.filter(marker=>!d.body.toLowerCase().includes(marker.toLowerCase()));
      row.checks.currentGuideContent=row.missingGuideMarkers.length===0;
      row.missingGuideLinks=guide.hrefs.filter(href=>!d.links.includes(new URL(href,origin).href));
      row.checks.currentGuideSourceAndReciprocals=row.missingGuideLinks.length===0;
      const authoredDate=expectedGuideDates[target.path];
      row.checks.authoredRevisionDate=target.path.startsWith('/destination/')
        ? d.modified.some(value=>String(value).slice(0,10)===authoredDate)
        : d.metaModified.slice(0,10)===authoredDate;
     }
    }
    if(!target.index){
     row.checks.filteredCanonical=d.canonical===origin+'/events';
     const policy=d.robots+' '+(res.headers()['x-robots-tag']??'');
     row.checks.filteredNoIndexFollow=/\bnoindex\b/i.test(policy)&&/\bfollow\b/i.test(policy)&&!/\bnofollow\b/i.test(policy);
     const scope=page.locator('#calendar-results');
     row.checks.calendarSingleRegion=await scope.count()===1;
     if(row.checks.calendarSingleRegion){
      row.calendarMarkers=[];
      for(const event of target.calendarExpected){
       const card=scope.locator('[id='+JSON.stringify('calendar-event-'+event.id)+']');
       const idCount=await card.count();
       const titleCount=await scope.getByRole('heading',{name:event.title,exact:true}).count();
       let officialCount=0,countyCount=0,ticketOffers=0,visibleStatus=false;
       if(idCount===1){
        officialCount=await card.locator('a[href='+JSON.stringify(event.official)+']').count();
        countyCount=await card.locator('a[href="/county/brazos"]').count();
        ticketOffers=await card.locator('.ev-ticket').count();
        const text=await card.innerText();
        const state=event.status==='canceled'||event.status==='cancelled'?'cancel(?:l)?ed':event.status;
        visibleStatus=new RegExp('Event status:\\s*'+state+'\\b','i').test(text);
       }
       row.calendarMarkers.push({id:event.id,idCount,titleCount,officialCount,countyCount,ticketOffers,visibleStatus});
      }
      try{verifyBryanCalendarWitness(target.calendarExpected,row.calendarMarkers);row.checks.exactFilteredEdition=true;}catch(error){row.errors.push(String(error));row.checks.exactFilteredEdition=false;}
     }
    }
    if(mode.js){
     row.imageAudit=await page.evaluate(async()=>{const imgs=[...document.querySelectorAll('main img')];for(const i of imgs)i.loading='eager';await Promise.race([Promise.allSettled(imgs.map(i=>i.decode())),new Promise(r=>setTimeout(r,12000))]);return imgs.map(i=>({src:i.currentSrc||i.src,loaded:i.complete&&i.naturalWidth>0,alt:i.alt}))});
     row.checks.images=row.imageAudit.every(i=>i.loaded);
     await page.addScriptTag({content:axe.source});
     row.axe=await page.evaluate(async()=>{const a=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},resultTypes:['violations','incomplete']});return {violations:a.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)})),incomplete:a.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))}});
     row.checks.axe=row.axe.violations.length===0;
     if(target.path==='/destination/downtown-bryan-historic-district'||target.path.startsWith('/events?location=county%3Abrazos')){
      row.contrast=await page.evaluate(bryanContrastAudit,{district:target.path==='/destination/downtown-bryan-historic-district',calendar:target.path.startsWith('/events?'),incomplete:row.axe.incomplete});
      row.checks.scopedIncompleteContrast=row.contrast.pass;
     }
     await page.keyboard.press('Tab');row.checks.keyboard=await page.evaluate(()=>!!document.activeElement&&document.activeElement!==document.body);
     for(const href of d.links)if(/^(https:\/\/texasdefined\.com\/(?:city\/bryan|county\/brazos|destination\/downtown-bryan-historic-district|destination\/brazos-valley-museum-natural-history-bryan)|https:\/\/(?:www\.)?destinationbryan\.com\/|https:\/\/(?:www\.)?bryanlegends\.com\/|https:\/\/lakewalktx\.com\/|https:\/\/downtownbryan\.org\/|https:\/\/www\.eventeny\.com\/events\/january-first-friday)/.test(href))seenLinks.add(href);
     await page.evaluate(()=>window.scrollTo(0,0));
     await page.screenshot({path:out+'/'+targets.indexOf(target)+'-'+mode.name+'.png',fullPage:false,animations:'disabled'});
    }
    row.checks.javascript=!row.errors.length;
    delete d.body;delete d.links;
   }catch(e){row.errors.push(String(e));row.checks.render=false}
   finally{await context.close()}
   console.log(target.path,mode.name,JSON.stringify(row.checks),JSON.stringify(row.missingMarkers??[]),JSON.stringify(row.missingLinks??[]),JSON.stringify(row.errors));
   for(const [key,ok] of Object.entries(row.checks))if(!ok)report.failures.push({path:target.path,mode:mode.name,key});
  }
 }
 const context=await browser.newContext();
 try{
  if(expectedWorker){const closing=await context.request.get(origin+'/city/bryan',{timeout:20000,headers:{'Cache-Control':'no-cache'}});report.closingWorker={origin,worker:closing.headers()['x-texasdefined-worker-version'],status:closing.status()};if(!closing.ok()||closing.headers()['x-texasdefined-worker-version']!==expectedWorker)report.failures.push({path:'/city/bryan',key:'closingAuthenticatedWorker'});await closing.dispose();}
  const sitemapByPath=new Map();
  for(const t of targets.filter(t=>t.index)){
   const sitemapPath=t.sitemap??'/sitemap.xml';
   if(!sitemapByPath.has(sitemapPath)){
    const response=await context.request.get(origin+sitemapPath,{timeout:45000});
    sitemapByPath.set(sitemapPath,{status:response.status(),xml:await response.text()});
    await response.dispose();
   }
   const {status,xml}=sitemapByPath.get(sitemapPath);
   const listed=status===200&&xml.includes('<loc>'+origin+t.path+'</loc>');
   report.sitemap.push({path:t.path,sitemap:sitemapPath,status,listed});
   if(!listed)report.failures.push({path:t.path,sitemap:sitemapPath,key:'sitemap'});
  }
  for(const href of [...seenLinks].slice(0,60)){
   let row={href};
   try{const r=await context.request.get(href,{timeout:15000,maxRedirects:5});row.status=r.status();row.finalUrl=r.url();await r.dispose()}catch(e){row.error=String(e).slice(0,250)}
   report.sourceLinks.push(row);
   if(href.startsWith(origin+'/')&&!(row.status>=200&&row.status<400))report.failures.push({path:href,key:'internalLink'});
  }
 }finally{await context.close()}
}finally{await browser.close();await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')}
console.log('BRYAN QA '+report.rows.length+' cases; '+report.failures.length+' failed checks. External access failures and axe incomplete rules require editorial review. Lab timings are not field CWV.');
if(report.failures.length)process.exitCode=1;
