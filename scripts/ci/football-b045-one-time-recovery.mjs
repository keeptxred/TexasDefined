import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
export const FAILED_PARENT='aa68eafea7ae431e47950004dfa3d479238dd7d8';
export const PENDING_BLOB='f7fb2ebf535c37210dc50c2d5da384e076821756';
export const STATIC=Object.freeze({"src/routes/texas-high-school-football-districts_.$slug.lazy.tsx":{"sha":"7f4478508aeb90f284bb72a99d2ae3706980e746","status":"modified"},"scripts/ci/verify-football-b045-held-status-production.mjs":{"sha":"13aa2f2db663a2a28d18734f10c1cb49a9c0d01b","status":"modified"},"scripts/ci/football-b045-district16-inventory.test.mjs":{"sha":"540592240eaa7f5059cf98060bbf4933d823bc15","status":"added"},"src/lib/seo.ts":{"sha":"cf6dc09151bb2f003764487bc24c1db49b1e8742","status":"modified"},"scripts/ci/football-b045-ymla-search-title.test.mjs":{"sha":"7819e5e05992aeaef3fab436b36c70545cc36467","status":"added"},"scripts/data/validate-phase7-technical-seo.mjs":{"sha":"6b4fadeb9493bf78f6ddeb4ba50380022588566a","status":"modified"}});
const repo='keeptxred/TexasDefined',workflowPath='.github/workflows/verify-football-b045-production.yml',workflowId=465922868;
export const dynamicPaths=Object.freeze({
 [workflowPath]:'modified',
 'scripts/ci/football-b045-one-time-recovery.mjs':'added',
 'scripts/ci/football-b045-one-time-recovery.test.mjs':'added'
});
const sha=x=>assert.match(String(x),/^[a-f0-9]{40}$/);
function isOwn(run){return run.head_repository?.full_name===repo;}
export function verifyOneTimeB045Recovery(x){
 const {source,parent,former,current,repoName,runId,runAttempt,localHead,main,comparison,prior,priorJob,priorArtifacts,currentRuns,deploy,local}=x;
 sha(source);assert.notEqual(source,FAILED_PARENT);assert.equal(parent,FAILED_PARENT);
 assert.equal(former,PENDING_BLOB);assert.equal(current,PENDING_BLOB);assert.equal(repoName,repo);assert.equal(Number(runAttempt),1);assert.equal(localHead,source);assert.equal(main.commit.sha,source);
 assert.equal(comparison.base_commit.sha,FAILED_PARENT);assert.equal(comparison.merge_base_commit.sha,FAILED_PARENT);
 assert.equal(comparison.total_commits,1);assert.equal(comparison.ahead_by,1);assert.equal(comparison.behind_by,0);assert.deepEqual(comparison.commits.map(c=>c.sha),[source]);
 assert.deepEqual(Object.keys(local).sort(),[...Object.keys(STATIC),...Object.keys(dynamicPaths)].sort());
 assert.equal(comparison.files.length,Object.keys(local).length);
 const expected=new Map([...Object.entries(STATIC),...Object.entries(dynamicPaths).map(([p,status])=>[p,{sha:local[p],status}])]);
 for(const f of comparison.files){const pin=expected.get(f.filename);assert.ok(pin,'Unexpected corrective path');sha(f.sha);assert.equal(f.sha,pin.sha);assert.equal(f.sha,local[f.filename]);assert.equal(f.status,pin.status);expected.delete(f.filename);}
 assert.equal(expected.size,0,'Missing corrective path');
 assert.equal(prior.id,51430597728);assert.equal(prior.workflow_id,workflowId);assert.equal(prior.head_sha,FAILED_PARENT);assert.equal(prior.head_branch,'main');assert.equal(prior.path,workflowPath);assert.equal(prior.event,'workflow_run');assert.ok(isOwn(prior));assert.equal(prior.run_attempt,1);assert.equal(prior.status,'completed');assert.equal(prior.conclusion,'failure');
 assert.equal(priorJob.id,158922215729);assert.equal(priorJob.run_id,prior.id);assert.equal(priorJob.run_attempt,1);assert.equal(priorJob.name,'chrome');assert.equal(priorJob.conclusion,'failure');assert.equal(priorJob.status,'completed');
 assert.deepEqual(priorJob.steps.filter(s=>s.conclusion==='failure').map(s=>s.name),['Verify 23 ordinary and two held Batch045 programs in real Chrome']);
 assert.equal(priorArtifacts.total_count,0);assert.deepEqual(priorArtifacts.artifacts,[]);
 assert.equal(deploy.name,'Deploy TexasDefined production');assert.equal(deploy.head_sha,source);assert.equal(deploy.head_branch,'main');assert.ok(isOwn(deploy));assert.equal(deploy.status,'completed');assert.equal(deploy.conclusion,'success');
 assert.match(String(deploy.id),/^[1-9][0-9]*$/);assert.match(String(deploy.run_attempt),/^[1-9][0-9]*$/);
 assert.match(String(runId),/^[1-9][0-9]*$/);assert.notEqual(Number(runId),prior.id);
 assert.equal(currentRuns.total_count,currentRuns.workflow_runs.length);assert.equal(currentRuns.workflow_runs.length,1,'Refuse duplicate or already completed corrective evidence');
 const run=currentRuns.workflow_runs[0];assert.equal(String(run.id),String(runId));assert.equal(run.workflow_id,workflowId);assert.equal(run.head_sha,source);assert.equal(run.head_branch,'main');assert.ok(isOwn(run));assert.equal(run.event,'workflow_run');assert.equal(run.run_attempt,1);assert.ok(['queued','in_progress'].includes(run.status));assert.equal(run.conclusion,null);
 return true;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const dir=process.argv[2],get=name=>JSON.parse(readFileSync(dir+'/'+name+'.json','utf8'));
 const local=Object.fromEntries([...Object.keys(STATIC),...Object.keys(dynamicPaths)].map(p=>[p,execFileSync('git',['hash-object',p],{encoding:'utf8'}).trim()]));
 const localHead=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
 const x={source:process.env.SOURCE_SHA,parent:process.argv[3],former:process.argv[4],current:process.argv[5],repoName:process.env.GITHUB_REPOSITORY,runId:process.env.GITHUB_RUN_ID,runAttempt:process.env.GITHUB_RUN_ATTEMPT,localHead,main:get('main'),comparison:get('comparison'),prior:get('prior'),priorJob:get('priorJob'),priorArtifacts:get('priorArtifacts'),currentRuns:get('currentRuns'),deploy:JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')).workflow_run,local};
 verifyOneTimeB045Recovery(x);console.log('Exact one-time corrective scope accepted; normal signed current release resolution and full evidence still required.');
}
