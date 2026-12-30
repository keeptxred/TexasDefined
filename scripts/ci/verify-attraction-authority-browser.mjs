import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE_PATH || "/tmp/texasdefined-wp-qa/node_modules/playwright-core");
const origin = "http://127.0.0.1:8799";
const root = "artifacts/attraction-authority-browser";
await mkdir(root, { recursive: true });
const worker = spawn("./node_modules/.bin/wrangler", ["dev","--config","dist/server/wrangler.json","--local","--ip","127.0.0.1","--port","8799","--inspector-port","0"], { stdio:["ignore","pipe","pipe"],detached:true,env:{...process.env,CI:"true",NO_COLOR:"1"} });
let output = "";
worker.stdout.on("data", d => { output += d.toString(); process.stdout.write(d); });
worker.stderr.on("data", d => { output += d.toString(); process.stderr.write(d); });
const sleep = ms => new Promise(resolve => setTimeout(resolve,ms));
let browser;
const expectedStableAttractionDescriptions = {
  "texas-freshwater-fisheries-center": "Visit the Texas Freshwater Fisheries Center in Athens for aquariums, beginner fishing and a wetland trail. Check seasonal hours and hatchery tours.",
  "texas-forestry-museum-lufkin": "Visit Lufkin’s free Texas Forestry Museum for sawmill, logging railroad, paper-mill and conservation exhibits, plus an outdoor interpretive trail.",
  "national-ranching-heritage-center-lubbock": "Visit Lubbock’s National Ranching Heritage Center for the free ranching museum and outdoor historic ranch buildings. Check hours and photo rules."
};
const targets = [
  {slug:"texas-freshwater-fisheries-center",title:"Texas Freshwater Fisheries Center",credit:"Larry D. Moore",noindex:false,mustSee:["$5.50","pets are not allowed","summer 2027"]},
  {slug:"texas-forestry-museum-lufkin",title:"Texas Forestry Museum",credit:"Billy Hathorn",noindex:false,mustSee:["$3 per person","Angelina County"]},
  {slug:"texas-broadcast-museum-kilgore",title:"Texas Broadcast Museum",credit:"RCA",noindex:false,mustSee:["$10 adults","416 E Main Street","500 E Main Street","903-985-8115","under 12","Jerry Whitaker","not the public museum entrance","Tom Potter","serial 101","2022.031.0001","J. D. Tippit","Syracuse University","Studio 8","number 4"]},
  {slug:"national-ranching-heritage-center-lubbock",title:"National Ranching Heritage Center",credit:"USDA NRCS Texas",noindex:false,mustSee:["$50 for the group","larger than 20","service animals","Illustrative Texas ranching photograph"]},
];
const results = [];
try {
  let ready = false;
  for (let attempt=0;attempt<90;attempt++) {
    if (worker.exitCode !== null) throw new Error("Wrangler stopped before ready: "+output.slice(-1800));
    try { const response=await fetch(origin+"/",{signal:AbortSignal.timeout(3000)}); if(response.status<500){ready=true;break;} } catch {}
    await sleep(1000);
  }
  assert.ok(ready,"Built Worker did not become ready");
  browser = await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN || "/usr/bin/google-chrome",args:["--no-sandbox","--disable-dev-shm-usage"]});
  for (const viewport of [{key:"desktop",width:1440,height:900},{key:"mobile",width:390,height:844}]) {
    const context = await browser.newContext({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1,isMobile:viewport.key==="mobile",hasTouch:viewport.key==="mobile"});
    await context.route(/(?:google-analytics|googletagmanager|connect\.facebook\.net|facebook\.com\/tr)/i, route=>route.abort());
    for(const target of targets){
      const page=await context.newPage();
      const name=target.slug+"-"+viewport.key;
      try{
        const response=await page.goto(origin+"/destination/"+target.slug,{waitUntil:"domcontentloaded",timeout:60000});
        assert.equal(response?.status(),200,name+" HTTP");
        await page.locator("h1").first().waitFor({state:"visible",timeout:15000});
        assert.ok((await page.locator("h1").first().innerText()).includes(target.title),name+" heading");
        const robots=await page.locator('meta[name="robots"]').getAttribute("content").catch(()=>null);
        assert.equal(Boolean(robots?.includes("noindex")),target.noindex,name+" robots policy");
        const canonical=await page.locator('link[rel="canonical"]').getAttribute("href");
        assert.ok(canonical?.endsWith("/destination/"+target.slug),name+" canonical");
        const description=await page.locator('meta[name="description"]').getAttribute("content");
        assert.ok(description && description.length>=90,name+" substantive search description");
        const stableDescription=expectedStableAttractionDescriptions[target.slug];
        if(stableDescription){
          const originalHtml=await response.text();
          const serverHead=await page.evaluate(html=>{const doc=new DOMParser().parseFromString(html,"text/html");return {descriptions:[...doc.querySelectorAll('meta[name="description"]')].map(n=>n.getAttribute("content")),canonicals:[...doc.querySelectorAll('link[rel="canonical"]')].map(n=>n.getAttribute("href"))};},originalHtml);
          assert.deepEqual(serverHead.descriptions,[stableDescription],name+" exact singular SSR description");
          assert.deepEqual(serverHead.canonicals,["https://texasdefined.com/destination/"+target.slug],name+" exact singular SSR canonical");
          assert.equal(description,stableDescription,name+" initial client description parity");
        }
        const schema=await page.locator('script[type="application/ld+json"]').allTextContents();
        assert.ok(schema.some(item=>item.includes(target.title) && item.includes("TouristAttraction")),name+" TouristAttraction JSON-LD");
        assert.ok((await page.locator("body").innerText()).toLowerCase().includes(target.credit.toLowerCase()),name+" visible photo credit");
        const faqHeading = page.getByRole("heading",{name:"Frequently asked questions about "+target.title,exact:true});
        await faqHeading.first().waitFor({state:"visible",timeout:20000});
        assert.equal(await faqHeading.count(),1,name+" must not duplicate the FAQ section");
        for (const marker of target.mustSee) {
          await page.waitForFunction((text)=>document.body.innerText.toLowerCase().includes(text.toLowerCase()),marker,{timeout:20000});
        }
        if (target.slug === "texas-broadcast-museum-kilgore") {
          assert.ok((await page.title()).includes("Hours, Admission"),name+" targeted search title");
          assert.equal(await page.locator('[aria-labelledby="museum-faq-texas-broadcast-museum-kilgore"] details').count(),11,name+" museum FAQ count");
          for (const href of ["/explore/region/piney-woods","/texas-science-technology-industry","/county/gregg","/destination/east-texas-oil-museum-kilgore","/destination/sixth-floor-museum-at-dealey-plaza"]) {
            assert.ok(await page.locator('a[href="'+href+'"]').count(),name+" linked context missing: "+href);
          }
          assert.equal(await page.locator("[data-reviewed-body-heading]").count(),8,name+" researched section headings");
          assert.equal(await page.locator("[data-reviewed-paragraph-references]").count(),13,name+" source-linked paragraphs");
          assert.ok(schema.some(item=>item.includes("2022.031.0001") || item.includes("emuseum.jfk.org/objects/73556")),name+" primary accession citation in schema");
          // The original illustration is supplemental, not an eighth archival photograph.
          const illustration=page.locator('figure[data-broadcast-editorial-illustration="true"]');
          assert.equal(await illustration.count(),1,name+" exactly one supplemental editorial illustration");
          assert.equal(await illustration.locator('xpath=ancestor::section[@aria-labelledby="destination-photo-archive"]').count(),0,name+" illustration outside the archival gallery");
          const illustrationImg=illustration.locator('img');
          assert.equal(await illustrationImg.count(),1,name+" exact illustration image");
          assert.equal(await illustrationImg.getAttribute("src"),"/images/texas-broadcast-museum-editorial-illustration.webp",name+" exact local illustration asset");
          assert.equal(await illustrationImg.getAttribute("alt"),"Illustration of a vintage tabletop radio, television, microphone, studio camera and control console.",name+" descriptive illustration alt");
          assert.equal(await illustrationImg.getAttribute("width"),"1280",name+" reserved illustration width");
          assert.equal(await illustrationImg.getAttribute("height"),"853",name+" reserved illustration height");
          await illustration.scrollIntoViewIfNeeded();
          await illustrationImg.evaluate(el=>el.decode());
          assert.deepEqual(await illustrationImg.evaluate(el=>({loaded:el.complete&&el.naturalWidth>0,width:el.naturalWidth,height:el.naturalHeight})),{loaded:true,width:1280,height:853},name+" decoded illustration dimensions");
          assert.ok(await illustrationImg.isVisible(),name+" actual visible illustration");
          const caption=illustration.locator('figcaption');
          assert.ok(await caption.isVisible(),name+" visible synthetic-image disclosure");
          assert.equal((await caption.innerText()).replace(/\s+/g," ").trim(),"AI-generated editorial illustration of vintage broadcasting equipment; not a photograph of the Texas Broadcast Museum or its collection. Texas Defined · AI-generated editorial illustration",name+" exact illustration disclosure and credit");
          assert.equal(await caption.locator('a').count(),0,name+" no invented license or archival source");
          assert.ok(schema.every(item=>!item.includes("/images/texas-broadcast-museum-editorial-illustration.webp")),name+" illustration not misclassified as documentary or licensed-image schema");
          const rendering=page.locator('figure[data-broadcast-building-rendering="true"]');
          assert.equal(await rendering.count(),1,name+" exactly one supplemental AI architectural rendering");
          assert.equal(await rendering.locator('xpath=ancestor::section[@aria-labelledby="destination-photo-archive"]').count(),0,name+" rendering outside the archival gallery");
          const renderingImg=rendering.locator('img');
          assert.equal(await renderingImg.count(),1,name+" exact building rendering image");
          assert.equal(await renderingImg.getAttribute("src"),"/images/texas-broadcast-museum-building-rendering.webp",name+" exact local rendering asset");
          assert.equal(await renderingImg.getAttribute("alt"),"AI-generated architectural rendering of the Texas Broadcast Museum’s original building at 416 E Main Street in Kilgore.",name+" descriptive synthetic-image alt");
          assert.equal(await renderingImg.getAttribute("width"),"1279",name+" reserved rendering width");
          assert.equal(await renderingImg.getAttribute("height"),"853",name+" reserved rendering height");
          assert.equal(await renderingImg.getAttribute("loading"),"lazy",name+" supplementary rendering lazy loading");
          await rendering.scrollIntoViewIfNeeded();
          await renderingImg.evaluate(el=>el.decode());
          assert.deepEqual(await renderingImg.evaluate(el=>({loaded:el.complete&&el.naturalWidth>0,width:el.naturalWidth,height:el.naturalHeight})),{loaded:true,width:1279,height:853},name+" decoded rendering dimensions");
          assert.ok(await renderingImg.isVisible(),name+" actual visible rendering");
          const renderingCaption=rendering.locator('figcaption');
          assert.ok(await renderingCaption.isVisible(),name+" visible synthetic-building disclaimer");
          assert.equal((await renderingCaption.innerText()).replace(/\s+/g," ").trim(),"AI-generated architectural approximation of the Texas Broadcast Museum’s original building at 416 E Main Street, based on reference imagery published in Radio World on December 13, 2024. Not a documentary photograph, current exterior verification, or a wayfinding image. Texas Defined · AI-generated architectural rendering 2024 architectural reference: Radio World",name+" exact rendering disclaimer and credit");
          const reference=renderingCaption.locator('a');
          assert.equal(await reference.count(),1,name+" reference source only, no invented license");
          assert.equal(await reference.getAttribute("href"),"https://www.radioworld.com/news-and-business/texas-broadcast-museum-launches-email-magazine",name+" exact dated reference source");
          assert.ok(schema.every(item=>!item.includes("/images/texas-broadcast-museum-building-rendering.webp")),name+" synthetic rendering not misclassified as documentary or licensed-image schema");
          const archive=page.locator('section[aria-labelledby="destination-photo-archive"] img');
          assert.equal(await archive.count(),6,name+" archival gallery count");
          for (const source of ["https://commons.wikimedia.org/wiki/File:OriginalKBTVandWFAAstationsite.jpg","https://commons.wikimedia.org/wiki/File:Thomas_Edison%2C_full-length_portrait%2C_seated%2C_facing_front%2C_with_phonograph_LCCN89714876.jpg","https://commons.wikimedia.org/wiki/File:Edison's_phonograph%2C_Experimental_Dept.%2C_Orange%2C_N.J_LCCN2003665156.jpg","https://commons.wikimedia.org/wiki/File:Kilgore_May_2016_13_(Main_Street).jpg"]) {
            assert.ok(await page.locator('section[aria-labelledby="destination-photo-archive"] a[href="'+source+'"]').count(),name+" attributed archive source: "+source);
            assert.ok(schema.some(item=>item.includes(source)),name+" archive ImageObject source: "+source);
          }
          assert.equal(await page.locator('section[aria-labelledby="destination-photo-archive"] a[href="https://creativecommons.org/licenses/by-sa/4.0/"]').count(),2,name+" new CC BY-SA image license links");
          assert.equal(await page.locator('section[aria-labelledby="destination-photo-archive"] a[href="https://creativecommons.org/publicdomain/mark/1.0/"]').count(),2,name+" new public-domain image rights links");
          for (const img of await archive.all()) {
            await img.scrollIntoViewIfNeeded();
            await img.evaluate(el => el.decode()).catch(()=>{});
            assert.ok(await img.evaluate(el=>el.complete && el.naturalWidth>0 && Boolean(el.alt)),name+" archival image load and accessible alt");
          }
          assert.ok(schema.some(item=>item.includes("RCA_Indian_Head_test_pattern.png") && item.includes("publicdomain/mark/1.0/")),name+" primary archival image rights");
          // Check the exact seven source-reviewed ImageObjects, not merely a JSON substring.
          const rightsGraph = schema.flatMap(raw => {
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : parsed["@graph"] ?? [parsed];
          }).filter(node => node["@type"] === "ImageObject" && node["@id"]?.includes("/destination/texas-broadcast-museum-kilgore#") && /#(?:primaryimage|archive-image-\d+)$/.test(node["@id"]));
          assert.equal(rightsGraph.length,7,name+" seven archival image metadata records");
          const expectedRights = [
            ["RCA_Indian_Head_test_pattern.png","Public domain in the United States; originally published without a copyright notice.","RCA"],
            ["DuMont_Telecruiser_-_Early_TV_production_truck.jpg","Public domain in the United States; originally published without a copyright notice.","Grant Pulley and Hardware Co."],
            ["News_Herald_building_IMG_5919.JPG","© 2012 Billy Hathorn","Billy Hathorn"],
            ["OriginalKBTVandWFAAstationsite.jpg","© Txstateends","Txstateends"],
            ["LCCN89714876.jpg","Public domain in the United States; no current U.S. copyright claimed.",null],
            ["LCCN2003665156.jpg","Public domain in the United States; no current U.S. copyright claimed.",null],
            ["Kilgore_May_2016_13_(Main_Street).jpg","© Michael Barera","Michael Barera"],
          ];
          for (const [filename,notice,creator] of expectedRights) {
            const matches=rightsGraph.filter(node=>node.acquireLicensePage?.includes(filename));
            assert.equal(matches.length,1,name+" exact source record: "+filename);
            const node=matches[0];
            assert.ok(node.contentUrl && node.creditText && node.license && node.acquireLicensePage,name+" image rights provenance: "+filename);
            assert.equal(node.copyrightNotice,notice,name+" accurate copyright statement: "+filename);
            if (creator) assert.equal(node.creator?.name,creator,name+" documented creator: "+filename);
            else assert.equal(node.creator,undefined,name+" never fabricate unidentified photographers: "+filename);
          }
        }
        const hero=page.locator("section img").first();
        await hero.waitFor({state:"attached",timeout:15000});
        await page.waitForFunction(()=>{const img=document.querySelector("section img");return !!img && img.complete;},null,{timeout:20000}).catch(()=>{});
        const image=await hero.evaluate(img=>({loaded:img.complete&&img.naturalWidth>0,src:img.currentSrc,alt:img.alt}));
        const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
        assert.ok(overflow<=4,name+" horizontal overflow "+overflow);
        await page.screenshot({path:root+"/"+name+".png",fullPage:true,animations:"disabled"});
        assert.ok(image.loaded,name+" hero image failed to load: "+image.src);
        if(stableDescription){
          assert.deepEqual(await page.locator('meta[name="description"]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute("content"))),[stableDescription],name+" exact singular hydrated description");
          assert.deepEqual(await page.locator('link[rel="canonical"]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://texasdefined.com/destination/"+target.slug],name+" exact singular hydrated canonical");
        }
        results.push({name,status:"pass",image,overflow});
      }catch(error){
        await page.screenshot({path:root+"/"+name+"-failure.png",fullPage:true}).catch(()=>{});
        results.push({name,status:"fail",error:String(error)});
      }finally{await page.close();}
    }
    for (const hub of ["/explore/region/piney-woods", "/texas-science-technology-industry", "/destination/sixth-floor-museum-at-dealey-plaza"]) {
      const page = await context.newPage();
      const name = hub.split("/").at(-1) + "-" + viewport.key + "-broadcast-museum-reciprocity";
      try {
        const response = await page.goto(origin + hub, {waitUntil:"domcontentloaded", timeout:60000});
        assert.equal(response?.status(),200,name+" HTTP");
        const backlink = page.locator('a[href="/destination/texas-broadcast-museum-kilgore"]').first();
        await backlink.waitFor({state:"visible",timeout:15000});
        assert.ok((await backlink.innerText()).includes("Texas Broadcast Museum"),name+" meaningful anchor");
        results.push({name,status:"pass"});
      } catch(error) {
        await page.screenshot({path:root+"/"+name+"-failure.png",fullPage:true}).catch(()=>{});
        results.push({name,status:"fail",error:String(error)});
      } finally { await page.close(); }
    }
    await context.close();
  }
  try {
    const sitemapResponse=await fetch(origin+"/sitemap-explore.xml",{signal:AbortSignal.timeout(120000)});
    assert.equal(sitemapResponse.status,200,"Explore sitemap HTTP status");
    const xml=await sitemapResponse.text();
    for(const slug of ["texas-freshwater-fisheries-center","national-ranching-heritage-center-lubbock","texas-broadcast-museum-kilgore"]){
      assert.ok(xml.includes("<loc>https://texasdefined.com/destination/"+slug+"</loc>"),slug+" must be listed in the actual public XML");
    }
    results.push({name:"canonical-attraction-sitemap",status:"pass"});
  } catch(error) {results.push({name:"canonical-attraction-sitemap",status:"fail",error:String(error)});}
  await writeFile(root+"/results.json",JSON.stringify(results,null,2));
  const failures=results.filter(x=>x.status!=="pass");
  assert.equal(failures.length,0,JSON.stringify(failures,null,2));
  console.log("Public attraction Chrome QA passed: three guides × two viewports, real images, structured data, no noindex, FAQs and both sitemap URLs.");
} finally {
  if(browser) await browser.close();
  try{process.kill(-worker.pid,"SIGTERM");}catch{worker.kill("SIGTERM");}
}
