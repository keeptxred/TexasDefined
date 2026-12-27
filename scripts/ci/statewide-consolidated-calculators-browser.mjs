import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {calculateAffordability} from '../../src/lib/financial/affordability.ts';
import {estimateTexasTitle} from '../../src/lib/financial/texas-title-premium.ts';
import {readFileSync} from 'node:fs';
import {summarizeValueThreshold,summarizeValueRange} from '../../src/lib/financial/county-home-value-screen.ts';
const countySnapshot=JSON.parse(readFileSync('src/data/acs-county-home-value-bands.snapshot.json','utf8'));
const {chromium}=createRequire('/tmp/td-combined-calculators/package.json')('playwright-core');
const origin='http://127.0.0.1:8794';
const worker=spawn('node_modules/.bin/wrangler',['dev','--config','dist/server/wrangler.json','--local','--ip','127.0.0.1','--port','8794','--inspector-port','0'],{stdio:'inherit',env:{...process.env,CI:'true'}});
const paths=["/texas-title-insurance-calculator","/texas-acreage-converter","/texas-seller-net-proceeds-calculator","/texas-home-renovation-roi-calculator","/texas-rental-property-calculator","/texas-brrrr-calculator","/texas-investor-property-screener","/texas-investor-market-finder"];
const check=async(p,path)=>{
 const res=await p.goto(origin+path,{waitUntil:'domcontentloaded',timeout:40000});assert.equal(res.status(),200,path);
 await p.locator('h1').first().waitFor();assert.equal(await p.locator('h1').count(),1,path);
 assert.equal(await p.locator('link[rel=canonical]').count(),1,path);
 assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://texasdefined.com'+path,path);
 assert.ok((await p.title()).trim().length>=15,path);
 assert.ok((await p.locator('meta[name=description]').getAttribute('content')).length>=50,path);
 if(path==='/texas-investor-market-finder')assert.equal(await p.locator('meta[name=description]').getAttribute('content'),"Compare Texas ACS rent and home-value medians with margins of error, FHFA price history and HUD benchmarks. Test your own investment scenario.");
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' horizontal overflow');
};
try{
 let ready=false;for(let i=0;i<60;i++){try{const r=await fetch(origin+'/decide/financial-tools');if(r.ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,1500))}assert.ok(ready,'local compiled Worker unavailable');
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox']});
 try{
 const nojs=await b.newPage({javaScriptEnabled:false,viewport:{width:320,height:950}});
 try{for(const [path,scope,marker] of [['/texas-title-insurance-calculator','[aria-labelledby="title-inputs"]','ESTIMATED TITLE PREMIUMS'],['/texas-investor-market-finder','[aria-labelledby="market-data-title"]','published geographies'],['/texas-home-affordability-calculator','[data-affordability-hydrated="false"]','Possible home price']]){
 const response=await nojs.goto(origin+path,{waitUntil:'domcontentloaded'});assert.equal(response.status(),200);assert.equal(await nojs.locator('h1').count(),1);assert.ok((await nojs.locator('main').innerText()).toLowerCase().includes(marker.toLowerCase()));const controls=nojs.locator(scope).locator('input,select,button');assert.ok(await controls.count()>0);for(let i=0;i<await controls.count();i++)assert.equal(await controls.nth(i).isDisabled(),true,path+' no-JS enabled control');console.log('PASS no-JS SSR and disabled controls',path);}
 const deal=nojs; // market scenario is checked separately below using no-JS actual selector
 await deal.goto(origin+'/texas-investor-market-finder');for(const input of await deal.locator('[aria-labelledby="deal-inputs"] input').all())assert.equal(await input.isDisabled(),true);
 }finally{await nojs.close()}
 for(const width of [320,390,1366]){const p=await b.newPage({viewport:{width,height:950}});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await check(p,'/decide/financial-tools');
 for(const path of paths)assert.ok(await p.locator('a[href="'+path+'"]').count()>=1,path+' hub discovery');
 await check(p,'/property');for(const path of paths)assert.ok(await p.locator('a[href="'+path+'"]').count()>=1,path+' property discovery');
 for(const path of paths){
  await check(p,path);
  assert.ok(await p.locator('a[href="/decide/financial-tools"]').count()>=1,path+' return to hub');
  if(path==='/texas-title-insurance-calculator'){
   await p.locator('[aria-labelledby="title-inputs"][data-hydrated="true"]').waitFor({timeout:90000});const owner=p.getByLabel(/Owner policy face amount/);await owner.focus();await owner.press('Control+A');await owner.pressSequentially('25000');await p.getByLabel(/Loan policy face amount/).fill('0');assert.ok((await p.locator('main').innerText()).includes(new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(estimateTexasTitle({ownerFace:25000,loanFace:0,confirmsR5:false,residentialSurveyAmendment:false}).totalCents/100)));
  }else if(path==='/texas-acreage-converter'){
   const a=p.getByLabel('Area',{exact:true});await a.fill('2');assert.ok((await p.locator('main').innerText()).includes('87,120'));
  }else if(path==='/texas-investor-market-finder'){
   await p.locator('[aria-labelledby="market-data-title"][data-hydrated="true"]').waitFor({timeout:90000});const search=p.getByLabel(/Search place name or Census GEOID/);await search.focus();await search.pressSequentially('0500000US48201');assert.ok((await p.locator('table').first().innerText()).includes('Harris County'));
   assert.ok(await p.locator('a[href="/browse/cities"]').count());
   // Rental inventory panel is lazy and remains independent of deal inputs and the HUD/FHFA panel.
   const stock=p.locator('details[data-rental-stock-context]');
   assert.equal(await stock.locator('[data-rental-stock-ready]').count(),0);
   await stock.locator('summary').click();await stock.locator('[data-rental-stock-ready="true"]').waitFor();
   const stateStock=stock.locator('[data-rental-stock-geoid="0400000US48"]');await stateStock.waitFor();
   assert.match(await stateStock.locator('[data-rental-vacancy-rate]').innerText(),/7\.67%/);
   await p.getByRole('button',{name:'Compare Harris County, Texas',exact:true}).click();
   const harrisStock=stock.locator('[data-rental-stock-geoid="0500000US48201"]');await harrisStock.waitFor();
   assert.match(await harrisStock.locator('[data-rental-vacancy-rate]').innerText(),/9\.28%/);
   assert.match(await harrisStock.innerText(),/795,727/);
   assert.equal(await stateStock.count(),0);
   await p.getByRole('button',{name:'Clear comparison',exact:true}).click();await stateStock.waitFor();
   await search.fill('0500000US48301');await p.getByRole('button',{name:'Compare Loving County, Texas',exact:true}).click();
   const heldStock=stock.locator('[data-rental-stock-geoid="0500000US48301"]');await heldStock.waitFor();
   assert.equal(await heldStock.locator('[data-rental-vacancy-rate]').getAttribute('data-rental-vacancy-rate'),'unstable-denominator');
   await p.getByRole('button',{name:'Clear comparison',exact:true}).click();await stateStock.waitFor();
   await search.fill('0500000US48201');
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   // Add to actual compiled market finder browser test after hydration, for widths 320,390,1366.
const context=p.locator('details[data-market-context]');
await context.locator('summary').click();
await p.locator('[data-market-context-body][data-hydrated="true"]').waitFor();
assert.equal(await context.getByRole('combobox',{name:'Benchmark county',exact:true}).inputValue(),'');
await context.getByRole('combobox',{name:'Benchmark county',exact:true}).selectOption('48201');
await context.getByRole('row',{name:/2025 \+0\.62%/}).waitFor();
await context.getByText(/Harris County ·/).waitFor();
await context.getByRole('combobox',{name:'Benchmark county',exact:true}).selectOption('48011');
await context.getByText('$1,107 / month',{exact:true}).waitFor();
await context.getByRole('row',{name:/2025 Not published/}).waitFor();
await context.getByRole('combobox',{name:'Bedrooms',exact:true}).selectOption('0');
await context.getByText('$797 / month',{exact:true}).waitFor();
await context.getByRole('row',{name:/2025 Not published/}).waitFor();
await context.getByRole('combobox',{name:'Bedrooms',exact:true}).selectOption('2');
await context.getByText('$1,107 / month',{exact:true}).waitFor();
await context.getByRole('combobox',{name:'FHFA history geography',exact:true}).selectOption('zip5');
await context.getByLabel('Five-digit ZIP code',{exact:true}).fill('75001');
await context.getByRole('row',{name:/2025 -3\.05%/}).waitFor();
await context.getByLabel('Five-digit ZIP code',{exact:true}).fill('79922');
await context.getByText(/crosses the Texas state boundary/).waitFor();
await context.getByLabel('Five-digit ZIP code',{exact:true}).fill('00000');
await context.getByText(/Unmatched codes have no supplied lookup/).waitFor();
await context.getByText('$1,107 / month',{exact:true}).waitFor(); // ZIP didn't alter chosen county HUD
await context.getByRole('combobox',{name:'Benchmark county',exact:true}).selectOption('');
await context.getByText('Select a county for its HUD benchmark.',{exact:true}).waitFor();
if(await context.getByText('$1,107 / month',{exact:true}).count())throw Error('Clearing county retained selected HUD benchmark');
await context.getByLabel('Five-digit ZIP code',{exact:true}).fill('75001');
await context.getByRole('row',{name:/2025 -3\.05%/}).waitFor();
await context.getByText('Select a county for its HUD benchmark.',{exact:true}).waitFor(); // ZIP selection cannot infer county
if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Market optional context horizontal overflow');

  }else if(path==='/texas-investor-property-screener'){
   const section=p.locator('[aria-labelledby="county-housing-value-title"][data-hydrated="true"]');await section.waitFor({timeout:90000});const open=section.locator('button[aria-controls="county-housing-value-controls"]');await open.click();await section.locator('#county-housing-value-controls').waitFor();assert.equal(await open.getAttribute('aria-expanded'),'true');const county=section.getByRole('combobox',{name:'County',exact:true});await county.selectOption('48085');assert.equal(await county.inputValue(),'48085');const result=section.getByTestId('county-value-count-48085');await result.waitFor();const expected=summarizeValueThreshold(countySnapshot.rows.find(r=>r[0]==='48085'),250000).lower.count;assert.ok((await result.innerText()).includes(expected.toLocaleString('en-US')));assert.match(await section.getByTestId('county-value-matches').innerText(),/^1 matching counties of 254/);const min=section.getByRole('spinbutton',{name:'Minimum reported value ($, optional)'}),max=section.getByRole('spinbutton',{name:'Reported value strictly below ($)'});await min.fill('250000');await max.fill('400000');const range=summarizeValueRange(countySnapshot.rows.find(r=>r[0]==='48085'),250000,400000);assert.ok((await result.innerText()).includes(range.lower.count.toLocaleString('en-US')));await section.getByRole('button',{name:'Add to comparison',exact:true}).click();await county.selectOption('48113');await section.getByRole('button',{name:'Add to comparison',exact:true}).click();const comparison=section.getByRole('region',{name:'Selected county comparison'});assert.match(await comparison.innerText(),/Collin County/);assert.match(await comparison.innerText(),/Dallas County/);await comparison.getByRole('button',{name:'Clear comparison'}).click();await min.fill('');await max.fill('250000');await county.selectOption('48085');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  console.log('PASS',width,path,'HTTP200/H1/canonical/metadata/hub/overflow');
 }
 await check(p,'/texas-rent-vs-buy-calculator');await check(p,'/texas-home-affordability-calculator');await p.locator('[data-affordability-hydrated="true"]').waitFor({timeout:90000});const term=p.locator('label').filter({has:p.getByText('Fixed loan term',{exact:true})}).locator('select');await term.focus();await term.press('Home');assert.equal(await term.inputValue(),'15');const expectedHome=calculateAffordability({annualIncome:120000,monthlyDebt:800,downPayment:60000,annualRatePercent:6.5,termYears:15,monthlyTaxesInsuranceHoa:900,maxHousingRatioPercent:28,maxTotalDebtRatioPercent:36}).possibleHomePrice;const expectedLabel=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(expectedHome);assert.ok((await p.locator('main').innerText()).includes(expectedLabel));
 assert.equal(errors.length,0,errors.join('\n'));await p.close();
 }}finally{await b.close()}
}finally{worker.kill('SIGTERM')}
