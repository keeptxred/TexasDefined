import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const source='src/lib/editorial-review-date.ts';
const parse=(phase)=>JSON.parse(readFileSync('.artifacts/austin-'+phase+'.json','utf8'));
const a=parse('baseline'), b=parse('candidate');
assert.equal(a.sourceSha,process.env.AUSTIN_PROFILE_SHA);
assert.equal(a.sourceSha,b.sourceSha);
for(const run of [a,b]){
 assert.equal(run.cases.length,4);
 for(const x of run.cases){
   assert(x.dates.length>0,'rendered date parity would be vacuous');
   const pin=run.pins[x.mainChunk];
   for(const p of [pin.scriptSha256,pin.mapSha256])assert.match(p,/^[0-9a-f]{64}$/);
   assert(x.attribution.mappedUs>0 && !x.overflow);
 }
}
assert.equal(a.node,b.node);assert.equal(a.browser,b.browser);
assert.notEqual(a.pins[a.cases[0].mainChunk].scriptSha256,b.pins[b.cases[0].mainChunk].scriptSha256);
const cases=a.cases.map((o,i)=>{
 const n=b.cases[i];
 for(const k of ['route','trial','canonical','h1','dates'])assert.deepEqual(o[k],n[k]);
 const sample=x=>x.attribution.sourceUs[source]??0;
 const tasks=x=>({count:x.longTasks.length,maxMs:Math.max(0,...x.longTasks.map(t=>t.duration)),blockingMs:x.longTasks.reduce((s,t)=>s+Math.max(0,t.duration-50),0)});
 return {route:o.route,trial:o.trial,baseline:{dateUs:sample(o),tasks:tasks(o)},candidate:{dateUs:sample(n),tasks:tasks(n)}};
});
const routes=[...new Set(cases.map(x=>x.route))].map(route=>{
 const rr=cases.filter(x=>x.route===route);assert.equal(rr.length,2);
 const sum=(phase,k)=>rr.reduce((s,x)=>s+(k==='dateUs'?x[phase].dateUs:x[phase].tasks[k]),0);
 return {route,dateUs:[sum('baseline','dateUs'),sum('candidate','dateUs')],blockingMs:[sum('baseline','blockingMs'),sum('candidate','blockingMs')]};
});
const result={sourceSha:a.sourceSha,comparisonBase:process.env.AUSTIN_AB_BASE,verdict:routes.every(x=>x.dateUs[0]>0&&x.dateUs[1]<x.dateUs[0])?'date-attribution-improved-on-both-routes':'inconclusive-date-attribution',cases,routes,disclaimer:'Local paired comparison. Task numbers are noisy; no production or Lighthouse claim.'};
writeFileSync('.artifacts/austin-ab-summary.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result));
