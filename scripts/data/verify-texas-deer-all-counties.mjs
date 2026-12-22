#!/usr/bin/env node
/** Cycle through every TPWD county rules page without mirroring legal advice.
 * Live TPWD pages remain the legal authority. Each county is checked once per
 * eleven daily batches, with no heavy Worker-side scans or paid API dependency.
 */
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const execFileAsync=promisify(execFile);

const nodeTransportCodes = Object.freeze({
  ENOTFOUND:'dns', EAI_AGAIN:'dns', ECONNREFUSED:'connect', ENETUNREACH:'network', EHOSTUNREACH:'network',
  ECONNRESET:'connection', EPIPE:'connection', ETIMEDOUT:'timeout', UND_ERR_CONNECT_TIMEOUT:'timeout',
  UND_ERR_HEADERS_TIMEOUT:'timeout', UND_ERR_BODY_TIMEOUT:'timeout', UND_ERR_SOCKET:'connection',
  CERT_HAS_EXPIRED:'tls', DEPTH_ZERO_SELF_SIGNED_CERT:'tls', ERR_TLS_CERT_ALTNAME_INVALID:'tls',
  UNABLE_TO_VERIFY_LEAF_SIGNATURE:'tls'
});
function nodeFailureCode(error) {
  const pending=[error], seen=new Set(), matches=new Set();
  for(let examined=0;examined<12&&pending.length;examined++){
    const item=pending.shift();
    if(!item||typeof item!=='object'||seen.has(item))continue;
    seen.add(item);
    if(Object.hasOwn(nodeTransportCodes,item.code))matches.add(nodeTransportCodes[item.code]+':'+item.code);
    if(item.name==='TimeoutError')matches.add('timeout:TimeoutError');
    if(item.cause)pending.push(item.cause);
    if(Array.isArray(item.errors))pending.push(...item.errors.slice(0,4));
  }
  return matches.size?[...matches].sort().join(','):'unclassified';
}
const curlCategories=Object.freeze({5:'proxy-dns',6:'dns',7:'connect',22:'http',28:'timeout',35:'tls',51:'tls',56:'receive',60:'tls',77:'tls',83:'tls',90:'tls'});
function curlFailureCode(error) {
  const code=error?.code;
  if(error?.killed===true)return 'timeout:terminated';
  if(!Number.isInteger(code)||code<1||code>125)return 'verification-or-process:unclassified';
  return (curlCategories[code]??'process')+':'+code;
}
function countyTransportFailure(countyName,nodeError,curlError){
  return countyName+': Node '+nodeFailureCode(nodeError)+'; curl '+curlFailureCode(curlError);
}


const countySource=fs.readFileSync('src/data/texas-places.ts','utf8');
const names=countySource.match(/const COUNTY_NAMES = \x60([^\x60]+)\x60\.split\('\|'\);/)?.[1]?.split('|');
if (!names || names.length !== 254 || new Set(names).size !== 254) {
  throw new Error('Texas county registry changed: expected 254 distinct county names.');
}
const slug=(name)=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const counties=names.map(name=>({name,slug:slug(name),tpwdSlug:name==='La Salle'?'lasalle':slug(name)}));
// TPWD's 2026–27 county pages for El Paso and Hudspeth list mule deer,
// but do not list a white-tailed deer season. Fail closed if that changes.
const WITHOUT_WHITETAIL_SEASON = new Set(['El Paso', 'Hudspeth']);
const BATCH_SIZE=24, BATCHES=Math.ceil(counties.length/BATCH_SIZE);
if(BATCHES!==11)throw new Error('Expected eleven balanced TPWD county batches');
const shards=Array.from({length:BATCHES},(_,i)=>counties.slice(i*BATCH_SIZE,(i+1)*BATCH_SIZE));
const unique=new Set(shards.flat().map(x=>x.slug));
if(unique.size!==254)throw new Error('The county source coverage map is incomplete or contains duplicates.');
const season=JSON.parse(fs.readFileSync('src/data/hunting/deer-season-dates.json','utf8'));
const clean=(s)=>s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|#160);/gi,' ').replace(/&amp;/gi,'&').replace(/\s+/g,' ').trim();
function checkCountyContent(county,html){
  const text=clean(html);
  if(text.length<250)throw new Error('Official TPWD county page unexpectedly short');
  if(!text.includes(String(season.startYear))&&!text.includes(String(season.startYear+1)))
    throw new Error('TPWD county page did not identify the governed hunting season');
  const heading=clean(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]??'');
  const expected=county.name+' '+season.startYear+'-'+(season.startYear+1)+' Hunting Seasons';
  if(!heading.startsWith(expected))throw new Error('TPWD county identity or season mismatch');
  if(WITHOUT_WHITETAIL_SEASON.has(county.name)){
    // The two exceptions require affirmative, identity-matched evidence, not a
    // generic 200 response. A new deer heading forces review rather than
    // silently accepting changed legal conditions.
    if(!/Mule Deer/i.test(text)||!/Bag Limit/i.test(text)||/White-tailed Deer/i.test(text))
      throw new Error('TPWD exceptional county deer season or identity changed; review official rules');
    return 'official county page verified: no white-tailed deer section';
  }
  if(!/White-tailed Deer/i.test(text)||!/Bag Limit/i.test(text))
    throw new Error('TPWD county deer/bag regulation headings were missing');
  return 'white-tailed deer heading verified';
}
function retryableTransport(error){
  return (error instanceof TypeError||error?.name==='TimeoutError')&&
    /^(?:(?:dns|connect|network|connection|timeout):[A-Z_a-z0-9]+)(?:,(?:dns|connect|network|connection|timeout):[A-Z_a-z0-9]+)*$/.test(nodeFailureCode(error));
}
async function readOfficialCounty(url,request,curlRequest,pause){
  let error;
  for(let attempt=0;attempt<3;attempt++){
    if(attempt)await pause(attempt*3000);
    try{return await request(url);}
    catch(e){if(!retryableTransport(e))throw e;error=e;}
  }
  try{return await curlRequest(url);}
  catch(fallback){throw new Error(countyTransportFailure('',error,fallback).slice(2));}
}
if(process.argv.includes('--self-test')){
  assert.equal(shards.length,11);
  assert.equal(shards.flat().length,254);
  assert.equal(shards[0].length,24);
  assert.equal(shards[10].length,14);
  assert.equal(counties.find(x=>x.name==='La Salle').tpwdSlug,'lasalle');
  assert.equal(counties.find(x=>x.name==='DeWitt').tpwdSlug,'dewitt');
  assert.ok(shards.every(group=>group.every(x=>x.tpwdSlug)));
  assert.equal(WITHOUT_WHITETAIL_SEASON.size,2);
  const fixture=(name,species)=>'<html><h1>'+name+' '+season.startYear+'-'+(season.startYear+1)+' Hunting Seasons</h1><h2>'+species+'</h2><p>General Season Bag Limit 1 buck all seasons combined. '+('Official TPWD published rules. '.repeat(15))+'</p></html>';
  assert.match(checkCountyContent({name:'El Paso'},fixture('El Paso','Mule Deer')),/no white-tailed deer/);
  assert.match(checkCountyContent({name:'Hudspeth'},fixture('Hudspeth','Mule Deer')),/no white-tailed deer/);
  assert.match(checkCountyContent({name:'Tarrant'},fixture('Tarrant','White-tailed Deer')),/white-tailed deer heading/);
  assert.throws(()=>checkCountyContent({name:'El Paso'},fixture('El Paso','White-tailed Deer')));
  assert.throws(()=>checkCountyContent({name:'Hudspeth'},fixture('Hudspeth','Quail')));
  assert.throws(()=>checkCountyContent({name:'Tarrant'},fixture('Tarrant','Mule Deer')));
  assert.throws(()=>checkCountyContent({name:'Tarrant'},fixture('Wrong County','White-tailed Deer')));
  assert.throws(()=>checkCountyContent({name:'El Paso'},fixture('Wrong County','Mule Deer')));
  const privateWitness='curl --header secret-token https://example.test/private?token=abc';
  const nodeFailure=new TypeError(privateWitness,{cause:{errors:[{code:'ECONNREFUSED',message:privateWitness},{code:'https://example.test/private'}]}});
  assert.equal(countyTransportFailure('Fixture',nodeFailure,{code:7,stderr:privateWitness,cmd:privateWitness}),'Fixture: Node connect:ECONNREFUSED; curl connect:7');
  assert.equal(curlFailureCode({code:22,stderr:privateWitness}),'http:22');
  assert.equal(curlFailureCode({code:60,stderr:privateWitness}),'tls:60');
  assert.equal(curlFailureCode({code:28,stderr:privateWitness}),'timeout:28');
  assert.equal(curlFailureCode({code:'7',message:privateWitness}),'verification-or-process:unclassified');
  assert.equal(curlFailureCode({killed:true,message:privateWitness}),'timeout:terminated');
  assert.equal(nodeFailureCode({cause:{code:'constructor',message:privateWitness}}),'unclassified');
  const staleFallback=new Error('TPWD county identity or season mismatch; '+privateWitness);
  assert.equal(countyTransportFailure('Fixture',nodeFailure,staleFallback),'Fixture: Node connect:ECONNREFUSED; curl verification-or-process:unclassified');

  const realConnect=new TypeError('fixture',{cause:{code:'UND_ERR_CONNECT_TIMEOUT'}});
  const tls=new TypeError('fixture',{cause:{code:'ERR_TLS_CERT_ALTNAME_INVALID'}});
  for(const failed of [new Error('HTTP 503'),new Error('TPWD county identity or season mismatch'),tls,new TypeError('unknown')]){
    let requests=0, fallback=0;
    await assert.rejects(readOfficialCounty('fixture',async()=>{requests++;throw failed;},async()=>{fallback++;},async()=>{}),e=>e===failed);
    assert.deepEqual([requests,fallback],[1,0]);
  }
  let requests=0, fallback=0;
  assert.equal(await readOfficialCounty('fixture',async()=>{requests++;throw realConnect;},async()=>{fallback++;return 'valid fixture';},async()=>{}),'valid fixture');
  assert.deepEqual([requests,fallback],[3,1]);
  requests=0;
  await assert.rejects(readOfficialCounty('fixture',async()=>{if(++requests===1)throw realConnect;throw new Error('HTTP 503');},async()=>{throw new Error('incorrect fallback');},async()=>{}),/HTTP 503/);
  assert.equal(requests,2);
  console.log('TPWD deer 254-county/11-batch coverage, official route contracts and sanitized transport diagnostics passed.');
  process.exit(0);
}
const now=new Date();
const batch=process.env.TPWD_COUNTY_BATCH==='all'?-1:
  process.env.TPWD_COUNTY_BATCH!==undefined?Number(process.env.TPWD_COUNTY_BATCH):
  Math.floor(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate())/86400000)%BATCHES;
if(batch!==-1&&(!Number.isInteger(batch)||batch<0||batch>=BATCHES))throw new Error('Invalid county batch');
const selected=batch===-1?counties:shards[batch];
const evidencePath=process.env.TPWD_COUNTY_EVIDENCE_PATH;
if(evidencePath&&batch===-1)throw new Error('Evidence mode requires one bounded county batch');
async function validateCounty(county){
  const url='https://tpwd.texas.gov/regulations/outdoor-annual/regs/counties/'+county.tpwdSlug+'/';
  function checked(body,status,effective,transport){
    if(!Number.isInteger(status)||status<200||status>299||new URL(effective).origin!=='https://tpwd.texas.gov')throw new Error('Official HTTPS source identity/status mismatch');
    if(evidencePath&&(status!==200||effective!==url))throw new Error('Official evidence requires the exact HTTPS URL and HTTP 200');
    const verdict=checkCountyContent(county,body.toString('utf8'));
    return {county:county.name,url:effective,status,transport,verdict,bytes:body.length,seasonStart:season.startYear,
      when:new Date().toISOString(),sha256:evidencePath?createHash('sha256').update(body).digest('hex'):null};
  }
  try {
    return await readOfficialCounty(url,async target=>{
      const response=await fetch(target,{
        headers:{accept:'text/html','user-agent':'TexasDefined-deer-county-rules-health/1.0'},
        signal:AbortSignal.timeout(18000),
      });
      if(!response.ok)throw new Error('HTTP '+response.status);
      if(new URL(response.url).origin!=='https://tpwd.texas.gov')throw new Error('Official county page redirected off TPWD HTTPS');
      return checked(Buffer.from(await response.arrayBuffer()),response.status,response.url,'node');
    },async target=>{
      const {stdout}=await execFileAsync('curl',[
        '--silent','--show-error','--fail','--compressed','--max-time','25',
        '--proto','=https','--user-agent','TexasDefined-deer-county-rules-health/1.0',
        '--header','Accept: text/html','--write-out','\n__TD_STATUS__%{http_code}\n__TD_URL__%{url_effective}',target
      ],{encoding:'buffer',timeout:30000,maxBuffer:2*1024*1024});
      const marker=stdout.lastIndexOf('\n__TD_STATUS__');
      const m=marker<0?null:stdout.subarray(marker).toString('utf8').match(/^\n__TD_STATUS__(\d{3})\n__TD_URL__([^\r\n]+)$/);
      if(!m||m[1]!=='200'||m[2]!==url)throw new Error('Curl source identity/status mismatch');
      const result=checked(stdout.subarray(0,marker),200,m[2],'curl');
      console.log('TPWD independent transport verified: '+county.name);
      return result;
    },ms=>new Promise(resolve=>setTimeout(resolve,ms)));
  } catch(e) {
    const message=e.message??String(e);
    throw new Error(county.name+': '+(message.startsWith('Node ')?message:String(e).slice(0,200)));
  }
}
const failures=[], evidence=[];
let cursor=0;
async function boundedWorker(){
  for(;;){
    const index=cursor++;
    if(index>=selected.length)return;
    const county=selected[index];
    try{const row=await validateCounty(county);if(evidencePath)evidence[index]=row;console.log('TPWD county verified: '+county.name+' ('+row.verdict+')');}
    catch(error){failures.push(String(error));console.error(String(error));}
  }
}
await Promise.all(Array.from({length:Math.min(3,selected.length)},()=>boundedWorker()));
console.log(JSON.stringify({verified:selected.length-failures.length,total:selected.length,batch:batch===-1?'all':batch,allCountyCount:counties.length,failures:failures.slice(0,254)}));
if(failures.length)process.exitCode=1;
else if(evidencePath)fs.writeFileSync(evidencePath,JSON.stringify(evidence,null,2)+'\n',{flag:'wx'});
