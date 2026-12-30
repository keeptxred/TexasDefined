import assert from 'node:assert/strict';
import {readFileSync,appendFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const sha=/^[0-9a-f]{40}$/;
export const FISHING_SCOPE=Object.freeze({
  "lakes": [
    "src/components/fishing/FishingLakesDirectory.tsx",
    "src/components/fishing/FishingLakeDecisionGuide.tsx",
    "src/routes/fishing.lakes.tsx",
    "src/lazy/fishing-compare.tsx",
    "src/data/fishing/lake-directory-advisories.json",
    "src/data/fishing/lake-directory-answers.ts",
    "src/data/fishing/fixtures.ts",
    "src/data/fishing/slugs.ts",
    "scripts/ci/verify-fishing-lakes-directory-browser.mjs",
    "scripts/ci/wait-for-fishing-access-protected-production.mjs",
    "scripts/ci/fishing-access-deployment-source.mjs",
    "scripts/ci/fishing-access-deployment-source.test.mjs",
    "scripts/ci/fishing-worker-witness.mjs",
    ".github/workflows/verify-fishing-lakes-directory-browser.yml",
    ".github/workflows/deploy-production.yml",
    "scripts/ci/fishing-postsign-scope.mjs"
  ],
  "access": [
    "src/data/fishing/curated-access-sites.json",
    "src/data/fishing/statewide-lake-network.ts",
    "src/data/fishing/reused-statewide-access.ts",
    "src/data/fishing/access-kind.ts",
    "src/data/fishing/curated-inventory.ts",
    "src/components/fishing/FishingAccessDirectory.tsx",
    "src/data/fishing/access-directory-data.server.ts",
    "src/routes/fishing.access.tsx",
    "src/routes/fishing.tsx",
    "src/components/fishing/FishingHub.tsx",
    "scripts/ci/verify-fishing-access-browser.mjs",
    "scripts/ci/wait-for-fishing-access-protected-production.mjs",
    "scripts/ci/fishing-access-deployment-source.mjs",
    "scripts/ci/fishing-access-deployment-source.test.mjs",
    "scripts/ci/fishing-worker-witness.mjs",
    ".github/workflows/verify-fishing-access-browser.yml",
    "scripts/ci/fishing-postsign-scope.mjs"
  ]
});
export function fishingPostsignScope(plan,head){
 assert.match(head,sha);assert.equal(plan?.head,head);
 assert.ok(plan.baseline===null||typeof plan.baseline==='string'&&sha.test(plan.baseline),'Missing or invalid signed baseline');
 assert.ok(Array.isArray(plan.changedFiles)&&plan.changedFiles.every(x=>typeof x==='string'&&x.length>0&&!x.startsWith('/')&&!x.includes('\\')&&!x.split('/').some(p=>p==='.'||p==='..'||p==='')),'Invalid production change paths');
 assert.equal(new Set(plan.changedFiles).size,plan.changedFiles.length);
 return Object.fromEntries(Object.entries(FISHING_SCOPE).map(([kind,paths])=>[kind,plan.changedFiles.some(path=>paths.includes(path))]));
}
// A verified Worker baseline is recorded before the downstream browser jobs.
// Preserve those obligations when another ordinary release advances main
// before Chrome can acquire the exact owner. Never certify from a prior job:
// the current ordinary caller must still bind its own signed Worker receipt.
const FISHING_BROWSER_JOB=Object.freeze({
 lakes:["Verify changed fishing lakes after signed production / Live desktop and mobile fishing lakes directory acceptance","Check real visitor filters, sorting, comparison, safety notices and SEO metadata"],
 access:["Verify changed fishing access after signed production / browser","Inspect ordinary access page in desktop/mobile real Chrome"]
});
const pos=/^[1-9][0-9]*$/;
const repository="keeptxred/TexasDefined";
export function carryFishingPostsignScope(local,baseline,run,jobs){
 assert.match(baseline,sha);
 assert.equal(run.head_sha,baseline);assert.equal(run.head_branch,"main");
 assert.equal(run.head_repository?.full_name,repository);
 assert.equal(run.name,"Deploy TexasDefined production");
 assert.ok(["push","workflow_dispatch"].includes(run.event));
 const id=String(run.id),attempt=String(run.run_attempt);
 assert.match(id,pos);assert.match(attempt,pos);
 assert.ok(Array.isArray(jobs?.jobs)&&jobs.total_count===jobs.jobs.length&&jobs.total_count>0&&jobs.total_count<100);
 const deploy=jobs.jobs.filter(j=>j.name==="deploy");
 assert.equal(deploy.length,1);
 assert.equal(deploy[0].head_sha,baseline);assert.equal(String(deploy[0].run_id),id);assert.equal(String(deploy[0].run_attempt),attempt);
 assert.equal(deploy[0].status,"completed");assert.equal(deploy[0].conclusion,"success");
 for(const name of ["Record verified Worker recovery target","Publish final production status"]){
  const found=deploy[0].steps?.filter(s=>s.name===name)||[];
  assert.equal(found.length,1);assert.equal(found[0].status,"completed");assert.equal(found[0].conclusion,"success");
 }
 return Object.fromEntries(Object.entries(FISHING_BROWSER_JOB).map(([kind,[name,step]])=>{
  if(local[kind])return [kind,true];
  const parentName=name.slice(0,name.indexOf(" / "));
  const found=jobs.jobs.filter(j=>j.name===name||j.name===parentName);
  // The deploy lock may release before downstream runnable jobs materialize.
  // A missing job never proves a completed or intentionally skipped check.
  if(found.length===0)return [kind,true];
  assert.equal(found.length,1);
  const j=found[0];assert.equal(j.head_sha,baseline);assert.equal(String(j.run_id),id);assert.equal(String(j.run_attempt),attempt);
  if(j.status==="completed"&&j.conclusion==="skipped"&&((run.status==="in_progress"&&run.conclusion===null)||(run.status==="completed"&&["success","failure"].includes(run.conclusion))))return [kind,false];
  if(j.name===parentName)return [kind,true];
  const browser=j.steps?.filter(s=>s.name===step)||[];
  return [kind,!(j.status==="completed"&&j.conclusion==="success"&&browser.length===1&&browser[0].status==="completed"&&browser[0].conclusion==="success")];
 }));
}
export async function resolveFishingPostsignScope(plan,head,request){
 const local=fishingPostsignScope(plan,head);
 if(!plan.baseline||local.lakes&&local.access)return local;
 // Same-source rerun has already published a pending status; no new proof
 // can be inferred from that receipt. Keep both exact, bounded checks due.
 if(plan.baseline===head)return {lakes:true,access:true};
 try{
  const status=await request("/commits/"+plan.baseline+"/status");
  assert.equal(status.sha,plan.baseline);
  const matching=status.statuses?.filter(s=>s.context==="texasdefined-production")||[];
  assert.equal(matching.length,1);assert.equal(matching[0].state,"success");
  const prefix="https://github.com/"+repository+"/actions/runs/";
  assert.ok(typeof matching[0].target_url==="string"&&matching[0].target_url.startsWith(prefix));
  const id=matching[0].target_url.slice(prefix.length);assert.match(id,pos);
  const run=await request("/actions/runs/"+id);assert.equal(String(run.id),id);assert.match(String(run.run_attempt),pos);
  const jobs=await request("/actions/runs/"+id+"/attempts/"+run.run_attempt+"/jobs?per_page=100");
  return carryFishingPostsignScope(local,plan.baseline,run,jobs);
 }catch{
  // Do not block production or silently retire an unresolved browser gate
  // on an API/metadata error. The exact ordinary caller still must pass
  // fresh run/job/ledger/Worker and real Chrome checks. No dispatch/retries.
  console.warn("Prior signed fishing browser scope unavailable; preserving both bounded post-signing checks.");
  return {lakes:true,access:true};
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const plan=JSON.parse(readFileSync('.artifacts/production-change-plan.json','utf8'));
 const head=process.env.GITHUB_SHA;
 assert.equal(process.env.GITHUB_REPOSITORY,repository);assert.ok(process.env.GH_TOKEN);
 const request=async path=>{
  const response=await fetch("https://api.github.com/repos/"+repository+path,{headers:{Authorization:"Bearer "+process.env.GH_TOKEN,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw new Error("Prior ordinary metadata unavailable");
  return response.json();
 };
 const result=await resolveFishingPostsignScope(plan,head,request);
 assert.ok(process.env.GITHUB_OUTPUT);
 appendFileSync(process.env.GITHUB_OUTPUT,'lakes='+result.lakes+'\naccess='+result.access+'\n');
 console.log('Exact fishing post-signing scope '+JSON.stringify(result));
}
