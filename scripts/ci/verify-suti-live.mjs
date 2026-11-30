import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
const illustrations=JSON.parse(readFileSync('src/data/suti-editorial-illustrations.json','utf8'));
const documentary=JSON.parse(readFileSync('src/data/suti-documentary-photo.json','utf8'));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE_PATH || '/tmp/texasdefined-wp-qa/node_modules/playwright-core');
const record = JSON.parse(readFileSync('src/data/suti-craft-distillery-authority.ts','utf8').split('export const sutiCraftDistilleryAuthority: Destination = ')[1].trim().replace(/;$/,''));
const origin='https://texasdefined.com', path='/destination/'+record.slug, canonical=origin+path;
const out='artifacts/suti-live';
await mkdir(out,{recursive:true});
const evidence={revision:process.env.GITHUB_SHA,checkedAt:new Date().toISOString(),checks:[],viewports:[]};
const inbound=['/county/tarrant','/made-in-texas','/explore/near/fort-worth','/destination/fort-worth-water-gardens','/destination/garrison-brothers-distillery-hye','/destination/arlington-museum-of-art'];
const get=async url=>fetch(url,{redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(45000),headers:{'user-agent':'TexasDefined-AuthorityReview/1.0','cache-control':'no-cache'}});
let browser;
try {
  const response=await get(canonical);
  evidence.checks.push({path,status:response.status,robots:response.headers.get('x-robots-tag')});
  assert.equal(response.status,200,'canonical HTTP'); assert.ok(!/noindex/i.test(response.headers.get('x-robots-tag')||''),'HTTP indexability');
  const html=await response.text();
  assert.match(html,/SuTi Craft Distillery/i,'SSR destination identity');
  for(const source of record.authorityGuide.sources) assert.ok(html.includes(source.url),'SSR research link '+source.url);
  for(const illustration of [documentary,...illustrations]) {
    assert.ok(html.includes(illustration.src),'SSR illustration '+illustration.src);
    const media=await get(origin+illustration.src);
    assert.equal(media.status,200,'public illustration HTTP '+illustration.src);
    assert.match(media.headers.get('content-type')||'',/image\/webp/i);
    const bytes=Buffer.from(await media.arrayBuffer());
    assert.equal(createHash('sha256').update(bytes).digest('hex'),illustration.sha256,'public approved asset '+illustration.src);
    evidence.checks.push({path:illustration.src,status:200,bytes:bytes.length,sha256:illustration.sha256});
  }
  assert.match(html,/AI-generated illustration — not an actual site photograph/);
  const sitemap=await get(origin+'/sitemap-explore.xml'); assert.equal(sitemap.status,200);
  const xml=await sitemap.text(), entries=[...xml.matchAll(/<url\b[^>]*>[\s\S]*?<\/url>/g)].map(m=>m[0]).filter(row=>row.includes('<loc>'+canonical+'</loc>'));
  evidence.checks.push({path:'/sitemap-explore.xml',entries});
  assert.equal(entries.length,1,'canonical sitemap entry'); assert.ok(entries[0].includes('<lastmod>'+record.updatedAt+'</lastmod>'),'editorial lastmod');
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const viewport of [{width:1365,height:864,label:'desktop'},{width:390,height:844,label:'mobile'},{width:320,height:740,label:'narrow-mobile'}]){
    const ctx=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1,isMobile:viewport.width<500,hasTouch:viewport.width<500});
    try {
      await ctx.route(/(?:google-analytics|googletagmanager|connect\.facebook\.net|facebook\.com\/tr|\/api\/analytics|\/api\/track)/i,r=>r.abort());
      const page=await ctx.newPage(), errors=[];
      page.on('pageerror',e=>errors.push(String(e)));
      const nav=await page.goto(canonical,{waitUntil:'domcontentloaded',timeout:45000});
      assert.equal(nav?.status(),200);
      await page.locator('h1').filter({hasText:record.name}).waitFor({state:'visible',timeout:25000});
      await page.waitForFunction(alt=>[...document.images].some(i=>i.alt===alt&&i.complete&&i.naturalWidth>300&&i.naturalHeight>200),record.hero.alt,{timeout:25000});
      await page.waitForFunction(urls=>urls.every(url=>[...document.querySelectorAll('a[href]')].some(a=>a.href===url)),record.authorityGuide.sources.map(s=>s.url),{timeout:25000});
      // Research sources can be SSR-visible before the lazy visit-planner mounts.
      // Wait for the actual reciprocal navigation, not unrelated early content.
      const related=page.getByRole('navigation',{name:'Related editorial guides for '+record.name});
      await related.waitFor({state:'visible',timeout:30000});
      await related.locator('a[href="/explore/near/fort-worth"]').waitFor({state:'visible',timeout:30000});
      const gallery=page.locator('#suti-editorial-illustrations');
      await gallery.waitFor({state:'visible',timeout:25000});
      assert.match(await gallery.innerText(),/not photographs of the actual SuTi property/);
      assert.equal(await gallery.locator('figure').count(),3);
      for(const item of illustrations) {
        const figure=gallery.locator('figure').filter({has:page.locator('img[src="'+item.src+'"]')});
        const image=figure.locator('img');
        await image.scrollIntoViewIfNeeded();
        await page.waitForFunction(src=>[...document.images].some(i=>i.getAttribute('src')===src&&i.complete&&i.naturalWidth===1439&&i.naturalHeight===810),item.src,{timeout:25000});
        assert.match(await figure.innerText(),/AI-generated illustration — not an actual site photograph/);
        assert.equal(await image.getAttribute('alt'),item.alt);
        assert.equal(await image.getAttribute('loading'),'lazy');
      }
      const result=await page.evaluate(({alt,canonical})=>{
        const nodes=[];for(const s of document.querySelectorAll('script[type="application/ld+json"]'))try{const p=JSON.parse(s.textContent);nodes.push(...(p['@graph']||[p]));}catch{}
        const attraction=nodes.find(n=>[n['@type']].flat().includes('TouristAttraction')&&(n.url===canonical||String(n['@id']).startsWith(canonical+'#')));
        const relatedList=nodes.find(n=>n['@type']==='ItemList'&&n['@id']===canonical+'#related-places');
        const webpage=nodes.find(n=>n['@type']==='WebPage'&&n['@id']===canonical);
        const contextImage=nodes.find(n=>n['@type']==='ImageObject'&&n['@id']===canonical+'#primaryimage');
        const sourceSections=document.querySelectorAll('#destination-research-sources,#destination-authority-sources').length;
        const hero=[...document.images].find(i=>i.alt===alt);
        return {canonical:document.querySelector('link[rel="canonical"]')?.href,robots:document.querySelector('meta[name="robots"]')?.content||'',title:document.title,h1:[...document.querySelectorAll('h1')].map(n=>n.textContent.trim()),overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),attraction:attraction||null,relatedList,webpage,contextImage,sourceSections,hero:{width:hero?.naturalWidth,height:hero?.naturalHeight,alt:hero?.alt,src:hero?.currentSrc},links:[...document.querySelectorAll('a[href]')].map(a=>a.href),text:document.body.innerText};
      },{alt:record.hero.alt,canonical});
      const {links,text,...details}=result;
      evidence.viewports.push({...viewport,...details,errors,sourceCount:record.authorityGuide.sources.filter(s=>links.includes(s.url)).length});
      await page.screenshot({path:out+'/'+viewport.label+'.png',fullPage:true});
      assert.equal(result.canonical,canonical);assert.ok(!/noindex/i.test(result.robots));assert.match(result.title,/SuTi Craft Distillery/i);
      assert.deepEqual(result.h1,[record.name]);assert.ok(result.overflow<=8,'horizontal overflow');
      assert.ok(result.attraction?.name?.includes(record.name),'TouristAttraction JSON-LD');
      assert.ok(result.attraction.geo?.latitude&&result.attraction.geo?.longitude,'schema geo');
      assert.match(text,/Actual SuTi exterior, photographed February 12, 2023/i,'visible documentary capture date');
      assert.match(text,/not photographs of the actual SuTi property/i,'visible synthetic gallery disclosure');
      for(const href of [documentary.sourceUrl,documentary.creatorUrl,documentary.license]) assert.ok(links.includes(href),'photo attribution '+href);
      assert.equal(result.hero.width,documentary.width);assert.equal(result.hero.height,documentary.height);
      assert.equal(result.attraction.image?.['@id'],canonical+'#primaryimage','authentic image reference');
      assert.equal(result.webpage?.dateModified,record.updatedAt,'substantive modification date');
      for(const item of illustrations) assert.ok(!JSON.stringify(result.attraction).includes(item.src),'synthetic images must not be attraction photos');
      assert.equal(result.attraction.telephone,'+1-817-330-3976');
      assert.equal(result.contextImage?.caption,documentary.alt);
      assert.equal(result.contextImage?.url,origin+documentary.src);
      assert.equal(result.contextImage?.creator?.name,documentary.creator);
      assert.equal(result.contextImage?.license,documentary.license);
      assert.equal(result.contextImage?.acquireLicensePage,documentary.sourceUrl);
      assert.equal(result.contextImage?.dateCreated,documentary.capturedAt);
      assert.equal(result.webpage?.primaryImageOfPage?.['@id'],canonical+'#primaryimage');
      assert.equal(result.sourceSections,1,'one full research source section');
      assert.ok(links.includes('tel:+18173303976'),'click-to-call');
      assert.ok(links.includes(origin+'/authors/a-hollis'),'visible editorial accountability');
      assert.ok(result.relatedList?.itemListElement?.length>0,'related schema');
      assert.equal(result.relatedList.numberOfItems,result.relatedList.itemListElement.length);
      for(const item of result.relatedList.itemListElement)assert.ok(links.includes(item.item.url),'schema item has actual rendered link: '+item.item.url);
      assert.ok(links.includes(origin+'/fishing/lakes/lake-arlington'),'local recreation context');
      assert.match(text,/Golden Dragon/);assert.match(text,/Best of Category/i);
      assert.ok(!text.includes('Texas Thanksgiving Recipes: Pepper Turkey'),'irrelevant seasonal recommendations');
      assert.match(text,/Kennedale/i);assert.match(text,/complimentary|free tastings/i);
      for(const target of inbound.slice(0,3)) assert.ok(links.includes(origin+target),'outbound '+target);
      assert.deepEqual(errors,[]);
      if(viewport.label==='desktop')for(const target of inbound){
        const linkResponse=await page.goto(origin+target,{waitUntil:'domcontentloaded',timeout:45000});
        assert.equal(linkResponse?.status(),200,target+' HTTP');
        await page.locator('a[href="'+path+'"], a[href="'+canonical+'"]').first().waitFor({state:'attached',timeout:25000});
        evidence.checks.push({inbound:target,status:200,linked:true});
      }
    }finally{await ctx.close();}
  }
  evidence.passed=true;
}finally{
  if(browser)await browser.close();
  await writeFile(out+'/evidence.json',JSON.stringify(evidence,null,2)+'\n');
}
console.log('SuTi live canonical, dated sitemap, three responsive browser sizes, image disclosure, source links, JSON-LD and reciprocal backlinks passed.');
