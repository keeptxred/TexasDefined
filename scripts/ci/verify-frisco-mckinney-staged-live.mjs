#!/usr/bin/env node
// Two existing staged noindex routes only; no certification or policy mutation.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root='https://texasdefined.com',direct='https://texasdefined-site.freddy-coppola.workers.dev';
const origins=[root,direct], widths=[1366,390,320], slugs=['frisco','mckinney'];
const normalize=x=>String(x||'').replace(/\s+/g,' ').trim();
const dataFile='src/data/frisco-mckinney-city-authority-profiles.ts';
const readerMeta=Object.freeze({"frisco":"Research Frisco, Texas, across Collin and Denton counties. Compare city boundaries, schools, property taxes, utilities and downtown heritage.","mckinney":"Explore McKinney, the Collin County seat. Research historic downtown, city boundaries, schools, utility providers and property taxes by address."});
const collinMeta="Explore Collin County, Texas, through McKinney’s historic courthouse, Blackland Prairie history, growing communities and practical address research.";
const directoryGroupSelectors=['[aria-label="Municipality roster counts"]','[aria-labelledby="compare-municipalities-heading"]','[aria-label="Municipality result pagination"]','[aria-label="City relocation comparison filters"]'];
function validateDirectoryGroups(d,path){if(path==='/browse/cities'){assert.deepEqual(d.groups,Array(4).fill('group'),'properly named directory groups');assert.deepEqual(d.rawGroups,Array(4).fill('group'),'properly named directory SSR groups');}}
function validateCollinMeta(d,path){if(path==='/county/collin'){assert.equal(d.description,collinMeta,'complete Collin reader metadata');assert.equal(d.rawDescription,collinMeta,'complete Collin SSR metadata');}}
function profiles(text){
 const split=text.split('export const friscoCityAuthorityProfile: CityAuthorityProfile = ');
 assert.equal(split.length,2);
 const both=split[1].split(';\n\nexport const mckinneyCityAuthorityProfile: CityAuthorityProfile = ');
 assert.equal(both.length,2);return {frisco:JSON.parse(both[0]),mckinney:JSON.parse(both[1].trim().replace(/;$/,''))};
}
function expected(p,slug){
 assert.ok(p.editorial.intro.length>=2&&p.editorial.faqs.length>=7&&p.systems.length>=6);
 const county=slug==='frisco'?['/county/collin','/county/denton']:['/county/collin'];
 const words=[p.editorial.headline,...p.editorial.intro,...p.editorial.faqs.flatMap(q=>[q.question,q.answer]),...p.systems.flatMap(s=>[s.title,s.summary]),p.jurisdiction.note,...p.jurisdiction.counties,p.population2020.toLocaleString('en-US')];
 const links=[p.censusUrl,p.jurisdiction.sourceUrl,...p.editorial.faqs.map(q=>q.href).filter(Boolean),...p.systems.flatMap(s=>s.links.map(l=>l.href)),...p.featured.map(f=>f.href),...county];
 return {words:words.map(normalize),links:[...new Set(links)],photo:p.supportingPhoto,county};
}
const has=(links,l)=>links.includes(l)||l.startsWith('/')&&links.includes(root+l);
function validate(d,width,slug,e){
 assert.equal(d.viewport,width);assert.ok(d.scroll<=width+1,'document overflow');
 assert.equal(d.mainCount,1);assert.equal(d.h1.length,1);assert.ok(d.h1[0].toLowerCase().includes(slug),'city heading');
 assert.deepEqual(d.canonical,[root+'/city/'+slug]);assert.ok(d.title.toLowerCase().includes(slug)&&d.title.includes('Texas Defined'));
 assert.equal(d.description,readerMeta[slug],'complete reader metadata');assert.equal(d.raw.description,readerMeta[slug],'complete SSR reader metadata');
 assert.match(d.robots,/\bnoindex\b/i);assert.match(d.robots,/(?:^|[,\s])follow(?:$|[,\s])/i);assert.doesNotMatch(d.robots,/\bnofollow\b/i);
 assert.doesNotMatch(d.googlebot,/(?:^|[,\s])index(?:$|[,\s])/i);
 assert.equal(d.raw.mainCount,1);assert.deepEqual(d.raw.canonical,d.canonical);assert.match(d.raw.robots,/\bnoindex\b/i);
 for(const term of e.words){assert.ok(d.main.includes(term),'missing visible source claim: '+term.slice(0,100));assert.ok(d.raw.main.includes(term),'missing raw source claim: '+term.slice(0,100));}
 for(const l of e.links)assert.ok(has(d.links,l),'missing source or contextual link: '+l);
 assert.ok(d.schemaCount>=1&&d.raw.schemaCount>=1,'missing parseable structured data');
 assert.equal(d.missingAlt,0);assert.equal(d.brokenImages,0);
 assert.equal(d.photo.count,1);assert.ok(d.photo.complete&&d.photo.naturalWidth>0&&d.photo.naturalHeight>0,'photo failed to decode');assert.equal(d.photo.alt,e.photo.alt);
 assert.equal(d.photo.src,e.photo.src);assert.ok(d.photo.caption.includes(e.photo.credit)&&d.photo.caption.includes(e.photo.license));
 assert.ok(d.photo.links.includes(e.photo.sourceUrl));assert.ok(d.photo.links.includes(e.photo.licenseUrl));
}
function selfTest(){
 const photo={alt:'Historical building',src:'https://thumb.wikimedia.org/a.jpg',credit:'Example photographer',license:'CC BY 4.0',sourceUrl:'https://commons.wikimedia.org/wiki/File:A.jpg',licenseUrl:'https://creativecommons.org/licenses/by/4.0/'};
 const e={words:['Reader facts','Worked example'],links:['/county/collin','https://example.gov/official'],photo};
 const d={viewport:320,scroll:320,mainCount:1,h1:['Frisco Texas'],canonical:[root+'/city/frisco'],title:'Frisco | Texas Defined',description:readerMeta.frisco,robots:'noindex, follow',googlebot:'',raw:{mainCount:1,canonical:[root+'/city/frisco'],robots:'noindex, follow',main:'Reader facts Worked example',schemaCount:1,description:readerMeta.frisco},main:'Reader facts Worked example',links:e.links,schemaCount:1,missingAlt:0,brokenImages:0,photo:{count:1,complete:true,naturalWidth:1280,naturalHeight:853,alt:photo.alt,src:photo.src,caption:photo.credit+' '+photo.license,links:[photo.sourceUrl,photo.licenseUrl]}};
 validate(d,320,'frisco',e);
 const m=structuredClone(d);m.h1=['McKinney Texas'];m.title='McKinney | Texas Defined';m.canonical=m.raw.canonical=[root+'/city/mckinney'];m.description=m.raw.description=readerMeta.mckinney;validate(m,320,'mckinney',e);
 const outdated={frisco:'Frisco spans Collin and Denton counties in the northern Dallas–Fort Worth area. The historic Rail District, municipal recreation and residential growth.',mckinney:'McKinney is the Collin County seat and a northern Dallas–Fort Worth city with a historic courthouse square, municipal parks, and varied residential…'};
 for(const [slug,snapshot] of [['frisco',d],['mckinney',m]])for(const key of ['description','raw']){const x=structuredClone(snapshot);if(key==='raw')x.raw.description=outdated[slug];else x.description=outdated[slug];assert.throws(()=>validate(x,320,slug,e));}
 const bad=[x=>x.viewport=390,x=>x.scroll=322,x=>x.h1.push('other'),x=>x.canonical=[],x=>x.description='',x=>x.robots='index, follow',x=>x.robots='noindex,nofollow',x=>x.googlebot='index',x=>x.raw.robots='index',x=>x.main='fake',x=>x.raw.main='fake',x=>x.links.pop(),x=>x.schemaCount=0,x=>x.missingAlt=1,x=>x.brokenImages=1,x=>x.photo.count=0,x=>x.photo.complete=false,x=>x.photo.naturalWidth=0,x=>x.photo.alt='wrong',x=>x.photo.src='https://example.org/fake',x=>x.photo.caption='no attribution',x=>x.photo.links.pop()];
 for(const f of bad){const x=structuredClone(d);f(x);assert.throws(()=>validate(x,320,'frisco',e));}
 const c={description:collinMeta,rawDescription:collinMeta};validateCollinMeta(c,'/county/collin');const old="Why McKinney's courthouse lost its towers in 1927, how it became an arts venue in 2006, and the history of Collin County's Blackland Prairie and rapid urban.";
 for(const key of ['description','rawDescription']){const bad={...c,[key]:old};assert.throws(()=>validateCollinMeta(bad,'/county/collin'));validateCollinMeta(bad,'/county/denton');validateCollinMeta(bad,'/browse/cities');}
 const g={groups:Array(4).fill('group'),rawGroups:Array(4).fill('group')};validateDirectoryGroups(g,'/browse/cities');for(const key of ['groups','rawGroups'])for(let i=0;i<4;i++){const bad=structuredClone(g);bad[key][i]='';assert.throws(()=>validateDirectoryGroups(bad,'/browse/cities'));} 
 console.log('Four exact reader positives and 36 semantic negative controls passed (including incomplete metadata and unnamed generic directory groups).');
}
selfTest();
if(process.argv.includes('--self-test'))process.exit(0);
const ps=profiles(readFileSync(dataFile,'utf8')),checks=Object.fromEntries(slugs.map(s=>[s,expected(ps[s],s)]));
const index=readFileSync('src/data/city-authority-index.ts','utf8');
for(const s of slugs)assert.doesNotMatch(index,new RegExp("slug: '"+s+"'"),'staged noindex only');
const entityRoute=readFileSync('src/routes/$kind.$slug.tsx','utf8');
assert.ok(collinMeta.length<=160&&collinMeta.endsWith('.'));
assert.ok(entityRoute.includes("if (loaderData.entity.kind === 'county' && loaderData.entity.slug === 'collin') {\n      description = '"+collinMeta+"';"),'precise Collin meta source');
for(const slug of slugs){assert.ok(readerMeta[slug].length<=160&&readerMeta[slug].endsWith('.'));assert.ok(entityRoute.includes("if (entity.kind === 'city' && entity.slug === '"+slug+"') return '"+readerMeta[slug]+"';"),'missing precise city meta source');}
if(process.argv.includes('--check-bootstrap')){console.log('Two exact staged city source profiles verified; no production access.');process.exit(0);}
const source=process.env.CITY_SOURCE_SHA||'',worker=process.env.CITY_WORKER||'',ledger=process.env.CITY_LEDGER||'',deployRun=process.env.CITY_DEPLOY_RUN||'',attempt=process.env.CITY_DEPLOY_ATTEMPT||'';
assert.match(source,/^[a-f0-9]{40}$/);assert.match(worker,/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
for(const v of [ledger,deployRun,attempt])assert.match(v,/^[1-9][0-9]*$/);
const require=createRequire(import.meta.url),{chromium}=require('/tmp/td-staged-city-chrome/node_modules/playwright-core'),axe=require('/tmp/td-staged-city-chrome/node_modules/axe-core');
const out='artifacts/frisco-mckinney-staged-chrome';mkdirSync(out,{recursive:true});
const report={scope:'frisco-mckinney-staged-noindex-only',sourceCommit:source,workerVersion:worker,ledgerId:ledger,deployRun,deployAttempt:attempt,opening:[],closing:[],cases:[],sitemaps:[],reverseLinks:[],failures:[],noIndexPromotion:true,noAuthorityCertification:true};
const save=()=>writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n'),digest=v=>createHash('sha256').update(v).digest('hex');
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
async function get(o,path){const r=await fetch(o+path,{redirect:'manual',headers:{'Cache-Control':'no-cache','Pragma':'no-cache'},signal:AbortSignal.timeout(25000)});assert.equal(r.status,200);assert.equal(r.headers.get('x-texasdefined-worker-version'),worker);return r}
async function proof(){const a=[];for(const o of origins){const r=await get(o,'/browse/cities');await r.body?.cancel();a.push({origin:o,status:200,worker});}return a;}
try{
 report.opening=await proof();save();
 for(const o of origins){
  const x=await get(o,'/sitemap.xml'),xml=await x.text(),locs=[...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(m=>m[1]);assert.ok(locs.length>100);
  for(const s of slugs)assert.ok(!locs.includes(root+'/city/'+s),'staged city in sitemap');
  report.sitemaps.push({origin:o,status:200,worker,occurrences:0});
  for(const s of slugs)for(const width of widths){
   const e=checks[s],tag=o===root?'public':'worker',row={slug:s,origin:o,width,pass:false};const ctx=await browser.newContext({viewport:{width,height:900},extraHTTPHeaders:{'Cache-Control':'no-cache','Pragma':'no-cache'}});
   const page=await ctx.newPage(),errors=[];page.on('pageerror',x=>errors.push(String(x).slice(0,150)));page.on('response',r=>{if(r.status()>=400&&/\.(?:js|css)(?:\?|$)/.test(r.url())&&origins.some(x=>r.url().startsWith(x)))errors.push('Asset HTTP '+r.status());});
   try{
    const r=await page.goto(o+'/city/'+s,{waitUntil:'domcontentloaded',timeout:45000});row.status=r.status();row.worker=r.headers()['x-texasdefined-worker-version'];assert.equal(row.status,200);assert.equal(row.worker,worker);
    const raw=await r.text();await page.locator('main h1').first().waitFor({state:'visible',timeout:20000});await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',null,{timeout:40000});
    const image=page.getByAltText(e.photo.alt,{exact:true});assert.equal(await image.count(),1);await image.scrollIntoViewIfNeeded();await page.waitForFunction(alt=>[...document.images].some(i=>i.alt===alt&&i.complete&&i.naturalWidth>0),e.photo.alt,{timeout:25000});
    const d=await page.evaluate(({raw,alt})=>{
     const read=doc=>({mainCount:doc.querySelectorAll('main').length,main:(doc.querySelector('main')?.innerText||doc.querySelector('main')?.textContent||'').replace(/\s+/g,' ').trim(),canonical:[...doc.querySelectorAll('link[rel=canonical]')].map(n=>n.getAttribute('href')),robots:doc.querySelector('meta[name=robots]')?.content||'',description:doc.querySelector('meta[name=description]')?.content||'',schemaCount:[...doc.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent)).length});
     const im=[...document.images].filter(i=>i.alt===alt),i=im[0],fig=i?.closest('figure');
     return {...read(document),raw:read(new DOMParser().parseFromString(raw,'text/html')),viewport:innerWidth,scroll:document.documentElement.scrollWidth,h1:[...document.querySelectorAll('main h1')].map(n=>n.innerText.trim()),title:document.title,description:document.querySelector('meta[name=description]')?.content||'',googlebot:document.querySelector('meta[name=googlebot]')?.content||'',links:[...document.querySelectorAll('main a[href]')].map(n=>n.getAttribute('href')),photo:{count:im.length,complete:i?.complete,naturalWidth:i?.naturalWidth,naturalHeight:i?.naturalHeight,alt:i?.alt,src:i?.getAttribute('src'),caption:fig?.innerText||'',links:[...(fig?.querySelectorAll('a[href]')||[])].map(n=>n.getAttribute('href'))},brokenImages:[...document.images].filter(i=>i.getBoundingClientRect().width&&i.complete&&!i.naturalWidth).length,missingAlt:[...document.querySelectorAll('main img')].filter(i=>!i.hasAttribute('alt')).length};
    },{raw,alt:e.photo.alt});
    validate(d,width,s,e);
    const link=page.locator('main a[href="'+e.county[0]+'"]').first();await link.focus();await page.keyboard.press('Shift+Tab');await page.keyboard.press('Tab');assert.ok(await link.evaluate(n=>document.activeElement===n),'Keyboard county link');
    await page.addScriptTag({content:axe.source});const a=await page.evaluate(async()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));row.axeViolations=a.violations.map(v=>v.id);row.axeIncomplete=a.incomplete.map(v=>v.id);assert.deepEqual(row.axeViolations,[]);assert.deepEqual(errors,[]);
    const screenshot=tag+'-'+s+'-'+width+'.png',png=await page.screenshot({path:out+'/'+screenshot,fullPage:true,timeout:30000});Object.assign(row,{pass:true,canonical:d.canonical[0],robots:d.robots,description:d.description,sourceClaimCount:e.words.length,sourceLinkCount:e.links.length,photo:d.photo,keyboardCountyLink:true,bodyTextSha256:digest(d.main),screenshot,screenshotSha256:digest(png)});
   }catch(err){row.error=String(err).slice(0,350);row.runtimeErrors=errors;report.failures.push(row);try{await page.screenshot({path:out+'/failure-'+tag+'-'+s+'-'+width+'.png',fullPage:true,timeout:15000});}catch{}}
   finally{report.cases.push(row);await ctx.close();save();}
  }
  for(const path of ['/county/collin','/county/denton','/browse/cities'])for(const width of widths){
   const expected=path==='/county/denton'?['frisco']:slugs, selector=path==='/browse/cities'?'section[aria-labelledby="dfw-address-research"]':'section[aria-label^="Address-level relocation research for "]',tag=o===root?'public':'worker',row={origin:o,path,width,pass:false};
   const ctx=await browser.newContext({viewport:{width,height:900},extraHTTPHeaders:{'Cache-Control':'no-cache','Pragma':'no-cache'}}),page=await ctx.newPage(),errors=[];page.on('pageerror',x=>errors.push(String(x).slice(0,150)));
   try{const r=await page.goto(o+path,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r.status(),200);assert.equal(r.headers()['x-texasdefined-worker-version'],worker);const raw=await r.text();await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',null,{timeout:40000});
    const d=await page.evaluate(({raw,selector,directoryGroupSelectors})=>{const rawDoc=new DOMParser().parseFromString(raw,'text/html'),read=doc=>[...(doc.querySelector(selector)?.querySelectorAll('a[href]')||[])].map(a=>a.getAttribute('href'));return {viewport:innerWidth,scroll:document.documentElement.scrollWidth,mainCount:document.querySelectorAll('main').length,h1Count:document.querySelectorAll('main h1').length,canonical:[...document.querySelectorAll('link[rel=canonical]')].map(n=>n.getAttribute('href')),robots:document.querySelector('meta[name=robots]')?.content||'',schemaCount:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent)).length,description:document.querySelector('meta[name=description]')?.content||'',rawDescription:rawDoc.querySelector('meta[name=description]')?.content||'',rawLinks:read(rawDoc),links:read(document),rawGroups:directoryGroupSelectors.map(s=>rawDoc.querySelectorAll(s).length===1?rawDoc.querySelector(s).getAttribute("role"):null),groups:directoryGroupSelectors.map(s=>document.querySelectorAll(s).length===1?document.querySelector(s).getAttribute("role"):null)}},{raw,selector,directoryGroupSelectors});
    const want=expected.map(v=>'/city/'+v);validateCollinMeta(d,path);validateDirectoryGroups(d,path);assert.deepEqual(d.rawLinks,want);assert.deepEqual(d.links,want);assert.equal(d.viewport,width);assert.ok(d.scroll<=width+1);assert.equal(d.mainCount,1);assert.equal(d.h1Count,1);assert.deepEqual(d.canonical,[root+path]);assert.match(d.robots,/\bindex\b/i);assert.doesNotMatch(d.robots,/\bnoindex\b/i);assert.ok(d.schemaCount>=1);
    if(path==='/browse/cities'){for(const label of ['Municipality roster counts','Municipality result pagination','City relocation comparison filters'])assert.equal(await page.getByRole('group',{name:label,exact:true}).count(),1);assert.equal(await page.getByRole('group',{name:/^Selected places \(\d+\/4\)$/}).count(),1);const firstFilter=page.getByRole('group',{name:'City relocation comparison filters',exact:true}).locator('select').first();await firstFilter.focus();assert.ok(await firstFilter.evaluate(n=>document.activeElement===n));}
    for(const l of want){const link=page.locator(selector+' a[href="'+l+'"]');assert.equal(await link.count(),1);await link.focus();await page.keyboard.press('Shift+Tab');await page.keyboard.press('Tab');assert.ok(await link.evaluate(n=>document.activeElement===n));}
    await page.addScriptTag({content:axe.source});const a=await page.evaluate(async()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));row.axeViolations=a.violations.map(v=>v.id);row.axeIncomplete=a.incomplete.map(v=>v.id);assert.deepEqual(row.axeViolations,[]);if(path==='/browse/cities')assert.ok(!row.axeIncomplete.includes('aria-prohibited-attr'),'directory named group ARIA review must clear');assert.deepEqual(errors,[]);
    const screenshot=tag+'-'+path.replaceAll('/','-').slice(1)+'-'+width+'.png',png=await page.screenshot({path:out+'/'+screenshot,fullPage:true,timeout:30000});Object.assign(row,{pass:true,status:200,worker,links:d.links,rawLinks:d.rawLinks,keyboard:true,canonical:d.canonical[0],robots:d.robots,description:d.description,rawDescription:d.rawDescription,groups:d.groups,rawGroups:d.rawGroups,screenshot,screenshotSha256:digest(png)});
   }catch(err){row.error=String(err).slice(0,350);report.failures.push(row);}finally{report.reverseLinks.push(row);await ctx.close();save();}
  }
 }
 report.closing=await proof();assert.deepEqual(report.opening,report.closing);assert.equal(report.cases.length,12);assert.equal(report.sitemaps.length,2);assert.equal(report.reverseLinks.length,18);assert.deepEqual(report.failures,[]);
}finally{save();await browser.close();}
