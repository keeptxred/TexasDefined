// Bounded post-release Chrome acceptance for the three Alvin/Brazoria guides.
// Lab timings are observations, not field Core Web Vitals or Google indexing proof.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const { chromium } = createRequire(import.meta.url)('/tmp/td-alvin-browser/node_modules/playwright-core');
const origin = (process.env.PRODUCTION_ORIGIN || 'https://texasdefined.com').replace(/\/$/, '');
const output = 'artifacts/alvin-brazoria-browser';
const targets = [
  { path: '/city/alvin', schema: 'City', markers: ['30,115', 'July 1, 2025', 'Maury Maverick Bridge'], links: ['/county/brazoria','/destination/alvin-historical-museum'] },
  { path: '/county/brazoria', schema: 'AdministrativeArea', markers: ['419,080','Official appraisal district contact details','Official tax office contact details','Marcel Pierel III','Kristin R. Bulanek'], links: ['/city/alvin','/destination/alvin-historical-museum'] },
  { path: '/destination/alvin-historical-museum', schema: 'Museum', markers: ['$5','12 and under','Emigrants at Nightfall'], links: ['/city/alvin','/county/brazoria','https://bcsummerpassport.org/sites/'] }
];
const imageIds = ['25635261034','26147334682','5822129305'];
const rankSnapshot = JSON.parse(await readFile('src/data/county-statewide-context.brazoria.json', 'utf8'));
const historicSnapshot = JSON.parse(await readFile('src/data/county-historic-sites.brazoria.json', 'utf8'));
assert.deepEqual(historicSnapshot.sites.map(site => site.slug).sort(), ['alvin-historical-museum','levi-jordan-plantation','stephen-f-austin-memorial','varner-hogg-plantation']);
const museumHero = JSON.parse(await readFile('src/data/alvin-museum-hero-local.json', 'utf8'));
assert.deepEqual(museumHero.derivatives.map(asset => asset.width), [640,960,1280]);
for (const asset of museumHero.derivatives) {
  const bytes = await readFile('public' + asset.path);
  assert.equal(bytes.length, asset.bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256);
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
}
const reports = [];
let workerVersion;
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_BIN });
try {
  for (const target of targets) {
    for (const mode of [
      { label: 'ssr', viewport: {width: 1280,height: 900}, javaScriptEnabled: false },
      { label: 'desktop', viewport: {width: 1440,height: 900}, javaScriptEnabled: true },
      { label: 'mobile', viewport: {width: 390,height: 844}, javaScriptEnabled: true, isMobile: true, hasTouch: true }
    ]) {
      const report = { path: target.path, mode: mode.label, errors: [] };
      reports.push(report);
      const context = await browser.newContext({ viewport: mode.viewport, javaScriptEnabled: mode.javaScriptEnabled, isMobile: !!mode.isMobile, hasTouch: !!mode.hasTouch });
      const page = await context.newPage();
      const errors = [];
      const network = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (response.url().startsWith(origin + '/') && response.status() >= 400) network.push({ url: response.url(), status: response.status() }); });
      if (mode.javaScriptEnabled) await page.addInitScript(() => {
        window.__tdLabLcp = null;
        window.__tdHeadingContinuity = { firstSeen: null, longestGapMs: 0, gaps: 0 };
        let gapStart = null;
        const sampleHeading = () => {
          const heading = document.querySelector('main h1');
          const visible = !!heading && heading.getClientRects().length > 0 && getComputedStyle(heading).visibility !== 'hidden';
          const now = performance.now();
          const record = window.__tdHeadingContinuity;
          if (visible) {
            record.firstSeen ??= now;
            if (gapStart !== null) { record.longestGapMs = Math.max(record.longestGapMs, now - gapStart); record.gaps++; gapStart = null; }
          } else if (record.firstSeen !== null) {
            gapStart ??= now;
            record.longestGapMs = Math.max(record.longestGapMs, now - gapStart);
          }
          requestAnimationFrame(sampleHeading);
        };
        requestAnimationFrame(sampleHeading);
        try { new PerformanceObserver(list => { for (const e of list.getEntries()) {
          window.__tdLabLcp = e.startTime;
          window.__tdLabLcpDetail = { startTime:e.startTime, renderTime:e.renderTime, loadTime:e.loadTime, url:e.url, size:e.size, tag:e.element?.tagName, id:e.element?.id, alt:e.element?.getAttribute('alt'), src:e.element?.currentSrc };
        } }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch {}
      });
      try {
        const response = await page.goto(origin + target.path, {waitUntil:'domcontentloaded', timeout:45000});
        assert.equal(response?.status(), 200, 'HTTP status');
        const version = response.headers()['x-texasdefined-worker-version'];
        assert.ok(version, 'Missing Worker identity');
        workerVersion ??= version;
        assert.equal(version, workerVersion, 'Worker changed during acceptance');
        report.workerVersion = version;
        await page.locator('h1').first().waitFor({state:'visible',timeout:30000});
        for (const marker of target.markers) await page.getByText(marker, {exact:false}).first().waitFor({state:'attached',timeout:30000});
        if (mode.javaScriptEnabled) {
          // Require the page to remain populated after route hydration/revalidation.
          await page.waitForTimeout(4000);
          await page.locator('h1').first().waitFor({state:'visible',timeout:30000});
        }
        // DCL can precede the external stylesheet, especially for a page
        // without hydration. Check the actual rendered layout after load,
        // while retaining DCL in the timing report.
        await page.waitForLoadState('load', {timeout:30000});
        report.details = await page.evaluate(() => {
          const schemas = [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(el => {
            const parsed = JSON.parse(el.textContent);
            return Array.isArray(parsed) ? parsed : parsed['@graph'] ?? [parsed];
          });
          return {
            canonical: document.querySelector('link[rel=canonical]')?.href,
            title: document.title,
            description: document.querySelector('meta[name=description]')?.content,
            robots: document.querySelector('meta[name=robots]')?.content ?? '',
            h1: [...document.querySelectorAll('h1')].map(el=>el.innerText.trim()),
            headingContinuity: window.__tdHeadingContinuity ?? null,
            countyRankSnapshot: document.querySelector('[data-county-rank-snapshot]')?.getAttribute('data-county-rank-snapshot') ?? null,
            countyRankValues: [...document.querySelectorAll('#county-statewide-context-heading + p + p + dl > div')].map(el=>[...el.querySelectorAll('dd')].map(dd=>dd.textContent.trim())),
            types: schemas.flatMap(node=>[node['@type']].flat()),
            links: [...document.querySelectorAll('a[href]')].map(el=>el.getAttribute('href')),
            bodyText: document.body.innerText,
            viewport: innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
            missingAlt: [...document.images].filter(img=>!img.hasAttribute('alt')).map(img=>img.src),
            images: [...document.images].map(img=>({ src:img.getAttribute('src'), alt:img.alt })),
            fcpMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
            observedLcpMs: window.__tdLabLcp ?? null,
            navigationMs: performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd ?? null,
            lcpElement: window.__tdLabLcpDetail ?? null,
            navigationTiming: (() => { const n = performance.getEntriesByType('navigation')[0]; return n ? {responseStart:n.responseStart,responseEnd:n.responseEnd,domInteractive:n.domInteractive,loadEventEnd:n.loadEventEnd,transferSize:n.transferSize,decodedBodySize:n.decodedBodySize,serverTiming:n.serverTiming.map(t=>({name:t.name,duration:t.duration,description:t.description}))} : null; })(),
            imagesTiming: performance.getEntriesByType('resource').filter(r => ['img','link'].includes(r.initiatorType)).map(r=>({name:r.name,startTime:r.startTime,responseStart:r.responseStart,responseEnd:r.responseEnd,duration:r.duration,transferSize:r.transferSize,decodedBodySize:r.decodedBodySize}))
          };
        });
        const d = report.details;
        assert.equal(d.canonical, origin + target.path);
        assert.ok(d.title && d.description && !/noindex/i.test(d.robots), 'SEO metadata/indexability');
        assert.equal(d.h1.length, 1);
        if (target.path === '/county/brazoria' && process.env.GITHUB_EVENT_NAME !== 'pull_request') {
          for (const site of historicSnapshot.sites) {
            assert.ok(await page.locator('[data-county-historic-sites] a[href="/destination/' + site.slug + '"]').count(), 'Historic-site discovery must remain in SSR and after hydration: ' + site.slug);
          }
          assert.equal(d.countyRankSnapshot, rankSnapshot.verifiedAt, 'County must render the reviewed Census snapshot on the server and client');
          assert.deepEqual(d.countyRankValues, ['population','landArea','density','waterShare'].map(key=>['#'+rankSnapshot.context[key].rank,'of '+rankSnapshot.context[key].comparedCount+' counties with source data']), 'All four verified ranks must be rendered');
        }
        if (mode.javaScriptEnabled && target.path === '/county/brazoria') {
          console.log('HEADING_CONTINUITY ' + mode.label + ' ' + JSON.stringify(d.headingContinuity));
          // PR runs inspect the previously deployed release, not the candidate.
          if (process.env.GITHUB_EVENT_NAME !== 'pull_request') {
            assert.ok(d.headingContinuity?.firstSeen !== null && d.headingContinuity, 'Heading was never observed');
            assert.ok(d.headingContinuity.longestGapMs <= 250, 'County heading disappeared during hydration: ' + d.headingContinuity.longestGapMs + 'ms');
          }
        }
        assert.ok(d.types.includes(target.schema), 'Expected entity schema');
        for (const marker of target.markers) assert.ok(d.bodyText.includes(marker), 'Missing visitor-visible marker ' + marker);
        for (const href of target.links) assert.ok(d.links.includes(href) || d.links.includes(origin + href), 'Missing link ' + href);
        if (target.path === '/destination/alvin-historical-museum') {
          assert.ok(await page.locator('a[data-entity-id="city:alvin"][href="/city/alvin"]').count(), 'Preserve editorial Alvin auto-links after scoped graph lookup');
          if (process.env.GITHUB_EVENT_NAME !== 'pull_request') {
            const hero = page.locator('img[src*="/alvin-museum-v1/"]').first();
            const deadline = Date.now() + 15000;
            let image;
            do {
              image = await hero.evaluate(el => ({ src:el.currentSrc, srcset:el.getAttribute('srcset'), complete:el.complete, naturalWidth:el.naturalWidth, dpr:devicePixelRatio, width:innerWidth }));
              if (image.complete && image.naturalWidth > 0) break;
              await new Promise(resolve => setTimeout(resolve,200));
            } while (Date.now() < deadline);
            assert.ok(image.complete && image.naturalWidth > 0, 'Exact responsive local museum hero must decode: ' + JSON.stringify(image));
            assert.equal(image.srcset, museumHero.derivatives.map(asset => asset.path + ' ' + asset.width + 'w').join(', '));
            const selected = museumHero.derivatives.find(asset => image.src === origin + asset.path);
            assert.ok(selected, 'Museum hero must select a verified local derivative');
            if (mode.label === 'mobile' && image.width * image.dpr <= 960) assert.equal(selected.width, image.width * image.dpr <= 640 ? 640 : 960, 'Mobile must select the smaller exact derivative');
            assert.ok(d.links.includes(museumHero.fileUrl), 'Exact original photo attribution');
            assert.ok(d.links.includes(museumHero.licenseUrl), 'Explicit CC BY 4.0 reuse license');
            assert.ok(d.bodyText.includes('Resized WebP; displayed cropped'), 'Derivative and visible crop disclosure');
            const delivered = await context.request.get(image.src);
            assert.equal(delivered.status(), 200);
            assert.match(delivered.headers()['content-type'] ?? '', /^image\/webp/i);
            assert.equal(createHash('sha256').update(await delivered.body()).digest('hex'), selected.sha256, 'Production must serve the exact reviewed derivative bytes');
            report.responsiveMuseumHero = image;
          }
        }
        if (target.path === '/county/brazoria' && process.env.GITHUB_EVENT_NAME !== 'pull_request') {
          const photo = page.locator('img[src*="Courthouse-06-14-2019-001-1920px.jpg"]').first();
          const figure = photo.locator('..');
          assert.equal(await photo.getAttribute('loading'), 'lazy', 'Below-fold courthouse photo must not eagerly compete with the first viewport');
          assert.ok((await photo.getAttribute('srcset'))?.includes('960w') && (await photo.getAttribute('srcset'))?.includes('1280w'), 'Responsive courthouse variants');
          assert.ok(await figure.locator('figcaption a[href="https://commons.wikimedia.org/wiki/File:Courthouse-06-14-2019-001-1920px.jpg"]').count(), 'Exact original photo attribution');
          assert.ok(await figure.locator('figcaption a[href="https://creativecommons.org/licenses/by-sa/4.0/"]').count(), 'Explicit reuse license');
          assert.ok((await figure.locator('figcaption').innerText()).includes('Displayed cropped'), 'Disclose crop');
          await photo.scrollIntoViewIfNeeded({timeout:15000});
          const deadline = Date.now() + 20000;
          let state;
          do {
            state = await photo.evaluate(el => ({src:el.currentSrc, complete:el.complete, width:el.naturalWidth, alt:el.alt}));
            if (state.complete && state.width > 0) break;
            await new Promise(resolve => setTimeout(resolve,250));
          } while (Date.now() < deadline);
          assert.ok(state.complete && state.width > 0 && state.alt.includes('Courthouse'), 'Exact courthouse photo must decode with descriptive alt');
          const upstream = new URL(state.src).searchParams.get('url');
          assert.ok(upstream && new URL(upstream).pathname.endsWith('/Courthouse-06-14-2019-001-1920px.jpg'), 'Exact licensed photograph, delivered first-party');
          report.courthousePhoto = state;
        }
        for (const id of imageIds) {
          const matching = page.locator('img[src*="' + id + '"]').first();
          assert.ok(await matching.count(), 'Missing archive photo ' + id);
          await matching.scrollIntoViewIfNeeded({timeout:15000});
          // Native image requests can take longer than one second even when
          // page JavaScript is disabled. Playwright can still inspect DOM state.
          // Require actual decoded image pixels and meaningful alt in every mode.
          assert.ok((await matching.getAttribute('alt'))?.trim(), 'Missing archive photo alt ' + id);
          // Poll from the Node runner, not page.waitForFunction: its injected
          // animation-frame polling does not resolve with JavaScript disabled,
          // even when the image has completed (confirmed in run 46010599010).
          const deadline = Date.now() + 20000;
          let state;
          do {
            state = await matching.evaluate(el => ({src:el.currentSrc, complete:el.complete, width:el.naturalWidth, loading:el.loading}));
            if (state.complete && state.width > 0) break;
            await new Promise(resolve => setTimeout(resolve, 250));
          } while (Date.now() < deadline);
          assert.ok(state.complete && state.width > 0, 'Archive photo failed to load ' + id + ': ' + JSON.stringify(state));
          assert.ok(await matching.evaluate(el=>el.complete && el.naturalWidth > 0 && !!el.alt), 'Broken archive photo or missing alt ' + id);
        }
        assert.ok(d.bodyText.includes('DeGolyer Library') && d.bodyText.includes('No known copyright restrictions'), 'Archive provenance');
        if (target.path === '/county/brazoria' && mode.javaScriptEnabled) {
          const region = page.getByRole('region', { name: 'County property tax rates table', exact: true });
          await region.waitFor({state:'visible',timeout:25000});
          const rows = region.locator('tbody tr');
          const count = await rows.count();
          assert.ok(count > 0, 'Hydrated county rate table has no rows');
          const headers = await region.locator('thead th').allTextContents();
          assert.equal(headers.length, 5, 'Tax table column headers');
          await region.focus();
          assert.equal(await region.evaluate(el => el === document.activeElement), true, 'Tax table keyboard focus');
          const rates = await rows.locator('td:nth-child(2)').allTextContents();
          assert.ok(rates.some(rate => /[0-9]+\.[0-9]{6}/.test(rate)), 'No numeric county rate');
          const scrollable = await region.evaluate(el=>el.scrollWidth>el.clientWidth+3);
          if (scrollable) {
            await region.evaluate(el=>el.scrollLeft=0);
            await page.keyboard.press('ArrowRight');
            await page.waitForTimeout(300);
            assert.ok(await region.evaluate(el=>el.scrollLeft>0),'Tax table must scroll with keyboard');
          }
          report.taxTable = { countyRows: count, headers, rates, focusable: true, scrollable, keyboardScrollVerified:scrollable ? true : null };
        }
        if (target.path === '/county/brazoria' && !mode.javaScriptEnabled && process.env.GITHUB_EVENT_NAME !== 'pull_request') {
          assert.ok(d.bodyText.includes('Interactive rate tables load when JavaScript is available'), 'Missing meaningful tax SSR fallback');
        }
        if (target.path === '/city/alvin' && process.env.GITHUB_EVENT_NAME !== 'pull_request') {
          for (const marker of ['118 S. Magnolia', '200 Depot Centre Boulevard','300 W. Sealy','6:30 a.m. to 10:30 p.m.','designated parking']) assert.ok(d.bodyText.includes(marker), 'Missing municipal logistics ' + marker);
          assert.ok(d.links.includes('https://www.alvin.gov/482/Park-Rules'), 'Missing municipal rules link');
        }
        report.accessibility = await page.evaluate(() => ({
          landmarks: [...document.querySelectorAll('main,nav,header,footer,[role=main],[role=navigation]')].map(el => ({tag:el.tagName,role:el.getAttribute('role'),label:el.getAttribute('aria-label')})),
          headings: [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(el => ({level:Number(el.tagName.slice(1)),text:el.innerText.trim()})),
          unnamedControls: [...document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea')].filter(el => el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}) && ![...document.querySelectorAll('details:not([open])')].some(details => details.contains(el) && !details.querySelector(':scope > summary')?.contains(el)) && !(el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title') || el.innerText?.trim() || el.querySelector('img[alt]')?.alt || el.labels?.length)).map(el=>({tag:el.tagName,href:el.getAttribute('href'),id:el.id}))
        }));
        if (mode.javaScriptEnabled) {
          // Axe runs after initial lab timing and before final screenshot; no
          // performance measurement includes this injected diagnostic script.
          const axePath = createRequire(import.meta.url).resolve('/tmp/td-alvin-browser/node_modules/axe-core/axe.min.js');
          await page.addScriptTag({path:axePath});
          const audit = await page.evaluate(async () => {
            const r = await window.axe.run(document, {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
            return {passes:r.passes.length,violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,helpUrl:v.helpUrl,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))};
          });
          report.accessibility.axe = audit;
          // Resolve axe's indeterminate image/overflow contrast using actual CSS
          // foreground and composited background colors, not a screenshot guess.
          // For translucent header surfaces check both black and white backdrop
          // extremes. For the museum require the real opaque backing panel.
          report.accessibility.contrast = await page.evaluate(() => {
            const canvas=document.createElement('canvas');canvas.width=1;canvas.height=1;
            const ctx=canvas.getContext('2d',{willReadFrequently:true});
            function pixel(color) {
              ctx.clearRect(0,0,1,1);ctx.fillStyle='transparent';ctx.fillStyle=color;ctx.fillRect(0,0,1,1);
              const [r,g,b,a]=ctx.getImageData(0,0,1,1).data;return [r/255,g/255,b/255,a/255];
            }
            function over(f,b){return [0,1,2].map(i=>f[i]*f[3]+b[i]*(1-f[3])).concat(1);}
            function luminance(c){return [0.2126,0.7152,0.0722].reduce((s,w,i)=>s+w*(c[i]<=0.04045?c[i]/12.92:((c[i]+0.055)/1.055)**2.4),0);}
            function ratio(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
            function test(elements,surface,label) {
              if(!surface)return {label,count:0,min:null,failures:[],missingSurface:true};
              const bg=pixel(getComputedStyle(surface).backgroundColor);
              const backgrounds=[over(bg,[0,0,0,1]),over(bg,[1,1,1,1])];
              const rows=elements.filter(e=>e.innerText?.trim()).map(e=>{
                const fg=pixel(getComputedStyle(e).color);
                return {text:e.innerText.trim().slice(0,120),ratio:Math.min(...backgrounds.map(b=>ratio(over(fg,b),b)))};
              });
              return {label,count:rows.length,opaque:bg[3]===1,min:rows.length?Math.min(...rows.map(r=>r.ratio)):null,failures:rows.filter(r=>r.ratio<4.5)};
            }
            const results=[];
            const header=document.querySelector('header');
            if(header)results.push(test([...header.querySelectorAll('a')].filter(e=>e.checkVisibility()),header,'visible header links'));
            const panel=document.querySelector('[data-alvin-hero-contrast="solid"]');
            if(panel)results.push(test([...panel.querySelectorAll('h1,p,a')],panel,'museum solid hero text and credits'));
            const groups=[...document.querySelectorAll('details')].filter(e=>e.querySelector('[aria-label$="property tax rates table"]'));
            for(const details of groups){
              const prior=details.open;details.open=true;
              const table=details.querySelector('table');
              if(table)results.push(test([...table.querySelectorAll('th,td,td a')],table,details.querySelector('summary').innerText));
              details.open=prior;
            }
            return results;
          });
          console.log('CONTRAST '+target.path+' '+mode.label+' '+JSON.stringify(report.accessibility.contrast));
          if (process.env.GITHUB_EVENT_NAME !== 'pull_request') {
            assert.ok(report.accessibility.contrast.some(x=>x.label==='visible header links'&&x.count>0&&x.failures.length===0),'Header visible link contrast must meet 4.5:1 even over worst-case backdrop');
            if(target.path.includes('alvin-historical-museum'))assert.ok(report.accessibility.contrast.some(x=>x.label==='museum solid hero text and credits'&&x.opaque&&x.count>0&&x.failures.length===0),'Museum contrast backing and text must pass');
            if(target.path==='/county/brazoria')assert.ok(report.accessibility.contrast.filter(x=>x.label!=='visible header links').length===4 && report.accessibility.contrast.filter(x=>x.label!=='visible header links').every(x=>x.opaque&&x.count>0&&x.failures.length===0),'All four tax tables must meet 4.5:1');
          }

          // Closed native details hide their descendants from the accessibility tree.
          // Audit those links and rates in the expanded state too, then restore.
          report.accessibility.expanded = await page.evaluate(async () => {
            const closed = [...document.querySelectorAll('details:not([open])')];
            closed.forEach(el=>el.open=true);
            try {
              const r = await window.axe.run(document, {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
              return {opened:closed.length,violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))};
            } finally { closed.forEach(el=>el.open=false); }
          });
          await page.evaluate(() => {
            const prior=document.body.getAttribute('tabindex');
            document.body.setAttribute('tabindex','-1');
            document.body.focus({preventScroll:true});
            if(prior===null)document.body.removeAttribute('tabindex');else document.body.setAttribute('tabindex',prior);
            window.scrollTo(0,0);
          });
          const keyboard = [];
          for (let i=0;i<8;i++) {
            await page.keyboard.press('Tab');
            keyboard.push(await page.evaluate(() => {
              const el=document.activeElement;
              return {tag:el?.tagName,text:el?.innerText?.trim().slice(0,100),label:el?.getAttribute('aria-label'),href:el?.getAttribute('href'),outline:getComputedStyle(el).outlineStyle,outlineWidth:getComputedStyle(el).outlineWidth,boxShadow:getComputedStyle(el).boxShadow};
            }));
          }
          report.accessibility.keyboard = keyboard;
          console.log('ACCESSIBILITY '+target.path+' '+mode.label+' '+JSON.stringify({unnamed:report.accessibility.unnamedControls,axeViolations:audit.violations,axeIncomplete:audit.incomplete,expanded:report.accessibility.expanded,keyboard}));
          console.log('PERFORMANCE '+target.path+' '+mode.label+' '+JSON.stringify({lcp:d.lcpElement,navigation:d.navigationTiming,images:d.imagesTiming.filter(r=>r.name===d.lcpElement?.url || r.name===d.lcpElement?.src)}));
        }
        // Recheck after the lazy gallery has been revealed. Retain both
        // measurements; do not accept persistent overflow at either point.
        d.finalLayout = await page.evaluate(() => ({
          viewport: innerWidth, scrollWidth: document.documentElement.scrollWidth,
          offenders: [...document.querySelectorAll('body *')].map(el => {
            const rect = el.getBoundingClientRect();
            return {tag:el.tagName, id:el.id, className:typeof el.className === 'string' ? el.className.slice(0,200) : '', right:Math.round(rect.right), width:Math.round(rect.width)};
          }).filter(el => el.right > innerWidth + 3 && el.width > 0).sort((a,b)=>b.right-a.right).slice(0,12)
        }));
        assert.ok(d.scrollWidth <= d.viewport + 3 && d.finalLayout.scrollWidth <= d.finalLayout.viewport + 3,
          'Horizontal overflow ' + JSON.stringify({initial:{viewport:d.viewport,scrollWidth:d.scrollWidth},final:d.finalLayout}));
        assert.deepEqual(d.missingAlt, [], 'Missing image alt attributes');
        assert.deepEqual(errors, [], 'Uncaught client errors');
        // Record network failures for diagnosis; fail on any failed first-party
        // document or script/style/image request, not optional analytics requests.
        assert.deepEqual(network.filter(r=>/\/assets\/|\/media\/|\/images\/|\/city\/|\/county\/|\/destination\//.test(r.url)), [], 'Failed first-party page/assets');
        if (mode.javaScriptEnabled) await page.screenshot({path:output+'/'+target.path.split('/').at(-1)+'-'+mode.label+'.png',fullPage:true,timeout:30000});
        report.passed = true;
        console.log('PASS '+target.path+' '+mode.label+' '+JSON.stringify({fcpMs:d.fcpMs,observedLcpMs:d.observedLcpMs,navigationMs:d.navigationMs,workerVersion:version}));
      } catch(error) {
        report.passed = false;
        report.errors.push(String(error));
        console.error('FAIL '+target.path+' '+mode.label+' '+String(error));
        await page.screenshot({path:output+'/'+target.path.split('/').at(-1)+'-'+mode.label+'-FAIL.png',timeout:15000}).catch(()=>{});
      } finally {
        if (report.details) delete report.details.bodyText;
        report.pageErrors = errors;
        report.networkErrors = network;
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
  await writeFile(output+'/report.json',JSON.stringify({checkedAt:new Date().toISOString(),workerVersion,sourceSha:process.env.GITHUB_SHA,labOnly:true,reports},null,2));
}
// Verify sitemap coverage independently of browser mode, against live XML.
for (const [path, sitemap] of targets.map(t => [t.path, t.schema === 'Museum' ? '/sitemap-explore.xml' : '/sitemap.xml'])) {
  const response = await fetch(origin + sitemap);
  assert.equal(response.status, 200, 'Sitemap HTTP status');
  const xml = await response.text();
  const rows = [...xml.matchAll(/<url(?:\s[^>]*)?>[\s\S]*?<\/url>/g)].map(m => m[0]).filter(row => row.includes('<loc>' + origin + path + '</loc>'));
  assert.equal(rows.length, 1, 'Unique sitemap row ' + path);
  const lastmod = rows[0].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
  // PR diagnostics exercise the older deployed release; scheduled and post-release
  // acceptance must prove the substantive November 30 editorial revision is live.
  const minimumLastmod = process.env.GITHUB_EVENT_NAME === 'pull_request' ? '2026-11-24' : '2026-11-30';
  assert.ok(lastmod && /^\d{4}-\d{2}-\d{2}/.test(lastmod) && lastmod.slice(0,10) >= minimumLastmod && lastmod.slice(0,10) <= new Date().toISOString().slice(0,10), 'Sitemap lastmod ' + path + ': ' + lastmod);
  console.log('PASS sitemap ' + path + ' ' + lastmod);
}
if (reports.length !== 9 || reports.some(r=>!r.passed)) process.exitCode = 1;
