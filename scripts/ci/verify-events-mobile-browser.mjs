/** Scoped post-deploy event-page browser acceptance; no outbound ticket clicks. */
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { expectedPalestineSeason, assertPalestineBrowserSeason } from './event-polar-express-browser-contract.mjs';
import { createRequire } from 'node:module';
import { EVENT_NAV_ATTEMPTS, shouldRetryEventNavigationStatus } from './event-navigation-retry.mjs';
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_CORE_PATH || '/tmp/texasdefined-wp-qa/node_modules/playwright-core',
);
const origin = (process.env.PRODUCTION_ORIGIN || 'https://texasdefined.com').replace(/\/$/, '');
const root = 'artifacts/events-mobile-browser';
await mkdir(root, { recursive:true });
const recoveredServerResponses = [];
const palestineManifest = JSON.parse(await readFile(new URL('../../src/data/generated/palestine-polar-express-season.json',import.meta.url),'utf8'));
const pages = [
  { key:'statewide', route:'/events', title:'Texas' },
  { key:'christmas', route:'/events/christmas-events', title:'Christmas' },
  { key:'palestine', route:'/event/polar-express-palestine', title:'POLAR EXPRESS' },
  // Exact festival parent pages whose general badges, free-entry policy or
  // organizer homepage must NOT masquerade as event admission checkout.
  { key:'austin-film-festival', route:'/event/austin-film-festival', sourceHostname:'austinfilmfestival.com' },
  { key:'sxsw', route:'/event/sxsw', sourceHostname:'sxsw.com' },
  { key:'austin-powwow', route:'/event/austin-powwow', sourceHostname:'austinpowwow.net' },
  { key:'houston-art-car-parade', route:'/event/houston-art-car-parade', sourceHostname:'thehoustonartcarparade.com' },
  { key:'main-st-fort-worth-arts-festival', route:'/event/main-st-fort-worth-arts-festival', sourceHostname:'mainstreetartsfest.org' },
  { key:'east-texas-yamboree', route:'/event/east-texas-yamboree', title:'East Texas Yamboree', sourceHostname:'yamboree.com' },
];
const viewports = [
  { key:'desktop', width:1440, height:900, mobile:false },
  { key:'mobile', width:390, height:844, mobile:true },
  { key:'yamboree-narrow', width:320, height:760, mobile:true, exactTarget:'east-texas-yamboree' },
];
function assertYamboreeEvidence(d, expectedWorker, viewportWidth, origin) {
  assert.ok(expectedWorker, 'Yamboree exact deployed Worker pin required');
  assert.equal(d.worker,expectedWorker,'Yamboree Worker mismatch');
  assert.equal(d.width,viewportWidth,'Yamboree viewport mismatch');
  assert.ok(d.overflow<=0,'Yamboree horizontal overflow');
  assert.equal(d.h1Count,1,'Yamboree H1 count');
  assert.equal(d.canonical,origin+'/event/east-texas-yamboree','Yamboree canonical');
  assert.ok(d.robots.split(',').map(x=>x.trim()).includes('index')&&!/noindex/i.test(d.robots),'Yamboree governed image eligibility changed');
  assert.equal(d.images.length,1,'Yamboree exact archival venue image missing or duplicated');
  const im=d.images[0];
  assert.equal(im.src,'https://commons.wikimedia.org/wiki/Special:Redirect/file/Gilmer_September_2018_05_%28Upshur_County_Courthouse%29.jpg?width=1600');
  assert.ok(im.complete&&im.width>0&&im.height>0&&im.visible&&im.inBounds,'Yamboree image not decoded or visible');
  assert.match(im.alt,/September 2018 architectural photograph, not a Yamboree event photo/);
  assert.ok(d.credit.visible&&d.credit.inBounds&&d.credit.fontSize>=12,'Yamboree readable visible credit');
  assert.match(d.credit.text,/Michael Barera, September 1, 2018; Wikimedia Commons, CC BY-SA 4.0/);
  assert.match(d.credit.text,/not a photograph of the Yamboree, its participants or current courthouse conditions/);
  assert.match(d.credit.text,/resize and responsive crop/);
  assert.ok(d.credit.links.includes('https://creativecommons.org/licenses/by-sa/4.0/'));
  assert.ok(d.credit.links.includes('https://commons.wikimedia.org/wiki/File:Gilmer_September_2018_05_(Upshur_County_Courthouse).jpg'));
  assert.ok(d.links.includes('https://www.yamboree.com/events-attractions/school-parade/'));
  assert.ok(d.links.includes(origin+'/county/upshur'));
  assert.ok(d.schema.includes('WebPage')&&d.schema.includes('BreadcrumbList')&&!d.schema.some(x=>/Event$/.test(x)),'Yamboree ended occurrence must not emit Event schema');
  assert.equal(d.anyOffers,false,'Yamboree unverified offer');
  assert.match(d.readerText,/Latest confirmed occurrence has ended/);
  assert.match(d.readerText,/check back in 2027 for details about the 90th Yamboree/);
}
const browser = await chromium.launch({
  headless:true,
  executablePath:process.env.CHROME_BIN || '/usr/bin/google-chrome',
  args:['--no-sandbox','--disable-dev-shm-usage'],
});
try {
  for(const viewport of viewports){
    const context=await browser.newContext({
      viewport:{width:viewport.width,height:viewport.height},
      isMobile:viewport.mobile,hasTouch:viewport.mobile,deviceScaleFactor:1,
    });
    await context.route(/(?:google-analytics|googletagmanager|connect\.facebook\.net|facebook\.com\/tr|\/api\/analytics|\/api\/track)/i, request=>request.abort());
    try {
      for(const target of pages){
        if(viewport.exactTarget && target.key!==viewport.exactTarget)continue;
        const page=await context.newPage();
        const runtimeErrors=[];
        page.on('pageerror',error=>runtimeErrors.push(error.message));
        try {
          const url=origin+target.route+'?event_visual_verifier='+encodeURIComponent((process.env.GITHUB_SHA||'manual').slice(0,12));
          // Retry bounded transport failures and observed intermittent HTTP 5xx;
          // permanent errors, redirects, failed content, canonical, ticket and
          // mobile assertions still fail on the exact original page.
          let response;
          for (let attempt=1; attempt<=EVENT_NAV_ATTEMPTS; attempt++) {
            try {
              response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
              if (shouldRetryEventNavigationStatus(response?.status(),attempt)) {
                const observation = {page:target.key,viewport:viewport.key,attempt,
                  status:response.status(),cfRay:response.headers()['cf-ray']||null};
                recoveredServerResponses.push(observation);
                console.warn('EVENT_TRANSIENT_SSR_5XX '+JSON.stringify(observation));
                await page.goto('about:blank',{waitUntil:'load',timeout:10000});
                await new Promise(resolve=>setTimeout(resolve,attempt*1000));
                continue;
              }
              break;
            } catch (error) {
              if (attempt===EVENT_NAV_ATTEMPTS || error?.name!=='TimeoutError') throw error;
              console.warn('EVENT_NAVIGATION_TIMEOUT '+JSON.stringify({page:target.key,viewport:viewport.key,attempt}));
              await page.goto('about:blank',{waitUntil:'load',timeout:10000});
              await new Promise(resolve=>setTimeout(resolve,attempt*1000));
            }
          }
          if (response?.status() !== 200) {
            // Keep non-200 responses fail-closed, but retain actionable server evidence.
            // The former bare assertion lost the response headers/body that can
            // distinguish a transient edge 500 from a repeatable route exception.
            const failure = {
              page:target.key, viewport:viewport.key, route:target.route,
              status:response?.status() ?? null,
              finalUrl:page.url(),
              cfRay:response?.headers()['cf-ray'] ?? null,
              cacheStatus:response?.headers()['cf-cache-status'] ?? null,
              contentType:response?.headers()['content-type'] ?? null,
              bodyExcerpt:(await response?.text().catch(()=>'unavailable') ?? '').slice(0,600),
            };
            await writeFile(`${root}/failure-${target.key}-${viewport.key}.json`,JSON.stringify(failure,null,2));
            console.error('EVENT_HTTP_FAILURE '+JSON.stringify(failure));
          }
          assert.equal(response?.status(),200,target.key+' '+viewport.key+' HTTP');
          await page.locator('h1').first().waitFor({state:'visible',timeout:12000});
          if(target.key==='statewide') {
            await page.waitForFunction(()=>document.documentElement.dataset.tdEventsLandingHydrated==='1',{},{timeout:15000});
            // Wait for the eligible lodging integration, not merely server-rendered content.
            await page.locator('[data-stay-nearby-slot] #expedia-travel-surface').waitFor({timeout:15000});
            await page.locator('[data-stay-nearby-slot] #td-stay-affiliate-options').waitFor({timeout:15000});
            assert.deepEqual(runtimeErrors.filter(message=>/Minified React error #418|hydration failed|hydration mismatch/i.test(message)),[],'Calendar hydration failed');
          }
          const d=await page.evaluate((sourceHostname)=>{
            const h1=document.querySelector('h1')?.textContent?.trim() || '';
            const links=[...document.querySelectorAll('a[href]')];
            const ticket=links.filter(a=>/Tickets|admission/i.test(a.textContent||'') && /https:\/\//.test(a.href));
            const impact=links.filter(a=>{try{return new URL(a.href).hostname==='ticketmaster.evyy.net'}catch{return false}});
            const eventId=impact.map(a=>({href:a.href,eventId:a.dataset.affiliateEventId||'',partner:a.dataset.commercialPartner||'',rel:a.rel}));
            return {
              h1,canonical:document.querySelector('link[rel="canonical"]')?.href||'',
              overflow:document.documentElement.scrollWidth-innerWidth,
              mobileViewport:window.innerWidth,viewportHeight:window.innerHeight,
              hasDebug:!!document.querySelector('[data-major-event-snapshot="true"]'),
              officialRailroad:!!document.querySelector('[data-event-official-ticket-cta="true"]'),
              railroadSource:links.some(a=>a.href==='https://texasstaterailroad.net/the-polar-express/'),
              bookingSource:links.some(a=>a.matches('[data-event-official-ticket-cta="true"]')&&a.href==='https://texasstaterailroad.net/the-polar-express/'),
              pendingPanel:!!document.querySelector('section[data-polar-express-season-pending="true"]'),
              pendingNotice:!!document.querySelector('div[data-polar-express-season-pending="true"]') && document.body.innerText.includes('The prior 2026 season has ended.'),
              pendingSource:links.some(a=>a.closest('section[data-polar-express-season-pending="true"]') && a.href==='https://texasstaterailroad.net/the-polar-express/' && /schedule announcements/i.test(a.textContent||'')),
              schedule2026:!!document.querySelector('[data-polar-express-2026-schedule="true"]'),
              schedule2027:!!document.querySelector('[data-polar-express-season-verified="2027"]'),
              essential:!!document.querySelector('[data-polar-express-editorial-essentials="true"]'),
              ticketLinks:ticket.length,impact:eventId,
              calendarTicketLinks:document.querySelectorAll('#calendar-results .ev-ticket a[href]').length,
              discoveryTicketLinks:document.querySelectorAll('[data-calendar-ticket-discovery="true"] .ev-ticket a[href]').length,
              discoverySection:!!document.querySelector('[data-calendar-ticket-discovery="true"]'),
              ticketFilter:!!document.querySelector('select[name="category"] option[value="tickets"]'),
              // Parent festival guides retain organizer links but must not
              // sell generalized credentials/free entry as exact admission.
              festivalSourcePresent:!sourceHostname || links.some(a=>{
                try{return new URL(a.href).hostname.replace(/^www\./,'')===sourceHostname}catch{return false}
              }),
              festivalOfferHeading:[...document.querySelectorAll('h3')].some(h=>
                /^(?:Tickets and admission|Verified admission options)$/i.test(h.textContent?.trim()||'')),
              festivalEventSchemaOffer:sourceHostname ? [...document.querySelectorAll('script[type="application/ld+json"]')].some(el=>{
                let root;
                try{root=JSON.parse(el.textContent||'null')}catch{return false}
                const stack=[root];
                while(stack.length){
                  const record=stack.pop();
                  if(!record || typeof record!=='object')continue;
                  if(Array.isArray(record)){stack.push(...record);continue}
                  const kinds=Array.isArray(record['@type'])?record['@type']:[record['@type']];
                  if(kinds.some(kind=>typeof kind==='string' && /Event$/.test(kind)) && record.offers)return true;
                  if(record['@graph'])stack.push(record['@graph']);
                }
                return false;
              }):false,
            };
          },target.sourceHostname||'');
          assert.ok(d.h1,target.key+' '+viewport.key+' H1 missing');
          if(target.title)assert.ok(d.h1.toLowerCase().includes(target.title.toLowerCase()),target.key+' '+viewport.key+' title: '+d.h1);
          assert.equal(d.canonical,origin+target.route,target.key+' '+viewport.key+' canonical');
          assert.ok(d.overflow<=8,target.key+' '+viewport.key+' horizontal overflow: '+d.overflow);
          if(target.key==='palestine'){
            assertPalestineBrowserSeason(d,expectedPalestineSeason(palestineManifest));
          }
          if(target.key==='statewide') {
            assert.ok(d.ticketLinks>0,'Statewide calendar missing all ticket CTAs');
            assert.ok(d.ticketFilter,'Statewide calendar missing ticket filter');
            assert.equal(await page.locator('.ev-ticket-discovery-list h3,.ev-results-list h3').filter({hasText:/^add[\\s-]?on\\b|\\b(?:m\\s*&\\s*g|meet\\s*(?:&|and)\\s*greet)\\s+only\\b/i}).count(),0,'Explicit add-on-only inventory leaked into calendar');
            assert.ok(d.calendarTicketLinks + d.discoveryTicketLinks > 0,'No actual calendar ticket actions in results or discovery');
            assert.ok(d.discoveryTicketLinks<=6,'Supplemental calendar ticket payload exceeds six');
            if(d.discoverySection) {
              assert.equal(d.calendarTicketLinks,0,'Discovery must not duplicate a calendar with visible ticket actions');
              assert.ok(d.discoveryTicketLinks>0,'Empty ticket discovery section');
            }
          }
          if(target.sourceHostname){
            assert.ok(d.festivalSourcePresent,target.key+' '+viewport.key+' organizer source missing');
            assert.equal(d.festivalOfferHeading,false,target.key+' '+viewport.key+' generalized admission offers still visible');
            assert.equal(d.festivalEventSchemaOffer,false,target.key+' '+viewport.key+' unqualified Event structured-data Offers remain');
          }
          for(const item of d.impact){
            const u=new URL(item.href);
            assert.equal(u.searchParams.size,4,'Only approved Impact tracking fields');
            for(const [key,value] of [
              ['subId1','texasdefined'],['partnerpropertyid','8837726'],['MediaPartnerPropertyId','8837726']
            ])assert.equal(u.searchParams.get(key),value,'Impact '+key);
            assert.match(u.pathname,/^\/c\/7758914\/264167\/4272\/?$/,'Impact publisher and campaign');
            assert.ok(item.eventId,'Affiliate source event ID missing');
            assert.ok(item.partner,'Commercial partner missing');
            assert.ok(item.rel.includes('sponsored'),'Commercial CTA missing sponsored rel');
          }
          if(target.key==='east-texas-yamboree'){
            const figure=page.locator('figure').filter({hasText:'Michael Barera, September 1, 2018'});
            await figure.scrollIntoViewIfNeeded({timeout:15000});
            await page.waitForFunction(()=>[...document.images].some(i=>i.alt.includes('September 2018 architectural photograph')&&i.complete&&i.naturalWidth>0),{},{timeout:15000});
            const y=await page.evaluate(()=>{
              const images=[...document.images].filter(i=>i.alt.includes('September 2018 architectural photograph'));
              const credit=images[0]?.closest('figure')?.querySelector('figcaption');
              const visible=e=>!!e&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none';
              const inBounds=e=>!!e&&e.getBoundingClientRect().left>=-1&&e.getBoundingClientRect().right<=innerWidth+1;
              const schema=[],stack=[...document.querySelectorAll('script[type="application/ld+json"]')].map(e=>JSON.parse(e.textContent));
              let anyOffers=false;
              while(stack.length){const v=stack.pop();if(!v||typeof v!=='object')continue;if(Array.isArray(v)){stack.push(...v);continue;}schema.push(...[v['@type']].flat().filter(x=>typeof x==='string'));if(v.offers)anyOffers=true;if(v['@graph'])stack.push(v['@graph']);}
              return {width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,h1Count:document.querySelectorAll('h1').length,canonical:document.querySelector('link[rel="canonical"]')?.href,robots:document.querySelector('meta[name="robots"]')?.content||'',images:images.map(i=>({src:i.currentSrc,alt:i.alt,complete:i.complete,width:i.naturalWidth,height:i.naturalHeight,visible:visible(i),inBounds:inBounds(i)})),credit:{visible:visible(credit),inBounds:inBounds(credit),fontSize:credit?parseFloat(getComputedStyle(credit).fontSize):0,text:credit?.innerText||'',links:[...(credit?.querySelectorAll('a[href]')||[])].map(x=>x.href)},links:[...document.querySelectorAll('a[href]')].map(x=>x.href),schema,anyOffers,readerText:document.body.innerText};
            });
            y.worker=response.headers()['x-texasdefined-worker-version'];
            assertYamboreeEvidence(y,process.env.EXPECTED_EVENT_WORKER_VERSION,viewport.width,origin);
            assert.deepEqual(runtimeErrors,[],'Yamboree browser runtime errors');
            const {readerText,links,...receipt}=y;
            await writeFile(`${root}/yamboree-${viewport.key}.json`,JSON.stringify({...receipt,officialParade:true,countyOutbound:true,endedOccurrence:true,nextOccurrencePending:true},null,2)+'\n');
          }
          await page.screenshot({path:`${root}/${target.key}-${viewport.key}.png`,...(target.key==='east-texas-yamboree'?{fullPage:true}:{})});
          console.log('EVENT_MOBILE_ACCEPTANCE '+JSON.stringify({page:target.key,viewport:viewport.key,...d,impact:d.impact.length}));
        }finally{await page.close()}
      }
    }finally{await context.close()}
  }
}finally{await browser.close()}
await writeFile(root+'/recovered-transient-5xx.json',JSON.stringify({
  observed:recoveredServerResponses.length,attempts:recoveredServerResponses,
},null,2)+'\n');
console.log('PASS: three event hubs plus six reviewed festival guides validated at 1440px and 390px, plus Yamboree at 320px; no ticket purchases or unsupported inventory claims.');
