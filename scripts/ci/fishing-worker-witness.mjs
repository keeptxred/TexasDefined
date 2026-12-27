import assert from 'node:assert/strict';
const sha=/^[0-9a-f]{40}$/;
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const pos=/^[1-9][0-9]*$/;
const environment='texasdefined-verified-worker',task='verified-worker-ledger',direct='https://texasdefined-site.freddy-coppola.workers.dev';
function payload(row){try{return typeof row.payload==='string'?JSON.parse(row.payload):row.payload}catch{return null}}
export async function resolveFishingWorkerReceipt(repository,candidate,commitStatus,request){
 assert.match(repository,/^[^/]+\/[^/]+$/);assert.match(candidate,sha);
 const status=commitStatus?.statuses?.find(x=>x.context==='texasdefined-production');assert.equal(status?.state,'success');assert.equal(commitStatus.sha,candidate);
 const prefix='https://github.com/'+repository+'/actions/runs/';
 assert.equal(typeof status.target_url,'string');assert.ok(status.target_url.startsWith(prefix));const runId=status.target_url.slice(prefix.length);assert.match(runId,pos);
 const run=await request('/actions/runs/'+runId);assert.equal(String(run.id),runId);assert.equal(run.head_sha,candidate);assert.equal(run.head_branch,'main');assert.equal(run.head_repository?.full_name,repository);assert.equal(run.name,'Deploy TexasDefined production');assert.ok(['push','workflow_dispatch'].includes(run.event));assert.ok(run.status==='in_progress'&&run.conclusion===null||run.status==='completed'&&run.conclusion==='success');
 const attempt=String(run.run_attempt);assert.match(attempt,pos);
 const rows=await request('/deployments?'+new URLSearchParams({sha:candidate,task,environment,per_page:'100'}));assert.ok(Array.isArray(rows)&&rows.length<100);
 const matching=rows.filter(row=>{const p=payload(row);assert.ok(p);return String(p.source_run_id)===runId&&String(p.source_run_attempt)===attempt});
 assert.equal(matching.length,1);const row=matching[0],p=payload(row);assert.ok(Number.isSafeInteger(row.id)&&row.id>0);assert.equal(row.sha,candidate);assert.equal(row.ref,candidate);assert.equal(row.task,task);assert.equal(row.environment,environment);assert.equal(p.commit_sha,candidate);assert.equal(p.source_run_id,runId);assert.equal(p.source_run_attempt,attempt);assert.match(p.worker_version,uuid);assert.ok(typeof p.verified_at==='string'&&Number.isFinite(Date.parse(p.verified_at)));
 const records=await request('/deployments/'+row.id+'/statuses?per_page=1');assert.ok(Array.isArray(records)&&records.length===1);const record=records[0];assert.equal(record.state,'success');assert.equal(record.environment,environment);assert.equal(record.environment_url,direct);assert.equal(record.description,'Complete TexasDefined production verification passed');
 return {sourceSha:candidate,workerVersion:p.worker_version,ledgerId:String(row.id),deployRun:runId,deployAttempt:attempt,verifiedAt:p.verified_at,ordinaryCompleted:run.status==='completed'};
}
export function requireFishingDocument(worker,headers){assert.match(worker,uuid);assert.equal(headers['x-texasdefined-worker-version'],worker);return worker;}

export function parseFishingReceipt(envValues){
 const r=JSON.parse(envValues.FISHING_WORKER_RECEIPT||'null');
 assert.ok(r);assert.match(r.requestedSourceSha,sha);assert.match(r.acceptanceMainSha,sha);assert.match(r.sourceSha,sha);assert.equal(r.requestedSourceSha,envValues.GITHUB_SHA);assert.match(r.workerVersion,uuid);assert.match(r.ledgerId,pos);assert.match(r.deployRun,pos);assert.match(r.deployAttempt,pos);assert.ok(Number.isFinite(Date.parse(r.verifiedAt)));assert.equal(typeof r.ordinaryCompleted,'boolean');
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
