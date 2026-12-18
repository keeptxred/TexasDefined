import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { readFileSync } from "node:fs";
import { audit, hostedIdentity, signedIdentity } from "./audit-read-fish-guide-2-release.mjs";

const ledger = JSON.parse(readFileSync(new URL("../../docs/fishing/read-fish-guide-2-acceptance-898721ec.json", import.meta.url), "utf8"));
const origin = "https://texasdefined.com";
const workerVersion = "12345678-1234-1234-1234-123456789abc";
const payload = JSON.stringify({origin,workerVersion,sourceSha:"a".repeat(40),runId:"123",acceptanceSource:ledger.exactSource});
const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const key = publicKey.export({type:"spki",format:"pem"});
const signature = sign(null,Buffer.from(payload),privateKey).toString("base64");
const identity = signedIdentity({payload,signature},key);
assert.throws(()=>signedIdentity({payload:payload.replace("123","999"),signature},key),/signature/);
const alias = ledger.alias[0];
const first = ledger.rows[0].path;
let calls = [];
function fixture(url, opts, options={}) {
  assert.equal(opts.redirect,"manual");
  const {pathname:path}=new URL(url);
  calls.push(path);
  const headers={"x-texasdefined-worker-version":options.worker ?? workerVersion,"content-type":options.contentType ?? "text/html; charset=utf-8",...(options.headerRobots?{"x-robots-tag":options.headerRobots}:{})};
  if(path===alias.path) return new Response(null,{status:301,headers:{...headers,location:origin+alias.target+(options.wrongRedirect?"?unexpected=1":"")}});
  const link = ledger.rows.find(r=>r.path===path).outbound[0] ?? first;
  const canonical = '<link rel="canonical" href="'+origin+path+'">';
  const h = '<h1>Exact guide</h1>';
  const contextual = '<a href="'+link+'">Related</a>';
  return new Response(canonical+(options.duplicate?canonical:"")+'<meta name="robots" content="'+(options.noindex?"noindex":"index")+', follow">'+
    (options.crawlerRobots?'<meta name="googlebot" content="none">':'')+
    (options.offMain?h:'')+'<main>'+(options.offMain?'':h)+(options.navOnly?'<nav>'+contextual+'</nav>':contextual)+'</main>',{status:options.status ?? 200,headers});
}
const happy=await audit({ledger,identity,fetcher:(u,o)=>fixture(u,o)});
assert.deepEqual(calls,[...ledger.rows.map(x=>x.path),alias.path]);
assert(happy.rows.every(x=>x.outcome==="pass"));
assert.equal(happy.rows[0].a11yBrowser.status,"unavailable_no_browser_adapter");
assert(Object.values(happy.rows[0].outbound).includes("observed_in_main"));
for(const options of [{worker:"wrong"},{status:503},{status:429}]){
  calls=[];
  const x=await audit({ledger,identity,fetcher:(u,o)=>fixture(u,o,options)});
  assert.equal(calls.length,1); assert.equal(x.rows[0].outcome,"guard_stopped");
  assert.equal(x.rows[1].outcome,"not_run_after_guard");
}
for(const options of [{duplicate:true},{noindex:true},{headerRobots:'googlebot: noindex'},{crawlerRobots:true},{offMain:true},{contentType:'text/plain'},{status:302}]){
  const x=await audit({ledger,identity,fetcher:(u,o)=>fixture(u,o,u.endsWith(first)?options:{})});
  assert.equal(x.rows[0].outcome,"fail");
}
await assert.rejects(audit({ledger,identity:{...identity,acceptanceSource:"wrong"},fetcher:()=>assert.fail()}),/attested/);
console.log("PASS exact signed identity, scoped 39 GETs, contextual link observation, source attestation, guard stops, duplicate canonical, noindex and missing-browser fixture");

const expected={workerVersion,sourceSha:"a".repeat(40),runId:"123",runAttempt:"1",deploymentId:"456",acceptanceSource:ledger.exactSource};
const environment="texasdefined-verified-worker";
const deployment={id:456,sha:expected.sourceSha,ref:expected.sourceSha,task:"verified-worker-ledger",environment,payload:{commit_sha:expected.sourceSha,worker_version:workerVersion,source_run_id:"123",source_run_attempt:"1",verified_at:"2026-12-18T01:00:00Z"}};
const state={state:"success",environment,environment_url:"https://texasdefined-site.freddy-coppola.workers.dev",description:"Complete TexasDefined production verification passed"};
const protectedStatus={sha:expected.sourceSha,statuses:[{context:"texasdefined-production",state:"success"}]};
const run={id:123,run_attempt:1,head_sha:expected.sourceSha,status:"completed",conclusion:"success",path:".github/workflows/deploy-production.yml"};
const reads=[];
const result=await hostedIdentity(expected,async p=>{
  reads.push(p);
  return [[deployment],[state],protectedStatus,run][reads.length-1];
});
assert.equal(result.workerVersion,workerVersion);
assert.equal(result.deploymentId,456);
assert.equal(reads.length,4);
for(const [responses,error] of [
  [[[deployment,deployment]],/missing or duplicated/],
  [[[deployment],[{...state,state:"failure"}]],/exact successful status/],
  [[[deployment],[state],{...protectedStatus,statuses:[]}],/texasdefined-production/],
  [[[deployment],[state],protectedStatus,{...run,head_sha:"b".repeat(40)}],/workflow attempt/],
  [[[deployment],[state],protectedStatus,{...run,run_attempt:2}],/workflow attempt/],
]){
  let i=0;
  await assert.rejects(hostedIdentity(expected,async()=>responses[i++]),error);
}
console.log("PASS native hosted exact deployment readback, protected source status, four-call bound, duplicate/failed/wrong-source/attempt negatives");

const navOnly = await audit({ledger,identity,fetcher:(u,o)=>fixture(u,o,{navOnly:true,wrongRedirect:true})});
assert.equal(navOnly.rows[0].outcome,"pass");
assert(!Object.values(navOnly.rows[0].outbound).includes("observed_in_main"));
assert.equal(navOnly.rows.at(-1).outcome,"fail");
let browserCalls=0;
const browser = await audit({ledger,identity,fetcher:(u,o)=>fixture(u,o),hydrate:async path=>{
  browserCalls++;
  if(path===first) throw Error("fixture browser failed");
  return {viewport:390};
}});
assert.equal(browserCalls,38);
assert.equal(browser.rows[0].a11yBrowser.status,"not_verified");
assert.equal(browser.rows[1].a11yBrowser.status,"observed");
console.log("PASS header/crawler noindex, wrong-content and off-main heading guards, nav-only link exclusion, wrong alias target and optional browser replay");

const seasons = "/fishing/seasons", whiteBass = "/fishing/species/white-bass";
const lake = "/fishing/lakes/alan-henry-reservoir", garza = "/county/garza";
for (const fragment of ["choose-month", "unknown"]) {
  const verified = await audit({ledger,identity,fetcher:async (u,o)=>{
    const path = new URL(u).pathname;
    if (path===alias.path) return fixture(u,o);
    const response=fixture(u,o,{navOnly:true});
    let extra = "";
    if (path===seasons) extra='<header><a href="'+first+'">Identify Texas freshwater fish</a></header><section id="choose-month">Month finder</section>';
    if (path===whiteBass) extra='<p><a href="'+seasons+'#'+fragment+'">Compare Texas fishing options by month</a></p>';
    if (path===lake) extra='<nav aria-label="Alan Henry Reservoir related authority guides"><a href="'+garza+'">Garza County</a></nav>';
    return new Response((await response.text()).replace("</main>",extra+"</main>"),{headers:response.headers});
  }});
  const row = path => verified.rows.find(x=>x.path===path);
  assert.equal(row(seasons).outbound[first],"observed_in_main");
  assert.equal(row(first).inbound[seasons],"observed_in_main");
  assert.equal(row(seasons).inbound[whiteBass],fragment==="choose-month"?"observed_in_main":"not_observed_fragment_missing");
  assert.equal(row(lake).outbound[garza],"observed_in_topic_navigation");
  assert.equal(row(garza).inbound[lake],"observed_in_topic_navigation");
  assert.notEqual(row(first).outbound[row(first).path],"observed_in_topic_navigation");
  assert.equal(row("/fishing/lakes/lake-conroe/camping").inbound["/fishing/lakes/lake-conroe"],"source_not_checked");
}
console.log("PASS local editorial header, named topic navigation, good/broken fragments and out-of-scope source negatives");
