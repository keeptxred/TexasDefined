import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { readFileSync } from "node:fs";
import { audit, signedIdentity } from "./audit-read-fish-guide-2-release.mjs";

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
  const headers={"x-texasdefined-worker-version":options.worker ?? workerVersion};
  if(path===alias.path) return new Response(null,{status:301,headers:{...headers,location:origin+alias.target}});
  const link = ledger.rows.find(r=>r.path===path).outbound[0] ?? first;
  const canonical = '<link rel="canonical" href="'+origin+path+'">';
  return new Response(canonical+(options.duplicate?canonical:"")+'<meta name="robots" content="'+(options.noindex?"noindex":"index")+', follow"><main><h1>Exact guide</h1><a href="'+link+'">Related</a></main>',{status:options.status ?? 200,headers});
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
for(const options of [{duplicate:true},{noindex:true}]){
  const x=await audit({ledger,identity,fetcher:(u,o)=>fixture(u,o,u.endsWith(first)?options:{})});
  assert.equal(x.rows[0].outcome,"fail");
}
await assert.rejects(audit({ledger,identity:{...identity,acceptanceSource:"wrong"},fetcher:()=>assert.fail()}),/attested/);
console.log("PASS exact signed identity, scoped 39 GETs, contextual link observation, source attestation, guard stops, duplicate canonical, noindex and missing-browser fixture");
