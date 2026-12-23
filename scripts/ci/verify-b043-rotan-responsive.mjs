import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require('/tmp/td-rotan-chrome/node_modules/playwright-core');
const worker='ad2855e0-e490-4522-a1b8-251791ff36d2';
const roots=['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'];
const route=readFileSync('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx','utf8');
assert.ok(route.includes("        <div className=\"grid gap-8 lg:grid-cols-2\">\n          <div className=\"min-w-0\">\n            <p className=\"eyebrow text-primary\">2026 Texas high school football</p>\n            <h1 className=\"mt-3 max-w-5xl font-display text-5xl leading-[0.96] sm:text-7xl [overflow-wrap:anywhere]\">"),'scoped actual route declarations');
async function prove(root){
 const r=await fetch(root+'/texas-high-school-football-teams/rotan',{cache:'no-store'});
 assert.equal(r.status,200);assert.equal(r.headers.get('x-texasdefined-worker-version'),worker);
}
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const snapshot=page=>page.locator('main h1').evaluate(h=>{const p=h.parentElement,g=p.parentElement,s=getComputedStyle(h),r=h.getBoundingClientRect();return {text:h.textContent,scroll:document.documentElement.scrollWidth,viewport:innerWidth,font:s.fontSize,family:s.fontFamily,line:s.lineHeight,wrap:s.overflowWrap,left:r.left,width:r.width,height:r.height,grid:getComputedStyle(g).display,min:getComputedStyle(p).minWidth};});
try{
 for(const root of roots){
  await prove(root);
  for(const slug of ['rotan','allen'])for(const width of [320,390,1366]){
   const ctx=await browser.newContext({viewport:{width,height:900}});
   try{
    const page=await ctx.newPage();const r=await page.goto(root+'/texas-high-school-football-teams/'+slug,{waitUntil:'domcontentloaded',timeout:45000});
    assert.equal(r.status(),200);assert.equal(await r.headerValue('x-texasdefined-worker-version'),worker);
    const heading=page.locator('main h1');await heading.waitFor({state:'visible',timeout:20000});assert.equal(await heading.count(),1);
    await page.evaluate(()=>document.fonts.ready);const before=await snapshot(page);
    assert.match(before.text,slug==='rotan'?/Rotan Yellowhammers Football/i:/Allen Eagles Football/i);assert.equal(before.viewport,width);assert.equal(before.grid,'grid');assert.equal(before.wrap,'normal');
    if(slug==='rotan'&&width===320)assert.ok(before.scroll>width+1,'must reproduce original 320 overflow');
    await heading.evaluate(h=>{h.style.overflowWrap='anywhere';h.parentElement.style.minWidth='0';});
    const after=await snapshot(page);assert.equal(after.wrap,'anywhere');assert.equal(after.min,'0px');assert.ok(after.scroll<=width+1,JSON.stringify({root,slug,width,before,after}));
    for(const k of ['text','font','family','line'])assert.equal(after[k],before[k],k);
    if(width===1366){for(const k of ['left','width','height'])assert.ok(Math.abs(after[k]-before[k])<1,k);}
    console.log(JSON.stringify({root,slug,width,before,after,worker}));
   }finally{await ctx.close()}
  }await prove(root);
 }
}finally{await browser.close()}
