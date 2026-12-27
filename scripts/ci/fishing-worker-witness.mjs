import assert from 'node:assert/strict';
const sha=/^[0-9a-f]{40}$/;
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const pos=/^[1-9][0-9]*$/;
const environment='texasdefined-verified-worker',task='verified-worker-ledger',direct='https://texasdefined-site.freddy-coppola.workers.dev';
function payload(row){try{return typeof row.payload==='string'?JSON.parse(row.payload):row.payload}catch{return null}}
export async function resolveFishingWorkerReceipt(repository,candidate,commitStatus,request,expectedCall=null){
 assert.match(repository,/^[^/]+\/[^/]+$/);assert.match(candidate,sha);
 const status=commitStatus?.statuses?.find(x=>x.context==='texasdefined-production');assert.equal(status?.state,'success');assert.equal(commitStatus.sha,candidate);
 const prefix='https://github.com/'+repository+'/actions/runs/';
 assert.equal(typeof status.target_url,'string');assert.ok(status.target_url.startsWith(prefix));const runId=status.target_url.slice(prefix.length);assert.match(runId,pos);
 const run=await request('/actions/runs/'+runId);assert.equal(String(run.id),runId);assert.equal(run.head_sha,candidate);assert.equal(run.head_branch,'main');assert.equal(run.head_repository?.full_name,repository);assert.equal(run.name,'Deploy TexasDefined production');assert.ok(['push','workflow_dispatch'].includes(run.event));const manualRunEligible=run.status==='in_progress'&&run.conclusion===null||run.status==='completed'&&run.conclusion==='success';
 // A reusable job can start between the successful deployment job and the
 // aggregate run lifecycle catching up. Require the exact completed deploy
 // job from this attempt; never infer deployment success from queue state.
 const liveStates=['queued','in_progress','waiting','pending','requested'];
 const safeLifecycle=(value,allowed)=>value===null?'null':allowed.includes(value)?value:'unknown';
 const diagnostic=()=>safeLifecycle(run.status,[...liveStates,'completed'])+'/'+safeLifecycle(run.conclusion,['success','failure','cancelled','timed_out','action_required','skipped','neutral','stale','startup_failure']);
 assert.ok(expectedCall?(manualRunEligible||liveStates.includes(run.status)&&run.conclusion===null):manualRunEligible,'Ineligible ordinary lifecycle '+diagnostic());
 const attempt=String(run.run_attempt);assert.match(attempt,pos);
 let deployJob=null;
 if(expectedCall){
  assert.ok(expectedCall.sha===candidate&&expectedCall.run===runId&&expectedCall.attempt===attempt,'Reused fishing caller does not match exact signed ordinary identity.');
  const jobs=await request('/actions/runs/'+runId+'/attempts/'+attempt+'/jobs?per_page=100');
  assert.ok(Array.isArray(jobs?.jobs)&&jobs.jobs.length===jobs.total_count&&jobs.total_count>0&&jobs.total_count<100,'Incomplete ordinary attempt job evidence');
  const matches=jobs.jobs.filter(j=>j.name==='deploy');assert.equal(matches.length,1,'Exactly one ordinary deployment job required');deployJob=matches[0];
  assert.ok(Number.isSafeInteger(deployJob.id)&&deployJob.id>0);assert.equal(String(deployJob.run_id),runId);assert.equal(String(deployJob.run_attempt),attempt);assert.equal(deployJob.head_sha,candidate);assert.equal(deployJob.status,'completed');assert.equal(deployJob.conclusion,'success');assert.ok(typeof deployJob.completed_at==='string'&&Number.isFinite(Date.parse(deployJob.completed_at)));
  for(const name of ['Record verified Worker recovery target','Publish final production status']){const steps=deployJob.steps?.filter(s=>s.name===name)||[];assert.equal(steps.length,1,'Missing exact protected deployment step '+name);assert.equal(steps[0].status,'completed');assert.equal(steps[0].conclusion,'success');}
 }
 const rows=await request('/deployments?'+new URLSearchParams({sha:candidate,task,environment,per_page:'100'}));assert.ok(Array.isArray(rows)&&rows.length<100);
 const matching=rows.filter(row=>{const p=payload(row);assert.ok(p);return String(p.source_run_id)===runId&&String(p.source_run_attempt)===attempt});
 assert.equal(matching.length,1);const row=matching[0],p=payload(row);assert.ok(Number.isSafeInteger(row.id)&&row.id>0);assert.equal(row.sha,candidate);assert.equal(row.ref,candidate);assert.equal(row.task,task);assert.equal(row.environment,environment);assert.equal(p.commit_sha,candidate);assert.equal(p.source_run_id,runId);assert.equal(p.source_run_attempt,attempt);assert.match(p.worker_version,uuid);assert.ok(typeof p.verified_at==='string'&&Number.isFinite(Date.parse(p.verified_at)));
 const records=await request('/deployments/'+row.id+'/statuses?per_page=1');assert.ok(Array.isArray(records)&&records.length===1);const record=records[0];assert.equal(record.state,'success');assert.equal(record.environment,environment);assert.equal(record.environment_url,direct);assert.equal(record.description,'Complete TexasDefined production verification passed');
 if(deployJob)assert.ok(Date.parse(p.verified_at)<=Date.parse(deployJob.completed_at),'Signed Worker ledger is newer than its completed deployment job');
 return {sourceSha:candidate,...(deployJob?{protectedDeployJobId:String(deployJob.id)}:{}),workerVersion:p.worker_version,ledgerId:String(row.id),deployRun:runId,deployAttempt:attempt,verifiedAt:p.verified_at,ordinaryCompleted:run.status==='completed'};
}
export function requireFishingDocument(worker,headers){assert.match(worker,uuid);assert.equal(headers['x-texasdefined-worker-version'],worker);return worker;}

export function parseFishingReceipt(envValues){
 const r=JSON.parse(envValues.FISHING_WORKER_RECEIPT||'null');
 assert.ok(r);assert.match(r.requestedSourceSha,sha);assert.match(r.acceptanceMainSha,sha);assert.match(r.sourceSha,sha);assert.equal(r.requestedSourceSha,envValues.GITHUB_SHA);assert.match(r.workerVersion,uuid);assert.match(r.ledgerId,pos);assert.match(r.deployRun,pos);assert.match(r.deployAttempt,pos);assert.ok(Number.isFinite(Date.parse(r.verifiedAt)));assert.equal(typeof r.ordinaryCompleted,'boolean');if(r.protectedDeployJobId!==undefined)assert.match(r.protectedDeployJobId,pos);
 return r;
}
export function observeFishingDocuments(page,origin,receipt){
 const documents=[];
 page.on('response',response=>{
  try{const request=response.request();if(request.resourceType()!=='document'||request.frame()!==page.mainFrame())return;
  const url=new URL(response.url());documents.push({origin:url.origin,path:url.pathname,query:url.search,status:response.status(),worker:response.headers()['x-texasdefined-worker-version']??null});}catch(error){documents.push({observationError:String(error).slice(0,150)});}
 });
 return documents;
}
export function verifyFishingDocuments(documents,origin,receipt,requiredPaths){
 assert.ok(Array.isArray(documents)&&documents.length>0);assert.ok(requiredPaths.length>0);
 for(const doc of documents){
  assert.equal(doc.origin,origin);
  if(doc.status>=300&&doc.status<400&&doc.status!==304){if(doc.worker!==null)requireFishingDocument(receipt.workerVersion,{'x-texasdefined-worker-version':doc.worker});continue;}
  assert.equal(doc.status,200);requireFishingDocument(receipt.workerVersion,{'x-texasdefined-worker-version':doc.worker});
 }
 const finalDocs=documents.filter(d=>d.status===200);assert.ok(finalDocs.length>0);assert.equal(documents.at(-1).status,200);assert.equal(finalDocs[0].path,requiredPaths[0]);
 for(const path of requiredPaths)assert.ok(finalDocs.some(x=>x.path===path),'Expected existing document navigation '+path);
 return {openingObservedDocument:finalDocs[0],closingObservedDocument:finalDocs.at(-1),allObservedDocuments:documents};
}
