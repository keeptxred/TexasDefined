import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolveFishingWorkerReceipt } from './fishing-worker-witness.mjs';
const sha=/^[0-9a-f]{40}$/;
const pos=/^[1-9][0-9]*$/;
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const repository='keeptxred/TexasDefined';
export function exactCall(env){
 assert.equal(env.GITHUB_REPOSITORY,repository);assert.equal(env.GITHUB_REF,'refs/heads/main');assert.ok(['push','workflow_dispatch'].includes(env.GITHUB_EVENT_NAME));
 assert.match(env.POST_SIGN_SOURCE_SHA||env.GITHUB_SHA||'',sha);assert.equal(env.POST_SIGN_SOURCE_SHA||env.GITHUB_SHA,env.GITHUB_SHA);
 assert.match(env.GITHUB_RUN_ID||'',pos);assert.match(env.GITHUB_RUN_ATTEMPT||'',pos);
 return {sha:env.GITHUB_SHA,run:env.GITHUB_RUN_ID,attempt:env.GITHUB_RUN_ATTEMPT};
}
export async function bindExactReaderReceipt(env,request){
 assert.equal(env.POSTSIGN_REQUIRED,'true');assert.match(env.POST_SIGN_SOURCE_SHA||'',sha);
 const call=exactCall(env);
 assert.equal((await request('/branches/main')).commit?.sha,call.sha,'Main superseded before reader bind');
 const status=await request('/commits/'+call.sha+'/status');
 const receipt=await resolveFishingWorkerReceipt(repository,call.sha,status,request,call);
 assert.equal((await request('/branches/main')).commit?.sha,call.sha,'Main superseded during reader bind');
 return receipt;
}
export function parseReaderReceipt(env){
 assert.ok(env.POSTSIGN_REQUIRED===undefined||['true','false'].includes(env.POSTSIGN_REQUIRED),'Invalid signed reader mode');
 if(env.POSTSIGN_REQUIRED!=='true'){assert.ok(!env.POSTSIGN_READER_RECEIPT,'Unexpected signed receipt in non-signed mode');return null;}
 const call=exactCall(env),r=JSON.parse(env.POSTSIGN_READER_RECEIPT||'null');assert.ok(r,'Missing signed reader receipt');
 assert.equal(r.sourceSha,call.sha);assert.equal(r.deployRun,call.run);assert.equal(r.deployAttempt,call.attempt);
 assert.match(r.workerVersion,uuid);assert.match(r.ledgerId,pos);assert.match(r.protectedDeployJobId,pos);
 assert.ok(Number.isFinite(Date.parse(r.verifiedAt)));return r;
}
export class SignedReaderWorkerMismatch extends Error {}
export function requireReaderWorker(receipt,headers,url){
 if(!receipt)return null;
 let origin;try{origin=new URL(url).origin;}catch{}
 if(origin!=='https://texasdefined.com')throw new SignedReaderWorkerMismatch('Observed document did not have the exact production origin.');
 const worker=typeof headers?.get==='function'?headers.get('x-texasdefined-worker-version'):headers?.['x-texasdefined-worker-version'];
 if(worker!==receipt.workerVersion)throw new SignedReaderWorkerMismatch('Observed document did not have exact signed Worker identity.');
 return worker;
}
export async function closeExactReaderReceipt(env,request){
 const r=parseReaderReceipt(env);assert.ok(r);
 assert.equal((await request('/branches/main')).commit?.sha,r.sourceSha,'Source changed during signed reader checks');
 const rows=await request('/deployments/'+r.ledgerId+'/statuses?per_page=1');
 assert.ok(Array.isArray(rows)&&rows.length===1);const last=rows[0];
 assert.equal(last.state,'success');assert.equal(last.environment,'texasdefined-verified-worker');assert.equal(last.environment_url,'https://texasdefined-site.freddy-coppola.workers.dev');assert.equal(last.description,'Complete TexasDefined production verification passed');
 return r;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const env=process.env;const token=env.GH_TOKEN||env.GITHUB_TOKEN;assert.ok(token);
 const request=async p=>{const r=await fetch('https://api.github.com/repos/'+repository+p,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},signal:AbortSignal.timeout(25000)});assert.ok(r.ok,'GitHub signed reader metadata HTTP '+r.status);return r.json();};
 if(process.argv[2]==='--bind'){const r=await bindExactReaderReceipt(env,request);assert.ok(env.GITHUB_ENV);appendFileSync(env.GITHUB_ENV,'POSTSIGN_READER_RECEIPT='+JSON.stringify(r)+'\n');console.log('Exact ordinary reader receipt '+JSON.stringify(r));}
 else if(process.argv[2]==='--close'){const r=await closeExactReaderReceipt(env,request);console.log('Exact ordinary reader closing receipt '+JSON.stringify(r));}
 else throw Error('Unknown signed reader receipt mode');
}
