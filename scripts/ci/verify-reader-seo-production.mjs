import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { readerSeoPaths, readerSeoDescriptionValid, READER_SEO_LANDMARKS, readerSeoBrowserSpecs } from './reader-seo-release-scope.mjs';
import { ARTICLE_SOURCE, ADSENSE_ARTICLE_PROOF, isArticleProof, validateArticleProof } from './reader-article-metadata-scope.mjs';
import { DRIVER_READER_PATH, DRIVER_READER_CTA, validateDriverReaderEvidence } from './driver-license-reader-proof.mjs';
import { installBattleshipHydrationTrace } from './battleship-hydration-diagnostic.mjs';
import { HELD_READER_EXPECTED, isHeldReaderProof, validateHeldReaderEvidence } from './held-history-reader-browser-proof.mjs';
import { isPoinsettReaderProof, POINSETT_SOURCE_URLS, POINSETT_TIMELINE, isPoinsettHydrationConsole, neutralFooterSSRCount, validatePoinsettReaderEvidence } from './poinsett-reader-browser-proof.mjs';

import { PRACTICAL_EXPECTED, isPracticalReaderProof, validatePracticalEvidence, installPracticalLandmarkTrace, validatePracticalTrace } from './flyover-practical-reader-browser-proof.mjs';

const require=createRequire(import.meta.url);
const plan=JSON.parse(readFileSync('.artifacts/production-change-plan.json','utf8'));
const sha=process.env.GITHUB_SHA, expectedWorker=process.env.EXPECTED_DEPLOYED_WORKER_VERSION;
assert.match(sha||'',/^[a-f0-9]{40}$/i); assert.ok(expectedWorker);
assert.equal(plan.head,sha);
assert.equal(plan.parent,execFileSync('git',['rev-parse',sha+'^'],{encoding:'utf8'}).trim());
const paths=readerSeoPaths(plan.changedFiles,plan);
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
    const held=isHeldReaderProof(spec.path), poinsett=isPoinsettReaderProof(spec.path), practical=isPracticalReaderProof(spec.path);
    const article=isArticleProof(spec.path), driver=spec.path===DRIVER_READER_PATH, safeRead=article||driver||held||poinsett||practical;
    const context=await browser.newContext({viewport:{width:spec.width,height:900},serviceWorkers:'block',...(poinsett?{timezoneId:'America/Chicago'}:{}),...(safeRead?{extraHTTPHeaders:{'Cache-Control':'no-cache'}}:{})});
    const rec={...spec,checks:[],...(safeRead?{documentAttempts:0,documents:[],pageErrors:[]}: {}),...(driver?{delayedModuleAssets:0}: {}),...(practical?{practicalNavigations:[]}: {}),...((poinsett||practical)?{consoleHydrationMessages:[]}: {})};
    await context.route('**/*',async route=>{const req=route.request(),u=new URL(req.url());if(safeRead){const kind=req.resourceType();if(kind==='document')rec.documentAttempts++;const allowed=['GET','HEAD'].includes(req.method())&&u.origin===spec.origin&&(kind==='document'?rec.documentAttempts===1&&u.pathname===spec.path:['script','stylesheet','image','font','media','manifest'].includes(kind));if(allowed&&driver&&spec.width===390&&kind==='script'&&/(TrackTexasDriverLicensePage|PrioritySearchPage|driver-license-reader-route-module)/i.test(u.pathname)){rec.delayedModuleAssets++;await new Promise(resolve=>setTimeout(resolve,600));}return allowed?route.continue():route.abort();}return (u.origin===spec.origin||u.origin===apex)?route.continue():route.abort();});
    let page, practicalCollect;
    try {
      page=await context.newPage();
      if(practical){
        await page.addInitScript(installPracticalLandmarkTrace,{path:spec.path,kind:PRACTICAL_EXPECTED[spec.path].hydration});
        page.on('framenavigated',frame=>{if(frame===page.mainFrame())rec.practicalNavigations.push(frame.url());});
      }
      if(poinsett||practical)page.on('console',message=>{if(isPoinsettHydrationConsole(message.type(),message.text()))rec.consoleHydrationMessages.push(message.text().slice(0,500));});
      if(spec.path==='/article/battleship-texas-bb-35-history-restoration')await page.addInitScript(installBattleshipHydrationTrace);
      if(safeRead){page.on('pageerror',e=>{rec.pageErrors.push(String(e).slice(0,250));if(spec.path==='/article/battleship-texas-bb-35-history-restoration'){(rec.pageErrorStacks??=[]).push(String(e.stack||'').slice(0,1800));}});page.on('response',response=>{const req=response.request();if(req.resourceType()==='document'&&req.frame()===page.mainFrame())rec.documents.push({url:response.url(),status:response.status(),worker:response.headers()['x-texasdefined-worker-version']??null});});}
      const res=await page.goto(spec.origin+spec.path+'?__td_reader_seo='+sha,{waitUntil:'domcontentloaded',timeout:30000});
      assert.ok(res); assert.equal(res.status(),200); assert.equal(new URL(res.url()).origin,spec.origin);assert.equal(new URL(res.url()).pathname,spec.path);
      rec.worker=res.headers()['x-texasdefined-worker-version'];assert.equal(rec.worker,expectedWorker);
      await page.locator('h1').first().waitFor({state:'visible',timeout:10000});
      rec.h1=await page.locator('h1').first().innerText(); rec.h1Count=await page.locator('h1').count();assert.equal(rec.h1Count,1);assert.ok(rec.h1.trim());
      rec.title=await page.title(); assert.ok(rec.title.trim()); assert.equal(await page.locator('head title').count(),1);
      const canonical=await page.locator('head link[rel="canonical"]').all();assert.equal(canonical.length,1);rec.canonical=await canonical[0].getAttribute('href');assert.equal(rec.canonical,apex+spec.path);
      rec.robots=await page.locator('head meta[name="robots"]').getAttribute('content');
      if(held){assert.equal(rec.robots,'noindex, follow, max-image-preview:large');const t=(res.headers()['x-robots-tag']||'').toLowerCase().split(',').map(x=>x.trim());assert.ok(!t.includes('index')&&!t.includes('nofollow'));}
      else assert.ok(rec.robots&&!/noindex|nofollow/i.test(rec.robots));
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
      if(poinsett){
        assert.equal(res.request().redirectedFrom(),null);
        const robotTokens=rec.robots.toLowerCase().split(',').map(x=>x.trim());assert.ok(robotTokens.includes('index')&&robotTokens.includes('follow'));
        assert.ok(!/noindex|nofollow/i.test(res.headers()['x-robots-tag']||''));
        // Read the already-received response, never request a second document.
        const ssrNeutralCopyrightCount=neutralFooterSSRCount(await res.text());
        await page.waitForFunction(path=>document.documentElement.dataset.tdRootHydrated==='1'&&document.documentElement.dataset.tdArticleHydratedPath===path&&[...document.querySelectorAll('footer p')].some(e=>/^© \d{4} Texas Defined$/.test(e.innerText.trim())),spec.path,{timeout:15000});
        await page.getByText('Diplomatic interest in Texas also predated independence.',{exact:false}).first().waitFor({state:'visible',timeout:10000});
        for(const href of POINSETT_SOURCE_URLS)await page.locator('main a[href='+JSON.stringify(href)+']').first().waitFor({state:'visible',timeout:10000});
        const evidence=await page.evaluate(({urls,timeline})=>{
          const visible=e=>Boolean(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
          const root=document.querySelector('main#main');
          const h1=[...(root?.querySelectorAll('h1')||[])].filter(visible);
          const text=e=>e.innerText.trim().replace(/\s+/g,' ');
          return {
            observedAt:Date.now(),viewport:innerWidth,title:document.title,
            mainCount:document.querySelectorAll('main').length,skipTargetCount:document.querySelectorAll('[id="main"]').length,
            h1Count:h1.length,h1Text:h1.map(text),rootHydrated:document.documentElement.dataset.tdRootHydrated==='1',
            articleHydratedPath:document.documentElement.dataset.tdArticleHydratedPath??null,
            overflow:document.documentElement.scrollWidth>innerWidth+1,
            loading:[...(root?.querySelectorAll('[role="status"]')||[])].some(e=>visible(e)&&/loading.*article/i.test(text(e))),
            claimParagraphs:[...(root?.querySelectorAll('p')||[])].filter(e=>visible(e)&&text(e).startsWith('Diplomatic interest in Texas also predated independence.')).map(text),
            timelineCount:[...(root?.querySelectorAll('li')||[])].filter(e=>visible(e)&&text(e)===timeline).length,
            visibleSourceHrefs:[...(root?.querySelectorAll('a[href]')||[])].filter(a=>visible(a)&&urls.includes(a.getAttribute('href'))).map(a=>a.getAttribute('href')),
            footerNotices:[...document.querySelectorAll('footer p')].filter(e=>visible(e)&&/^© /.test(text(e))).map(text)
          };
        },{urls:POINSETT_SOURCE_URLS,timeline:POINSETT_TIMELINE});
        rec.poinsett={...evidence,ssrNeutralCopyrightCount,pageErrors:rec.pageErrors,consoleHydrationMessages:rec.consoleHydrationMessages};
        validatePoinsettReaderEvidence(rec.poinsett,spec);
      }
      if(practical){
        assert.equal(res.request().redirectedFrom(),null);
        // Preserve the exact existing policy; these two established routes are indexable.
        const robotTokens=rec.robots.toLowerCase().split(',').map(x=>x.trim());assert.ok(robotTokens.includes('index')&&robotTokens.includes('follow'));
        assert.ok(!/noindex|nofollow/i.test(res.headers()['x-robots-tag']||''));
        const expected=PRACTICAL_EXPECTED[spec.path];
        await page.waitForFunction(({path,kind})=>document.documentElement.dataset.tdRootHydrated==='1'&&(kind==='county'?document.documentElement.dataset.tdFootballCountyHydrated==='1':document.documentElement.dataset.tdArticleHydratedPath===path),{path:spec.path,kind:expected.hydration},{timeout:15000});
        await page.getByRole('heading',{name:expected.heading,exact:true}).waitFor({state:'visible',timeout:10000});
        for(const href of [...expected.sources,...expected.links])await page.locator('main a[href='+JSON.stringify(href)+']').first().waitFor({state:'visible',timeout:10000});
        practicalCollect=({heading,starts,sources,links})=>{
          const visible=e=>Boolean(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
          const root=document.querySelector('main#main'),text=e=>e.innerText.trim().replace(/\s+/g,' ');
          const paragraphs=starts.flatMap(start=>[...(root?.querySelectorAll('p')||[])].filter(e=>visible(e)&&text(e).startsWith(start)).map(text));
          const hrefs=[...(root?.querySelectorAll('a[href]')||[])].filter(visible).map(a=>a.getAttribute('href'));
          return {viewport:innerWidth,title:document.title,mainCount:document.querySelectorAll('main').length,skipTargetCount:document.querySelectorAll('[id="main"]').length,h1Count:root?.querySelectorAll('h1').length??0,h1Text:[...(root?.querySelectorAll('h1')||[])].filter(visible).map(text),rootHydrated:document.documentElement.dataset.tdRootHydrated==='1',countyHydrated:document.documentElement.dataset.tdFootballCountyHydrated==='1',articleHydratedPath:document.documentElement.dataset.tdArticleHydratedPath??null,overflow:document.documentElement.scrollWidth>innerWidth+1,loading:[...(root?.querySelectorAll('[role="status"]')||[])].some(e=>visible(e)&&/loading.*(?:article|county|guide)/i.test(text(e))),headingCount:[...(root?.querySelectorAll('h2,h3,h4')||[])].filter(e=>visible(e)&&text(e)===heading).length,paragraphs,sourceHrefs:hrefs.filter(x=>sources.includes(x)),internalHrefs:hrefs.filter(x=>links.includes(x))};
        };
        const evidence=await page.evaluate(practicalCollect,expected);
        rec.practical={...evidence,pageErrors:rec.pageErrors,consoleHydrationMessages:rec.consoleHydrationMessages};
        rec.practicalLandmarkTrace=await page.evaluate(()=>window.__tdPracticalLandmarkTrace?.());
        validatePracticalEvidence(rec.practical,spec); // no second try if the first full snapshot is missing
        validatePracticalTrace(rec.practicalLandmarkTrace);
      }
      if(held){
        assert.equal(res.request().redirectedFrom(),null);
        const expected=HELD_READER_EXPECTED[spec.path];
        for(const href of [...expected.sourceUrls,expected.sourcePage,expected.license,expected.related])await page.locator('main a[href='+JSON.stringify(href)+']').first().waitFor({state:'visible',timeout:10000});
        await page.getByRole('heading',{name:expected.heading,exact:true}).waitFor({state:'visible',timeout:10000});
        await page.waitForFunction(()=>{const image=document.querySelector('main img');return image?.complete&&image.naturalWidth>0;},{},{timeout:10000});
        // Use native keys, not synthetic focus; the first keyboard link must
        // visibly focus the skip target and activate it within the same document.
        await page.keyboard.press('Tab');
        const keyboardSkipFocused=await page.evaluate(()=>{const a=document.activeElement;return a?.tagName==='A'&&a.getAttribute('href')==='#main'&&a.getBoundingClientRect().width>0;});
        assert.ok(keyboardSkipFocused,'Held reader first keyboard Tab did not focus skip to content');
        await page.keyboard.press('Enter');
        const keyboardSkipReached=await page.evaluate(()=>location.hash==='#main'&&(document.activeElement?.id==='main'||document.querySelector('main')?.contains(document.activeElement)));
        const evidence=await page.evaluate(({origin,path})=>{
          const root=document.querySelector('main'),image=root?.querySelector('img');
          const visible=e=>Boolean(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
          const attr=(n)=>document.querySelector(n)?.content??null;
          const nodes=[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>{const j=JSON.parse(s.textContent);return j['@graph']||[j]});
          const article=nodes.find(n=>n['@type']==='Article'&&n['@id']===origin+path+'#article');
          return {title:document.title,description:attr('meta[name="description"]'),socialDescriptions:[attr('meta[property="og:description"]'),attr('meta[name="twitter:description"]')],socialTitles:[attr('meta[property="og:title"]'),attr('meta[name="twitter:title"]')],ogWidth:attr('meta[property="og:image:width"]'),ogHeight:attr('meta[property="og:image:height"]'),main:document.querySelectorAll('main').length,skipTarget:document.querySelectorAll('[id="main"]').length,h1:[...(root?.querySelectorAll('h1')||[])].filter(visible).length,overflow:document.documentElement.scrollWidth>innerWidth+1,emptyMainControls:[...(root?.querySelectorAll('button,a[href]')||[])].filter(x=>visible(x)&&!x.innerText.trim()&&!x.getAttribute('aria-label')&&!x.getAttribute('title')&&!x.querySelector('img[alt]')).length,heroWidth:image?.naturalWidth,heroHeight:image?.naturalHeight,heroAttrWidth:image?.getAttribute("width"),heroAttrHeight:image?.getAttribute("height"),heroCurrentSrc:image?.currentSrc,heroSrcSet:image?.getAttribute("srcset"),heroSizes:image?.getAttribute("sizes"),heroAlt:image?.alt,published:article?.datePublished,modified:article?.dateModified,hrefs:[...(root?.querySelectorAll('a[href]')||[])].filter(visible).map(x=>x.getAttribute('href')),headings:[...(root?.querySelectorAll('h2,h3')||[])].filter(visible).map(x=>x.innerText.trim()),schemaTypes:nodes.map(x=>x['@type']),image:nodes.find(n=>n['@type']==='ImageObject'&&n['@id']===origin+path+'#primaryimage'),robots:[...document.querySelectorAll('meta[name="robots"],meta[name="googlebot"]')].map(x=>x.content)};
        },{origin:apex,path:spec.path});
        rec.held={...evidence,keyboardSkipFocused,keyboardSkipReached,pageErrors:rec.pageErrors};
        validateHeldReaderEvidence(spec.path,rec.held);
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
      if(practical){
        // A valid first snapshot is not enough; do not mask subsequent DOM loss during the screenshot.
        await page.waitForTimeout(300);
        rec.practicalLandmarkTrace=await page.evaluate(()=>window.__tdPracticalLandmarkTrace?.());
        validatePracticalTrace(rec.practicalLandmarkTrace);
        rec.practicalFinal={...await page.evaluate(practicalCollect,PRACTICAL_EXPECTED[spec.path]),pageErrors:rec.pageErrors,consoleHydrationMessages:rec.consoleHydrationMessages};
        validatePracticalEvidence(rec.practicalFinal,spec);
        assert.ok(rec.practicalNavigations.length>=1&&rec.practicalNavigations.length<=4);
        assert.ok(rec.practicalNavigations.every(value=>{const u=new URL(value);return u.origin===spec.origin&&u.pathname===spec.path;}),'Unexpected browser navigation');
      }
      rec.checks=['exact Worker and URL','HTTP 200','one H1/title','canonical and robots','exact scoped search description or nonempty unchanged description','required landmark and corporate hydration when applicable','screenshot'];
      if(driver){assert.equal(rec.documentAttempts,1);assert.deepEqual(rec.documents,[{url:res.url(),status:200,worker:expectedWorker}]);assert.equal(rec.pageErrors.length,0);rec.checks.push('visible hydrated guide, official CTA and privacy guard, one main/no overflow, delayed actual mobile module, single GET-only document');}
      if(held){assert.equal(rec.documentAttempts,1);assert.deepEqual(rec.documents,[{url:res.url(),status:200,worker:expectedWorker}]);assert.equal(rec.pageErrors.length,0);rec.checks.push('held noindex/follow, keyboard skip focus/activation, exact visible sources and rights, image/schema dimensions, metadata, one main/no overflow, single GET-only document');}
      if(poinsett){assert.equal(rec.documentAttempts,1);assert.deepEqual(rec.documents,[{url:res.url(),status:200,worker:expectedWorker}]);validatePoinsettReaderEvidence(rec.poinsett,spec);rec.checks.push('same signed document SSR neutral footer and actual Texas-local hydrated year','seven visible Poinsett claim markers and three exact citations','actual root and article hydration, one main/no overflow, no page/console hydration errors','single GET-only document on both origins at 1366 and 390');}
      if(practical){assert.equal(rec.documentAttempts,1);assert.deepEqual(rec.documents,[{url:res.url(),status:200,worker:expectedWorker}]);validatePracticalEvidence(rec.practical,spec);validatePracticalEvidence(rec.practicalFinal,spec);rec.practicalLandmarkTrace=await page.evaluate(()=>window.__tdPracticalLandmarkTrace?.());validatePracticalTrace(rec.practicalLandmarkTrace);rec.checks.push('exact rendered eligibility and pending dates, official and internal source links, hydrated reader, single GET-only document','no post-ready landmark loss and both full evidence snapshots passed');}
      if(article){assert.equal(rec.documentAttempts,1);assert.deepEqual(rec.documents,[{url:res.url(),status:200,worker:expectedWorker}]);assert.equal(rec.pageErrors.length,0);rec.checks.push('single exact Worker document','exact title/social metadata and original source dates/links where pinned','one main/no overflow');}
      rec.pass=true;
    }catch(e){rec.pass=false;report.failures.push({...spec,error:String(e).slice(0,400)});
      if(page&&practical)try{rec.practicalLandmarkTrace=await page.evaluate(()=>window.__tdPracticalLandmarkTrace?.());}catch(traceError){rec.practicalTraceError=String(traceError).slice(0,250);}
      if(page&&spec.path==='/article/battleship-texas-bb-35-history-restoration')try{rec.hydrationTrace=await page.evaluate(()=>window.__tdBattleshipHydrationTrace??null);}catch(traceError){rec.hydrationTraceError=String(traceError).slice(0,250);}
    }
    finally{report.cases.push(rec);await context.close();}
  }
}finally{await browser.close();writeFileSync(out+'/report.json',JSON.stringify(report,null,2));}
assert.equal(report.cases.length,specs.length);assert.equal(new Set(report.cases.map(c=>c.path+'|'+c.origin+'|'+c.width)).size,specs.length);assert.ok(report.cases.every(c=>c.pass&&c.screenshot));assert.equal(report.failures.length,0);
