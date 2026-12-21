import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {requireTransportOnlyCountyIncident,parseNativeCountySummary,requireExactRecoveryRows} from './recover-texas-deer-8358.mjs';

const names=fs.readFileSync(new URL('../../src/data/texas-places.ts',import.meta.url),'utf8')
  .match(/const COUNTY_NAMES = \x60([^\x60]+)\x60\.split\('\|'\);/)?.[1]?.split('|');
const scope=names.slice(48,72);
const repo='keeptxred/TexasDefined';
const source='38380faa89558cce80e8d46e3b120e4378f416fc';
const run={id:50698122288,run_attempt:1,workflow_id:415208118,path:'.github/workflows/verify-texas-deer-all-counties.yml',repository:{full_name:repo},head_branch:'main',head_sha:source,event:'push',status:'completed',conclusion:'failure'};
const job={id:156440535126,run_id:run.id,name:'exception-regression-batches (2)',status:'completed',conclusion:'failure',steps:[{name:'Validate actual official TPWD pages for previous regression batch',status:'completed',conclusion:'failure'}]};
const summary={verified:0,total:24,batch:2,allCountyCount:254,failures:scope.map(county=>'Error: '+county+': Node timeout:UND_ERR_CONNECT_TIMEOUT; curl connect:7')};
const line='2026-12-21T00:06:55.3849801Z '+JSON.stringify(summary);
const meta={repo,source,batch:2,run,job,summary,countyNames:names};
const at=new Date();
const current={run_started_at:new Date(at-60000).toISOString()};
const rows=scope.map((county,index)=>({
  county,url:'https://tpwd.texas.gov/regulations/outdoor-annual/regs/counties/'+county.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'/',
  status:200,seasonStart:2026,transport:'node',sha256:(index+1).toString(16).padStart(64,'0'),bytes:12345,when:at.toISOString(),verdict:'white-tailed deer heading verified'
}));

test('authenticate exact native failure shape and then verify all 24 official witnesses',()=>{
  assert.deepEqual(parseNativeCountySummary('unrelated runner header\n'+line+'\npost-step'),summary);
  assert.deepEqual(requireTransportOnlyCountyIncident(meta),scope);
  assert.doesNotThrow(()=>requireExactRecoveryRows(rows,scope,current,2026));
});
for(const [label,fn] of [
  ['duplicate terminal log',()=>parseNativeCountySummary(line+'\n'+line)],
  ['missing terminal log',()=>parseNativeCountySummary('nonreceipt')],
  ['unrelated native job',()=>requireTransportOnlyCountyIncident({...meta,job:{...job,id:9}})],
  ['different run attempt',()=>requireTransportOnlyCountyIncident({...meta,run:{...run,run_attempt:2}})],
  ['HTTP is not transport',()=>requireTransportOnlyCountyIncident({...meta,summary:{...summary,failures:[summary.failures[0].replace('connect:7','http:22'),...summary.failures.slice(1)]}})],
  ['TLS is not eligible transport',()=>requireTransportOnlyCountyIncident({...meta,summary:{...summary,failures:[summary.failures[0].replace('connect:7','tls:60'),...summary.failures.slice(1)]}})],
  ['missing county row',()=>requireExactRecoveryRows(rows.slice(1),scope,current,2026)],
  ...Object.entries({county:'Wrong county',url:'https://example.org',status:404,when:'2020-01-01',seasonStart:2025,sha256:rows[1].sha256,bytes:10,verdict:'generic 200',transport:'proxy'}).map(([field,value])=>[field,()=>requireExactRecoveryRows([{...rows[0],[field]:value},...rows.slice(1)],scope,current,2026)])
]){
  test('reject '+label,()=>assert.throws(fn));
}

// Exercise the exact deployed verifier at its native, offline entry point.
// It covers HTTP, semantic, TLS and unknown failures without retry or curl;
// known transport fallback; and a semantic error after a transport failure.
test('actual verifier self-test runs all six transport-policy controls without a source request',()=>{
  const run=spawnSync(process.execPath,['scripts/data/verify-texas-deer-all-counties.mjs','--self-test'],{encoding:'utf8',timeout:15000});
  assert.ifError(run.error);
  assert.equal(run.status,0,run.stdout+'\n'+run.stderr);
  assert.match(run.stdout,/sanitized transport diagnostics passed/);
});
