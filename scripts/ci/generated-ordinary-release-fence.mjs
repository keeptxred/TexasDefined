import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const repo='keeptxred/TexasDefined';
const sha=/^[a-f0-9]{40}$/;
export async function generatedMergeFence(request){
 const start=(await request('/branches/main')).commit?.sha;
 assert.match(start||'',sha);
 const status=await request('/commits/'+start+'/status');
 assert.equal(status.sha,start);
 assert.ok(Array.isArray(status.statuses));
 const rows=status.statuses.filter(s=>s.context==='texasdefined-production');
 assert.ok(rows.length<=1,'Ambiguous production receipt');
 const receipt=rows[0];
 if(!receipt||receipt.state!=='success')return 'defer: current main has no successful signed production receipt';
 const target=String(receipt.target_url||'').match(/^https:\/\/github\.com\/keeptxred\/TexasDefined\/actions\/runs\/([1-9][0-9]*)$/);
 assert.ok(target,'Invalid ordinary production receipt URL');
 const run=await request('/actions/runs/'+target[1]);
 assert.equal(String(run.id),target[1]);
 assert.equal(run.repository?.full_name,repo);
 assert.equal(run.head_repository?.full_name,repo);
 assert.equal(run.head_sha,start);
 assert.equal(run.head_branch,'main');
 assert.equal(run.name,'Deploy TexasDefined production');
 assert.equal(run.path,'.github/workflows/deploy-production.yml');
 assert.ok(['push','workflow_dispatch'].includes(run.event));
 if(run.status!=='completed'||run.conclusion!=='success')return 'defer: exact ordinary production and signed child readers have not all completed successfully';
 if((await request('/branches/main')).commit?.sha!==start)return 'defer: main advanced during ordinary acceptance lookup';
 return 'allow:'+start;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 assert.equal(process.env.GITHUB_REPOSITORY,repo);assert.ok(process.env.GH_TOKEN);
 const request=async p=>{const r=await fetch('https://api.github.com/repos/'+repo+p,{headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},signal:AbortSignal.timeout(25000),redirect:'error'});assert.equal(r.status,200,'ordinary merge fence lookup failed');return r.json();};
 console.log(await generatedMergeFence(request));
}
