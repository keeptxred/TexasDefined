import assert from 'node:assert/strict';
import {checkRedRiverHolidayPolicy,RR_VISITOR_SOURCE} from './vernon-red-river-holiday-policy.mjs';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
const read=path=>readFileSync(path,'utf8');
const city=JSON.parse(read('src/data/vernon-city-authority-profile.ts').split('CityAuthorityProfile = ')[1].trim().replace(/;$/,''));
const paths=['/city/vernon','/county/wilbarger','/destination/red-river-valley-museum-vernon','/destination/wilbarger-county-historical-museum-vernon'];
assert.equal(city.population2020,10078);
assert.equal(city.populationEstimate.value,9747);
assert.equal(city.jurisdiction.primaryCounty,'Wilbarger County');
assert.ok(city.hero.credit.includes('CC BY-SA 3.0'));
for(const p of paths.slice(1)) assert.ok(city.featured.some(x=>x.href===p),p);
assert.match(JSON.stringify(city),/Vernon Brown/);
assert.match(JSON.stringify(city),/not in a single year/);
assert.match(JSON.stringify(city),/2022/);
for(const [file,value] of [
 ['src/data/city-authority-index.ts',"slug: 'vernon'"],
 ['src/data/city-authority-profiles.ts','vernon: { ...vernonCityAuthorityProfile }'],
 ['src/data/texas-places.ts',"['Vernon','Wilbarger','North Texas']"],
 ['src/data/fixtures/wilbarger-county-vernon-doans-crossing-red-river-rolling-plains-texas.ts',paths[0]],
 ['src/data/museum-expansion-statewide-wave6.ts',paths[0]],
 ['src/data/museum-expansion-statewide-wave71.ts',paths[0]],
 ['src/routes/sitemap[.]xml.ts',paths[0]]
]) assert.ok(read(file).includes(value),file+' missing '+value);
assert.ok(city.editorial.intro.length >= 4);
assert.ok(city.editorial.faqs.length >= 8);
for (const title of ['Set up water, sewer and trash in Vernon','Schools and enrollment by residence','Property, city limits and downtown building decisions']) assert.ok(city.systems.some(system=>system.title===title && system.links.length>=3),title);
for (const q of city.editorial.faqs) assert.match(q.href, /^https:/);
const county=read('src/data/fixtures/wilbarger-county-vernon-doans-crossing-red-river-rolling-plains-texas.ts');
assert.match(county,/built in 1928/);
assert.ok(!county.includes('built in 1932'));
for (const p of paths.slice(2)) assert.ok(county.includes(p),p);
const registry=JSON.parse(read('public/museum-verification-manifest.json'));
for (const p of paths.slice(2)) {
  const entry=registry.museums.find(x=>x.path===p);
  assert.ok(entry && entry.faqCount >= 6 && entry.cadenceDays <= 30,p);
  const dossier=read('src/data/museum-authority-network.ts').split('"'+p.split('/').at(-1)+'": {')[1].split('\n  },')[0];
  for (const target of paths.filter(x=>x!==p)) assert.ok(dossier.includes(target),p+' -> '+target);
}
assert.ok(read('src/data/museum-authority-heroes.ts').includes('Red_River_Valley_Museum%2C_Vernon%2C_TX_Picture_2202.jpg'));
const rrRecord=read('src/data/museum-expansion-statewide-wave6.ts').split('slug: "red-river-valley-museum-vernon"')[1].split('\n  },')[0];
const rrDossier=read('src/data/museum-authority-network.ts').split('"red-river-valley-museum-vernon": {')[1].split('\n  },')[0];
for(const section of [rrRecord,rrDossier]){for(const phrase of ["July 4","Thanksgiving Day","Christmas Eve","Christmas Day","New Year’s Day","December 23, 2026"]) assert.ok(section.includes(phrase),phrase);}
assert.ok(rrRecord.includes('sourceCheckedAt: "2026-12-07"'));assert.ok(rrDossier.includes('reviewed: "2026-12-07"'));assert.ok(rrRecord.includes(RR_VISITOR_SOURCE));assert.ok(rrDossier.includes(RR_VISITOR_SOURCE));
const cityLayout=read('src/components/content/EntityDepthSections.tsx');
assert.ok(cityLayout.indexOf('entity.slug === "vernon" && cityProfile?.hero') < cityLayout.indexOf('contextItems.length > 0'));
assert.ok(cityLayout.indexOf('entity.slug === "vernon" && questions.length') < cityLayout.indexOf('city-systems-heading'));
const countyLayout=read('src/components/content/CountyGuideSections.tsx');
assert.ok(countyLayout.indexOf('wilbarger-heritage-spotlight') < countyLayout.indexOf('<CountyIdentitySection'));
assert.match(countyLayout,/wilbarger-local-questions/);
assert.match(countyLayout,/wilbarger-address-services/);
assert.match(countyLayout,/12,481/);
for (const source of ["www.wilbargerappraisal.org", "wilbargertax.org", "comptroller.texas.gov/taxes/property-tax/county-directory/wilbarger.php", "www.co.wilbarger.tx.us/page/county.clerk"]) assert.ok(countyLayout.includes(source),source);
const jail=read('src/data/museum-expansion-statewide-wave71.ts');
assert.match(jail,/not a photograph of the present museum/);
assert.match(jail,/a listing alone does not confirm that it is open or staffed/);
assert.doesNotMatch(jail,/active tourism infrastructure/);
assert.match(read('src/data/destination-availability.ts'),/"wilbarger-county-historical-museum-vernon"/);
assert.match(read('src/data/image-rights.ts'),/Public domain; Library of Congress, Geography and Map Division, Sanborn Maps Collection/);
console.log('PASS Vernon four-page authority cluster, source attribution, visitor FAQs and reciprocal links');
if (process.argv.includes('--browser')) {
  const { createRequire } = await import('node:module');
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE_PATH || '/tmp/texasdefined-vernon-qa/node_modules/playwright-core');
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_BIN, args: ['--no-sandbox','--disable-dev-shm-usage'] });
  const origin = (process.env.PRODUCTION_ORIGIN || 'https://texasdefined.com').replace(/\/$/,'');
  const targets = [
    { image: 'Downtown Vernon, Texas, photographed', credit: 'Billy Hathorn', schema: 'City', marker: 'Real West' },
    { image: "Doan's Adobe House in rural Wilbarger County", credit: 'Robert Mustell', schema: 'AdministrativeArea', marker: 'Local questions about Wilbarger County' },
    { image: 'Red River Valley Museum building in Vernon', credit: 'Billy Hathorn', schema: 'Museum', marker: 'Berry Gallery' },
    { image: 'marking the county jail on Cumberland Street', credit: 'Archival map:', schema: 'Museum', marker: 'not a photograph of the present museum' },
  ];
  const evidence = { checkedAt: new Date().toISOString(), results: [], failures: [] };
  mkdirSync('.artifacts/vernon-browser', { recursive: true });
  try {
    for (const [width, height] of [[390,844],[768,1024],[1440,900]]) {
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: width === 390, hasTouch: width === 390 });
      await context.route(/(?:google-analytics|googletagmanager|connect\.facebook\.net)/i, route => route.abort());
      for (const [index, path] of paths.entries()) {
        const page = await context.newPage();
        const name = path.split('/').at(-1)+'-'+width;
        const target=targets[index];
        try {
          const response=await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:60000});
          assert.equal(response?.status(),200);
          await page.locator('h1').first().waitFor({state:'visible',timeout:20000});
          assert.equal(await page.locator('h1').count(),1);
          assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),origin+path);
          const robots=await page.locator('meta[name="robots"]').getAttribute('content');
          assert.equal(Boolean(robots?.includes('noindex')),index===3);
          const desc=await page.locator('meta[name="description"]').getAttribute('content');
          assert.ok(desc && desc.length>=90 && desc.length<=170);
          for (const other of paths.filter(x=>x!==path)) assert.ok(await page.locator('a[href="'+other+'"]').count(), 'Missing rendered reciprocal link '+other);
          const schema=await page.locator('script[type="application/ld+json"]').allTextContents();
          for (const item of schema) JSON.parse(item);
          assert.ok(schema.some(item=>item.includes('"'+target.schema+'"')));
          assert.ok(schema.some(item=>['license','creator','copyrightNotice','acquireLicensePage','contentUrl','creditText'].every(key=>item.includes('"'+key+'"'))),'Missing exact-source hero rights metadata');
          const image=page.getByAltText(target.image,{exact:false}).first();
          await image.waitFor({state:'visible',timeout:20000});
          await image.scrollIntoViewIfNeeded();
          await image.evaluate(el=>el.decode());
          const img=await image.evaluate(el=>({width:el.naturalWidth,alt:el.alt,src:el.currentSrc}));
          assert.ok(img.width>=500 && img.alt);
          const body=await page.locator('body').innerText();
          assert.ok(body.toLowerCase().includes(target.credit.toLowerCase()),'Missing visible credit');
          assert.ok(body.toLowerCase().includes(target.marker.toLowerCase()) || (index===3 && img.alt.includes(target.marker)), 'Missing content marker');
          const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
          assert.ok(overflow<=4,'Horizontal overflow '+overflow);
          await page.screenshot({path:'.artifacts/vernon-browser/'+name+'.png',animations:'disabled'});
          evidence.results.push({name,path,width,robots,description:desc,overflow,image:img});
        } catch (error) {
          evidence.failures.push({name,error:String(error)});
          await page.screenshot({path:'.artifacts/vernon-browser/'+name+'-failure.png',animations:'disabled'}).catch(()=>{});
        } finally { await page.close(); }
      }
      await context.close();
    }
  } finally {
    await browser.close();
    writeFileSync('.artifacts/vernon-browser/results.json',JSON.stringify(evidence,null,2)+'\n');
  }
  for (const failure of evidence.failures) console.error(failure);
  assert.equal(evidence.failures.length,0,'Responsive authority acceptance failed');
  assert.equal(evidence.results.length,12);
  console.log('PASS 12 Vernon cluster desktop, tablet and mobile browser sessions');
  process.exit(0);
}
if(!process.argv.includes('--live')) process.exit(0);
const origin=(process.env.PRODUCTION_ORIGIN||'https://texasdefined.com').replace(/\/$/,'');
const report={reviewedAt:new Date().toISOString(),failures:[],observations:[]};
async function fetchText(url,{defaultAgent=false}={}){const r=await fetch(url,{signal:AbortSignal.timeout(25000),...(defaultAgent?{}:{headers:{'user-agent':'TexasDefined source and canonical monitoring'}})});assert.equal(r.status,200,url+' HTTP '+r.status);return r.text();}
const verifyPrimaryImageMetadata=(html,url)=>{
  const images=[];
  function collect(value){
    if(!value || typeof value!=='object') return;
    if(value['@type']==='ImageObject' && value['@id']===url+'#primaryimage') images.push(value);
    for(const child of Object.values(value)) collect(child);
  }
  for(const match of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) collect(JSON.parse(match[1]));
  assert.equal(images.length,1,url+' exact primary ImageObject');
  for(const key of ['contentUrl','creator','copyrightNotice','license','acquireLicensePage','creditText']) assert.ok(images[0][key],url+' missing '+key);
  const fileNames=['Downtown_Vernon,_TX_Picture_2209.jpg','wilbarger-doans-adobe-2016.webp','Red_River_Valley_Museum,_Vernon,_TX_Picture_2202.jpg','vernon-county-jail-sanborn-1920.webp'];
  const index=paths.findIndex(path=>url===origin+path);
  let source=images[0].contentUrl;
  for(let i=0;i<3;i++) { try { source=decodeURIComponent(source); } catch { break; } }
  assert.ok(index>=0 && source.includes(fileNames[index]),url+' image metadata must identify the displayed exact source');
};
const verify=async(label,checks)=>{try{await checks();report.observations.push(label);}catch(e){report.failures.push(label+': '+e.message);}};
await Promise.all([
 verify('City tourism history',async()=>{assert.match(await fetchText('https://www.visitvernontx.com/about/'),/Eagle Flat/i);}),
 verify('City tourism naming traditions',async()=>{const t=await fetchText('https://www.visitvernontx.com/about/');assert.match(t,/Vernon Brown/i);assert.match(t,/Mount Vernon/i);}),
 verify('THC crossing',async()=>{assert.match(await fetchText('https://atlas.thc.texas.gov/Details?atlasnumber=5487001235&fn=print'),/six million/i);}),
 verify('Wright Brand centennial',async()=>{const t=await fetchText('https://www.tysonfoods.com/news/news-releases/2022/9/wrightr-brand-celebrates-100-years-bacon-place-where-it-all-started');assert.match(t,/2022/);assert.match(t,/Wright/i);assert.match(t,/Vernon/i);}),
 verify('Current festival visitor resource',async()=>{const t=await fetchText('https://www.visitvernontx.com/bacon-city-usa/');assert.match(t,/Bacon City/i);assert.match(t,/kids zone/i);}),
 verify('Vernon utility establishment',async()=>{assert.match(await fetchText('https://www.vernontx.gov/152/Establishing-Service',{defaultAgent:true}),/Utility Billing Office/i);}),
 verify('Vernon planning and zoning',async()=>{assert.match(await fetchText('https://www.vernontx.gov/97/Planning-and-Zoning',{defaultAgent:true}),/Zoning Map/i);}),
 verify('Vernon ISD',async()=>{assert.match(await fetchText('https://www.vernonisd.org/'),/Vernon ISD/i);}),
 verify('Wilbarger county property jurisdiction directory',async()=>{const t=await fetchText('https://comptroller.texas.gov/taxes/property-tax/county-directory/wilbarger.php');assert.match(t,/Vernon Independent School District/i);assert.match(t,/Northside Independent School District/i);assert.match(t,/Harrold Independent School District/i);}),
 verify('Red River Valley Museum official holiday closure policy',async()=>checkRedRiverHolidayPolicy(await fetchText(RR_VISITOR_SOURCE))),
 verify('Wilbarger County clerk',async()=>{assert.match(await fetchText('https://www.co.wilbarger.tx.us/page/county.clerk'),/County Clerk/i);}),
 verify('City canonical and content',async()=>{const html=await fetchText(origin+paths[0]);assert.ok(html.includes(origin+paths[0]));assert.match(html,/<link\b[^>]*rel=["']canonical["'][^>]*>/i);assert.ok(!/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html));assert.equal((html.match(/<h1\b/gi)||[]).length,1);assert.match(html,/Bacon City/i);assert.match(html,/Eagle Flat/i);assert.match(html,/Set up water, sewer and trash in Vernon/i);for(const p of paths.slice(1))assert.ok(html.includes(p),p);}),
 ...paths.slice(1).map(p=>verify(p+' reciprocal cluster links',async()=>{const html=await fetchText(origin+p); for (const target of paths.filter(x=>x!==p)) assert.ok(html.includes(target),p+' -> '+target);if(p===paths[1]) assert.match(html,/wilbarger-address-services/);if(p===paths[2]){for(const marker of ['Christmas Eve','Christmas Day','New Year'])assert.ok(html.includes(marker),p+' missing holiday '+marker);assert.ok(html.includes(RR_VISITOR_SOURCE),p+' missing direct official visitor source');} })),
 ...paths.map(p=>verify(p+' exact primary image metadata',async()=>verifyPrimaryImageMetadata(await fetchText(origin+p),origin+p))),
 verify('City primary sitemap',async()=>{assert.ok((await fetchText(origin+'/sitemap.xml')).includes('<loc>'+origin+paths[0]+'</loc>'));})
]);
if(Date.now()-Date.parse('2026-12-06')>=90*86400000)report.failures.push('Quarterly substantive Vernon source review due; revise dated facts and source check date only after evidence review.');
mkdirSync('.artifacts',{recursive:true});writeFileSync('.artifacts/vernon-authority-review.json',JSON.stringify(report,null,2)+'\n');
for(const e of report.failures)console.error(e);
assert.equal(report.failures.length,0,'Vernon authority open issues');
