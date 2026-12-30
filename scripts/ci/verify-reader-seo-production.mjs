import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { readerSeoPaths, readerSeoDescriptionValid, READER_SEO_LANDMARKS, readerSeoBrowserSpecs } from './reader-seo-release-scope.mjs';
import { ARTICLE_SOURCE, ADSENSE_ARTICLE_PROOF, isArticleProof, validateArticleProof } from './reader-article-metadata-scope.mjs';
import { DRIVER_READER_PATH, DRIVER_READER_CTA, validateDriverReaderEvidence } from './driver-license-reader-proof.mjs';
import { installBattleshipHydrationTrace } from './battleship-hydration-diagnostic.mjs';

const require=createRequire(import.meta.url);
const plan=JSON.parse(readFileSync('.artifacts/production-change-plan.json','utf8'));
const sha=process.env.GITHUB_SHA, expectedWorker=process.env.EXPECTED_DEPLOYED_WORKER_VERSION;
assert.match(sha||'',/^[a-f0-9]{40}$/i); assert.ok(expectedWorker);
assert.equal(plan.head,sha);
const paths=readerSeoPaths(plan.changedFiles);
assert.deepEqual(plan.readerSeoPages,paths);
assert.ok(paths.length>0&&paths.length<=15);
const apex='https://texasdefined.com';
const specs=readerSeoBrowserSpecs(paths);
assert.ok(specs.length<=18);
const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH||'/tmp/texasdefined-five-hub-qa/node_modules/playwright-core');
const out='artifacts/scoped-reader-seo-responsive';mkdirSync(out,{recursive:true});
const report={sha,expectedWorker,planPaths:paths,cases:[],failures:[],note:'Dallas count is tested against actual metadata wording and native source count contract, not claimed independently reconstructed from page results. Alias statuses are separate existing ordinary redirect evidence.'};
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try {
  for(const spec of specs){
    const article=isArticleProof(spec.path), driver=spec.path===DRIVER_READER_PATH, safeRead=article||driver;
    const context=await browser.newContext({viewport:{width:spec.width,height:900},serviceWorkers:'block',...(safeRead?{extraHTTPHeaders:{'Cache-Control':'no-cache'}}:{})});
    const rec={...spec,checks:[],...(safeRead?{documentAttempts:0,documents:[],pageErrors:[]}: {}),...(driver?{delayedModuleAssets:0}: {})};
    await context.route('**/*',async route=>{const req=route.request(),u=new URL(req.url());if(safeRead){const kind=req.resourceType();if(kind==='document')rec.documentAttempts++;const allowed=['GET','HEAD'].includes(req.method())&&u.origin===spec.origin&&(kind==='document'?rec.documentAttempts===1&&u.pathname===spec.path:['script','stylesheet','image','font','media','manifest'].includes(kind));if(allowed&&driver&&spec.width===390&&kind==='script'&&/(TrackTexasDriverLicensePage|PrioritySearchPage|driver-license-reader-route-module)/i.test(u.pathname)){rec.delayedModuleAssets++;await new Promise(resolve=>setTimeout(resolve,600));}return allowed?route.continue():route.abort();}return (u.origin===spec.origin||u.origin===apex)?route.continue():route.abort();});
    let page;
    try {
      page=await context.newPage();
      if(spec.path==='/article/battleship-texas-bb-35-history-restoration')await page.addInitScript(installBattleshipHydrationTrace);
      if(safeRead){page.on('pageerror',e=>{rec.pageErrors.push(String(e).slice(0,250));if(spec.path==='/article/battleship-texas-bb-35-history-restoration'){(rec.pageErrorStacks??=[]).push(String(e.stack||'').slice(0,1800));}});page.on('response',response=>{const req=response.request();if(req.resourceType()==='document'&&req.frame()===page.mainFrame())rec.documents.push({url:response.url(),status:response.status(),worker:response.headers()['x-texasdefined-worker-version']??null});});}
      const res=await page.goto(spec.origin+spec.path+'?__td_reader_seo='+sha,{waitUntil:'domcontentloaded',timeout:30000});
      assert.ok(res); assert.equal(res.status(),200); assert.equal(new URL(res.url()).origin,spec.origin);assert.equal(new URL(res.url()).pathname,spec.path);
      rec.worker=res.headers()['x-texasdefined-worker-version'];assert.equal(rec.worker,expectedWorker);
      await page.locator('h1').first().waitFor({state:'visible',timeout:10000});
      rec.h1=await page.locator('h1').first().innerText(); rec.h1Count=await page.locator('h1').count();assert.equal(rec.h1Count,1);assert.ok(rec.h1.trim());
      rec.title=await page.title(); assert.ok(rec.title.trim()); assert.equal(await page.locator('head title').count(),1);
      const canonical=await page.locator('head link[rel="canonical"]').all();assert.equal(canonical.length,1);rec.canonical=await canonical[0].getAttribute('href');assert.equal(rec.canonical,apex+spec.path);
      rec.robots=await page.locator('head meta[name="robots"]').getAttribute('content');assert.ok(rec.robots&&!/noindex|nofollow/i.test(rec.robots));
      const description=await page.locator('head meta[name="description"]').getAttribute('content');
      assert.ok(description&&readerSeoDescriptionValid(spec.path,description),spec.path+' exact description mismatch');
      rec.description=description;
      if(article){
        assert.equal(res.request().redirectedFrom(),null);assert.ok(!/noindex/i.test(res.headers()['x-robots-tag']||''));
        const sources=ARTICLE_SOURCE[spec.path]||ADSENSE_ARTICLE_PROOF[spec.path];if(sources){for(const href of sources.sourceUrls)await page.locator('a[href='+JSON.stringify(href)+']').first().waitFor({state:'visible',timeout:10000});}
        const ads=ADSENSE_ARTICLE_PROOF[spec.path];if(ads)await page.getByRole('heading',{name:ads.heading,exact:true}).waitFor({state:'visible',timeout:10000});
        const evidence=await page.evaluate(()=>{const m=q=>[...document.querySelectorAll(q)].map(e=>e.content);return {title:document.title,descriptions:[m('meta[name="description"]'),m('meta[property="og:description"]'),m('meta[name="twitter:description"]')],titles:[m('meta[property="og:title"]'),m('meta[name="twitter:title"]')],main:document.querySelectorAll('main').length,overflow:document.documentElement.scrollWidth>innerWidth+1,published:m('meta[property="article:published_time"]')[0],hrefs:[...document.querySelectorAll('a[href]')].filter(e=>e.getClientRects().length>0).map(e=>e.getAttribute('href')),headings:[...document.querySelectorAll('main h2,main h3,main h4')].filter(e=>e.getClientRects().length>0).map(e=>e.innerText.trim()),footerHrefs:[...document.querySelectorAll('footer a[href]')].filter(e=>e.getClientRects().length>0).map(e=>e.getAttribute('href'))};});
        rec.article={...evidence,pageErrors:rec.pageErrors};validateArticleProof(spec.path,rec.article);
      }
      if(READER_SEO_LANDMARKS.includes(spec.path)){rec.mainCount=await page.locator('main').count();rec.skipTargetCount=await page.locator('[id="main"]').count();assert.equal(rec.mainCount,1);assert.equal(rec.skipTargetCount,1);}
      if(driver){
        const reader=page.locator('main#main [data-driver-license-reader="true"][data-driver-license-hydrated="true"]');
        await reader.waitFor({state:'visible',timeout:15000});
        await reader.getByRole('link',{name:'Open official Texas DPS card-status service ↗',exact:true}).waitFor({state:'visible',timeout:10000});
        await reader.getByRole('heading',{name:'What to do when the system shows no result or the card is overdue',exact:true}).waitFor({state:'visible',timeout:10000});
        const evidence=await page.evaluate(cta=>{
          const visible=e=>Boolean(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
          const readers=[...document.querySelectorAll('main#main [data-driver-license-reader="true"]')].filter(visible),root=readers[0];
          const href=(url)=>[...(root?.querySelectorAll('a[href]')??[])].some(a=>a.getAttribute('href')===url&&visible(a));
          const text=root?.innerText??'';
          return {readerCount:readers.length,hydrated:root?.getAttribute('data-driver-license-hydrated')==='true',loading:[...document.querySelectorAll('main [role="status"]')].some(e=>visible(e)&&e.innerText.includes('Loading driver-license guide')),quickAnswer:text.toLowerCase().includes('quick answer')&&text.toLowerCase().includes('two to three weeks'),cta:href(cta),support:href('https://www.dps.texas.gov/section/driver-license/contact-us'),eligibility:href('https://www.texas.gov/government-information/service/driver-license-eligibility-and-reinstatement'),privacy:text.includes('TexasDefined never requests them.'),mainCount:document.querySelectorAll('main').length,skipTargetCount:document.querySelectorAll('[id="main"]').length,h1Count:[...document.querySelectorAll('main h1')].filter(visible).length,privateInputs:root?.querySelectorAll('form,input,textarea').length??-1,overflow:document.documentElement.scrollWidth>innerWidth+1};
        },DRIVER_READER_CTA);
        rec.driver={...evidence,pageErrors:rec.pageErrors,delayedModuleAssets:rec.delayedModuleAssets};
        validateDriverReaderEvidence(rec.driver,spec.width);
      }
      if(spec.path==='/corporate-events') await page.locator('main#main [data-corporate-hydrated="true"]').waitFor({state:'visible',timeout:15000});
      rec.screenshot=spec.path.slice(1).replaceAll('/','-')+'-'+(spec.origin===apex?'apex':'worker')+'-'+spec.width+'.png';
      await page.screenshot({path:out+'/'+rec.screenshot,animations:'disabled',fullPage:false,timeout:15000});
      rec.checks=['exact Worker and URL','HTTP 200','one H1/title','canonical and robots','exact scoped search description or nonempty unchanged description','required landmark and corporate hydration when applicable','screenshot'];
      if(driver){assert.equal(rec.documentAttempts,1);assert.deepEqual(rec.documents,[{url:res.url(),status:200,worker:expectedWorker}]);assert.equal(rec.pageErrors.length,0);rec.checks.push('visible hydrated guide, official CTA and privacy guard, one main/no overflow, delayed actual mobile module, single GET-only document');}
      if(article){assert.equal(rec.documentAttempts,1);assert.deepEqual(rec.documents,[{url:res.url(),status:200,worker:expectedWorker}]);assert.equal(rec.pageErrors.length,0);rec.checks.push('single exact Worker document','exact title/social metadata and original source dates/links where pinned','one main/no overflow');}
      rec.pass=true;
    }catch(e){rec.pass=false;report.failures.push({...spec,error:String(e).slice(0,400)});
      if(page&&spec.path==='/article/battleship-texas-bb-35-history-restoration')try{rec.hydrationTrace=await page.evaluate(()=>window.__tdBattleshipHydrationTrace??null);}catch(traceError){rec.hydrationTraceError=String(traceError).slice(0,250);}
    }
    finally{report.cases.push(rec);await context.close();}
  }
}finally{await browser.close();writeFileSync(out+'/report.json',JSON.stringify(report,null,2));}
assert.equal(report.cases.length,specs.length);assert.equal(new Set(report.cases.map(c=>c.path+'|'+c.origin+'|'+c.width)).size,specs.length);assert.ok(report.cases.every(c=>c.pass&&c.screenshot));assert.equal(report.failures.length,0);
