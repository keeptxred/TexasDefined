import test from 'node:test';import assert from 'node:assert/strict';
import {produce,locateArtifact,recover} from './handoff-county-protected-production.mjs';
const repo='keeptxred/TexasDefined',merge='b'.repeat(40),prior='c'.repeat(40),i={repo,sourceRun:'51767082405',pr:'8486',validatedSha:'a'.repeat(40)};
const path='src/data/property/county-property-enrichment.generated.ts',runId='51778515053',attempt='1';
const pr={number:8486,title:'Refresh verified Texas county property-tax data',user:{login:'github-actions[bot]'},head:{ref:'automation/county-property-refresh-51767082405',sha:i.validatedSha,repo:{full_name:repo}},base:{ref:'main',repo:{full_name:repo}},merged:true,state:'closed',merged_at:'2026-12-25T11:55:09Z',merge_commit_sha:merge};
const commit={sha:merge,parents:[{sha:prior},{sha:i.validatedSha}],files:[{filename:path,status:'modified'}]};
const run=(name,id)=>({name,id:Number(id),head_branch:'main',head_repository:{full_name:repo},head_sha:prior,status:'completed',conclusion:'success',run_attempt:1});
const meta={id:17484085045,name:'county-protected-merge-handoff-'+runId+'-'+attempt,expired:false,size_in_bytes:400,digest:'sha256:'+'d'.repeat(64),workflow_run:{id:Number(runId),head_sha:prior,head_branch:'main'}};
const currentRun={id:31,name:'Deploy TexasDefined production',head_sha:merge,head_branch:'main',head_repository:{full_name:repo},status:'queued'};
const manifest={schema:1,repo,finisherRun:runId,finisherAttempt:attempt,sourceRun:i.sourceRun,sourceSha:prior,sourceAttempt:attempt,pr:i.pr,validatedSha:i.validatedSha,merge,prior,pins:{[path]:{prior:'e'.repeat(40),current:'f'.repeat(40)}}};
function fixture(opts={}){
 const state={dispatches:0,reads:0,waits:0};const calls={async api(p){
  if(p.startsWith('/pulls/'))return opts.pr??pr;
  if(p.startsWith('/commits/'))return opts.commit??commit;
  if(p.startsWith('/contents/'))return {sha:p.endsWith(prior)?'e'.repeat(40):p.endsWith(i.validatedSha)&&opts.changedHead?'d'.repeat(40):'f'.repeat(40)};
  if(p.startsWith('/git/ref/'))return {object:{sha:opts.main??merge}};
  if(p.includes('/artifacts?'))return opts.artifacts??{total_count:1,artifacts:[meta]};
  if(p=== '/actions/runs/'+i.sourceRun)return opts.source??run('Refresh county property data',i.sourceRun);
  if(p=== '/actions/runs/'+runId)return opts.finisher??run('Finish County Property Refresh Validation',runId);
  if(p.startsWith('/actions/workflows/')){state.reads++;return opts.runs??{total_count:0,workflow_runs:[]}}
  throw Error('unexpected path '+p)
 },async dispatch(sha){assert.equal(sha,merge);state.dispatches++;if(opts.dispatchError)throw Error('ambiguous')},async wait(){state.waits++}};
 return {state,calls};
}
test('producer only records exact actual bot merge and validated blobs',async()=>{const f=fixture();assert.deepEqual(await produce(i,{...f.calls,finisherRun:runId,finisherAttempt:attempt}),manifest);assert.equal(f.state.dispatches,0)});
test('exact approved artifact is located, successful run required',async()=>{assert.deepEqual(await locateArtifact(fixture().calls.api,runId,attempt),meta)});
test('no-op has no artifact and does not queue recovery',async()=>{assert.equal(await locateArtifact(fixture({artifacts:{total_count:0,artifacts:[]}}).calls.api,runId,attempt),null)});
test('wrong artifact digest, identity, duplicate or failed source rejected',async()=>{for(const opts of [{artifacts:{total_count:1,artifacts:[{...meta,digest:'bad'}]}},{artifacts:{total_count:1,artifacts:[{...meta,workflow_run:{...meta.workflow_run,id:1}}]}},{artifacts:{total_count:2,artifacts:[meta,meta]}},{finisher:{...run('Finish County Property Refresh Validation',runId),conclusion:'failure'}},{finisher:{...run('Finish County Property Refresh Validation',runId),head_branch:'other'}}])await assert.rejects(locateArtifact(fixture(opts).calls.api,runId,attempt))});
test('one exact current protected merge dispatches once',async()=>{const f=fixture();assert.deepEqual(await recover({...f.calls,artifact:meta,manifest,runId,attempt}),{status:'dispatched',merge,artifact:meta.id});assert.equal(f.state.dispatches,1);assert.equal(f.state.reads,2)});
for(const status of ['queued','in_progress','waiting','pending','requested','completed']){
 test('existing exact '+status+' suppresses duplicate',async()=>{const f=fixture({runs:{total_count:1,workflow_runs:[{...currentRun,status,conclusion:status==='completed'?'success':null}]}});assert.equal((await recover({...f.calls,artifact:meta,manifest,runId,attempt})).status,'existing');assert.equal(f.state.dispatches,0)});
}
test('superseded merge skipped',async()=>{const f=fixture({main:'d'.repeat(40)});assert.equal((await recover({...f.calls,artifact:meta,manifest,runId,attempt})).status,'superseded');assert.equal(f.state.dispatches,0)});
for(const [n,opts] of Object.entries({
 unapprovedPr:{pr:{...pr,user:{login:'other'}}},wrongHead:{pr:{...pr,head:{...pr.head,sha:'d'.repeat(40)}}},noMerge:{pr:{...pr,state:'open',merged:false}},wrongMergeParent:{commit:{...commit,parents:[{sha:prior},{sha:'d'.repeat(40)}]}},wrongFile:{commit:{...commit,files:[{filename:'.github/workflows/deploy-production.yml',status:'modified'}]}},incompleteRuns:{runs:{total_count:1,workflow_runs:[]}},wrongRunSha:{runs:{total_count:1,workflow_runs:[{...currentRun,head_sha:'d'.repeat(40)}]}},changedHead:{changedHead:true},dispatchError:{dispatchError:true}
})){test(n,async()=>{const f=fixture(opts);await assert.rejects(recover({...f.calls,artifact:meta,manifest,runId,attempt}));assert.equal(f.state.dispatches,n==='dispatchError'?1:0)})}
test('forged attempt, source, prior or current blob pin rejected',async()=>{for(const m of [{...manifest,finisherAttempt:'2'},{...manifest,sourceSha:'d'.repeat(40)},{...manifest,prior:'d'.repeat(40)},{...manifest,pins:{[path]:{prior:'a'.repeat(40),current:'f'.repeat(40)}}}]){const f=fixture();await assert.rejects(recover({...f.calls,artifact:meta,manifest:m,runId,attempt}));assert.equal(f.state.dispatches,0)}});
