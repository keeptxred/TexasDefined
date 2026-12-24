import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
export const FAILED_PARENT='981e828246eef60ac85c7634718293a739216984';
export const PENDING_BLOB='f7fb2ebf535c37210dc50c2d5da384e076821756';
export const STATIC=Object.freeze({"scripts/ci/verify-football-b045-held-status-production.mjs":{"sha":"c5fb73268f04b77f6493195862b0a9d39492d1d3","status":"modified"},"scripts/ci/football-b045-held-archive-qualification.mjs":{"sha":"a18ff197344e4f874d0103b75dc67a16a78fcee0","status":"added"},"scripts/ci/football-b045-held-archive-qualification.test.mjs":{"sha":"91e9be7c4c3d26f5b64b97a121757c2b1f2b4446","status":"added"}});
const repo='keeptxred/TexasDefined',workflowPath='.github/workflows/verify-football-b045-production.yml',workflowId=465922868;
export const dynamicPaths=Object.freeze({
 [workflowPath]:'modified',
 'scripts/ci/football-b045-held-qualification-recovery.mjs':'added',
 'scripts/ci/football-b045-held-qualification-recovery.test.mjs':'added'
});
const sha=x=>assert.match(String(x),/^[a-f0-9]{40}$/);
function isOwn(run){return run.head_repository?.full_name===repo;}
export function verifyHeldQualificationRecovery(x){
 const {source,parent,former,current,repoName,runId,runAttempt,localHead,main,comparison,prior,priorJob,priorArtifacts,priorLog,currentRuns,deploy,local}=x;
 sha(source);assert.notEqual(source,FAILED_PARENT);assert.equal(parent,FAILED_PARENT);
 assert.equal(former,PENDING_BLOB);assert.equal(current,PENDING_BLOB);assert.equal(repoName,repo);assert.equal(Number(runAttempt),1);assert.equal(localHead,source);assert.equal(main.commit.sha,source);
 assert.equal(comparison.base_commit.sha,FAILED_PARENT);assert.equal(comparison.merge_base_commit.sha,FAILED_PARENT);
 assert.equal(comparison.total_commits,1);assert.equal(comparison.ahead_by,1);assert.equal(comparison.behind_by,0);assert.deepEqual(comparison.commits.map(c=>c.sha),[source]);
 assert.deepEqual(Object.keys(local).sort(),[...Object.keys(STATIC),...Object.keys(dynamicPaths)].sort());
 assert.equal(comparison.files.length,Object.keys(local).length);
 const expected=new Map([...Object.entries(STATIC),...Object.entries(dynamicPaths).map(([p,status])=>[p,{sha:local[p],status}])]);
 for(const f of comparison.files){const pin=expected.get(f.filename);assert.ok(pin,'Unexpected corrective path');sha(f.sha);assert.equal(f.sha,pin.sha);assert.equal(f.sha,local[f.filename]);assert.equal(f.status,pin.status);expected.delete(f.filename);}
 assert.equal(expected.size,0,'Missing corrective path');
 assert.equal(prior.id,51443370704);assert.equal(prior.workflow_id,workflowId);assert.equal(prior.head_sha,FAILED_PARENT);assert.equal(prior.head_branch,'main');assert.equal(prior.path,workflowPath);assert.equal(prior.event,'workflow_run');assert.ok(isOwn(prior));assert.equal(prior.run_attempt,1);assert.equal(prior.status,'completed');assert.equal(prior.conclusion,'failure');
 assert.equal(priorJob.id,158966212432);assert.equal(priorJob.run_id,prior.id);assert.equal(priorJob.run_attempt,1);assert.equal(priorJob.name,'chrome');assert.equal(priorJob.conclusion,'failure');assert.equal(priorJob.status,'completed');
 assert.deepEqual(priorJob.steps.filter(s=>s.conclusion==='failure').map(s=>s.name),['Verify 23 ordinary and two held Batch045 programs in real Chrome']);
 assert.equal(priorArtifacts.total_count,0);assert.deepEqual(priorArtifacts.artifacts,[]);
 // Actual previous normal suite passed; held verifier matched the precisely governed negative archive qualification.
 assert.ok(typeof priorLog==='string' && priorLog.includes('PASS: 69 Batch045 Chrome viewports, 23 county reciprocals') &&
  priorLog.includes('AssertionError [ERR_ASSERTION]') && priorLog.includes('at verifyStatus') &&
  priorLog.includes('This archived listing is not a varsity schedule, current season record, or certification of a second team.') &&
  priorLog.includes('2026 VARSITY FOOTBALL STATUS San Antonio Legacy football') &&
  priorLog.includes('expected to not match the regular expression'),'Exact prior normal-pass/held-qualification failure required');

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
 const x={source:process.env.SOURCE_SHA,parent:process.argv[3],former:process.argv[4],current:process.argv[5],repoName:process.env.GITHUB_REPOSITORY,runId:process.env.GITHUB_RUN_ID,runAttempt:process.env.GITHUB_RUN_ATTEMPT,localHead,main:get('main'),comparison:get('comparison'),prior:get('prior'),priorJob:get('priorJob'),priorArtifacts:get('priorArtifacts'),priorLog:readFileSync(dir+'/priorLog.txt','utf8'),currentRuns:get('currentRuns'),deploy:JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')).workflow_run,local};
 verifyHeldQualificationRecovery(x);console.log('Exact second one-time held-qualification corrective scope accepted; normal signed current release resolution and full evidence still required.');
}
