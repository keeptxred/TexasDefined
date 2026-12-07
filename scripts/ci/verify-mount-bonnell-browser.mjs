import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH || '/tmp/texasdefined-wp-qa/node_modules/playwright-core');
const record=JSON.parse(readFileSync('src/data/mount-bonnell-authority.ts','utf8').split('export const mountBonnellAuthority: Destination = ')[1].trim().replace(/;$/,''));
const origin='https://texasdefined.com';
const path='/destination/'+record.slug, canonical=origin+path;
const out='artifacts/mount-bonnell-live';
await mkdir(out,{recursive:true});
const evidence={failures:[],sourceSha:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),workflowSha:process.env.GITHUB_SHA || null,expectedRecordDate:record.sourceCheckedAt,checks:[],viewports:[]};
const agent={'user-agent':'TexasDefined-AuthorityReview/1.0','cache-control':'no-cache'};
async function get(url,opts={}){return fetch(url,{headers:agent,signal:AbortSignal.timeout(25000),...opts});}
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 const res=await get(canonical,{redirect:'manual'});assert.equal(res.status,200,'canonical HTTP');assert.ok(!/noindex/i.test(res.headers.get('x-robots-tag')||''),'HTTP robots');
 const html=await res.text();for(const target of ['/destination/congress-avenue-bridge-bats','/fishing/lakes/lake-austin']){const linked=await get(origin+target,{redirect:'manual'});assert.equal(linked.status,200,'contextual link '+target);await linked.body?.cancel();}const lake=await get(origin+'/fishing/lakes/lake-austin');assert.equal(lake.status,200);assert.ok((await lake.text()).includes(path),'Lake Austin reciprocal backlink');assert.match(html,/Mount Bonnell/i);for(const source of record.authorityGuide.sources)assert.ok(html.includes(source.url),'SSR source link '+source.url);evidence.checks.push({name:'canonical SSR',status:res.status});
 for(const suffix of ['?utm_source=authority-review','/']){
  const redirect=await get(canonical+suffix,{redirect:'manual'});
  assert.equal(redirect.status,301,'canonical redirect '+suffix);assert.equal(redirect.headers.get('location'),canonical);
 }
 const sitemap=await get(origin+'/sitemap-explore.xml');assert.equal(sitemap.status,200);
 const xml=await sitemap.text(),entries=[...xml.matchAll(/<url\b[^>]*>[\s\S]*?<\/url>/g)].map(m=>m[0]).filter(row=>row.includes('<loc>'+canonical+'</loc>'));
 assert.equal(entries.length,1,'exactly one canonical sitemap row');
 assert.ok(entries[0].includes('<lastmod>'+record.updatedAt+'</lastmod>'),'truthful sitemap lastmod');
 evidence.checks.push({name:'canonical redirects and sitemap',lastmod:record.updatedAt});
 for(const viewport of [{width:1365,height:864,label:'desktop'},{width:390,height:844,label:'mobile'},{width:320,height:740,label:'narrow-mobile'}]){
  const context=await browser.newContext({timezoneId:"America/Chicago",viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1,isMobile:viewport.width<500,hasTouch:viewport.width<500});
  let page;const network=[];const lodgingRequests=[];
  try{
   await context.route(/(?:google-analytics|googletagmanager|connect\.facebook\.net|facebook\.com\/tr|\/api\/analytics|\/api\/track)/i,r=>r.abort());
   page=await context.newPage();const errors=[];
   page.on('request',r=>{if(/\/stay-nearby-(?:destination-)?hotels\.json(?:\?|$)/.test(r.url()))lodgingRequests.push(r.url());});
   page.on('response',r=>{if(r.request().resourceType()==='image')network.push({url:r.url(),status:r.status()});});page.on('requestfailed',r=>{if(r.resourceType()==='image')network.push({url:r.url(),failure:r.failure()});});
   page.on('pageerror',e=>errors.push(String(e)));
   const response=await page.goto(canonical,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(response?.status(),200);
   await page.locator('h1').filter({hasText:'Mount Bonnell'}).waitFor({state:'visible',timeout:25000});
   assert.equal(await page.locator('[data-reviewed-editorial-byline]').count(),1,'editorial byline');
   assert.equal(await page.getByRole('heading',{name:'Museums to explore nearby',exact:true}).count(),0,'omit generic museum recommendations on Mount Bonnell');
   assert.ok(await page.locator('[data-reviewed-paragraph-references]').count()>=4,'contextual citations');
   assert.ok(!await page.locator('.editorial-body a').filter({hasText:/^Austin$/}).count(),'no ambiguous partial city link');
   for(const ref of Object.values(record.bodyReferences).flat()) assert.ok(await page.locator('[data-reviewed-paragraph-references] a').filter({hasText:ref.label}).count(),'contextual reference '+ref.label);
   const deferredSlot=page.locator("[data-stay-nearby-deferred][data-td-stay-slot-ready='1']");
   await deferredSlot.waitFor({state:'attached',timeout:25000});
   assert.equal(await page.locator('#expedia-travel-surface').count(),0,'optional lodging does not mount in the initial viewport');
   assert.equal(lodgingRequests.length,0,'no lodging registry request before reader approaches the optional panel');
   for(const image of [record.hero,record.gallery[0].image]){
    const locator=page.getByAltText(image.alt,{exact:true}).first();
    let loaded=false;
    for(let attempt=0;attempt<5;attempt++){
     await locator.scrollIntoViewIfNeeded({timeout:10000});
     try{await page.waitForFunction(alt=>[...document.images].some(i=>i.alt===alt&&i.complete&&i.naturalWidth>0&&i.naturalHeight>0),image.alt,{timeout:6000});loaded=true;break;}
     catch(error){if(error.name!=="TimeoutError")throw error;}
    }
    assert.ok(loaded,"Mount Bonnell "+viewport.label+" actual image failed to load: "+image.alt);
   }
   await page.waitForFunction(urls=>urls.every(url=>[...document.querySelectorAll('a[href]')].some(a=>a.href===url)),record.authorityGuide.sources.map(s=>s.url),{timeout:25000});
   await deferredSlot.scrollIntoViewIfNeeded({timeout:25000});
   await page.waitForFunction(()=>document.querySelectorAll('#destination-authority-sources').length===1&&document.querySelector('#expedia-travel-surface .td-stay-affiliate-panel button[data-expedia-stays-search="true"]'),null,{timeout:25000});
   assert.ok(lodgingRequests.length>0,'lodging loads when the reader reaches its slot');
   const facts=await page.evaluate(async ({heroAlt,markerAlt,canonical})=>{
    async function decodedLocalImage(i) {
 if(!i?.currentSrc)throw Error("Image source missing");
 const response=await fetch(i.currentSrc);
 if(!response.ok)throw Error("Image HTTP "+response.status+" "+i.currentSrc);
 const blob=await response.blob();
 const bitmap=await createImageBitmap(blob);
 const result={alt:i.alt,width:bitmap.width,height:bitmap.height,src:i.currentSrc,mime:blob.type,bytes:blob.size};
 bitmap.close();
 return result;
}
    const nodes=[];for(const tag of document.querySelectorAll('script[type="application/ld+json"]')){try{const parsed=JSON.parse(tag.textContent);nodes.push(...(parsed['@graph']||[parsed]));}catch{}}
    const attraction=nodes.find(n=>[n['@type']].flat().includes('TouristAttraction')&&(n.url===canonical||String(n['@id']).startsWith(canonical+'#')));
    const heroCredit=[...document.querySelectorAll('a[href]')].find(a=>a.href==='https://commons.wikimedia.org/wiki/File:Mount_Bonnell_2008.jpg'&&a.closest('section')?.querySelector('h1'));
    const creditRange=document.createRange();
    if(heroCredit)creditRange.selectNodeContents(heroCredit);
    const creditRects=heroCredit?[...creditRange.getClientRects()].map(r=>({left:r.left,right:r.right,width:r.width})):[];
    const heroCreditLayout={text:heroCredit?.textContent||'',rects:creditRects,clipped:creditRects.some(r=>r.left<0||r.right>innerWidth+1)};
    const images=await Promise.all([heroAlt,markerAlt].map(alt=>decodedLocalImage([...document.images].find(n=>n.alt===alt))));
    const lodgingPanel=document.querySelector('#expedia-travel-surface .td-stay-affiliate-panel');
    const lodging={panels:document.querySelectorAll('#expedia-travel-surface .td-stay-affiliate-panel').length,headings:[...document.querySelectorAll('#expedia-travel-surface h2')].map(h=>h.textContent.trim()),providers:[...lodgingPanel?.querySelectorAll('a[data-affiliate-partner]')||[]].map(a=>a.dataset.affiliatePartner),expedia:!!lodgingPanel?.querySelector('button[data-expedia-stays-search="true"]'),afterSources:!!(document.querySelector('#destination-authority-sources')?.compareDocumentPosition(lodgingPanel)&Node.DOCUMENT_POSITION_FOLLOWING)};
    return {lodging,sourceSections:document.querySelectorAll('#destination-authority-sources').length,duplicateSourceSection:!!document.querySelector('#destination-research-sources'),canonical:document.querySelector('link[rel="canonical"]')?.href,robots:document.querySelector('meta[name="robots"]')?.content||'',title:document.title,h1s:[...document.querySelectorAll('h1')].map(n=>n.textContent.trim()),overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),attraction:attraction?{name:attraction.name,geo:attraction.geo,address:attraction.address,image:attraction.image}:null,heroCreditLayout,images,links:[...document.querySelectorAll('a[href]')].map(a=>a.href),text:document.body.innerText};
   },{heroAlt:record.hero.alt,markerAlt:record.gallery[0].image.alt,canonical});
   await page.screenshot({path:out+'/'+viewport.label+'.png',fullPage:true});
   const {text,links,...summary}=facts;evidence.viewports.push({...viewport,...summary,sourceCount:record.authorityGuide.sources.length,errors,creditText:text.split('\n').filter(line=>/leaflet|nicolas henderson|photography:|public domain/i.test(line)).slice(0,12),sourceLinks:links.filter(url=>/wikimedia\.org|creativecommons\.org/i.test(url))});
   assert.equal(facts.canonical,canonical);assert.ok(!/noindex/i.test(facts.robots));assert.match(facts.title,/Mount Bonnell/i);
   assert.equal(facts.h1s.length,1);assert.match(facts.h1s[0],/Mount Bonnell/i);assert.ok(facts.overflow<=2,'horizontal overflow '+facts.overflow);
   assert.ok(facts.attraction?.name?.includes('Mount Bonnell'),'TouristAttraction JSON-LD');
   assert.ok(facts.attraction.geo?.latitude&&facts.attraction.geo?.longitude,'schema coordinates');
   assert.equal(facts.attraction.image?.[0]?.url,origin+'/images/editorial/optimized/austin-v1/mount-bonnell-hero-1280.webp','schema points to actual locally served image');
   for(const im of facts.images){assert.ok(im.width>300&&im.height>300,'image not delivered '+im.alt);assert.equal(im.mime,'image/webp');assert.ok(im.src.startsWith(origin+'/images/editorial/optimized/austin-v1/mount-bonnell-'),'exact first-party image delivery');if(viewport.width<500&&im.alt===record.hero.alt){assert.equal(im.width,768,'mobile hero rendition');assert.ok(im.bytes<=120000,'mobile hero byte budget');}}
   assert.equal(facts.sourceSections,1,'one complete source section');assert.ok(!facts.duplicateSourceSection,'duplicate research panel');
   assert.equal(facts.lodging.panels,1,'one optional lodging panel');assert.equal(facts.lodging.headings.length,1,'one lodging heading');assert.ok(facts.lodging.expedia&&facts.lodging.afterSources,'retain Expedia choice after visitor research');
   for(const provider of ['hotels','travelocity','vrbo'])assert.ok(facts.lodging.providers.some(p=>p.includes(provider)),'preserve lodging provider '+provider);
   assert.ok(facts.heroCreditLayout.rects.length>0,'visible linked hero credit');
   assert.ok(!facts.heroCreditLayout.clipped,'hero credit visually clipped: '+JSON.stringify(facts.heroCreditLayout));
   assert.ok(!/https?:\/\//i.test(facts.heroCreditLayout.text),'hero credit must not display long literal URL');
   assert.match(facts.text,/\bLeaflet\b/i,'hero credit (including CSS uppercase presentation)');assert.match(facts.text,/Nicolas Henderson/i,'marker credit');
   assert.ok(facts.links.includes(record.gallery[0].sourceUrl),'exact marker file link');
   assert.ok(facts.links.includes('https://creativecommons.org/licenses/by/2.0/'),'clickable marker license');
   assert.ok(facts.links.includes('https://commons.wikimedia.org/wiki/File:Mount_Bonnell_2008.jpg'),'exact hero source link');
   for(const target of ['/city/austin','/county/travis','/explore/near/austin','/destination/austin-nature-and-science-center','/destination/congress-avenue-bridge-bats','/fishing/lakes/lake-austin'])assert.ok(facts.links.includes(origin+target),'outbound '+target);
   assert.match(facts.text,/GeoSign.*Balcones Escarpment/i,'summit geology interpretation');
   assert.ok(facts.text.includes('0.32'),'verified trail detail');assert.ok(!errors.length,'browser page errors '+errors.join('; '));
   if(viewport.label==='desktop'){
    for(const inbound of ['/city/austin','/county/travis','/explore/near/austin','/destination/austin-nature-and-science-center','/destination/congress-avenue-bridge-bats','/fishing/lakes/lake-austin']){
     const result=await page.goto(origin+inbound,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(result?.status(),200,inbound);
     await page.locator('a[href="'+path+'"], a[href="'+canonical+'"]').first().waitFor({state:'attached',timeout:25000}).catch(async error=>{await page.screenshot({path:out+'/missing-inbound-'+inbound.split('/').pop()+'.png',fullPage:true});throw new Error('Missing visible-route backlink from '+inbound,{cause:error});});
     evidence.checks.push({name:'inbound '+inbound,status:200});
    }
   }
  }catch(error){
   const failure={viewport,error:String(error),network,images:await page?.evaluate(()=>Array.from(document.images).map(i=>({alt:i.alt,src:i.src,currentSrc:i.currentSrc,complete:i.complete,naturalWidth:i.naturalWidth,loading:i.loading,rect:i.getBoundingClientRect().toJSON()}))).catch(()=>[])};
   evidence.failures.push(failure);console.error(JSON.stringify(failure));
   await page?.screenshot({path:out+'/'+viewport.label+'-failure.png',fullPage:true}).catch(()=>{});
  }finally{await context.close();}
 }
} finally {await browser.close();await writeFile(out+'/evidence.json',JSON.stringify(evidence,null,2)+'\n');}
assert.equal(evidence.failures.length,0,'All Mount Bonnell viewport checks must pass');
assert.equal(evidence.viewports.length,3,'All three viewport results required');
console.log('Mount Bonnell live canonical, sitemap, images, links and three responsive viewports passed');
