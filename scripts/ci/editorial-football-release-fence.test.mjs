import { editorialRotationFence, pendingFootballBatch, readyFootballIntakeCandidates, readyFootballIntakeFence } from './editorial-football-release-fence.mjs';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import { test } from 'node:test';
import assert from 'node:assert/strict';
const sha = 'a'.repeat(40), now = Date.UTC(2026,11,21,17);
const timestamp = mins => new Date(now-mins*60_000).toISOString();
const pending = {number:40,state:'ASSIGNED_BATCH_040'};
const prior = {number:39,state:'VERIFIED_BATCH_039_COMPLETE_WITH_TWO_RESERVED_HOLDS'};
const complete = {number:40,state:'VERIFIED_BATCH_040_COMPLETE'};
const run = (status,mins=20,more={}) => ({head_sha:sha,head_branch:'main',status,id:99,run_attempt:1,event:'workflow_run',created_at:timestamp(mins),run_started_at:timestamp(mins),updated_at:timestamp(mins),conclusion:status==='completed'?'success':null,...more});
const deploy = (status,mins=20,more={}) => run(status,mins,{event:'push',...more});
const success = (mins=20,more={}) => run('completed',mins,more);
const proof = {state:'open',baseRef:'main',baseSha:sha,batch:40,stateName:'VERIFIED_BATCH_040_COMPLETE',sourceSha:sha,chromeRun:99,chromeAttempt:1,artifactSha256:'f'.repeat(64),createdAt:timestamp(15)};
const go = (over={}) => editorialRotationFence({batch:pending,sha,mainCommittedAt:timestamp(20),deployRuns:[],chromeRuns:[],graduationPulls:[],now,...over});
const cases = [
  ['actual pending batch, deployment active',{deployRuns:[deploy('in_progress')]} ,'defer: exact current football source deployment'],
  ['active Chrome',{chromeRuns:[run('in_progress')]} ,'defer: exact current football Chrome'],
  ['queued Chrome',{chromeRuns:[run('queued')]} ,'defer'],
  ['older Chrome success cannot defeat active deploy',{deployRuns:[deploy('queued',2)],chromeRuns:[success(20)]},'defer: exact current football source deployment'],
  ['nonproduction run cannot override assigned registry',{deployRuns:[deploy('queued',2,{event:'pull_request'})],chromeRuns:[run('queued',2,{event:'pull_request'})]},'defer'],
  ['old first attempt loses diagnostic priority but registry still defers',{chromeRuns:[run('in_progress',166)]},'defer'],
  ['actual later attempt with fresh start is protected',{chromeRuns:[run('in_progress',260,{run_attempt:2,run_started_at:timestamp(3),updated_at:timestamp(2)})]},'defer'],
  ['actual later attempt queued and just updated is protected',{deployRuns:[deploy('queued',260,{run_attempt:2,run_started_at:null,updated_at:timestamp(2)})]},'defer'],
  ['other SHA cannot override assigned registry',{chromeRuns:[run('queued',3,{head_sha:'b'.repeat(40)})]},'defer'],
  ['other branch cannot override assigned registry',{chromeRuns:[run('queued',3,{head_branch:'bad-branch'})]},'defer'],
  ['fresh exact commit trigger visibility gap',{mainCommittedAt:timestamp(2)},'defer: new exact pending main'],
  ['expired commit visibility grace still retains assigned registry',{},'defer'],
  ['fresh deployment complete, Chrome pending visibility',{deployRuns:[deploy('completed',3)]},'defer: awaiting automatic Chrome trigger'],
  ['same-source newer deployment success beats old Chrome success',{deployRuns:[deploy('completed',2)],chromeRuns:[success(20)]},'defer: awaiting automatic Chrome trigger'],
  ['fresh exact successful Chrome audit grace',{chromeRuns:[success(2)]},'defer: fresh exact Chrome'],
  ['failed prior source does not clear assigned registry',{deployRuns:[deploy('completed',15)],chromeRuns:[success(12,{conclusion:'failure'})]},'defer'],
  ['fresh exact graduation open',{chromeRuns:[success(20)],graduationPulls:[proof]},'defer: exact current football graduation'],
  ['exact Chrome with expired grace and no consent stays fenced',{chromeRuns:[success(20)]},'defer'],
  ['B042 completed Chrome cannot be displaced',{batch:{number:42,state:'ASSIGNED_BATCH_042'},chromeRuns:[success(98)]},'defer: exact Chrome finished'],
  ['B041 completed Chrome while owner decision pending',{batch:{number:41,state:'ASSIGNED_BATCH_041'},chromeRuns:[success(98)]},'defer: exact Chrome finished'],
  ['stale graduation PR',{chromeRuns:[success(20)],graduationPulls:[{...proof,createdAt:timestamp(166)}]},'defer'],
  ['unrelated graduation source',{chromeRuns:[success(20)],graduationPulls:[{...proof,sourceSha:'b'.repeat(40)}]},'defer'],
  ['wrong graduation attempt',{chromeRuns:[success(20)],graduationPulls:[{...proof,chromeAttempt:2}]},'defer'],
  ['expired completed run does not clear assigned registry',{chromeRuns:[success(166)],graduationPulls:[proof]},'defer'],
  ['unverified prep PR',{chromeRuns:[success(20)],graduationPulls:[{...proof,stateName:'ASSIGNED_BATCH_040',sourceSha:null,chromeRun:null,chromeAttempt:null,artifactSha256:null}]},'defer'],
  ['closed graduation PR',{chromeRuns:[success(20)],graduationPulls:[{...proof,state:'closed'}]},'defer'],
  ['verified current registry resumes',{batch:complete,chromeRuns:[run('in_progress')]},'allow'],
  ['exact previous verified reserved-holds state resumes',{batch:prior},'allow'],
  ['future pending batch exact label',{batch:{number:53,state:'ASSIGNED_BATCH_053'},deployRuns:[deploy('queued')]},'defer'],
  ['future completion exact label',{batch:{number:53,state:'VERIFIED_BATCH_053_COMPLETE_WITH_DEFERRED_HOLDS'}},'allow'],
  ['valid historical batch before fence',{batch:{number:38,state:'historical state'}},'allow']
];
for (const [name,over,want] of cases) test(name,()=>assert.ok(go(over).startsWith(want), go(over)));
const bad = [
  ['missing registry',{batch:null}],
  ['wrong label',{batch:{number:40,state:'ASSIGNED_BATCH_041'}}],
  ['unknown state',{batch:{number:40,state:'COMPLETE'}}],
  ['string batch number',{batch:{number:'40',state:'ASSIGNED_BATCH_040'}}],
  ['bad main SHA',{sha:'short'}],
  ['main commit future',{mainCommittedAt:timestamp(-1)}],
  ['bad source deployment list',{deployRuns:{}}],
  ['bad source deployment row',{deployRuns:[{head_sha:sha}]}],
  ['invalid completed conclusion',{chromeRuns:[success(20,{conclusion:null})]}],
  ['invalid timestamp',{chromeRuns:[run('queued',2,{created_at:'garbage'})]}],
  ['future run timestamps',{chromeRuns:[run('queued',-1)]}],
  ['invalid PR list',{graduationPulls:{}}],
  ['invalid PR record',{graduationPulls:[{...proof,batch:null}]}],
  ['future PR timestamp',{chromeRuns:[success(20)],graduationPulls:[{...proof,createdAt:timestamp(-1)}]}],
  ['invalid certificate digest',{chromeRuns:[success(20)],graduationPulls:[{...proof,artifactSha256:'short'}]}],
];
for (const [name,over] of bad) test(name+' fails closed',()=>assert.throws(()=>go(over), /Invalid release reservation readback/));
test('classifier is exact before any workflow API lookup',()=>{
  assert.equal(pendingFootballBatch(pending),40);
  assert.equal(pendingFootballBatch(prior),null);
  assert.equal(pendingFootballBatch(complete),null);
  assert.throws(()=>pendingFootballBatch({number:40,state:'ASSIGNED_BATCH_039'}));
});

test('ready next intake only reserves exact formal registry reversal and same-repo PR',()=>{
 const repo='keeptxred/TexasDefined', sha='a'.repeat(40), headRef='draft/football-b051-parallel-implementation-20261224';
 const registry={counts:{VERIFIED:1223,NOT_REVIEWED:69},batch:{number:50,state:'VERIFIED_BATCH_050_COMPLETE_WITH_ONE_RESERVED_HOLD'},completedBatches:[{number:50,state:'VERIFIED_BATCH_050_COMPLETE_WITH_ONE_RESERVED_HOLD'}],schoolRecords:[{id:'old',slug:'old',batch:1,status:'VERIFIED'},{id:'hold',slug:'utopia',batch:50,status:'NOT_REVIEWED'},...Array.from({length:25},(_,i)=>({id:'u'+i,slug:'u'+i,batch:null,status:'NOT_REVIEWED'}))]};
 const pull={number:8427,state:'open',draft:false,baseRef:'main',baseSha:sha,headRef,headSha:'b'.repeat(40),headRepo:repo};
 const batch={number:51,state:'ASSIGNED_BATCH_051',assignmentBranch:headRef,slugs:registry.schoolRecords.slice(2).map(r=>r.slug),individuallyVerified:0,remainingAssigned:25,remainingToVerify:25,maxSchoolsPerBatch:25,noNextBatchAssigned:true,implementedOnBranch:25,remainingToImplement:0};
 const candidate={...registry,batch,schoolRecords:registry.schoolRecords.map(r=>r.batch===null?{...r,batch:51}:r)};
 const run=(p=pull,c=candidate)=>readyFootballIntakeFence({registry,sha,repo,pull:p,candidate:c});
 assert.match(run(),/^defer:/);
 for(const p of [{...pull,draft:true},{...pull,headRepo:'fork/repo'},{...pull,baseRef:'dev'},{...pull,baseSha:'c'.repeat(40)},{...pull,headRef:'draft/football-b052-parallel-preview-20261224'},{...pull,state:'closed'}]) assert.match(run(p),/^allow:/);
 for(const mutate of [r=>r.counts.VERIFIED++,r=>r.schoolRecords[1].batch=51,r=>r.schoolRecords[2].status='VERIFIED',r=>r.batch.slugs.reverse(),r=>r.completedBatches.pop(),r=>r.batch.remainingAssigned--,r=>r.batch.assignmentBranch='wrong',r=>r.batch=registry.batch]) {const c=structuredClone(candidate);mutate(c);assert.match(run(pull,c),/^allow:/);}
 assert.throws(()=>run({...pull,draft:null}),/Invalid release reservation/);
 assert.throws(()=>run(pull,{}),/Invalid release reservation/);
 assert.deepEqual(readyFootballIntakeCandidates({registry,sha,repo,pulls:[{...pull,draft:true},pull]}),[pull]);
 assert.throws(()=>readyFootballIntakeCandidates({registry:{...registry,completedBatches:[]},sha,repo,pulls:[pull]}),/Invalid release reservation/);
 // Final 12-school cohort is allowed only if it exhausts the available remainder.
 const remaining={...registry,batch:{number:52,state:'VERIFIED_BATCH_052_COMPLETE_WITH_ONE_RESERVED_HOLD'},completedBatches:[{number:52,state:'VERIFIED_BATCH_052_COMPLETE_WITH_ONE_RESERVED_HOLD'}],schoolRecords:registry.schoolRecords.slice(0,14)};
 const p53={...pull,headRef:'draft/football-b053-parallel-preview-20261224'};
 const b53={...batch,number:53,state:'ASSIGNED_BATCH_053',assignmentBranch:p53.headRef,slugs:remaining.schoolRecords.slice(2).map(r=>r.slug),remainingAssigned:12,remainingToVerify:12,implementedOnBranch:12};
 const c53={...remaining,batch:b53,schoolRecords:remaining.schoolRecords.map(r=>r.batch===null?{...r,batch:53}:r)};
 assert.match(readyFootballIntakeFence({registry:remaining,sha,repo,pull:p53,candidate:c53}),/^defer:/);
});

test('both automatic finishers read exact main helper at last protected merge gate',()=>{
 const editor=readFileSync('.github/workflows/finish-sitewide-source-backed-rewrite.yml','utf8');
 const events=readFileSync('.github/workflows/finish-texas-events-refresh.yml','utf8');
 const shell=readFileSync('scripts/ci/ready-football-intake-fence.sh','utf8');
 assert.ok(editor.includes('git show "$main_sha:scripts/ci/ready-football-intake-fence.sh"'));
 assert.ok(editor.indexOf('ready_decision="$(bash "$ready_fence" "$REPO" "$main_sha")"')>editor.indexOf("context='Required merge gate'"));
 assert.ok(editor.indexOf('ready_decision="$(bash "$ready_fence" "$REPO" "$main_sha")"')<editor.indexOf('result="$(gh api --method PUT "repos/$REPO/pulls/$pr/merge"'));
 assert.ok(events.includes('git show "$current_main:scripts/ci/ready-football-intake-fence.sh"'));
 assert.ok(events.lastIndexOf('defer_if_football_reserved')>events.indexOf('publish_required_status "$validated_sha"'));
 assert.ok(events.lastIndexOf('defer_if_football_reserved')<events.indexOf('if ! gh pr merge "$PR_URL"'));
 assert.ok(shell.includes('gh api --paginate'));
 assert.ok(shell.includes('git show "$main_sha:docs/football-authority/REGISTRY.json"'));
 assert.ok(shell.includes('REGISTRY.json?ref=$candidate'));
 assert.doesNotMatch(shell,/gh api --method |gh pr merge/);
 execFileSync('bash',['-n','scripts/ci/ready-football-intake-fence.sh']);
});

test('exact exhausted B053 roster cannot reserve a nonexistent B054 or reassign eight holds',()=>{
 const registry=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
 if(registry.batch.number!==53||registry.batch.state!=='VERIFIED_BATCH_053_COMPLETE')return;
 const repo='keeptxred/TexasDefined', sha='a'.repeat(40);
 assert.equal(registry.schoolRecords.filter(r=>r.batch===null&&r.status==='NOT_REVIEWED').length,0);
 assert.ok(registry.schoolRecords.filter(r=>r.status==='NOT_REVIEWED').every(r=>r.batch!==null));
 const pull={number:999999,state:'open',draft:false,baseRef:'main',baseSha:sha,headRef:'draft/football-b054-parallel-preview-20261225',headSha:'b'.repeat(40),headRepo:repo};
 assert.deepEqual(readyFootballIntakeCandidates({registry,sha,repo,pulls:[pull]}),[]);
 assert.match(readyFootballIntakeFence({registry,sha,repo,pull,candidate:null}),/^allow:/);
});
