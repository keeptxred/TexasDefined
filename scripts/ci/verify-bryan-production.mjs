// Production-only bounded Bryan visitor QA. No claim of manual WCAG or Google indexing certification.
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
const require=createRequire(import.meta.url);
const {chromium}=require('/tmp/td-bryan-qa/node_modules/playwright-core');
const axe=require('/tmp/td-bryan-qa/node_modules/axe-core');
const origin='https://texasdefined.com',out='artifacts/bryan-production';
const targets=[
  {path:'/city/bryan',types:['City'],markers:['a railroad town with a life beyond Aggie gameday','35 stops','18 stops','Legends Event Center','Bryan Taco Trail','January 8, 2027','April 3, 2027'],links:['/county/brazos','/destination/downtown-bryan-historic-district','/destination/brazos-valley-museum-natural-history-bryan','https://www.destinationbryan.com/history/'],index:true},
  {path:'/county/brazos',types:['AdministrativeArea'],markers:['Plan a Brazos County visit around three different centers'],links:['/city/bryan'],index:true},
  {path:'/destination/downtown-bryan-historic-district',types:['TouristAttraction','Place','LandmarksOrHistoricalBuildings'],markers:['35 stops','18-stop driving route'],links:['/city/bryan','https://www.destinationbryan.com/history/'],index:true,sitemap:'/sitemap-explore.xml'},
  {path:'/events?location=county%3Abrazos&start=2027-01-08&end=2027-01-08#calendar',markers:['First Friday in Historic Downtown Bryan'],links:[],index:false},
  {path:'/events?location=county%3Abrazos&start=2027-04-03&end=2027-04-03#calendar',markers:['Downtown Bryan Street & Art Fair'],links:[],index:false},
];
await mkdir(out,{recursive:true});
const report={checkedAt:new Date().toISOString(),rows:[],sourceLinks:[],sitemap:[],failures:[]};
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
const seenLinks=new Set();
try{
 for(const target of targets){
  for(const mode of [{name:'desktop',width:1440,height:900,js:true},{name:'mobile',width:390,height:844,js:true},...(target.index?[{name:'ssr',width:1280,height:900,js:false}]:[])]){
   const row={path:target.path,mode:mode.name,errors:[],checks:{}};report.rows.push(row);
   const context=await browser.newContext({viewport:{width:mode.width,height:mode.height},javaScriptEnabled:mode.js,deviceScaleFactor:1});
   const page=await context.newPage();page.on('pageerror',e=>row.errors.push('JS: '+e.message));
   if(mode.js)await page.addInitScript(()=>{window.__lcp=null;try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})}catch{}});
   try{
    const res=await page.goto(origin+target.path,{waitUntil:'domcontentloaded',timeout:55000});
    row.checks.http=res?.status()===200;row.workerVersion=res?.headers()['x-texasdefined-worker-version'];
    await page.locator('h1').first().waitFor({state:'visible',timeout:30000});
    await page.waitForLoadState('load',{timeout:25000}).catch(()=>{});
    if(mode.js)await page.waitForTimeout(2500);
    row.details=await page.evaluate(()=>{
      const schemas=[];let invalid=0;
      for(const s of document.querySelectorAll('script[type="application/ld+json"]'))try{const v=JSON.parse(s.textContent);schemas.push(...(Array.isArray(v)?v:v['@graph']??[v]))}catch{invalid++}
      return {title:document.title,description:document.querySelector('meta[name=description]')?.content??'',canonical:document.querySelector('link[rel=canonical]')?.href,robots:document.querySelector('meta[name=robots]')?.content??'',h1:[...document.querySelectorAll('h1')].map(e=>e.innerText),types:schemas.flatMap(v=>[v['@type']].flat()),invalid,body:document.body.innerText,links:[...document.querySelectorAll('main a[href]')].map(a=>a.href),overflow:document.documentElement.scrollWidth-innerWidth,missingAlt:[...document.querySelectorAll('main img:not([alt])')].length,lcpMs:window.__lcp??null,navMs:performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd??null};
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
    }
    if(mode.js){
     row.imageAudit=await page.evaluate(async()=>{const imgs=[...document.querySelectorAll('main img')];for(const i of imgs)i.loading='eager';await Promise.race([Promise.allSettled(imgs.map(i=>i.decode())),new Promise(r=>setTimeout(r,12000))]);return imgs.map(i=>({src:i.currentSrc||i.src,loaded:i.complete&&i.naturalWidth>0,alt:i.alt}))});
     row.checks.images=row.imageAudit.every(i=>i.loaded);
     await page.addScriptTag({content:axe.source});
     row.axe=await page.evaluate(async()=>{const a=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},resultTypes:['violations','incomplete']});return {violations:a.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)})),incomplete:a.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))}});
     row.checks.axe=row.axe.violations.length===0;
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
