import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertEvergreenPostsignContract } from './reader-postsign-contract.mjs';
import { readerPostsignScope, PRIOR_PUSH_PATHS } from './reader-postsign-scope.mjs';
import { bindExactReaderReceipt, closeExactReaderReceipt, parseReaderReceipt, requireReaderWorker, SignedReaderWorkerMismatch } from './reader-postsign-worker.mjs';
const source='8fca565d52bfd46897ce0da37f01eb5e04250853',base='85059425299d243ae12386eead2a8cb7f2dd45d8',run='52197373088',attempt='1',worker='1c73f7a2-0caf-456a-aa28-067d2d300fa8';
const env={GITHUB_REPOSITORY:'keeptxred/TexasDefined',GITHUB_REF:'refs/heads/main',GITHUB_EVENT_NAME:'push',GITHUB_SHA:source,GITHUB_RUN_ID:run,GITHUB_RUN_ATTEMPT:attempt,POST_SIGN_SOURCE_SHA:source,POSTSIGN_REQUIRED:'true'};
const p=changedFiles=>({head:source,baseline:base,changedFiles});
test('exact prior push paths, Cisco and inherited baseline, unrelated and invalid paths',()=>{
 assert.deepEqual(readerPostsignScope(p(['scripts/ci/verify-cisco-history.mjs','src/routes/article.$slug.tsx','src/data/image-rights.ts']),source),{river:true,newmans:true,evergreen:true});
 for(const [kind,paths] of Object.entries(PRIOR_PUSH_PATHS))for(const path of paths){const exact=path.replace('*','-evergreen');assert.equal(readerPostsignScope(p([exact]),source)[kind],true,path);}
 assert.deepEqual(readerPostsignScope(p(['src/data/image-rights.ts']),source),{river:false,newmans:true,evergreen:false});
 assert.deepEqual(readerPostsignScope(p(['src/routes/sitemap-foo.ts']),source),{river:false,newmans:false,evergreen:true});
 for(const path of ['src/routes/sub/sitemap-foo.ts','src/routes/sitemap-foo.tsx','src/routes/sitemap/foo.ts','src/routes/articleXslug.tsx','docs/editorial.md','.github/workflows/deploy-production.yml'])assert.deepEqual(readerPostsignScope(p([path]),source),{river:false,newmans:false,evergreen:false},path);
 assert.deepEqual(readerPostsignScope(p(['scripts/ci/reader-postsign-worker.mjs']),source),{river:true,newmans:true,evergreen:true});
 for(const q of [{...p([]),head:base},{...p([]),baseline:'bad'},p(['a','a']),p(['/a']),p(['x/../b']),p(['x//y']),p(['x\\y'])])assert.throws(()=>readerPostsignScope(q,source));
});
test('exact former evergreen main push and PR scope moves only to same successful signed ordinary',()=>{
 const receiver=readFileSync('.github/workflows/verify-remote-evergreen-production.yml','utf8');
 const ordinary=readFileSync('.github/workflows/deploy-production.yml','utf8');
 const selector=readFileSync('scripts/ci/reader-postsign-scope.mjs','utf8');
 const input={receiver,ordinary,selector};
 assert.equal(assertEvergreenPostsignContract(input),true);
 for(const [from,to] of [
  ["  workflow_call:","  push:"],
  ["  workflow_dispatch:","  workflow_dispatch:\n  push:"],
  ["        required: true","        required: false"],
  ["    - cron: '17 14 1 1,4,7,10 *'","    - cron: '18 14 1 1,4,7,10 *'"],
  ["      - 'src/routes/authors.$author.tsx'","      - 'src/routes/authors-other.tsx'"],
  ["    if: ${{ github.event_name != 'pull_request' }}","    if: ${{ always() }}"],
  ["        if: inputs.protected_source_sha != ''","        if: inputs.protected_source_sha == ''"],
  ["        if: inputs.protected_source_sha == ''","        if: inputs.protected_source_sha != ''"],
  ["          POST_SIGN_SOURCE_SHA: ${{ inputs.protected_source_sha }}","          POST_SIGN_SOURCE_SHA: ${{ github.sha }}"],
  ["        run: node scripts/ci/reader-postsign-worker.mjs --close","        run: node scripts/ci/reader-postsign-worker.mjs --bind"],
  ["          PRODUCTION_COMMIT_SHA: ${{ github.sha }}","          PRODUCTION_COMMIT_SHA: main"],
  ["        run: node scripts/ci/verify-blue-bell-history-authority.mjs --live","        run: node scripts/ci/verify-blue-bell-history-authority.mjs"],
 ]){assert.ok(receiver.includes(from),from);assert.throws(()=>assertEvergreenPostsignContract({...input,receiver:receiver.replace(from,to)}),from);}
 for(const [from,to] of [
  ["      reader_evergreen: ${{ steps.reader_postsign_scope.outputs.evergreen }}","      reader_evergreen: ${{ steps.reader_postsign_scope.outputs.river }}"],
  ["        id: reader_postsign_scope","        id: unrelated_scope"],
  ["        run: node scripts/ci/reader-postsign-scope.mjs","        run: node scripts/ci/fishing-postsign-scope.mjs"],
  ["    if: ${{ needs.deploy.result == 'success' && github.ref == 'refs/heads/main' && needs.deploy.outputs.reader_evergreen == 'true' }}","    if: ${{ needs.deploy.outputs.reader_evergreen == 'true' }}"],
  ["    uses: ./.github/workflows/verify-remote-evergreen-production.yml","    uses: ./.github/workflows/verify-live-river-authority.yml"],
  ["  verify-evergreen-postsign:","  verify-evergreen-other:"],
 ]){assert.ok(ordinary.includes(from),from);assert.throws(()=>assertEvergreenPostsignContract({...input,ordinary:ordinary.replace(from,to)}),from);}
 const currentJob=ordinary.slice(ordinary.indexOf('  verify-evergreen-postsign:'));
 for(const [from,to] of [["    needs: deploy","    needs: gsc"],["      protected_source_sha: ${{ github.sha }}","      protected_source_sha: main"],["      statuses: read","      statuses: write"]]){
  assert.ok(currentJob.includes(from),from);
  assert.throws(()=>assertEvergreenPostsignContract({...input,ordinary:ordinary.replace(currentJob,currentJob.replace(from,to))}),from);
 }
 for(const [from,to] of [[".artifacts/production-change-plan.json",".artifacts/unrelated-plan.json"],["process.env.GITHUB_SHA","process.env.UNRELATED_SHA"],["process.env.GITHUB_OUTPUT","process.env.UNRELATED_OUTPUT"],["appendFileSync(process.env.GITHUB_OUTPUT","appendFileSync(process.env.UNRELATED_OUTPUT"]]){
  assert.ok(selector.includes(from),from);
  assert.throws(()=>assertEvergreenPostsignContract({...input,selector:selector.replace(from,to)}),from);
 }
 const paths=PRIOR_PUSH_PATHS.evergreen;
 for(const bad of [paths.slice(1),[...paths,'src/routes/authors.$author.tsx'],paths.map(x=>x==='src/routes/sitemap*.ts'?'src/routes/sitemap*':x)]){
  assert.throws(()=>assertEvergreenPostsignContract({...input,priorPaths:{...PRIOR_PUSH_PATHS,evergreen:bad}}));
 }
 assert.throws(()=>assertEvergreenPostsignContract({...input,selectScope:()=>({evergreen:false})}));
 assert.throws(()=>assertEvergreenPostsignContract({...input,selectScope:()=>({evergreen:true})}));
});
function fixture(overrides={}){
 const ledgerId=123,job=456,verifiedAt='2026-12-28T00:29:11.704Z',completed='2026-12-28T00:29:12Z',calls=[];
 const status={sha:source,statuses:[{context:'texasdefined-production',state:'success',target_url:'https://github.com/keeptxred/TexasDefined/actions/runs/'+run}]};
 const runRecord={id:Number(run),head_sha:source,head_branch:'main',head_repository:{full_name:'keeptxred/TexasDefined'},name:'Deploy TexasDefined production',event:'push',status:'in_progress',conclusion:null,run_attempt:1};
 const steps=['Record verified Worker recovery target','Publish final production status'].map(name=>({name,status:'completed',conclusion:'success'}));
 const jobs={total_count:1,jobs:[{name:'deploy',id:job,run_id:Number(run),run_attempt:1,head_sha:source,status:'completed',conclusion:'success',completed_at:completed,steps}]};
 const rows=[{id:ledgerId,sha:source,ref:source,task:'verified-worker-ledger',environment:'texasdefined-verified-worker',payload:{commit_sha:source,source_run_id:run,source_run_attempt:attempt,worker_version:worker,verified_at:verifiedAt}}];
 const last=[{state:'success',environment:'texasdefined-verified-worker',environment_url:'https://texasdefined-site.freddy-coppola.workers.dev',description:'Complete TexasDefined production verification passed'}];
 const data={status,runRecord,jobs,rows,last,main:source,...overrides};let branchCalls=0;
 const request=async path=>{calls.push(path);if(path==='/branches/main')return {commit:{sha:++branchCalls===2&&data.nextMain?data.nextMain:data.main}};if(path==='/commits/'+source+'/status')return data.status;if(path==='/actions/runs/'+run)return data.runRecord;if(path.includes('/attempts/'+attempt+'/jobs'))return data.jobs;if(path.startsWith('/deployments?'))return data.rows;if(path==='/deployments/'+ledgerId+'/statuses?per_page=1')return data.last;throw Error('unexpected request '+path)};
 return {data,request,calls};
}
test('actual same-run resolver no polling, closure and strict observed document, manual unchanged',async()=>{
 const f=fixture(),r=await bindExactReaderReceipt(env,f.request);
 assert.equal(f.calls.length,7);assert.equal(r.workerVersion,worker);assert.equal(r.protectedDeployJobId,'456');assert.equal(r.ledgerId,'123');
 const e={...env,POSTSIGN_READER_RECEIPT:JSON.stringify(r)};
 assert.deepEqual(parseReaderReceipt(e),r);
 assert.equal(requireReaderWorker(r,{'x-texasdefined-worker-version':worker},'https://texasdefined.com/article/example'),worker);
 assert.equal(requireReaderWorker(r,{get:name=>name==='x-texasdefined-worker-version'?worker:null},'https://texasdefined.com/sitemap-evergreen.xml'),worker);
 for(const headers of [{},{'x-texasdefined-worker-version':'bad'},null])assert.throws(()=>requireReaderWorker(r,headers,'https://texasdefined.com'),SignedReaderWorkerMismatch);
 for(const url of ['https://example.org/','http://texasdefined.com/','bad'])assert.throws(()=>requireReaderWorker(r,{'x-texasdefined-worker-version':worker},url),SignedReaderWorkerMismatch);
 assert.deepEqual(await closeExactReaderReceipt(e,f.request),r);assert.equal(f.calls.length,9);
 assert.throws(()=>parseReaderReceipt({POSTSIGN_REQUIRED:'True'}),/Invalid signed reader mode/);
 assert.equal(parseReaderReceipt({}),null);assert.equal(parseReaderReceipt({POSTSIGN_REQUIRED:'false'}),null);assert.equal(requireReaderWorker(null,{}),null);
 assert.throws(()=>parseReaderReceipt(env),/Missing signed/);assert.throws(()=>parseReaderReceipt({...e,POSTSIGN_REQUIRED:'false'}));assert.throws(()=>parseReaderReceipt({...e,GITHUB_RUN_ATTEMPT:'2'}));
});
test('pending, failed, wrong source/run/attempt/job/ledger, stale current and failed closing receipt refuse',async()=>{
 for(const bad of [{POST_SIGN_SOURCE_SHA:base},{GITHUB_REF:'refs/heads/other'},{GITHUB_EVENT_NAME:'schedule'},{GITHUB_REPOSITORY:'other/repo'},{GITHUB_RUN_ID:'0'},{POSTSIGN_REQUIRED:'false'}])await assert.rejects(bindExactReaderReceipt({...env,...bad},fixture().request));
 for(const mutate of [
 f=>f.data.main=base,f=>f.data.nextMain=base,f=>f.data.status.statuses[0].state='pending',
 f=>f.data.runRecord.conclusion='failure',f=>f.data.runRecord.status='completed',f=>f.data.runRecord.run_attempt=2,
 f=>f.data.jobs.jobs[0].conclusion='cancelled',f=>f.data.jobs.jobs[0].name='other',f=>f.data.jobs.jobs[0].head_sha=base,
 f=>f.data.jobs.jobs[0].steps[0].conclusion='failure',f=>f.data.rows[0].payload.source_run_attempt='2',f=>f.data.rows[0].payload.worker_version='bad',
 f=>f.data.last[0].state='failure'
 ]){const f=fixture();mutate(f);await assert.rejects(bindExactReaderReceipt(env,f.request));}
 const f=fixture(),r=await bindExactReaderReceipt(env,f.request),e={...env,POSTSIGN_READER_RECEIPT:JSON.stringify(r)};
 for(const mutate of [g=>g.data.main=base,g=>g.data.last[0].state='failure',g=>g.data.last[0].description='other']){const g=fixture();mutate(g);await assert.rejects(closeExactReaderReceipt(e,g.request));}
});
