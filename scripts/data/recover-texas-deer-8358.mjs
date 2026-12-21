export function requireTransportOnlyCountyIncident({repo, source, batch, run, job, summary, countyNames}) {
 const need=(p,m)=>{if(!p)throw new Error(m);};
 need(repo==='keeptxred/TexasDefined'&&/^[a-f0-9]{40}$/.test(source??''),'wrong protected repository/source');
 need(Number.isInteger(batch)&&batch>=0&&batch<11,'invalid exact batch');
 need(run?.workflow_id===415208118&&run.path==='.github/workflows/verify-texas-deer-all-counties.yml'
   &&run.id===50698122288&&run.run_attempt===1&&run.repository?.full_name===repo&&run.head_branch==='main'&&run.head_sha===source&&run.event==='push'
   &&run.status==='completed'&&run.conclusion==='failure'&&Number.isInteger(run.run_attempt)&&run.run_attempt>0,'wrong native run');
 need(job?.id===156440535126&&job.run_id===run.id&&job.name===`exception-regression-batches (${batch})`
   &&job.status==='completed'&&job.conclusion==='failure'&&job.steps.some(s=>s.name==='Validate actual official TPWD pages for previous regression batch'&&s.status==='completed'&&s.conclusion==='failure'),'wrong native job');
 const expected=countyNames.slice(batch*24,batch*24+24);
 need(countyNames.length===254&&new Set(countyNames).size===254&&summary?.batch===batch&&summary.allCountyCount===254
   &&summary.total===expected.length&&summary.verified===0&&Array.isArray(summary.failures)&&summary.failures.length===expected.length,'not an all-transport exact county witness');
 const failed=new Set();
 for(const failure of summary.failures){
   const m=/^Error: ([A-Za-z .'-]+): Node (?:timeout:UND_ERR_CONNECT_TIMEOUT|connect:ECONNREFUSED|network:ENETUNREACH|network:EHOSTUNREACH|dns:ENOTFOUND|dns:EAI_AGAIN); curl (?:connect:7|timeout:28|dns:6)$/.exec(failure);
   need(m&&expected.includes(m[1])&&!failed.has(m[1]),'semantic, unsupported transport or wrong county failure');
   failed.add(m[1]);
 }
 return Object.freeze([...expected]);
}

export function parseNativeCountySummary(log) {
 const matches=log.split(/\r?\n/).map(line=>line.match(/^\uFEFF?\d{4}-\d\d-\d\dT[\d:.]+Z (\{"verified":.*\})$/)?.[1]).filter(Boolean);
 if(matches.length!==1)throw new Error('native job lacks unique bounded result');
 return JSON.parse(matches[0]);
}
export function requireExactRecoveryRows(rows, expected, current, seasonStart) {
 if(!Array.isArray(rows)||rows.length!==expected.length)throw new Error('incomplete recovery proof');
 for(let i=0;i<expected.length;i++){
  const row=rows[i], name=expected[i], slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const official='https://tpwd.texas.gov/regulations/outdoor-annual/regs/counties/'+(name==='La Salle'?'lasalle':slug)+'/';
  const when=Date.parse(row.when), start=Date.parse(current.run_started_at), end=Date.now();
  if(row.county!==name||row.url!==official||row.status!==200||row.seasonStart!==seasonStart||
    !['node','curl'].includes(row.transport)||!/^[a-f0-9]{64}$/.test(row.sha256)||!Number.isInteger(row.bytes)||row.bytes<250||
    !Number.isFinite(when)||!Number.isFinite(start)||when<start||when>end||
    row.verdict!=='white-tailed deer heading verified')throw new Error('wrong official recovery witness at row '+i);
 }
 if(new Set(rows.map(r=>r.sha256)).size!==expected.length)throw new Error('reused response body digest');
}

import fs from 'node:fs';
import {createHash} from 'node:crypto';
const incident={issue:8358,run:50698122288,attempt:1,job:156440535126,batch:2,source:'38380faa89558cce80e8d46e3b120e4378f416fc'};
const paths={'src/data/texas-places.ts':'02855e28a6b5c4c2703700cc4722b750ab15d567','src/data/hunting/deer-season-dates.json':'7a48624a1ff39fbf126fb4ad85e2052152af1623','scripts/data/verify-texas-deer-all-counties.mjs':'9e4f59f95bbbb9e4ea3271124fbadac17d2978e3','.github/workflows/verify-texas-deer-all-counties.yml':'c74c13ccc0a45b3217248da0f222e0b487bcc53f'};
const [, , mode, folder]=process.argv;
if(mode==='prepare'||mode==='finish'){
 const json=name=>JSON.parse(fs.readFileSync(folder+'/'+name,'utf8'));
 const repo=process.env.GITHUB_REPOSITORY;
 const current=json('current.json');
 const orig=json('original.json');
 const jobs=json('jobs.json').jobs.filter(job=>job.id===incident.job);
 const log=fs.readFileSync(folder+'/original.log','utf8');
 const branch=json('main.json');
 const merge=json('compare.json');
 if(repo!=='keeptxred/TexasDefined'||process.env.GITHUB_REF!=='refs/heads/main'||process.env.GITHUB_RUN_ATTEMPT!=='1'||
    current.run_attempt!==1||current.id!==Number(process.env.GITHUB_RUN_ID)||current.workflow_id!==415208118||current.path!=='.github/workflows/verify-texas-deer-all-counties.yml'||
    current.repository?.full_name!==repo||current.event!=='workflow_dispatch'||current.head_branch!=='main'||
    current.head_sha!==process.env.GITHUB_SHA||branch.object?.sha!==current.head_sha||merge.status!=='ahead'||
    merge.merge_base_commit?.sha!==incident.source||merge.base_commit?.sha!==incident.source||jobs.length!==1)
   throw new Error('wrong protected execution or original ancestry');
 const digest=buffer=>createHash('sha256').update(buffer).digest('hex');
 const gitBlob=p=>{const bytes=fs.readFileSync(p);return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');};
 for(const [p,sha] of Object.entries(paths)){
   if(gitBlob(folder+'/original/'+p)!==sha)throw new Error('original source input pin mismatch');
   if(p.startsWith('src/')&&gitBlob(p)!==sha)throw new Error('current county or season inputs differ from incident');
 }
 const source=fs.readFileSync(folder+'/original/src/data/texas-places.ts','utf8');
 const countyNames=source.match(/const COUNTY_NAMES = \x60([^\x60]+)\x60\.split\('\|'\);/)?.[1]?.split('|');
 const expected=requireTransportOnlyCountyIncident({repo,source:incident.source,batch:incident.batch,run:orig,job:jobs[0],summary:parseNativeCountySummary(log),countyNames});
 const healthy=json('healthy.json');
 const health=json('healthy-summary.json');
 if(healthy.length!==(health.batch===10?14:24)||health.batch===2||!Number.isInteger(health.batch)||health.batch<0||health.batch>10||
   health.verified!==healthy.length||health.total!==healthy.length||health.failures.length||
   healthy.some((row,i)=>row.county!==countyNames[health.batch*24+i]||row.status!==200||!/^[a-f0-9]{64}$/.test(row.sha256)))
   throw new Error('same runner normal live batch did not prove independent healthy transport');
 if(mode==='finish'){
   const rows=json('recovery.json');
   requireExactRecoveryRows(rows,expected,current,JSON.parse(fs.readFileSync('src/data/hunting/deer-season-dates.json','utf8')).startYear);
   const proof={schema:1,incident,sourceInputs:paths,nativeOriginalJobLogSha256:digest(log),nativeOriginalFailure:parseNativeCountySummary(log),recovery:{run:current.id,attempt:1,sha:current.head_sha,normalBatch:health.batch,rows}};
   fs.writeFileSync(folder+'/proof.json',JSON.stringify(proof,null,2)+'\n',{flag:'wx'});
 }
}
