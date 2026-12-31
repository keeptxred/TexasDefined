import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
const require = createRequire(import.meta.url);
const { chromium } = require('/tmp/texasdefined-van-authority-qa/node_modules/playwright-core');
const axe = require('/tmp/texasdefined-van-authority-qa/node_modules/axe-core');
const origin = (process.env.PRODUCTION_ORIGIN || 'https://texasdefined.com').replace(/\/$/, '');
const routes = ['/city/van','/destination/van-area-oil-and-historical-museum','/county/van-zandt'];
const expected = ['Van, Texas','Van Area Oil and Historical Museum','Van Zandt County'];
const required = ['Van, Texas: common visitor questions','warehouse','Van Zandt County at a glance'];
const output = '.artifacts/van-browser';

const summarizeNavigation = nav => {
  if (!nav) return null;
  const duration = (start,end)=>Number.isFinite(start)&&Number.isFinite(end)&&end>=start ? Math.round((end-start)*10)/10 : null;
  return {
    navigationToFirstByteMs:duration(nav.startTime,nav.responseStart),
    dnsMs:duration(nav.domainLookupStart,nav.domainLookupEnd),
    connectMs:duration(nav.connectStart,nav.connectEnd),
    tlsMs:nav.secureConnectionStart>0?duration(nav.secureConnectionStart,nav.connectEnd):null,
    requestToFirstByteMs:nav.requestStart>0?duration(nav.requestStart,nav.responseStart):null,
    responseTransferMs:duration(nav.responseStart,nav.responseEnd),
    domContentLoadedMs:duration(nav.startTime,nav.domContentLoadedEventEnd),
    transferSize:Number.isFinite(nav.transferSize)&&nav.transferSize>=0?nav.transferSize:null,
    encodedBodySize:Number.isFinite(nav.encodedBodySize)&&nav.encodedBodySize>=0?nav.encodedBodySize:null,
    nextHopProtocol:typeof nav.nextHopProtocol==='string'?nav.nextHopProtocol:null,
    serverTiming:Array.from(nav.serverTiming??[]).map(({name,duration})=>({name,duration:Number.isFinite(duration)?duration:null})),
  };
};
assert.deepEqual(summarizeNavigation(null),null);
assert.equal(summarizeNavigation({startTime:0,requestStart:120,responseStart:950}).requestToFirstByteMs,830);
assert.equal(summarizeNavigation({startTime:0,requestStart:0,responseStart:950}).requestToFirstByteMs,null);
assert.equal(summarizeNavigation({domainLookupStart:90,domainLookupEnd:20}).dnsMs,null);
assert.deepEqual(summarizeNavigation({serverTiming:[{name:'cf',duration:8,description:'excluded'}]}).serverTiming,[{name:'cf',duration:8}]);

await mkdir(output,{recursive:true});
const report = [];
const browser = await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox']});
try {
  for (const [index,path] of routes.entries()) for(const width of [320,390,1440]) {
    const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1,isMobile:width<768,hasTouch:width<768});
    const record={path,width,errors:[]};
    const file=output+'/'+path.split('/').at(-1)+'-'+width;
    try {
      const response=await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(response.status(),200);
      await page.locator('h1').waitFor();
      await page.waitForFunction(text=>document.body.innerText.toLowerCase().includes(text.toLowerCase()),required[index],{timeout:30000});
      await page.waitForTimeout(2000);
      assert.equal(await page.locator('h1').count(),1);
      assert.equal((await page.locator('h1').textContent()).trim(),expected[index]);
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),origin+path);
      const rendered=await page.evaluate(()=>({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,robots:document.querySelector('meta[name="robots"]')?.content||'',disclosed:!!document.querySelector('a[rel*="sponsored"]'),links:[...document.querySelectorAll('main a[href]')].map(x=>x.getAttribute('href')),stay:[...document.querySelectorAll('[data-stay-nearby-slot]')].length,sections:[...document.querySelectorAll('.td-stay-nearby')].length}));
      record.rendered=rendered;
      record.seo=await page.evaluate(()=>({title:document.title,description:document.querySelector('meta[name="description"]')?.content||'',canonical:document.querySelector('link[rel="canonical"]')?.href||'',robots:document.querySelector('meta[name="robots"]')?.content||'',ogTitle:document.querySelector('meta[property="og:title"]')?.content||'',ogDescription:document.querySelector('meta[property="og:description"]')?.content||'',jsonLd:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent)),navigationTTFB:performance.getEntriesByType('navigation')[0]?.responseStart??null}));
      const nav=await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];if(!n)return null;return {...n.toJSON(),serverTiming:Array.from(n.serverTiming??[]).map(({name,duration})=>({name,duration}))};});
      record.navigation=summarizeNavigation(nav);
      const headerNames=['cf-cache-status','age','content-length','content-encoding'];
      record.responseHeaders=Object.fromEntries(await Promise.all(headerNames.map(async name=>[name,await response.headerValue(name)])));
      // One existing navigation only. Browser timings cannot isolate Worker, upstream or origin latency without matching Server-Timing evidence.
      assert.ok(record.seo.title.trim()&&record.seo.description.trim(),'missing title/description');
      assert.equal(record.seo.canonical,origin+path);
      assert.ok(record.seo.jsonLd.length>0,'no structured data');
      assert.ok(!rendered.robots.includes('noindex'));
      assert.ok(rendered.scrollWidth<=rendered.width+2,'horizontal page overflow');
      for(const target of routes.filter(x=>x!==path))assert.ok(rendered.links.includes(target),'missing direct reciprocal link '+target);
      assert.ok(rendered.sections<=1,'duplicate stay-nearby surfaces');
      if(index!==2)assert.equal(rendered.stay,1,'single contextual affiliate slot');
      if(index===1){
        const mainText=(await page.locator('main').innerText()).replace(/\s+/g,' ');
        for(const anchor of ["Visitor information update:","On December 31, 2026, the City Secretary confirmed the museum’s public hours","Monday and Wednesday 1–4 p.m.; Saturday 10 a.m.–2 p.m.","190 Redwood Street, Van, TX 75790","The reply did not confirm holiday hours, admission, parking, accessibility or the current entrance.","shuggins@vantx.gov","903-963-7216","903-216-1765"])assert.ok(mainText.includes(anchor),'Museum confirmed visitor information missing '+anchor);
        assert.ok(rendered.links.includes('https://vantexas.org/2251/City-Secretarys-Office'),'official City Secretary contact link absent');
        assert.equal(await page.getByRole('heading',{name:'Common visitor questions',exact:true}).count(),0,'museum dossier owns visitor questions');
        const archival=page.getByRole('img',{name:/Historic oil-field scene near Turner/});
        assert.equal(await archival.getAttribute('src'),'/images/van-zandt-turner-oilfield-context.webp');
        await page.waitForFunction(()=>[...document.images].some(i=>i.alt.includes('Historic oil-field scene near Turner')&&i.complete&&i.naturalWidth===1000),undefined,{timeout:15000});
        const illustration=page.locator('[data-van-museum-editorial-illustration="true"]');
        assert.equal(await illustration.count(),1);
        assert.match(await illustration.textContent(),/AI-generated illustration — not an actual museum photograph/);
        const image=illustration.getByRole('img',{name:/AI-generated illustration of a weathered sheet-metal/});
        assert.equal(await image.getAttribute('src'),'/images/van-area-oil-museum-editorial-illustration.webp');
        await image.scrollIntoViewIfNeeded();
        await page.waitForFunction(()=>[...document.images].some(i=>i.alt.startsWith('AI-generated illustration of a weathered sheet-metal')&&i.complete&&i.naturalWidth===1200&&i.naturalHeight===800),undefined,{timeout:15000});
        assert.equal(await illustration.locator('a[href="https://www.vantx.gov/2314/Van-Area-Oil-and-Historical-Museum"]').count(),1);
        assert.equal(await illustration.locator('a[href="https://aoghs.org/texas-petroleum-museums/"]').count(),1);
        assert.equal(await page.locator('script[type="application/ld+json"]').evaluateAll(nodes=>nodes.some(n=>n.textContent.includes('/images/van-area-oil-museum-editorial-illustration.webp'))),false);

      }
      if(index===2){
        const photo=page.getByRole('img',{name:'Van Zandt County Courthouse in Canton, Texas'});
        assert.equal(await photo.getAttribute('src'),'/images/van-zandt-county-courthouse-2010.webp');
        await photo.scrollIntoViewIfNeeded();
        await page.waitForFunction(()=>[...document.images].some(i=>i.alt==='Van Zandt County Courthouse in Canton, Texas'&&i.complete&&i.naturalWidth===1280),undefined,{timeout:15000});
        const figure=photo.locator('..');
        assert.equal(await figure.locator('a[href="https://commons.wikimedia.org/wiki/File:Vanzandt_courthouse_2010.jpg"]').count(),1);
        assert.equal(await figure.locator('a[href="https://creativecommons.org/licenses/by/4.0/"]').count(),1);
      }
      if(index===0){
        assert.equal(await page.getByRole('heading',{name:'Where is Van?',exact:true}).count(),0,'city answer section owns location questions');
        const photo=page.getByRole('img',{name:/Panoramic photograph of downtown Van/});
        assert.ok((await photo.getAttribute('src')).startsWith('/media/remote?url='),'city photo uses first-party delivery');
        await photo.scrollIntoViewIfNeeded();
        await page.waitForFunction(()=>[...document.querySelectorAll('img')].some(i=>i.alt.includes('Panoramic photograph of downtown Van')&&i.complete&&i.naturalWidth>0),undefined,{timeout:15000});
      }
      await page.keyboard.press('Tab');
      record.keyboard=await page.evaluate(()=>({tag:document.activeElement?.tagName,visible:!!document.activeElement?.getClientRects().length}));
      assert.ok(record.keyboard.visible,'first keyboard focus not visible');
      await page.addScriptTag({content:axe.source});
      record.accessibility=await page.evaluate(async()=>{const result=await window.axe.run(document.querySelector('main')||document.body,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));});
      assert.ok(!record.accessibility.some(x=>['critical','serious'].includes(x.impact)),'serious or critical accessibility violation');
    } catch(e){record.errors.push(e.message);}
    try{await page.screenshot({path:file+'.png',fullPage:true,timeout:20000});}catch(e){record.errors.push('screenshot: '+e.message);}
    report.push(record);await page.close();
  }
}finally{await browser.close();await writeFile(output+'/report.json',JSON.stringify(report,null,2));}
for(const row of report)console.log(row.path,row.width,row.errors.length?row.errors:'PASS');
assert.ok(report.every(r=>r.errors.length===0),'Van browser acceptance failed; inspect report and screenshots');
