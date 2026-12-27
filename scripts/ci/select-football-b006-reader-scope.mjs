#!/usr/bin/env node
// B006 exact corrective scope selection. No network, no release or registry writes.
import assert from 'node:assert/strict';
import {readFileSync,appendFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const repo='keeptxred/TexasDefined',historical='historical25',four='four-reader';
const workflow='.github/workflows/verify-football-b006-targeted-production.yml';
const legacy='scripts/ci/verify-football-b006-targeted-production.mjs';
const reader='scripts/ci/verify-football-b006-four-reader.mjs';
const selector='scripts/ci/select-football-b006-reader-scope.mjs';
const editorial='src/data/high-school-football/program-editorial.ts';
export const exactPaths=Object.freeze(["src/data/high-school-football/program-editorial.ts","src/data/high-school-football/football-manually-verified-final-overlay.ts","src/routes/texas-high-school-football-teams_.$slug.lazy.tsx","scripts/ci/verify-football-b006-four-reader.mjs","scripts/ci/select-football-b006-reader-scope.mjs"]);
const approved=Object.freeze({"src/data/high-school-football/program-editorial.ts":"56e52e3ea40c55d24d7a03678671cf58a4043f48","src/data/high-school-football/football-manually-verified-final-overlay.ts":"f1127ecc97af94350d21a1171943998d293b2a3a","src/routes/texas-high-school-football-teams_.$slug.lazy.tsx":"836a8d90e374df005d7d84a210e6b8bcfcdea2e5","scripts/ci/verify-football-b006-four-reader.mjs":"f1db7a333e28c7a254403cb89f9acb98b38e4b17","scripts/ci/verify-football-b006-targeted-production.mjs":"6afce84f0af495653959d2c48565ca6156d39a10","src/data/high-school-football/football-manually-verified-finals-2026.snapshot.json":"240e66ca044b12469be21b3c42ba5c5b0da85d0e","src/data/high-school-football/football-matchups.snapshot.json":"60b70198cb03e4f08560b97cc411c63fe2005375","src/data/high-school-football/football-district-game-week.ts":"b73dc3d20097e478916307d0dbf18ff8de0284b5","src/data/high-school-football/football-program-profile.server.ts":"797576da747ff9733a53ff1e18273244e0176fbb"});
const sha=/^[a-f0-9]{40}$/,worker=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/,positive=/^[1-9][0-9]*$/;
const slugs=['blanco','blanket','blooming-grove','bloomington'];
function requireFour(reg,pins){assert.equal(reg.batch.number,53);assert.equal(reg.schoolRecords.length,1292);assert.equal(reg.counts.VERIFIED,1284);assert.equal(reg.counts.NOT_REVIEWED,8);for(const slug of slugs){const rows=reg.schoolRecords.filter(x=>x.slug===slug);assert.equal(rows.length,1);assert.equal(rows[0].id,'uil:'+slug);assert.equal(rows[0].status,'VERIFIED');assert.equal(rows[0].batch,6);}assert.deepEqual(pins,approved);}
function requireHistorical(reg){assert.equal(reg.batch.number,6,'Historical25 only runs for actual active Batch006');assert.equal(reg.batch.slugs.length,25);assert.equal(new Set(reg.batch.slugs).size,25);}
function noDispatchFields(x){for(const k of ['source','worker','ledger','run','attempt'])assert.equal(x[k]||'','','Historical/PR inputs must not carry live identity');}
export function selectScope(x,reg,pins){
 assert.equal(x.repo,repo);assert.match(x.checkout,sha);
 if(x.event==='pull_request'){
  noDispatchFields(x);assert.equal(x.scope||'','');assert.match(x.base,sha);assert.match(x.head,sha);assert.equal(x.checkout,x.head);
  assert.ok(Array.isArray(x.changed)&&x.changed.length&&new Set(x.changed).size===x.changed.length,'exact unique changes required');
  const fourRequested=x.changed.includes(reader)||x.changed.includes(selector)||x.changed.includes(editorial);
  if(fourRequested){
   assert.deepEqual([...x.changed].sort(),[...exactPaths].sort(),'Only exact five-path effective outcome correction may select four-reader native');
   requireFour(reg,pins);return 'four-native';
  }
  assert.ok(x.changed.every(p=>p===legacy||p===workflow),'Historical verifier scope only');
  requireHistorical(reg);return historical;
 }
 assert.equal(x.event,'workflow_dispatch','No implicit/scheduled/source replay trigger');
 assert.equal(x.ref,'refs/heads/main');assert.equal(x.checkout,x.githubSha);
 assert.ok(x.scope===historical||x.scope===four,'Explicit known scope required');
 if(x.scope===historical){noDispatchFields(x);requireHistorical(reg);return historical;}
 requireFour(reg,pins);
 assert.match(x.source,sha);assert.equal(x.source,x.checkout);assert.match(x.worker,worker);
 for(const k of ['ledger','run','attempt'])assert.match(x[k],positive);
 return four;
}
export function validateOneShot(receipt,source,currentId,currentAttempt){
 assert.match(source,sha);assert.match(currentId,positive);assert.equal(currentAttempt,'1','No workflow replay');
 assert.equal(receipt.total_count,1,'Exactly one dispatch is allowed for the signed source');
 assert.equal(receipt.workflow_runs.length,1);const run=receipt.workflow_runs[0];
 assert.equal(String(run.id),currentId);assert.equal(run.run_attempt,1);assert.equal(run.head_sha,source);
 assert.equal(run.head_branch,'main');assert.equal(run.event,'workflow_dispatch');assert.equal(run.head_repository.full_name,repo);
 assert.equal(run.path,workflow);
}
function gitBlob(path){const b=readFileSync(path);return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');}
function readPins(){return Object.fromEntries(Object.keys(approved).map(k=>[k,gitBlob(k)]));}
export function selfTest(reg,pins){
 requireFour(reg,pins);let n=0;const reject=f=>{assert.throws(f);n++;};const A='a'.repeat(40),B='b'.repeat(40);const pr={repo,event:'pull_request',checkout:A,head:A,base:B,changed:[...exactPaths],scope:''};assert.equal(selectScope(pr,reg,pins),'four-native');
 const direct={repo,event:'workflow_dispatch',ref:'refs/heads/main',checkout:A,githubSha:A,scope:four,source:A,worker:'11111111-1111-1111-1111-111111111111',ledger:'1',run:'2',attempt:'1'};assert.equal(selectScope(direct,reg,pins),four);
 const hreg={batch:{number:6,slugs:Array.from({length:25},(_,i)=>'school'+i)}};const hpr={...pr,changed:[legacy,workflow]};assert.equal(selectScope(hpr,hreg,{}),historical);const hd={...direct,scope:historical,source:'',worker:'',ledger:'',run:'',attempt:''};assert.equal(selectScope(hd,hreg,{}),historical);
 for(const f of [x=>x.repo='fork/repo',x=>x.checkout=B,x=>x.changed.pop(),x=>x.changed.push('unrelated.ts'),x=>x.changed.push(x.changed[0]),x=>x.scope=four,x=>x.source=A,x=>x.event='workflow_run']){const m=structuredClone(pr);f(m);reject(()=>selectScope(m,reg,pins));}
 for(const f of [x=>x.ref='refs/heads/draft',x=>x.githubSha=B,x=>x.source=B,x=>x.scope='',x=>x.scope='all',x=>x.worker='bad',x=>x.ledger='0',x=>x.run='',x=>x.attempt='-1',x=>x.event='schedule',x=>x.event='workflow_run']){const m=structuredClone(direct);f(m);reject(()=>selectScope(m,reg,pins));}
 for(const f of [x=>x.batch.number=6,x=>x.counts.VERIFIED=1283,x=>x.counts.NOT_REVIEWED=9,x=>x.schoolRecords.find(r=>r.slug==='blanco').status='NOT_REVIEWED',x=>x.schoolRecords.find(r=>r.slug==='blanket').batch=7,x=>x.schoolRecords.push(x.schoolRecords[0])]){const r=structuredClone(reg);f(r);reject(()=>selectScope(pr,r,pins));reject(()=>selectScope(direct,r,pins));}
 for(const k of Object.keys(approved)){const p={...pins,[k]:'bad'};reject(()=>selectScope(pr,reg,p));reject(()=>selectScope(direct,reg,p));}
 const shot={total_count:1,workflow_runs:[{id:3,run_attempt:1,head_sha:A,head_branch:'main',event:'workflow_dispatch',head_repository:{full_name:repo},path:workflow}]};validateOneShot(shot,A,'3','1');for(const f of [x=>x.total_count=2,x=>x.workflow_runs.push(x.workflow_runs[0]),x=>x.workflow_runs[0].id=4,x=>x.workflow_runs[0].run_attempt=2,x=>x.workflow_runs[0].head_sha=B,x=>x.workflow_runs[0].head_branch='draft',x=>x.workflow_runs[0].event='pull_request',x=>x.workflow_runs[0].head_repository.full_name='fork/repo',x=>x.workflow_runs[0].path='other.yml']){const r=structuredClone(shot);f(r);reject(()=>validateOneShot(r,A,'3','1'));}reject(()=>validateOneShot(shot,A,'3','2'));reject(()=>selectScope(hd,reg,pins));reject(()=>selectScope(hpr,reg,pins));reject(()=>selectScope({...hd,source:A},hreg,{}));reject(()=>selectScope({...hpr,changed:['unrelated.ts']},hreg,{}));return n;
}
async function main(){
 const env=process.env,reg=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
 if(process.argv[2]==='--self-test'){assert.equal(process.argv.length,3);console.log('B006 scope selection '+selfTest(reg,readPins())+' negatives passed');return;}
 if(process.argv[2]==='--one-shot'){
  assert.equal(process.argv.length,3);assert.equal(env.GITHUB_REPOSITORY,repo);assert.equal(env.GITHUB_EVENT_NAME,'workflow_dispatch');assert.equal(env.GITHUB_REF,'refs/heads/main');assert.equal(env.B006_SCOPE,four);assert.equal(env.GITHUB_SHA,env.B006_SOURCE_SHA);assert.match(env.B006_SOURCE_SHA,sha);assert.ok(env.GH_TOKEN);
  const url='https://api.github.com/repos/'+repo+'/actions/workflows/verify-football-b006-targeted-production.yml/runs?head_sha='+env.B006_SOURCE_SHA+'&event=workflow_dispatch&per_page=100';
  const response=await fetch(url,{headers:{Authorization:'Bearer '+env.GH_TOKEN,Accept:'application/vnd.github+json'},redirect:'error',signal:AbortSignal.timeout(20000)});assert.equal(response.status,200);
  validateOneShot(await response.json(),env.B006_SOURCE_SHA,env.GITHUB_RUN_ID,env.GITHUB_RUN_ATTEMPT);console.log('B006 initial exact signed dispatch only');return;
 }
 assert.equal(process.argv[2],'--select');assert.equal(process.argv.length,3);assert.ok(env.GITHUB_OUTPUT);
 const checkout=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
 let changed=[];if(env.GITHUB_EVENT_NAME==='pull_request'){assert.match(env.B006_BASE_SHA||'',sha);assert.match(env.B006_HEAD_SHA||'',sha);changed=execFileSync('git',['diff','--name-only','-z',env.B006_BASE_SHA+'...'+env.B006_HEAD_SHA],{encoding:'utf8'}).split('\0').filter(Boolean);}
 const input={repo:env.GITHUB_REPOSITORY,event:env.GITHUB_EVENT_NAME,ref:env.GITHUB_REF,checkout,githubSha:env.GITHUB_SHA,base:env.B006_BASE_SHA,head:env.B006_HEAD_SHA,changed,scope:env.B006_SCOPE,source:env.B006_SOURCE_SHA,worker:env.B006_WORKER,ledger:env.B006_LEDGER_ID,run:env.B006_DEPLOY_RUN,attempt:env.B006_DEPLOY_ATTEMPT};
 // Do not read absent corrective files or impose active53 on historical mode.
 const needsPins=(input.event==='pull_request'&&changed.some(p=>p===reader||p===selector||p===editorial))||input.scope===four;
 const mode=selectScope(input,reg,needsPins?readPins():{});
 appendFileSync(env.GITHUB_OUTPUT,'mode='+mode+'\n');console.log('B006 explicit scope '+mode);
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])await main();
