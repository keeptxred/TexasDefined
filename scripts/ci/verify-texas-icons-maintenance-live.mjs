// Protected postflight for the exact 140 effective reader repairs. No source
// probes, DB writes, indexing requests, external navigation or automatic replay.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export const ORIGIN = 'https://texasdefined.com';
const modes = [
  { name:'desktop', viewport:{width:1440,height:900}, javascript:true },
  { name:'mobile', viewport:{width:390,height:844}, javascript:true },
  { name:'ssr', viewport:{width:1280,height:900}, javascript:false },
];
const titles = {
  overview:['Life and career','Story and significance'],
  definingWorks:['What to know'],
  timeline:['Key milestones'],
  texasPlaces:['Places in the story'],
  legacy:['Why the story lasts'],
  sources:['Research trail'],
};
const normal = s => String(s??'').replace(/\s+/gu,' ').trim();
const normalizedUrl=s=>new URL(s,ORIGIN).href;
const cleanSourceLabel=s=>normal(s).replace(/\s*↗$/u,'');
export function loadScope(fixture) {
  assert.equal(fixture.version,1);
  assert.match(fixture.sourceManifestSHA256,/^[a-f0-9]{64}$/);
  assert.equal(fixture.rows.length,140);
  assert.equal(new Set(fixture.rows.map(r=>r.slug)).size,140);
  for(const r of fixture.rows){
    assert.match(r.slug,/^[a-z0-9-]+$/);
    assert.equal(r.canonical,'/texas-icons/'+r.slug);
    assert.ok(r.name&&r.reviewed&&r.schemaDescription&&r.fields.length);
    assert.ok(Object.values(r.expectedVisible).some(v=>v.new.length)||r.oldSchemaDescription);
    for(const [field,d] of Object.entries(r.expectedVisible)){
      assert.ok(Object.hasOwn(titles,field));
      assert.ok(Array.isArray(d.new)&&Array.isArray(d.old));
      assert.ok(d.new.length||d.old.length);
    }
  }
  return fixture.rows;
}
function same(field,expected,actual) {
  if(['overview','legacy','definingWorks'].includes(field))return normal(expected)===normal(actual);
  if(field==='timeline')return normal(expected.year)===normal(actual.year)&&normal(expected.event)===normal(actual.event);
  if(field==='texasPlaces')return normal(expected.name)===normal(actual.name)&&normal(expected.context)===normal(actual.context)&&(!expected.href||normalizedUrl(expected.href)===actual.href);
  if(field==='sources')return normalizedUrl(expected.url)===actual.url&&normal(expected.label)===cleanSourceLabel(actual.label);
  return false;
}
export function evaluateReader(expected,actual,identity){
  const checks={},evidence={};
  const url=ORIGIN+expected.canonical;
  checks.status=actual.status===200&&actual.url===url&&actual.worker===identity.worker;
  checks.heading=actual.h1.length===1&&normal(actual.h1[0])===normal(expected.name);
  checks.metadata=actual.canonical.length===1&&actual.canonical[0]===url&&actual.title.length===1&&normal(actual.title[0]).length>0&&
    actual.description.length===1&&actual.description[0].length>=70&&actual.description[0].length<=160&&
    actual.ogDescription.length===1&&actual.twitterDescription.length===1&&actual.ogDescription[0]===actual.description[0]&&actual.twitterDescription[0]===actual.description[0]&&
    actual.robots.length===1&&/^index,\s*follow\b/i.test(actual.robots[0])&&!/noindex/i.test(actual.robotsHeader??'');
  const subjects=actual.schemas.filter(s=>s&&['Person','Organization','Thing','Place'].includes(s['@type'])&&s.url===url);
  const crumbs=actual.schemas.filter(s=>s?.['@type']==='BreadcrumbList'&&s.itemListElement?.some(x=>x.item===url));
  checks.schema=actual.schemas.every(Boolean)&&subjects.length===1&&subjects[0].name===expected.name&&subjects[0].description===expected.schemaDescription&&crumbs.length>=1;
  // Tailwind uppercase affects rendered innerText, not the underlying ISO date.
  // Compare exact normalized phrase case-insensitively, never a date substring.
  checks.date=actual.reviewed.some(s=>normal(s).toLowerCase()==='last reviewed '+expected.reviewed);
  checks.styles=actual.styleReady===true;
  checks.rootHydration=actual.rootHydrated===identity.javascript;
  checks.layout=actual.overflow<=10;
  checks.links=actual.links.includes(ORIGIN+'/texas-icons')&&expected.relatedTargets.every(x=>actual.links.includes(normalizedUrl(x)));
  checks.image=actual.images.every(i=>i.alt&&(!identity.javascript||i.loaded)&&i.rights);
  for(const [field,delta] of Object.entries(expected.expectedVisible)){
    const observed=actual.fields[field]??[];
    const added=delta.new.map(w=>observed.find(v=>same(field,w,v))??null);
    const retired=delta.old.map(w=>observed.some(v=>same(field,w,v)));
    evidence[field]={newObserved:added,oldStillPresent:retired};
    checks['visible:'+field]=added.every(v=>v!==null)&&retired.every(v=>!v);
  }
  if(expected.oldSchemaDescription)checks.retiredSchema=subjects.every(s=>s.description!==expected.oldSchemaDescription);
  checks.javascript=actual.pageErrors.length===0;
  return {checks,evidence};
}
export function inspectSitemap(xml,rows,worker,expectedWorker,status){
  const links=[...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?\s*<\/url>/g)].map(x=>({url:x[1],lastmod:x[2]??null}));
  const names=new Set(links.map(x=>x.url));
  const checks=rows.map(r=>{
    const matches=links.filter(x=>x.url===ORIGIN+r.canonical);
    return {slug:r.slug,ok:matches.length===1&&matches[0].lastmod===r.expectedSitemapDate,entries:matches};
  });
  return {status,worker,total:links.length,unique:names.size,checks,ok:status===200&&worker===expectedWorker&&links.length===names.size&&checks.every(c=>c.ok)};
}
async function scrape(page,resp){
  const actual=await page.evaluate((sectionTitles)=>{
    const n=s=>String(s??'').replace(/\s+/gu,' ').trim();
    const meta=sel=>[...document.querySelectorAll(sel)].map(e=>e.content);
    const article=document.querySelector('article');
    if(!article)throw Error('Missing narrative article');
    const section=field=>[...article.querySelectorAll('section')].find(s=>[...s.querySelectorAll('h2')].some(h=>sectionTitles[field].includes(n(h.innerText))));
    const list=(field,selector,fn)=>[...(section(field)?.querySelectorAll(selector)??[])].map(fn);
    const sources=section('sources');
    const pics=[...article.querySelectorAll('figure img')].map(el=>({
      alt:el.alt,loaded:el.complete&&el.naturalWidth>0,src:el.currentSrc||el.src,
      rights:[...el.closest('figure').querySelectorAll('figcaption a[href]')].length>=2,
    }));
    return {
      h1:[...document.querySelectorAll('h1')].map(x=>n(x.innerText)),
      title:[...document.querySelectorAll('title')].map(x=>n(x.textContent)),
      canonical:[...document.querySelectorAll('link[rel="canonical"]')].map(x=>x.href),
      description:meta('meta[name="description"]'),
      ogDescription:meta('meta[property="og:description"]'),
      twitterDescription:meta('meta[name="twitter:description"]'),
      robots:meta('meta[name="robots"]'),
      schemas:[...document.querySelectorAll('script[type="application/ld+json"]')].map(x=>{try{return JSON.parse(x.textContent)}catch{return null}}),
      fields:{
        overview:list('overview','div > p',p=>n(p.innerText)).filter(s=>s!=='Texas story'),
        definingWorks:list('definingWorks','li',p=>n(p.innerText)),
        timeline:list('timeline','ol > li',li=>({year:n(li.querySelector('strong')?.innerText),event:n(li.querySelector('span')?.innerText)})),
        texasPlaces:list('texasPlaces','div.bg-background',d=>({name:n(d.querySelector('h3,a')?.innerText),context:n(d.querySelector('p')?.innerText),href:d.querySelector('a')?.href??null})),
        legacy:list('legacy','div > p',p=>n(p.innerText)).filter(s=>s!=='Legacy'),
        sources:list('sources','ul > li > a',a=>({url:a.href,label:n(a.innerText)})),
      },
      reviewed:[...(sources?.querySelectorAll('p')??[])].map(x=>n(x.innerText)),
      links:[...article.querySelectorAll('a[href]')].map(x=>x.href),
      overflow:document.documentElement.scrollWidth-innerWidth,
      images:pics,
      styleReady:[...document.querySelectorAll('link[rel="stylesheet"]')].some(link=>link.sheet!==null)&&
        [...(sources?.querySelectorAll('p')??[])].some(p=>/^last reviewed\s/i.test(n(p.textContent))&&getComputedStyle(p).textTransform==='uppercase'),
      rootHydrated:document.documentElement.dataset.tdRootHydrated==='1',
    };
  },titles);
  return {...actual,status:resp?.status(),worker:resp?.headers()['x-texasdefined-worker-version']??null,robotsHeader:resp?.headers()['x-robots-tag']??null,url:page.url()};
}
async function main(){
  const release=process.env.EXPECTED_RELEASE_SHA??'';
  const worker=process.env.EXPECTED_WORKER_VERSION??'';
  assert.match(release,/^[a-f0-9]{40}$/);assert.match(worker,/^[a-f0-9-]{36}$/);
  assert.equal(process.env.GITHUB_SHA,release,'Checked-out commit must be exact signed released revision');
  const shard=Number(process.env.ACCEPTANCE_SHARD);
  assert.ok(Number.isInteger(shard)&&shard>=0&&shard<7);
  const fixture=JSON.parse(await readFile(new URL('./fixtures/texas-icons-maintenance-live-140.json',import.meta.url),'utf8'));
  const rows=loadScope(fixture);
  const require=createRequire(import.meta.url);
  const {chromium}=require('/tmp/td-icons-qa/node_modules/playwright-core');
  const output='artifacts/texas-icons-maintenance-live-'+shard;
  await mkdir(output,{recursive:true});
  const report={release,worker,shard,sourceManifestSHA256:fixture.sourceManifestSHA256,checkedAt:new Date().toISOString(),cases:[],sitemap:null,failures:[]};
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
  try {
    for(const r of rows.slice(shard*20,shard*20+20)) for(const mode of modes){
      const row={slug:r.slug,mode:mode.name,checks:{},errors:[]};
      report.cases.push(row);
      const context=await browser.newContext({viewport:mode.viewport,javaScriptEnabled:mode.javascript,serviceWorkers:'block'});
      try {
        const page=await context.newPage();
        page.on('pageerror',e=>row.errors.push(e.message));
        // Same-origin navigation only; source anchors are inspected, not followed.
        const response=await page.goto(ORIGIN+r.canonical,{waitUntil:'domcontentloaded',timeout:30000});
        await page.locator('article h1').first().waitFor({state:'visible',timeout:12000});
        // Capture the exact pre-stylesheet sample: the earlier signed run saw
        // an intrinsic-width 1825px logo plus 8px UA margin before CSS applied.
        // Do not certify this intermediate layout; preserve both measurements.
        const beforeStyle=await page.evaluate(()=>{
          const review=[...document.querySelectorAll('article p')].find(p=>/^last reviewed\s/i.test(p.textContent.trim()));
          return {overflow:document.documentElement.scrollWidth-innerWidth,stylesheetReady:[...document.querySelectorAll('link[rel="stylesheet"]')].some(link=>link.sheet!==null),rootHydrated:document.documentElement.dataset.tdRootHydrated==='1',reviewText:review?.innerText??null,reviewTransform:review?getComputedStyle(review).textTransform:null};
        });
        row.beforeStyle=beforeStyle;
        await page.waitForLoadState('load',{timeout:15000});
        await page.waitForFunction(()=>{
          const section=[...document.querySelectorAll('article section')].find(s=>[...s.querySelectorAll('h2')].some(h=>h.textContent.trim()==='Research trail'));
          return [...document.querySelectorAll('link[rel="stylesheet"]')].some(link=>link.sheet!==null)&&[...(section?.querySelectorAll('p')??[])].some(p=>/^last reviewed\s/i.test(p.textContent.trim())&&getComputedStyle(p).textTransform==='uppercase');
        },undefined,{timeout:12000});
        if(mode.javascript){
          // Exact existing RootComponent effect marks real client hydration.
          await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',undefined,{timeout:12000});
          const imgs=page.locator('article figure img');
          for(const img of await imgs.all()){
            await img.evaluate(async i=>{i.loading='eager';await Promise.race([i.decode().catch(()=>{}),new Promise(r=>setTimeout(r,5000))])});
          }
        }
        const actual={...await scrape(page,response),pageErrors:[...row.errors]};
        const checked=evaluateReader(r,actual,{worker,javascript:mode.javascript});
        row.checks=checked.checks;
        row.evidence=checked.evidence;
        row.observed={worker:actual.worker,url:actual.url,status:actual.status,title:actual.title,robots:actual.robots,robotsHeader:actual.robotsHeader,canonical:actual.canonical,description:actual.description,h1:actual.h1,reviewed:actual.reviewed,images:actual.images,beforeStyle,styleReady:actual.styleReady,rootHydrated:actual.rootHydrated,overflow:actual.overflow,schema:actual.schemas.filter(x=>x?.url===ORIGIN+r.canonical)};
        await page.screenshot({path:output+'/'+r.slug+'-'+mode.name+'.png',animations:'disabled',timeout:12000});
        row.checks.javascript=row.errors.length===0;
      }catch(e){row.errors.push(String(e));row.checks.render=false}
      finally{await context.close()}
      for(const [key,value] of Object.entries(row.checks))if(!value)report.failures.push({slug:r.slug,mode:mode.name,key});
      console.log(r.slug,mode.name,JSON.stringify(row.checks));
    }
    if(shard===0){
      const res=await fetch(ORIGIN+'/sitemap-texas-icons.xml',{signal:AbortSignal.timeout(20000),redirect:'error'});
      report.sitemap=inspectSitemap(await res.text(),rows,res.headers.get('x-texasdefined-worker-version'),worker,res.status);
      if(!report.sitemap.ok)report.failures.push({key:'sitemap'});
    }
  }finally{
    await browser.close();
    await writeFile(output+'/report.json',JSON.stringify(report,null,2)+'\n');
  }
  assert.equal(report.cases.length,60);
  if(report.failures.length)process.exitCode=1;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await main();
