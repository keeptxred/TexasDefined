import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {createRequire} from 'node:module';
const require=createRequire('/tmp/td-municipality-browser/package.json');
const {chromium}=require('playwright-core');
const out='artifacts/statewide-municipality-browser';
mkdirSync(out,{recursive:true});
const server=await createServer({configFile:false,plugins:[react(),tailwindcss()],resolve:{alias:{'@':path.resolve('src')}},server:{host:'127.0.0.1',port:4178,strictPort:true}});
await server.listen();
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox']});
const results=[];
const ssrFixture=await server.ssrLoadModule('/scripts/ci/fixtures/statewide-municipality-ssr.fixture.tsx');
const initialMarkup=await ssrFixture.renderInitialDirectory();
const nojs=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:900}});
try{await nojs.setContent(initialMarkup);const root=nojs.locator('[data-statewide-municipality-explorer][data-hydrated="false"]');await root.waitFor();assert.match(await root.getByRole('status').innerText(),/1,230 matching/);assert.equal(await root.locator('[data-municipality-geoid]').count(),24);const controls=root.locator('input,select,button');assert.ok(await controls.count()>24);for(const control of await controls.all())assert.equal(await control.isDisabled(),true);assert.ok(await root.getByRole('link',{name:'Census Current/BAS27 Texas incorporated places'}).count());console.log('PASS no-JS server-rendered initial data and disabled interactive controls');}finally{await nojs.close();}
try{
 for(const width of [320,390,1366]){
  const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:4178/scripts/ci/fixtures/statewide-municipality-browser.html');
  const root=page.locator('[data-statewide-municipality-explorer][data-hydrated="true"]');await root.waitFor();
  const query=root.locator('#municipality-query');
  const cards=root.locator('[data-municipality-geoid]');
  assert.match(await root.getByRole('status').innerText(),/1,230 matching/);
  assert.equal(await cards.count(),24);
  await root.getByRole('button',{name:'Next',exact:true}).click();assert.match(await root.getByRole('status').innerText(),/25–48/);
  await query.fill('Reno');
  for(const id of ['4861592','4861604']){
    const row=cards.filter({hasText:id});await row.getByRole('button',{name:/Compare Reno/}).click();
  }
  await query.fill('4827684');await cards.filter({hasText:'4827684'}).getByRole('button',{name:/Compare Frisco/}).click();
  await query.fill('4870070');await cards.filter({hasText:'4870070'}).getByRole('button',{name:/Compare Starbase/}).click();
  await query.fill('4808800');assert.equal(await cards.filter({hasText:'4808800'}).getByRole('button',{name:/Compare Bloomington/}).isDisabled(),true);
  const selected=root.getByRole('heading',{name:'Selected places (4/4)'});await selected.waitFor();
  const selectedFile=page.waitForEvent('download');await root.getByRole('button',{name:'Download selected CSV'}).click();
  const csv=readFileSync(await (await selectedFile).path(),'utf8');assert.equal(csv.trimEnd().split(/\r?\n/).length,5);
  for(const id of ['4861592','4861604','4827684','4870070'])assert.ok(csv.includes(id));
  await root.getByRole('button',{name:'Clear selections'}).click();
  await query.fill('');await root.getByLabel('Legal status').selectOption('I');
  assert.equal(await cards.count(),3);assert.match(await root.getByRole('status').innerText(),/3 matching/);
  await root.getByLabel('Legal status').selectOption('all');await query.fill('4870070');
  if(process.env.REQUIRE_STATEWIDE_DATA==='1'){
   assert.match(await root.innerText(),/1,228 legal places have a same-GEOID/);
   assert.match(await cards.first().innerText(),/Not available/);
   assert.match(await cards.first().innerText(),/Cameron County/);
   await cards.first().getByText('More historical ACS facts').click();assert.match(await cards.first().locator('[data-neutral-acs]').innerText(),/Historical population estimate\s+Not available/);
   await query.fill('4808800');await cards.first().getByText('More historical ACS facts').click();assert.match(await cards.first().locator('[data-neutral-acs]').innerText(),/Historical population estimate\s+Not available/);
   await query.fill(''); await root.getByLabel('Maximum historical monthly gross rent').selectOption('1500');
   await root.getByLabel('Maximum historical owner home value').selectOption('250000');
   await root.getByLabel('Maximum historical mean one-way commute').selectOption('30');
   assert.ok(await cards.count()>0);assert.doesNotMatch(await root.getByRole('status').innerText(),/1,230 matching/);
   await query.fill('4870070');assert.equal(await cards.count(),0);
   await root.getByRole('button',{name:'Clear planning limits'}).click();assert.equal(await cards.count(),1);
   await query.fill('4835000');await cards.first().getByText('More historical ACS facts').click();assert.match(await cards.first().locator('[data-neutral-acs]').innerText(),/2,328,253/);
   assert.match(await cards.first().locator('[data-neutral-acs]').innerText(),/27.2 minutes/);
   await cards.first().getByRole('button',{name:/Compare Houston/}).click();
   assert.match(await root.locator('article [data-neutral-acs]').innerText(),/64,813/);
   await root.getByRole('button',{name:'Clear selections'}).click();
   await query.fill('4829000');assert.match(await cards.first().innerText(),/Rockwall/);assert.match(await cards.first().innerText(),/Collin County/);
   assert.equal(await root.getByLabel('County component').isDisabled(),false);
   await query.fill('4827684');assert.match(await cards.first().innerText(),/Collin County/);
   await root.getByLabel('County component').selectOption('121');assert.equal(await cards.count(),1);
   await root.getByLabel('County component').selectOption('');
  }
  await query.fill('');const file=page.waitForEvent('download');await root.getByRole('button',{name:/Download filtered CSV/}).click();const all=readFileSync(await (await file).path(),'utf8');assert.equal(all.trimEnd().split(/\r?\n/).length,1231);
  assert.equal(new Set(all.trimEnd().split(/\r?\n/).slice(1).map(l=>l.slice(1,8))).size,1230);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(overflow,false);
  assert.deepEqual(errors,[]);await page.screenshot({path:out+'/'+width+'.png'});results.push({width,results:1230,selectedDistinct:4,csvRows:1230,overflow,errors});
  // Verify exact href and real TanStack client navigation to each fixture target.
  const linkedTargets=[['Find property tax by address','/find-my-property-tax'],['Compare official city property tax rates','/texas-city-property-tax-rates'],['Explore statewide rental market indicators','/texas-investor-market-finder']];
  for(const [label,destination] of linkedTargets){
    const link=root.getByRole('link',{name:label,exact:true});assert.equal(await link.getAttribute('href'),destination);
    await link.click();
    const target=page.locator('[data-fixture-navigation-target="'+destination+'"]');await target.waitFor();
    await target.getByRole('link',{name:'Return to directory'}).click();await root.waitFor();
  }
  assert.deepEqual(errors,[]);results.at(-1).linkTargets=linkedTargets.map(([,target])=>target);
  await context.close();
 }
}finally{await browser.close();await server.close();writeFileSync(out+'/result.json',JSON.stringify(results,null,2));}
