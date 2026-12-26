import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {appendFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
export const REPO='keeptxred/TexasDefined';
const allowed=new Set(['src/data/property/county-property-enrichment.generated.ts','src/data/property/county-property-supplement.server.ts','src/data/property/county-appraisal-directory.generated.json']);
const shaPattern=/^[a-f0-9]{40}$/;
const idPattern=/^[1-9][0-9]*$/;
const active=new Set(['queued','in_progress','waiting','pending','requested']);
export function validateInputs(i){
 assert.equal(i.repo,REPO);assert.match(i.sourceRun,idPattern);assert.match(i.pr,idPattern);assert.match(i.validatedSha,shaPattern);
}
export function verifyPr(i,p){
 validateInputs(i);assert.equal(String(p.number),i.pr);
 assert.equal(p.user?.login,'github-actions[bot]');assert.equal(p.title,'Refresh verified Texas county property-tax data');
 assert.equal(p.head?.ref,'automation/county-property-refresh-'+i.sourceRun);
 assert.equal(p.head?.repo?.full_name,i.repo);assert.equal(p.head?.sha,i.validatedSha);assert.equal(p.base?.ref,'main');assert.equal(p.base?.repo?.full_name,i.repo);
 if(!p.merged){assert.equal(p.state,'open','PR closed without a protected merge');return null;}
 assert.equal(p.state,'closed');assert.ok(Number.isFinite(Date.parse(p.merged_at)));
 assert.match(p.merge_commit_sha,shaPattern);
 return p.merge_commit_sha;
}
export function verifyMerge(i,merge,commit){
 assert.equal(commit.sha,merge);assert.equal(commit.parents?.length,2,'not an ordinary merge commit');
 assert.equal(commit.parents[1].sha,i.validatedSha,'validated PR head not exact merge parent');
 assert.match(commit.parents[0].sha,shaPattern);
 assert.ok(Array.isArray(commit.files)&&commit.files.length>0&&commit.files.length<=allowed.size,'unexpected merge file count');
 const files=commit.files.map(x=>x.filename);assert.equal(new Set(files).size,files.length);
 for(const f of commit.files){assert(allowed.has(f.filename),'unexpected county merge path');assert.equal(f.status,'modified','automated merge must modify established county data paths');}
}
export function matchingProtectedRun(i,merge,response){
 assert.ok(Number.isSafeInteger(response.total_count)&&response.total_count>=0&&response.total_count<=100);
 assert.ok(Array.isArray(response.workflow_runs));assert.equal(response.total_count,response.workflow_runs.length,'incomplete run list');
 let found=null;
 for(const r of response.workflow_runs){
  assert.equal(r.head_sha,merge);assert.equal(r.head_branch,'main');assert.equal(r.head_repository?.full_name,i.repo);assert.equal(r.name,'Deploy TexasDefined production');assert.ok(Number.isSafeInteger(r.id)&&r.id>0);
  if(active.has(r.status)||(r.status==='completed'&&r.conclusion==='success'))found??=r.id;
  else assert.equal(r.status,'completed','unrecognized deployment status');
 }return found;
}

export function verifyRun(r,kind,id,attempt){
 assert.equal(String(r.id),id);assert.equal(r.name,kind);
 assert.equal(r.head_branch,'main');assert.equal(r.head_repository?.full_name,REPO);
 assert.equal(r.status,'completed');assert.equal(r.conclusion,'success');
 assert.match(String(r.run_attempt),idPattern);
 if(attempt)assert.equal(String(r.run_attempt),attempt);
 assert.match(r.head_sha,shaPattern);
}
export async function exactPins(api,merge,validatedSha,prior,files){
 const pins={};
 for(const path of files){
  const read=async ref=>(await api('/contents/'+path+'?ref='+ref)).sha;
  const [oldSha,newSha,validated]=await Promise.all([read(prior),read(merge),read(validatedSha)]);
  for(const s of [oldSha,newSha,validated])assert.match(s,shaPattern);
  assert.equal(newSha,validated,'merged county blob differs from validated head');
  assert.notEqual(oldSha,newSha,'unchanged file in merged diff');
  pins[path]={prior:oldSha,current:newSha};
 }
 return pins;
}
export async function produce(i,{api,wait,finisherRun,finisherAttempt}){
 validateInputs(i);assert.match(finisherRun,idPattern);assert.match(finisherAttempt,idPattern);
 const source=await api('/actions/runs/'+i.sourceRun);verifyRun(source,'Refresh county property data',i.sourceRun);
 let merge=null;
 for(let n=0;n<12;n++){merge=verifyPr(i,await api('/pulls/'+i.pr));if(merge)break;if(n<11)await wait(10000);}
 assert.ok(merge,'Protected bot auto-merge was not observed within 110 seconds; no artifact or dispatch');
 const commit=await api('/commits/'+merge);verifyMerge(i,merge,commit);
 const prior=commit.parents[0].sha;
 const pins=await exactPins(api,merge,i.validatedSha,prior,commit.files.map(x=>x.filename).sort());
 return {schema:1,repo:REPO,finisherRun,finisherAttempt,sourceRun:i.sourceRun,sourceSha:source.head_sha,sourceAttempt:String(source.run_attempt),pr:i.pr,validatedSha:i.validatedSha,merge,prior,pins};
}
export async function locateArtifact(api,runId,attempt){
 assert.match(runId,idPattern);assert.match(attempt,idPattern);
 const run=await api('/actions/runs/'+runId);verifyRun(run,'Finish County Property Refresh Validation',runId,attempt);
 const name='county-protected-merge-handoff-'+runId+'-'+attempt;
 const list=await api('/actions/runs/'+runId+'/artifacts?name='+name+'&per_page=100');
 assert.ok(Array.isArray(list.artifacts)&&Number.isSafeInteger(list.total_count)&&list.total_count===list.artifacts.length);
 const matches=list.artifacts.filter(x=>x.name===name);
 assert.equal(matches.length,list.artifacts.length);assert.ok(matches.length<=1,'ambiguous county handoff');
 if(!matches.length)return null;
 const a=matches[0];assert.equal(a.expired,false);assert.ok(Number.isSafeInteger(a.id)&&a.id>0);
 assert.ok(Number.isSafeInteger(a.size_in_bytes)&&a.size_in_bytes>0&&a.size_in_bytes<1048576);
 assert.match(a.digest,/^sha256:[a-f0-9]{64}$/);assert.equal(a.workflow_run?.id,Number(runId));assert.equal(a.workflow_run?.head_sha,run.head_sha);assert.equal(a.workflow_run?.head_branch,'main');
 return a;
}
export async function recover({api,dispatch,artifact,manifest,runId,attempt,wait}){
 assert.ok(manifest&&manifest.schema===1);
 const i={repo:manifest.repo,sourceRun:manifest.sourceRun,pr:manifest.pr,validatedSha:manifest.validatedSha};
 validateInputs(i);assert.equal(manifest.finisherRun,runId);assert.equal(manifest.finisherAttempt,attempt);
 const source=await api('/actions/runs/'+i.sourceRun);verifyRun(source,'Refresh county property data',i.sourceRun,manifest.sourceAttempt);assert.equal(source.head_sha,manifest.sourceSha);
 const merge=verifyPr(i,await api('/pulls/'+i.pr));assert.ok(merge,'handoff PR is not merged');assert.equal(merge,manifest.merge);
 const commit=await api('/commits/'+merge);verifyMerge(i,merge,commit);assert.equal(manifest.prior,commit.parents[0].sha);
 const pins=await exactPins(api,merge,i.validatedSha,manifest.prior,commit.files.map(x=>x.filename).sort());assert.deepEqual(manifest.pins,pins,'prior/new county source blob pins mismatch');
 const runPath='/actions/workflows/deploy-production.yml/runs?branch=main&head_sha='+merge+'&per_page=100';
 for(let n=0;n<2;n++){
  const current=(await api('/git/ref/heads/main')).object?.sha;assert.match(current,shaPattern);
  if(current!==merge)return {status:'superseded',merge,current,artifact:artifact.id};
  const existing=matchingProtectedRun(i,merge,await api(runPath));
  if(existing)return {status:'existing',merge,run:existing,artifact:artifact.id};
  if(n===0)await wait(5000);
 }
 const current=(await api('/git/ref/heads/main')).object?.sha;assert.match(current,shaPattern);
 if(current!==merge)return {status:'superseded',merge,current,artifact:artifact.id};
 await dispatch(merge);
 return {status:'dispatched',merge,artifact:artifact.id};
}
async function main(){
 const e=process.env;assert.equal(e.GITHUB_ACTIONS,'true');assert.ok(e.GH_TOKEN);assert.equal(e.GITHUB_REPOSITORY,REPO);
 const headers={Authorization:'Bearer '+e.GH_TOKEN,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'};
 const url='https://api.github.com/repos/'+REPO;
 async function api(path){const r=await fetch(url+path,{headers,signal:AbortSignal.timeout(15000),redirect:'error'});assert.equal(r.status,200,'county proof lookup failed: '+path);return r.json();}
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 if(process.argv.includes('--produce')){
  const manifest=await produce({repo:e.REPOSITORY,sourceRun:e.COUNTY_SOURCE_RUN_ID,pr:e.COUNTY_PR,validatedSha:e.COUNTY_VALIDATED_SHA},{api,wait,finisherRun:e.GITHUB_RUN_ID,finisherAttempt:e.GITHUB_RUN_ATTEMPT});
  writeFileSync('county-handoff.json',JSON.stringify(manifest)+'\n',{flag:'wx'});console.log(JSON.stringify(manifest));return;
 }
 assert.equal(e.GITHUB_EVENT_NAME,'workflow_run');
 const runId=e.COUNTY_FINISHER_RUN,attempt=e.COUNTY_FINISHER_ATTEMPT;
 const artifact=await locateArtifact(api,runId,attempt);
 if(process.argv.includes('--scope')){
  if(!artifact){console.log('No exact county handoff artifact: no deployment recovery queued.');appendFileSync(e.GITHUB_OUTPUT,'ready=false\n');return;}
  appendFileSync(e.GITHUB_OUTPUT,'ready=true\nartifact_id='+artifact.id+'\ndigest='+artifact.digest+'\n');return;
 }
 assert.ok(artifact,'county handoff disappeared after scope');
 assert.equal(String(artifact.id),e.COUNTY_ARTIFACT_ID);assert.equal(artifact.digest,e.COUNTY_ARTIFACT_DIGEST);
 const zip=execFileSync('gh',['api','repos/'+REPO+'/actions/artifacts/'+artifact.id+'/zip'],{timeout:30000,maxBuffer:1048576});
 assert.equal(zip.length,artifact.size_in_bytes);assert.equal('sha256:'+createHash('sha256').update(zip).digest('hex'),artifact.digest,'handoff ZIP digest mismatch');
 const manifest=JSON.parse(execFileSync('python3',['-c',"import sys,zipfile,io;z=zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read()));assert z.namelist()==['county-handoff.json'] and z.testzip() is None;assert z.getinfo('county-handoff.json').file_size<262144;sys.stdout.buffer.write(z.read('county-handoff.json'))"],{input:zip,maxBuffer:262144,timeout:10000}));
 async function dispatch(merge){const r=await fetch(url+'/actions/workflows/deploy-production.yml/dispatches',{headers,signal:AbortSignal.timeout(15000),redirect:'error',method:'POST',body:JSON.stringify({ref:'main',inputs:{expected_source_sha:merge}})});assert.equal(r.status,204,'canonical dispatch failed; do not replay ambiguous response');}
 console.log(JSON.stringify(await recover({api,dispatch,artifact,manifest,runId,attempt,wait})));
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])await main();
