#!/usr/bin/env node
import test from 'node:test';
import assert from 'node:assert/strict';
import {selectLiveVerifiedRelease,PinLookupTimeout,withPinDeadline} from './pin-football-b010-production-release.mjs';
const sha='f'.repeat(40),old='123e4567-e89b-42d3-a456-426614174000';
const current='123e4567-e89b-42d3-a456-426614174001';
const proof=(worker,commit=sha)=>({id:778,sha:commit,environment:'texasdefined-verified-worker',
  payload:{commit_sha:commit,worker_version:worker,source_run_id:'1234567',
    verified_at:'2026-10-29T03:40:00Z'}});
test('pins current live Worker to exact historical source SHA and verified ledger',()=>{
  const accepted=selectLiveVerifiedRelease([proof(old),proof(current)],current);
  assert.equal(accepted?.worker,current);
  assert.equal(accepted?.sha,sha);
  assert.equal(accepted?.runId,1234567);
});
test('refuses to attribute published Worker to a newer github commit',()=>{
  const mismatched=proof(old);
  mismatched.payload.commit_sha='e'.repeat(40);
  assert.equal(selectLiveVerifiedRelease([mismatched],old),null);
  assert.equal(selectLiveVerifiedRelease([proof(old)],current),null);
  assert.equal(selectLiveVerifiedRelease([proof(old)],''),null);
});
test('reject malformed or untrusted deployment metadata',()=>{
  assert.equal(selectLiveVerifiedRelease([{...proof(old),payload:'not json'}],old),null);
  assert.equal(selectLiveVerifiedRelease([{...proof(old),environment:'staging'}],old),null);
  const missing=proof(old);missing.payload.source_run_id='';
  assert.equal(selectLiveVerifiedRelease([missing],old),null);
});

const ownTimeout=()=>Object.assign(new Error('request deadline'),{name:'TimeoutError'});
const rejected=(name,message)=>Object.assign(new Error(message),{name});
test('a completed lookup returns its value without changing the supplied deadline',async()=>{
  const signal={aborted:false};let observed;
  const actual=await withPinDeadline('verified deployment run',async supplied=>{
    assert.equal(supplied,signal);
    return {status:200,head_sha:sha,worker:current};
  },{createSignal:ms=>{observed=ms;return signal;}});
  assert.equal(observed,12000);
  assert.deepEqual(actual,{status:200,head_sha:sha,worker:current});
});
for(const stage of ['canonical Worker header','verified ledger listing','verified ledger status','verified deployment run']){
  test(stage+' defers only its own aborted deadline',async()=>{
    const reason=ownTimeout(), signal={aborted:false,reason:null};
    let elapsed=10;
    await assert.rejects(withPinDeadline(stage,async supplied=>{
      assert.equal(supplied,signal);
      elapsed=12010;
      supplied.aborted=true;supplied.reason=reason;
      throw reason;
    },{createSignal:()=>signal,now:()=>elapsed}),e=>
      e instanceof PinLookupTimeout && e.cause===reason &&
      e.message===stage+' timed out after 12000 ms');
  });
}
test('a timeout while consuming a response body is also stage-specific',async()=>{
  const reason=ownTimeout(),signal={aborted:false};
  await assert.rejects(withPinDeadline('verified ledger listing',async s=>{
    s.aborted=true;s.reason=reason;
    throw rejected('AbortError','body consumption was aborted');
  },{createSignal:()=>signal}),PinLookupTimeout);
});
test('a nominal response delivered after its own deadline is not accepted',async()=>{
  const reason=ownTimeout();
  await assert.rejects(withPinDeadline('canonical Worker header',async s=>{
    s.aborted=true;s.reason=reason;
    return {status:200,worker:current};
  },{createSignal:()=>({aborted:false})}),PinLookupTimeout);
});
for(const [label,error,signal] of [
  ['HTTP 403',new Error('Required GitHub verified-source lookup failed: 403'),{aborted:false}],
  ['HTTP 503',new Error('Required GitHub verified-source lookup failed: 503'),{aborted:false}],
  ['foreign TimeoutError',rejected('TimeoutError','foreign timeout'),{aborted:false}],
  ['foreign AbortError',rejected('AbortError','foreign abort'),{aborted:false}],
  ['foreign cancellation',rejected('AbortError','canceled'),{aborted:true,reason:rejected('AbortError','canceled')}],
  ['independent reset despite timer',new Error('ECONNRESET'),{aborted:true,reason:ownTimeout()}],
  ['malformed response',new SyntaxError('JSON parse failed'),{aborted:false}],
]){
  test(label+' remains a hard failure, not a deadline deferral',async()=>{
    await assert.rejects(withPinDeadline('verified ledger status',async()=>{throw error;},
      {createSignal:()=>signal}),actual=>actual===error);
  });
}
test('real Native AbortSignal.timeout causes a stage-specific deferral',async()=>{
  // Native timeout timers are unref'd: keep this isolated fixture alive.
  const keepAlive=setTimeout(()=>{},1000);
  try{
    await assert.rejects(withPinDeadline('native deadline fixture',signal=>
      new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true})),
      {timeoutMs:5}),e=>e instanceof PinLookupTimeout&&e.cause?.name==='TimeoutError'&&
        /^native deadline fixture timed out after [0-9]+ ms$/.test(e.message));
  }finally{clearTimeout(keepAlive);}
});
