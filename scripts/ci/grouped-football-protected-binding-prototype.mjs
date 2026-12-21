// Prototype. Run only from a protected job with read-only Actions, contents and deployments access.
const repo='keeptxred/TexasDefined';
const root='/repos/'+repo;
const deployPath='.github/workflows/deploy-production.yml';
const groupedPath='.github/workflows/verify-football-grouped-wave-production.yml';
const workerHost='https://texasdefined-site.freddy-coppola.workers.dev';
const ghRun=id=>'https://github.com/'+repo+'/actions/runs/'+id;
const need=(x,s)=>{if(!x)throw new Error(s);};
const isId=x=>Number.isSafeInteger(x)&&x>0;
const isCommit=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const isDigest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const own=(x)=>x?.toLowerCase()===repo.toLowerCase();
const stamped=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
const step=(j,name)=>j.steps?.filter(s=>s.name===name&&s.status==='completed'&&s.conclusion==='success').length===1;
const unique=(a)=>Array.isArray(a)&&new Set(a).size===a.length;
const stableRun=(r,id,attempt,sha,path,allowed)=>r.id===id&&r.run_attempt===attempt&&r.head_sha===sha&&r.head_branch==='main'&&r.path?.split('@')[0]===path&&r.status==='completed'&&r.conclusion==='success'&&own(r.head_repository?.full_name)&&allowed.includes(r.event);
const checkWorker=(x,value)=>x.status===200&&x.workerVersion===value;

// HTTP read adapter never takes a caller-controlled host/route; token is used
// only for GitHub API, no redirects. Release endpoints below are fixed reads.
export function githubProtectedRead(token, fetchImpl=fetch) {
 need(typeof token==='string'&&token.length>0,'GitHub protected read token missing');
 return async path=>{
  need(path.startsWith(root+'/')&&!/[\\#\r\n]/.test(path),'invalid GitHub repository read');
  const r=await fetchImpl('https://api.github.com'+path,{method:'GET',redirect:'error',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}});
  need(r.ok,'GitHub protected metadata unavailable HTTP '+r.status);
  return r.json();
 };
}

// sealed describes candidate identity, not artifact assertions. get must be githubProtectedRead
// in native Actions. auditOriginal independently downloads unmodified archive through its native
// artifact ID, validates all report/PNG/viewport/source/index rows, and emits its own digest and receipt.
export async function bindGroupedWaveEvidence({sealed,get,auditOriginal,readLiveOrigins}) {
 const {sourceCommit,workerVersion,deployRun,deployAttempt,ledgerId,waveDigest,lanes,manifestPath,manifestGitBlob}=sealed;
 need(isCommit(sourceCommit)&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(workerVersion??'')&&[deployRun,deployAttempt,ledgerId].every(isId)&&isDigest(waveDigest)&&isCommit(manifestGitBlob),'sealed release pins invalid');
 need(manifestPath==='docs/football-authority/preparation/BATCH042-043-GROUPED-WAVE.json','wrong protected manifest path');
 need(Array.isArray(lanes)&&lanes.length===2&&lanes[0].batch===42&&lanes[1].batch===43&&lanes.every(l=>Array.isArray(l.slugs)&&l.slugs.length===25&&unique(l.slugs)&&[l.chromeRun,l.chromeAttempt,l.chromeJob,l.artifactId].every(isId))&&unique(lanes.flatMap(l=>l.slugs)),'exact two sealed cohort identities');
 for(const f of ['chromeJob','artifactId'])need(unique(lanes.map(l=>l[f])),'cross-cohort reused '+f);
 const read=p=>get(root+p), main=async()=>need((await read('/git/ref/heads/main')).object?.sha===sourceCommit,'protected main changed');
 const origins=async()=>{
   const r=await readLiveOrigins();
   need(Array.isArray(r)&&r.length===2&&unique(r.map(x=>x.origin))&&r.every(x=>['https://texasdefined.com',workerHost].includes(x.origin)&&checkWorker(x,workerVersion)),'current exact Worker at both origins');
 };
 await main();
 const [contents,ordinary,status,ledgerRows,ledgerStatus]=await Promise.all([
   read('/contents/'+manifestPath+'?ref='+sourceCommit),
   read('/actions/runs/'+deployRun),
   read('/commits/'+sourceCommit+'/status'),
   read('/deployments?environment=texasdefined-verified-worker&task=verified-worker-ledger&sha='+sourceCommit+'&per_page=100'),
   read('/deployments/'+ledgerId+'/statuses?per_page=1'),
 ]);
 need(contents.sha===manifestGitBlob,'sealed manifest Git blob mismatch');
 need(stableRun(ordinary,deployRun,deployAttempt,sourceCommit,deployPath,['push','workflow_dispatch'])&&ordinary.name==='Deploy TexasDefined production','ordinary protected deploy run identity');
 const signals=status.statuses?.filter(x=>x.context==='texasdefined-production')??[];
 need(signals.length===1&&signals[0].state==='success'&&signals[0].target_url===ghRun(deployRun),'ordinary exact current production success');
 const payload=x=>typeof x.payload==='string'?JSON.parse(x.payload):x.payload;
 const exact=ledgerRows.filter(x=>x.sha===sourceCommit&&x.task==='verified-worker-ledger'&&x.environment==='texasdefined-verified-worker'&&Number(payload(x)?.source_run_id)===deployRun&&Number(payload(x)?.source_run_attempt)===deployAttempt);
 need(exact.length===1&&exact[0].id===ledgerId&&payload(exact[0]).commit_sha===sourceCommit&&payload(exact[0]).worker_version===workerVersion,'exact immutable deploy ledger/attempt/Worker');
 const ls=ledgerStatus[0];need(ls?.state==='success'&&ls.environment==='texasdefined-verified-worker'&&ls.environment_url===workerHost&&ls.description==='Complete TexasDefined production verification passed','latest immutable ledger success');
 const deployJobs=await read('/actions/runs/'+deployRun+'/attempts/'+deployAttempt+'/jobs?per_page=100');
 need(deployJobs.jobs?.some(x=>x.name==='deploy'&&x.run_id===deployRun&&x.run_attempt===deployAttempt&&x.conclusion==='success'&&step(x,'Record verified Worker recovery target')),'native deploy job did not execute verified ledger publication');
 await origins();
 const r=await Promise.all(lanes.map(async l=>{
  const [chrome,jobs,artifact]=await Promise.all([read('/actions/runs/'+l.chromeRun),read('/actions/runs/'+l.chromeRun+'/attempts/'+l.chromeAttempt+'/jobs?per_page=100'),read('/actions/artifacts/'+l.artifactId)]);
  need(stableRun(chrome,l.chromeRun,l.chromeAttempt,sourceCommit,groupedPath,['workflow_run','workflow_dispatch']),'exact protected Chrome run/attempt/source B'+l.batch);
  const job=jobs.jobs?.filter(x=>x.id===l.chromeJob&&x.name==='chrome-b'+l.batch&&x.run_id===l.chromeRun&&x.run_attempt===l.chromeAttempt&&x.status==='completed'&&x.conclusion==='success')??[];
  need(job.length===1&&['Resolve exact live Worker to verified GitHub source SHA','Verify exact cohort in real Chrome','Upload original cohort evidence'].every(x=>step(job[0],x)),'Chrome required steps did not execute B'+l.batch);
  need(artifact.id===l.artifactId&&artifact.name==='football-b'+l.batch+'-grouped-live-chrome-evidence'&&artifact.expired===false&&isId(artifact.size_in_bytes)&&/^sha256:[a-f0-9]{64}$/.test(artifact.digest??'')&&artifact.workflow_run?.id===l.chromeRun&&artifact.workflow_run.head_sha===sourceCommit&&artifact.workflow_run.head_branch==='main'&&stamped(artifact.created_at),'original GitHub artifact binding B'+l.batch);
  const trusted={batch:l.batch,chromeRun:l.chromeRun,chromeAttempt:l.chromeAttempt,chromeJob:l.chromeJob,artifactId:artifact.id,artifactBytes:artifact.size_in_bytes,artifactSha256:artifact.digest.slice(7)};
  const audited=await auditOriginal(Object.freeze({...trusted}),Object.freeze({...sealed,lanes:undefined}),Object.freeze({...l}));
  need(audited.bytes===trusted.artifactBytes&&audited.zipSha256===trusted.artifactSha256&&isDigest(audited.reportSha256)&&audited.decodedUnique===75&&audited.independent===true,'original independently decoded archive B'+l.batch);
  need(isDigest(audited.auditInvocationDigest)&&Array.isArray(audited.pixelDigests)&&audited.pixelDigests.length===75&&audited.pixelDigests.every(isDigest)&&unique(audited.pixelDigests),'independent audit invocation/pixel evidence B'+l.batch);
  const pin={...trusted,reportSha256:audited.reportSha256};
  for(const [key,value] of Object.entries(pin))need(audited.receipt?.[key]===value,'audited receipt mismatch '+key);
  for(const key of ['sourceCommit','workerVersion','deployRun','deployAttempt','ledgerId','waveDigest'])need(audited.receipt[key]===sealed[key],'audited release mismatch '+key);
  need(JSON.stringify(audited.receipt.slugs)===JSON.stringify(l.slugs),'audited receipt school roster mismatch');
  return {pin,receipt:audited.receipt,auditInvocationDigest:audited.auditInvocationDigest,pixelDigests:audited.pixelDigests};
 }));
 for(const f of ['artifactSha256','reportSha256'])need(unique(r.map(x=>x.pin[f])),'cross-cohort duplicate '+f);
 need(unique(r.map(x=>x.auditInvocationDigest))&&unique(r.flatMap(x=>x.pixelDigests)),'cross-cohort duplicate independent audit/pixel evidence');
 await origins();await main();
 return {release:{sourceCommit,workerVersion,deployRun,deployAttempt,ledgerId,waveDigest},trustedNativePins:r.map(x=>x.pin),receipts:r.map(x=>x.receipt)};
}
