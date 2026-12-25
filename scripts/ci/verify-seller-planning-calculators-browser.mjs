import assert from 'node:assert/strict';
const {chromium}=await import(process.env.SELLER_PLAYWRIGHT_MODULE);
import {spawn} from 'node:child_process';
const base='http://127.0.0.1:8793';
const worker=spawn('node_modules/.bin/wrangler',['dev','--config','dist/server/wrangler.json','--local','--ip','127.0.0.1','--port','8793','--inspector-port','0'],{stdio:'inherit',env:{...process.env,CI:'true'}});
let browser;
try {
 const end=Date.now()+180000;let ready=false;while(Date.now()<end){try{if((await fetch(base+'/texas-seller-net-proceeds-calculator',{signal:AbortSignal.timeout(10000)})).status===200){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,2000));}assert.ok(ready,'compiled seller Worker unavailable');
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox']});
 for(const width of [320,390,1366]){
  const page=await browser.newPage({viewport:{width,height:850}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  assert.equal((await page.goto(base+'/texas-seller-net-proceeds-calculator',{waitUntil:'domcontentloaded',timeout:90000})).status(),200);
  await page.locator('[data-seller-proceeds-hydrated="true"]').waitFor({timeout:90000});
  await page.getByTestId('seller-cash-A').waitFor();
  assert.match(await page.getByTestId('seller-cash-A').innerText(),/132,630/);
  await page.getByRole('spinbutton',{name:'A Mortgage payoff quote ($)',exact:true}).fill('500000');
  await page.getByText('Estimated cash needed at closing',{exact:true}).first().waitFor();
  assert.match(await page.getByTestId('seller-cash-A').innerText(),/127,370/);
  await page.getByRole('button',{name:'Copy A to B'}).click();
  assert.match(await page.getByTestId('seller-comparison').innerText(),/\$0\.00/);
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download comparison CSV'}).click()]);
  assert.equal(download.suggestedFilename(),'texas-seller-proceeds.csv');
  assert.equal(await page.locator('h1').count(),1);
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://texasdefined.com/texas-seller-net-proceeds-calculator');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.equal((await page.goto(base+'/texas-home-renovation-roi-calculator',{waitUntil:'domcontentloaded',timeout:90000})).status(),200);
  await page.locator('[data-renovation-return-hydrated="true"]').waitFor({timeout:90000});
  await page.getByTestId('reno-net-1').waitFor();
  assert.match(await page.getByTestId('reno-net-1').innerText(),/3,320/);
  await page.getByRole('spinbutton',{name:'Middle resale price lift ($)',exact:true}).fill('20000');
  assert.match(await page.getByTestId('reno-net-1').innerText(),/1,400/);
  await page.getByRole('spinbutton',{name:'Middle resale price lift ($)',exact:true}).fill('0');
  await page.getByRole('alert').waitFor();
  assert.equal(await page.getByRole('button',{name:'Download scenarios CSV'}).isDisabled(),true);
  assert.equal(await page.locator('h1').count(),1);
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://texasdefined.com/texas-home-renovation-roi-calculator');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Seller / renovation real Chromium: three viewport pairs passed.');
}finally{if(browser)await browser.close();worker.kill('SIGTERM')}
