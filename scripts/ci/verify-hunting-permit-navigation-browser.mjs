import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const paths=Object.freeze(['/hunting/public-hunting','/hunting/annual-public-hunting-permit','/hunting/drawn-hunts']);
const labels=Object.freeze(['Compare Texas public-hunting access programs','Texas Annual Public Hunting Permit guide','Texas drawn-hunt applications and eligibility']);
const ownerFiles=Object.freeze(['src/components/hunting/HuntingAuthority.tsx','src/components/hunting/HuntingTopicPage.tsx','scripts/data/monitor-hunting-live-freshness.mjs','scripts/data/verify-hunting-production.mjs','scripts/ci/verify-hunting-permit-navigation-browser.mjs']);
export const permitBrowserPaths=changed=>paths.filter(()=>changed.some(file=>ownerFiles.includes(file)));
export function permitNavValid(path,anchors){
  if(!paths.includes(path)||!Array.isArray(anchors))return false;
  const expected=paths.map((href,i)=>({href,label:labels[i]})).filter(x=>x.href!==path);
  return anchors.length===2&&anchors.every((a,i)=>a.href===expected[i].href&&a.label===expected[i].label&&a.visible===true&&!/(?:^|\s)nofollow(?:\s|$)/i.test(a.rel||''));
}
export function permitBrowserScopeSelfTest(){
  assert.deepEqual(permitBrowserPaths(['src/components/hunting/HuntingTopicPage.tsx']),paths);
  assert.deepEqual(permitBrowserPaths(['scripts/data/verify-hunting-production.mjs']),paths);
  assert.deepEqual(permitBrowserPaths(['src/routes/sports.friday-night-lights.lazy.tsx']),[]);
  for(const path of paths){
    const a=paths.map((href,i)=>({href,label:labels[i],visible:true,rel:''})).filter(x=>x.href!==path);
    assert.ok(permitNavValid(path,a));
    assert.ok(!permitNavValid(path,[...a,a[0]]));
    assert.ok(!permitNavValid(path,[{...a[0],href:path},a[1]]));
    assert.ok(!permitNavValid(path,[{...a[0],label:'Read more'},a[1]]));
    assert.ok(!permitNavValid(path,[{...a[0],visible:false},a[1]]));
    assert.ok(!permitNavValid(path,[{...a[0],rel:'nofollow'},a[1]]));
  }
}
async function main(){
  permitBrowserScopeSelfTest();
  const plan=JSON.parse(readFileSync('.artifacts/production-change-plan.json','utf8'));
  const sha=process.env.GITHUB_SHA;
  assert.match(sha||'',/^[a-f0-9]{40}$/i);assert.equal(plan.head,sha);
  const selected=permitBrowserPaths(plan.changedFiles);
  if(process.argv.includes('--scope-only')){process.exitCode=selected.length?0:10;return;}
  if(!selected.length)return;
  const worker=process.env.EXPECTED_DEPLOYED_WORKER_VERSION;assert.ok(worker);
  const origin='https://texasdefined.com', output='artifacts/hunting-hub-responsive/permit-navigation';
  const require=createRequire(import.meta.url), {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH||'/tmp/texasdefined-wp-qa/node_modules/playwright-core');
  mkdirSync(output,{recursive:true});
  const report={sha,worker,paths:selected,cases:[],failures:[]};
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    for(const path of selected)for(const width of [1366,390]){
      const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});
      await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
      const rec={path,width};
      try{
        const page=await context.newPage(),errors=[];
        page.on('pageerror',e=>errors.push(String(e)));
        const response=await page.goto(origin+path+'?__td_permit_nav='+sha,{waitUntil:'domcontentloaded',timeout:30000});
        assert.ok(response);assert.equal(response.status(),200);
        assert.equal(new URL(response.url()).origin,origin);assert.equal(new URL(response.url()).pathname,path);
        rec.worker=response.headers()['x-texasdefined-worker-version'];assert.equal(rec.worker,worker);
        await page.locator('h1').first().waitFor({state:'visible',timeout:10000});
        await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',undefined,{timeout:10000});
        const group=page.locator('p[data-hunting-permit-choices="true"]');assert.equal(await group.count(),1);
        const anchors=await group.locator('a').all();rec.anchors=[];
        for(const a of anchors)rec.anchors.push({href:await a.getAttribute('href'),label:(await a.innerText()).trim(),visible:await a.isVisible(),rel:await a.getAttribute('rel')});
        assert.ok(permitNavValid(path,rec.anchors));
        rec.h1Count=await page.locator('h1').count();assert.equal(rec.h1Count,1);
        rec.canonical=await page.locator('head link[rel="canonical"]').getAttribute('href');assert.equal(rec.canonical,origin+path);
        rec.robots=await page.locator('head meta[name="robots"]').getAttribute('content');assert.ok(rec.robots&&!/noindex|nofollow/i.test(rec.robots));
        rec.overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);assert.ok(rec.overflow<=3);
        assert.equal(errors.length,0,errors.join(' | '));
        await group.scrollIntoViewIfNeeded();
        rec.screenshot=path.split('/').at(-1)+'-'+width+'.png';
        await page.screenshot({path:output+'/'+rec.screenshot,animations:'disabled',fullPage:false,timeout:15000});
        rec.pass=true;
      }catch(e){rec.pass=false;report.failures.push({path,width,error:String(e).slice(0,350)});}
      finally{report.cases.push(rec);await context.close();}
    }
  }finally{await browser.close();writeFileSync(output+'/evidence.json',JSON.stringify(report,null,2));}
  assert.equal(report.cases.length,6);assert.equal(new Set(report.cases.map(x=>x.path+'|'+x.width)).size,6);assert.ok(report.cases.every(c=>c.pass&&c.screenshot));assert.equal(report.failures.length,0);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
