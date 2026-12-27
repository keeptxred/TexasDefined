import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {calculateRental,calculateBrrrr,rentalDefaults,brrrrDefaults} from '../../src/lib/financial/rental-investment.ts';
import {calculateRentalHold} from '../../src/lib/financial/rental-hold.ts';
const {chromium}=createRequire('/tmp/texasdefined-rental-qa/package.json')('playwright-core');
const origin='http://127.0.0.1:8797';
const worker=spawn('node_modules/.bin/wrangler',['dev','--config','dist/server/wrangler.json','--local','--ip','127.0.0.1','--port','8797','--inspector-port','0'],{stdio:'inherit',env:{...process.env,CI:'true'}});
try{
 const end=Date.now()+180000;while(Date.now()<end){try{if((await fetch(origin+'/texas-rental-property-calculator',{signal:AbortSignal.timeout(10000)})).status===200)break}catch{}await new Promise(r=>setTimeout(r,2000));}
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox']});
 try{
  for(const [slug,mode,defaults,compute] of [['texas-rental-property-calculator','rental',rentalDefaults,calculateRental],['texas-brrrr-calculator','brrrr',brrrrDefaults,calculateBrrrr]])for(const width of [320,390,1366]){
   const page=await b.newPage({viewport:{width,height:950},acceptDownloads:true});
   try{
    const response=await page.goto(origin+'/'+slug,{waitUntil:'domcontentloaded',timeout:90000});assert.equal(response.status(),200);
    await page.getByRole('heading',{name:'Scenario results'}).waitFor();
    await page.locator('section[data-hydrated="true"]').waitFor({timeout:90000});
    assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://texasdefined.com/'+slug);
    const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
    const marker=page.getByText('Monthly cash flow after debt and reserve:',{exact:false});
    assert.ok((await marker.innerText()).includes(money(compute(defaults).result.monthlyCashFlow)));
    const field=page.getByLabel('Expected monthly rent ($)',{exact:true});await field.fill('');await page.getByText('Correct the highlighted inputs to calculate',{exact:false}).waitFor();await field.fill('0');
    assert.ok((await marker.innerText()).includes(money(compute({...defaults,monthlyRent:0}).result.monthlyCashFlow)));
    await page.getByRole('button',{name:'Save comparison in this session'}).click();await field.fill('1900');assert.ok((await marker.innerText()).includes(money(compute({...defaults,monthlyRent:1900}).result.monthlyCashFlow)));assert.ok(await page.getByText('Saved:',{exact:false}).count()>0);
    const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export results CSV'}).click();assert.equal((await download).suggestedFilename(),mode+'-scenario.csv');
    await page.getByRole('button',{name:'Reset example'}).click();assert.ok((await marker.innerText()).includes(money(compute(defaults).result.monthlyCashFlow)));
    const hold=page.locator('[data-rental-hold-projection]');
    if(mode==='rental'){
      assert.equal(await hold.count(),1);
      await hold.locator('summary').click();
      await hold.getByText('Enter all five assumptions to see the multi-year scenario.').waitFor();
      const assumptions={years:5,rentGrowth:0,costGrowth:0,valueGrowth:-10,sellingCostRate:6};
      for(const [key,value] of Object.entries(assumptions)) await hold.locator('#rental-hold-'+key).fill(String(value));
      const expected=calculateRentalHold(defaults,assumptions).rows.at(-1);
      const dollars=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
      await hold.getByText('At year 5:',{exact:false}).waitFor();
      assert.ok((await hold.getByText('At year 5:',{exact:false}).innerText()).includes(dollars(expected.netResult)));
      assert.equal(await hold.locator('tbody tr').count(),5);
      assert.ok((await marker.innerText()).includes(money(compute(defaults).result.monthlyCashFlow)));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'open hold table overflow '+width);
      await hold.locator('#rental-hold-years').fill('21');await hold.getByRole('alert').waitFor();
      assert.equal(await hold.locator('tbody tr').count(),0);
      await hold.getByRole('button',{name:'Clear hold assumptions'}).click();
      await hold.getByText('Enter all five assumptions to see the multi-year scenario.').waitFor();
    }else assert.equal(await hold.count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'horizontal overflow '+slug+' '+width);
    console.log('PASS',slug,width,'SSR/canonical/engine/empty/zero/scenario/export/reset/overflow');
   }finally{await page.close()}
  }
 }finally{await b.close()}
}finally{worker.kill('SIGTERM')}
