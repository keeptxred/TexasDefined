import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
export const repository='keeptxred/TexasDefined';
export function validatePins(p){
 assert.equal(p.repo,repository);assert.equal(p.ref,'refs/heads/main');assert.equal(p.event,'workflow_dispatch');
 assert.match(p.sha,/^[a-f0-9]{40}$/);assert.equal(p.checkout,p.sha);
 for(const k of ['run','attempt','ledger'])assert.match(p[k],/^[1-9][0-9]*$/);
 assert.match(p.worker,/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/);
}
export function validateLedger(p,{main,run,ledgers,statuses}){
 validatePins(p);assert.equal(main.object.sha,p.sha,'main drift');
 assert.equal(run.name,'Deploy TexasDefined production');assert.equal(run.head_branch,'main');assert.equal(run.head_repository.full_name,p.repo);
 assert.equal(run.head_sha,p.sha);assert.equal(String(run.id),p.run);assert.equal(String(run.run_attempt),p.attempt);
 assert.equal(run.status,'completed');assert.equal(run.conclusion,'success');
 const decoded=ledgers.map(x=>({...x,payload:typeof x.payload==='string'?JSON.parse(x.payload):x.payload}));
 const matches=decoded.filter(x=>String(x.payload?.source_run_id)===p.run&&String(x.payload?.source_run_attempt)===p.attempt);
 assert.equal(matches.length,1,'exact unique release ledger');
 const d=matches[0];assert.equal(String(d.id),p.ledger);assert.equal(d.sha,p.sha);
 assert.equal(d.environment,'texasdefined-verified-worker');assert.equal(d.task,'verified-worker-ledger');
 assert.equal(d.payload.commit_sha,p.sha);assert.equal(d.payload.worker_version,p.worker);
 assert.ok(Number.isFinite(Date.parse(d.payload.verified_at)));
 assert.equal(statuses[0]?.state,'success');assert.equal(statuses[0]?.environment,'texasdefined-verified-worker');
 assert.equal(statuses[0]?.description,'Complete TexasDefined production verification passed');
 assert.equal(statuses[0]?.environment_url,'https://texasdefined-site.freddy-coppola.workers.dev');
}
async function main(){
 const e=process.env,p={repo:e.GITHUB_REPOSITORY,ref:e.GITHUB_REF,event:e.GITHUB_EVENT_NAME,checkout:e.GITHUB_SHA,sha:e.EXPECTED_SOURCE_SHA,run:e.EXPECTED_DEPLOY_RUN,attempt:e.EXPECTED_DEPLOY_ATTEMPT,ledger:e.EXPECTED_LEDGER,worker:e.EXPECTED_WORKER};validatePins(p);
 assert.ok(e.GH_TOKEN);
 const headers={Authorization:'Bearer '+e.GH_TOKEN,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
 async function api(path){const res=await fetch('https://api.github.com/repos/'+repository+path,{redirect:'error',signal:AbortSignal.timeout(12000),headers});assert.equal(res.status,200,path+' required proof lookup failed');return res.json();}
 const [main,run,ledgers,statuses]=await Promise.all([api('/git/ref/heads/main'),api('/actions/runs/'+p.run),api('/deployments?environment=texasdefined-verified-worker&task=verified-worker-ledger&sha='+p.sha+'&per_page=100'),api('/deployments/'+p.ledger+'/statuses?per_page=1')]);validateLedger(p,{main,run,ledgers,statuses});
 console.log(JSON.stringify({source:p.sha,deployRun:p.run,deployAttempt:p.attempt,ledger:p.ledger,worker:p.worker,verifiedAt:ledgers.find(x=>String(x.id)===p.ledger)?.created_at}));
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])await main();
