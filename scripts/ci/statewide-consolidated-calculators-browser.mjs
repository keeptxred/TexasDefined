import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {estimateTexasTitle} from '../../src/lib/financial/texas-title-premium.ts';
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
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' horizontal overflow');
};
try{
 let ready=false;for(let i=0;i<60;i++){try{const r=await fetch(origin+'/decide/financial-tools');if(r.ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,1500))}assert.ok(ready,'local compiled Worker unavailable');
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox']});
 try{for(const width of [320,390,1366]){const p=await b.newPage({viewport:{width,height:950}});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await check(p,'/decide/financial-tools');
 for(const path of paths)assert.ok(await p.locator('a[href="'+path+'"]').count()>=1,path+' hub discovery');
 await check(p,'/property');for(const path of paths)assert.ok(await p.locator('a[href="'+path+'"]').count()>=1,path+' property discovery');
 for(const path of paths){
  await check(p,path);
  assert.ok(await p.locator('a[href="/decide/financial-tools"]').count()>=1,path+' return to hub');
  if(path==='/texas-title-insurance-calculator'){
   await p.getByLabel(/Owner policy face amount/).fill('25000');await p.getByLabel(/Loan policy face amount/).fill('0');assert.ok((await p.locator('main').innerText()).includes(new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(estimateTexasTitle({ownerFace:25000,loanFace:0,confirmsR5:false,residentialSurveyAmendment:false}).totalCents/100)));
  }else if(path==='/texas-acreage-converter'){
   const a=p.getByLabel('Area',{exact:true});await a.fill('2');assert.ok((await p.locator('main').innerText()).includes('87,120'));
  }else if(path==='/texas-investor-market-finder'){
   await p.getByLabel(/Search place name or Census GEOID/).fill('0500000US48201');assert.ok((await p.locator('table').first().innerText()).includes('Harris County'));
   assert.ok(await p.locator('a[href="/browse/cities"]').count());
  }else if(path==='/texas-investor-property-screener'){
   await p.getByRole('button',{name:'Open free county value screener'}).click();const section=p.locator('[aria-labelledby="county-housing-value-title"]');await section.getByLabel('County',{exact:true}).selectOption('48085');assert.ok((await section.innerText()).includes('Collin County'));assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  console.log('PASS',width,path,'HTTP200/H1/canonical/metadata/hub/overflow');
 }
 await check(p,'/texas-rent-vs-buy-calculator');await check(p,'/texas-home-affordability-calculator');
 assert.equal(errors.length,0,errors.join('\n'));await p.close();
 }}finally{await b.close()}
}finally{worker.kill('SIGTERM')}
