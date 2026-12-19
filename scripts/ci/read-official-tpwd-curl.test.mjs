import assert from 'node:assert/strict';
import { diagnose } from './diagnose-tpwd-public-connectivity.mjs';
import { readOfficialTpwdText, curlOfficial } from './read-official-tpwd-text.mjs';

const A='https://tpwd.texas.gov/source';
let calls=0;
const fail=async(code)=>{throw {cause:{code}}};
const fallback=async(url,o)=>{calls++;assert.equal(url,A);assert(o.remainingMs>0&&o.remainingMs<=18000);return new Response('marker');};
const run=(request,more={})=>readOfficialTpwdText(A,{request,fallback,timeoutMs:18000,...more});
assert.equal(await run(()=>fail('ECONNREFUSED')),'marker');
await assert.rejects(run(async()=>new Response('x',{status:503})),/HTTP 503/);
await assert.rejects(run(()=>fail('CERT_HAS_EXPIRED')),/tls/);
let ticks=0;await assert.rejects(run(()=>fail('ECONNREFUSED'),{now:()=>ticks++?18001:0}),/ECONNREFUSED/);
for(const location of ['http://tpwd.texas.gov/fish','https://example.org/fish']) await assert.rejects(run(async()=>new Response(null,{status:302,headers:{location}})),/noncanonical/);
assert.equal(calls,1);
assert.equal(await run(async()=>new Response('different content')),'different content');assert.equal(calls,1);
await assert.rejects(run(()=>fail('ECONNREFUSED'),{fallback:async()=>new Response(null,{status:302,headers:{location:'https://example.org/fish'}})}),/noncanonical/);
const result=await curlOfficial(A,{headers:{accept:'text/html'},signal:new AbortController().signal,remainingMs:9000},async(bin,args,opts)=>{
assert.equal(bin,'curl');assert.equal(args[0],'--disable');assert(args.includes('=https')&&!args.includes('--location')&&!args.includes('--insecure')&&args.at(-1)===A&&opts.timeout===9000);
return {stdout:'\n302\thttps://tpwd.texas.gov/next'};
});
assert.equal(result.status,302);assert.equal(result.headers.get('location'),'https://tpwd.texas.gov/next');
console.log('9 offline transport-policy fixtures passed');
const cleanOutput=/SECRET|example\.invalid|stderr|--url/;
for (const [failure, expected] of [
  [{code:6},'dns; exit 6'], [{code:7},'connect; exit 7'],
  [{code:28},'timeout; exit 28'], [{code:35},'tls; exit 35'],
  [{code:60},'tls; exit 60'], [{code:99},'other; exit 99'],
  [{code:'ENOENT'},'missing-curl'], [{code:'ERR_CHILD_PROCESS_STDIO_MAXBUFFER'},'output-limit'],
  [{name:'AbortError'},'deadline'], [{killed:true},'child-terminated'],
  [{code:'SECRET'},'unknown'],
]) {
  await assert.rejects(curlOfficial(A,{signal:new AbortController().signal,remainingMs:9000},async()=>{
    throw Object.assign(new Error('SECRET --url https://example.invalid'), failure, {stderr:'SECRET'});
  }), error=>error.message==='official curl transport failed ('+expected+')'&&!cleanOutput.test(error.message));
}
console.log('11 offline safe curl error-classification fixtures passed');
let diagnosticRequests=0;
const report=await diagnose({env:{HTTPS_PROXY:'SECRET'},resolver:{resolve4:async()=>['10.13.8.9'],resolve6:async()=>{throw {code:'ENODATA',message:'SECRET'}}},curl:async(bin,args,opts)=>{
  assert.equal(bin,'curl');
  assert(args.includes('=https')&&!args.includes('--insecure')&&!args.includes('--ipv4')&&!args.includes('--noproxy'));
  assert(opts.timeout<=6500);
  diagnosticRequests++;
  if(args.at(-1).includes('tpwd.texas.gov')) throw {code:7,stderr:'SECRET'};
  return {stdout:'200'};
}});
assert.equal(diagnosticRequests,2);
assert.deepEqual(report.targets.map(x=>x.https),[{http:null,curl:'connect',exit:7},{http:200,curl:'ok'}]);
assert.deepEqual(report.targets[0].A,{status:'ok',count:1});
assert.deepEqual(report.targets[0].AAAA,{status:'ENODATA',count:0});
assert.equal(report.proxyEnvironment.HTTPS_PROXY,true);
assert.doesNotMatch(JSON.stringify(report),/SECRET|10\.13\.8\.9/);
await assert.rejects(curlOfficial(A,{signal:new AbortController().signal,remainingMs:9000,initialTransport:['connect:ECONNREFUSED','SECRET']},async()=>{throw {code:7};}),
  /^Error: official curl transport failed \(connect; exit 7\); initial Node connect:ECONNREFUSED$/);
console.log('failure-only connectivity diagnostic and original transport classification fixtures passed');
