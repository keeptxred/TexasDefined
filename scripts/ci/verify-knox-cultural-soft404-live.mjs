#!/usr/bin/env node
// Bounded acceptance of the already-deployed #8148 changes, not a site crawl.
import { createRequire } from 'node:module';
import { mkdir,writeFile } from 'node:fs/promises';
const require=createRequire(import.meta.url);
const {chromium}=require('/tmp/td-soft404-qa/node_modules/playwright-core');
const origin='https://texasdefined.com';
const pages=[
 {path:'/property-tax/taxing-unit/knox-county',heading:/Knox County property tax rate/i,markers:['What does the Knox County tax rate cover?','0.46310','0.59693','0.00050','133.83'],links:['/property-tax/county/knox','https://knoxcad.com/wp-content/uploads/2026/04/2025-KNOX-TAX-RATE.pdf','https://knoxcad.com/wp-content/uploads/2026/04/2024-KNOX-TAX-RATE.pdf']},
 {path:'/article/texas-cultural-regions-explained',heading:/Cultural Regions of Texas/i,markers:['Texas cultural regions at a glance','Three historical records','ten heritage tourism regions','5255005534'],links:['/things-unique-to-texas/culture-music','https://atlas.thc.texas.gov/Details/5255005534','https://www.thetexasfreedomcoloniesproject.com/atlas']}
];
const dir='.artifacts/soft404-qa';await mkdir(dir,{recursive:true});
const report={checkedAt:new Date().toISOString(),cases:[],failures:[]};
const test=(rec,name,ok,evidence='')=>{rec.checks.push({name,pass:!!ok,evidence:String(evidence).slice(0,300)});if(!ok)report.failures.push({path:rec.path,surface:rec.surface,name,evidence:String(evidence).slice(0,300)})};
const strip=s=>s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'');
for(const p of pages)for(const base of [origin,'https://texasdefined-site.freddy-coppola.workers.dev']){
 const rec={path:p.path,surface:base,checks:[]};report.cases.push(rec);
 try{
  const r=await fetch(base+p.path,{redirect:'manual',headers:{accept:'text/html','user-agent':'TexasDefined scoped acceptance/1.0'},signal:AbortSignal.timeout(40000)});
  const html=strip(await r.text());
  test(rec,'HTTP 200',r.status===200,r.status);
  test(rec,'no X-Robots-Tag noindex',!/noindex/i.test(r.headers.get('x-robots-tag')||''));
  for(const m of p.markers)test(rec,'SSR marker '+m,html.includes(m));
  for(const l of p.links)test(rec,'SSR link '+l,html.includes('href="'+l+'"'));
  const canon=[...html.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi)];
  test(rec,'one canonical targeting public URL',canon.length===1&&canon[0][0].includes(origin+p.path),canon.map(x=>x[0]).join(' '));
  test(rec,'robots permits indexing',!/<meta\b[^>]*name=["']robots["'][^>]*noindex/i.test(html));
  const rawHeading=(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)||[])[1]||'';
  const headingText=rawHeading.replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
  test(rec,'topic heading in SSR',p.heading.test(headingText),rawHeading);
 }catch(e){test(rec,'request completed',false,e.message)}
}
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 for(const p of pages)for(const width of [320,390,1440]){
  const rec={path:p.path,surface:'Chrome '+width,checks:[]};report.cases.push(rec);
  const context=await browser.newContext({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:1});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   const r=await page.goto(origin+p.path,{waitUntil:'domcontentloaded',timeout:55000});
   test(rec,'HTTP 200',r?.status()===200,r?.status());
   await page.waitForFunction(markers=>{const main=document.querySelector('main');const ready=main&&document.querySelectorAll('main').length===1&&markers.every(m=>main.innerText.includes(m));if(!ready){delete window.__soft404Ready;return false}window.__soft404Ready??=performance.now();return performance.now()-window.__soft404Ready>=1500},p.markers,{timeout:45000});
   // Content stability alone does not establish that the asynchronous lead image
   // has finished loading. Wait for its actual completion, preserving a failure
   // if the browser never receives usable image bytes.
   if(p.path.startsWith('/article/')){
    try{await page.waitForFunction(()=>{const img=document.querySelector('main img');return img?.complete&&img.naturalWidth>0},null,{timeout:20000})}catch{}
   }
   const d=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,headings:[...document.querySelectorAll('h1')].map(x=>x.innerText),main:document.querySelectorAll('main').length,title:document.title,description:document.querySelector('meta[name="description"]')?.content||'',canon:document.querySelector('link[rel="canonical"]')?.href,robots:[...document.querySelectorAll('meta[name="robots"]')].map(x=>x.content).join(' '),links:[...document.querySelectorAll('main a[href]')].map(x=>x.getAttribute('href')),hero:[...document.querySelectorAll('main img')].slice(0,1).map(x=>({alt:x.alt,loaded:x.complete&&x.naturalWidth>0,src:x.currentSrc,complete:x.complete,naturalWidth:x.naturalWidth})),words:document.querySelector('main')?.innerText.trim().split(/\s+/).length||0}));
   test(rec,'no horizontal overflow',d.scrollWidth<=d.width+2,d.scrollWidth+'/'+d.width);
   test(rec,'one topic H1',d.headings.length===1&&p.heading.test(d.headings[0]),d.headings);
   test(rec,'one main landmark',d.main===1,d.main);
   test(rec,'SEO title and description',!!d.title&&d.description.length>=60,d.title+' / '+d.description);
   test(rec,'self canonical',d.canon===origin+p.path,d.canon);
   test(rec,'indexable',!/noindex/i.test(d.robots),d.robots);
   for(const l of p.links)test(rec,'visible main link '+l,d.links.includes(l));
   if(p.path.startsWith('/article/'))test(rec,'hero loaded and has meaningful alt',d.hero[0]?.loaded&&d.hero[0]?.alt.length>12,JSON.stringify(d.hero));
   test(rec,'no page exceptions',errors.length===0,errors.join('; '));
   rec.words=d.words;
   await page.screenshot({path:dir+'/'+p.path.split('/').pop()+'-'+width+'.png',animations:'disabled'});
  }catch(e){test(rec,'hydration and inspection',false,e.message)}
  finally{await context.close()}
 }
}finally{await browser.close()}
try{const r=await fetch(origin+'/property-tax/county/knox',{signal:AbortSignal.timeout(30000)});const rec={path:'/property-tax/county/knox',surface:'canonical SSR',checks:[]};report.cases.push(rec);test(rec,'reciprocal Knox link',r.ok&&strip(await r.text()).includes('href="/property-tax/taxing-unit/knox-county"'));}catch(e){report.failures.push({name:'reciprocal county check',evidence:e.message})}
await writeFile(dir+'/result.json',JSON.stringify(report,null,2));
console.log('SOFT404_EXACT_ACCEPTANCE '+JSON.stringify(report));
if(report.failures.length)process.exitCode=1;
