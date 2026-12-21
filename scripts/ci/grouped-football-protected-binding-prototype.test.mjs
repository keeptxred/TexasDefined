import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bindGroupedWaveEvidence,githubProtectedRead} from './grouped-football-protected-binding-prototype.mjs';
const fixture=()=>{
 const sourceCommit='a'.repeat(40),workerVersion='e3eb303b-acfa-42c4-95fe-706f36bc3fc1',ledgerId=902,deployRun=901,deployAttempt=2,waveDigest='3'.repeat(64);
 const lanes=[42,43].map((batch,i)=>({batch,slugs:Array.from({length:25},(_,n)=>'fixture-'+batch+'-'+n),chromeRun:910,chromeAttempt:1,chromeJob:920+i,artifactId:930+i}));
 const manifestGitBlob='b'.repeat(40),manifestPath='docs/football-authority/preparation/BATCH042-043-GROUPED-WAVE.json',sealed={sourceCommit,workerVersion,deployRun,deployAttempt,ledgerId,waveDigest,lanes,manifestGitBlob,manifestPath};
 const ordinary={id:deployRun,name:'Deploy TexasDefined production',run_attempt:deployAttempt,head_sha:sourceCommit,head_branch:'main',path:'.github/workflows/deploy-production.yml',status:'completed',conclusion:'success',head_repository:{full_name:'keeptxred/TexasDefined'},event:'push'};
 const ledger=[{id:ledgerId,sha:sourceCommit,task:'verified-worker-ledger',environment:'texasdefined-verified-worker',payload:JSON.stringify({source_run_id:deployRun,source_run_attempt:deployAttempt,worker_version:workerVersion,commit_sha:sourceCommit})}];
 const step=name=>({name,status:'completed',conclusion:'success'});
 const jobs=lanes.map(l=>({id:l.chromeJob,name:'chrome-b'+l.batch,run_id:l.chromeRun,run_attempt:l.chromeAttempt,status:'completed',conclusion:'success',steps:['Resolve exact live Worker to verified GitHub source SHA','Verify exact cohort in real Chrome','Upload original cohort evidence'].map(step)}));
 const refs={
  '/git/ref/heads/main':{object:{sha:sourceCommit}},
  ['/contents/'+manifestPath+'?ref='+sourceCommit]:{sha:manifestGitBlob},
  ['/actions/runs/'+deployRun]:ordinary,
  ['/commits/'+sourceCommit+'/status']:{statuses:[{context:'texasdefined-production',state:'success',target_url:'https://github.com/keeptxred/TexasDefined/actions/runs/'+deployRun}]},
  ['/deployments?environment=texasdefined-verified-worker&task=verified-worker-ledger&sha='+sourceCommit+'&per_page=100']:ledger,
  ['/deployments/'+ledgerId+'/statuses?per_page=1']:[{state:'success',environment:'texasdefined-verified-worker',environment_url:'https://texasdefined-site.freddy-coppola.workers.dev',description:'Complete TexasDefined production verification passed'}],
  ['/actions/runs/'+deployRun+'/attempts/'+deployAttempt+'/jobs?per_page=100']:{jobs:[{name:'deploy',run_id:deployRun,run_attempt:deployAttempt,conclusion:'success',steps:[step('Record verified Worker recovery target')]}]},
  '/actions/runs/910':{...ordinary,id:910,run_attempt:1,path:'.github/workflows/verify-football-grouped-wave-production.yml',event:'workflow_run'},
  '/actions/runs/910/attempts/1/jobs?per_page=100':{jobs}
 };
 for(const [i,l] of lanes.entries())refs['/actions/artifacts/'+l.artifactId]={id:l.artifactId,name:'football-b'+l.batch+'-grouped-live-chrome-evidence',size_in_bytes:100+i,digest:'sha256:'+String(i+1).repeat(64),created_at:'2026-12-21T05:01:00Z',expired:false,workflow_run:{id:l.chromeRun,head_sha:sourceCommit,head_branch:'main'}};
 const origins=['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'].map(origin=>({origin,workerVersion,status:200}));
 const opts={sealed,get:async p=>{const k=p.replace('/repos/keeptxred/TexasDefined','');if(!(k in refs))throw Error('missing fixture '+k);return structuredClone(refs[k]);},readLiveOrigins:async()=>structuredClone(origins),
 auditOriginal:async (pins,rel,l)=>{const reportSha256=(l.batch===42?'4':'5').repeat(64);return {bytes:pins.artifactBytes,zipSha256:pins.artifactSha256,reportSha256,decodedUnique:75,independent:true,auditInvocationDigest:String(l.batch).repeat(32),pixelDigests:Array.from({length:75},(_,i)=>(100*l.batch+i).toString(16).padStart(64,'0')),receipt:{...rel,...pins,reportSha256,slugs:l.slugs}};}};
 return {opts,refs,jobs,origins,ledger};
};
test('internally consistent protected receipt binds both exact lane artifacts',async()=>{const {opts}=fixture(),r=await bindGroupedWaveEvidence(opts);assert.deepEqual(r.trustedNativePins.map(x=>x.artifactId),[930,931]);});
for(const [name,alter] of [
 ['main drift',f=>f.refs['/git/ref/heads/main'].object.sha='c'.repeat(40)],
 ['wrong native run attempt',f=>f.refs['/actions/runs/901'].run_attempt=1],
 ['wrong source',f=>f.refs['/actions/runs/910'].head_sha='d'.repeat(40)],
 ['unsupported workflow event',f=>f.refs['/actions/runs/910'].event='pull_request'],
 ['wrong ledger source attempt',f=>f.ledger[0].payload=f.ledger[0].payload.replace('"source_run_attempt":2','"source_run_attempt":1')],
 ['duplicate ledger',f=>f.ledger.push(f.ledger[0])],
 ['no ledger success',f=>f.refs['/deployments/902/statuses?per_page=1'][0].state='failure'],
 ['native evidence step skipped',f=>f.jobs[0].steps[1].conclusion='skipped'],
 ['artifact from wrong run',f=>f.refs['/actions/artifacts/931'].workflow_run.id++],
 ['artifact expired',f=>f.refs['/actions/artifacts/931'].expired=true],
 ['artefact wrong hash',f=>{const a=f.opts.auditOriginal;f.opts.auditOriginal=async(...x)=>({...await a(...x),zipSha256:'e'.repeat(64)});}],
 ['receipt wrong shared source',f=>{const a=f.opts.auditOriginal;f.opts.auditOriginal=async(...x)=>{let d=await a(...x);d.receipt.sourceCommit='d'.repeat(40);return d;};}],
 ['duplicate digest',f=>f.refs['/actions/artifacts/931'].digest=f.refs['/actions/artifacts/930'].digest],
 ['reused audit invocation',f=>{const a=f.opts.auditOriginal;f.opts.auditOriginal=async(...x)=>({...await a(...x),auditInvocationDigest:'b'.repeat(64)});}],
 ['reused decoded pixel across cohorts',f=>{const a=f.opts.auditOriginal;f.opts.auditOriginal=async(...x)=>{const d=await a(...x);if(x[2].batch===43)d.pixelDigests[0]=(4200).toString(16).padStart(64,'0');return d;};}],
 ['duplicate decoded pixel within one cohort',f=>{const a=f.opts.auditOriginal;f.opts.auditOriginal=async(...x)=>{const d=await a(...x);if(x[2].batch===42)d.pixelDigests[1]=d.pixelDigests[0];return d;};}],
 ['late rotation',f=>{let n=0;f.opts.readLiveOrigins=async()=>{let v=structuredClone(f.origins);if(n++)v[0].workerVersion='wrong';return v;};}],
 ['same school across lanes',f=>f.opts.sealed.lanes[1].slugs[0]=f.opts.sealed.lanes[0].slugs[0]]
])test(name+' fails closed',async()=>{const f=fixture();alter(f);await assert.rejects(bindGroupedWaveEvidence(f.opts));});
test('GitHub adapter rejects out-of-repo path and API failures',async()=>{let calls=0;const api=githubProtectedRead('fixture-token',async()=>{calls++;return {ok:false,status:403};});await assert.rejects(api('https://other.example/'),/invalid/);await assert.rejects(api('/repos/keeptxred/TexasDefined/actions/runs/901'),/403/);assert.equal(calls,1);});
