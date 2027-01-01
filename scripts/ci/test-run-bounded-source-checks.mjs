import assert from "node:assert/strict";
import { runBoundedSourceChecks } from "./run-bounded-source-checks.mjs";

const count = 31;
let active = 0;
let peak = 0;
const seen = [];
await runBoundedSourceChecks(Array.from({ length: count }, (_, i) => async () => {
  active++;
  peak = Math.max(peak, active);
  try {
    await Promise.resolve();
    await Promise.resolve();
    seen.push(i);
  } finally {
    active--;
  }
}), 4);
assert.equal(active, 0, "Workers must finish their tasks");
assert.equal(peak, 4, "Source review should use the bounded four-worker pool");
assert.equal(seen.length, count, "No source should be dropped");
assert.equal(new Set(seen).size, count, "No source should be checked twice");

const single = [];
await runBoundedSourceChecks([async () => single.push("one")], 4);
assert.deepEqual(single, ["one"], "Fewer tasks than workers must still be checked");
await runBoundedSourceChecks([], 4);

await assert.rejects(
  runBoundedSourceChecks([async () => { throw new Error("source assertion failed"); }], 4),
  /source assertion failed/,
  "A source-check exception must propagate to CI"
);
await assert.rejects(runBoundedSourceChecks([async () => {}], 0), /Invalid source-check/);
await assert.rejects(runBoundedSourceChecks([async () => {}], 9), /Invalid source-check/);
console.log("PASS: bounded concurrent source checks cover every URL, preserve source-check failures and enforce worker limit");

import { readFileSync } from "node:fs";
import { eligibleTpwdInventoryAlternate,readTpwdInventoryAlternate } from "./read-official-tpwd-text.mjs";
const A="https://tpwd.texas.gov/source";

const refusal={cause:{code:'ECONNREFUSED'}};
assert(eligibleTpwdInventoryAlternate(A,refusal));
for(const code of ['ENETUNREACH','EHOSTUNREACH'])assert(eligibleTpwdInventoryAlternate(A,{cause:{code}}));
for(const code of ['UND_ERR_CONNECT_TIMEOUT','ECONNRESET','ENOTFOUND','CERT_HAS_EXPIRED'])assert(!eligibleTpwdInventoryAlternate(A,{cause:{code}}));
for(const url of ['http://tpwd.texas.gov/source','https://example.invalid/source','https://tpwd.texas.gov:8443/source'])assert(!eligibleTpwdInventoryAlternate(url,refusal));
assert(!eligibleTpwdInventoryAlternate(A,{errors:[{code:'ECONNREFUSED'},{code:'CERT_HAS_EXPIRED'}]}));
assert(!eligibleTpwdInventoryAlternate(A,new Error('ECONNREFUSED')));
let alternateCalls=0;
const alternateOptions={failure:refusal,timeoutMs:16000,headers:{Accept:'text/html'},now:()=>1000,run:async(bin,args,opts)=>{
  alternateCalls++;assert.equal(bin,'curl');assert.equal(args.at(-1),A);assert.equal(opts.timeout,16000);
  assert(args.includes('=https')&&!args.includes('--insecure')&&!args.includes('--location'));
  return {stdout:'Public Access Facilities\n206\t'};
}};
const alternate=await readTpwdInventoryAlternate(A,alternateOptions);
assert.equal(alternateCalls,1);assert.equal(alternate.status,206);assert.equal(alternate.url,A);assert.equal(await alternate.text(),'Public Access Facilities');
await assert.rejects(readTpwdInventoryAlternate(A,{...alternateOptions,failure:{cause:{code:'UND_ERR_CONNECT_TIMEOUT'}}}),/ineligible/);
assert.equal(alternateCalls,1);
await assert.rejects(readTpwdInventoryAlternate(A,{...alternateOptions,run:async()=>({stdout:'\n302\thttps://example.invalid/source'})}),/noncanonical/);
await assert.rejects(readTpwdInventoryAlternate(A,{...alternateOptions,run:async()=>({stdout:'not source\n503\t'})}),/HTTP 503/);
await assert.rejects(readTpwdInventoryAlternate(A,{...alternateOptions,run:async()=>{throw {code:7}}}),/connect; exit 7.*initial Node connect:ECONNREFUSED/);
console.log('Inventory alternate bounded transport, status, provenance and failure controls passed');

const audit=readFileSync(new URL("./audit-fishing-inventory-sources.mjs",import.meta.url),"utf8");
const from=audit.indexOf("const normalize =");const to=audit.indexOf("// Keep every verified TPWD name check",from);
assert(from>=0&&to>from);
const build=new Function("fetch","eligibleTpwdInventoryAlternate","readTpwdInventoryAlternate","isSameOperatorOrigin","officialFishingGuideSingleRowMatches","setTimeout","issues","checked",audit.slice(from,to)+"\nreturn check;");
const makeResponse=(url,content,status=200)=>({url,status,ok:status>=200&&status<300,text:async()=>content,body:{cancel:async()=>{}}});
const goodText="Public Access Facilities Public Ramp "+"verified source content ".repeat(8);
async function scenario({url=A,firstError=refusal,nodeResponse,alternateResponse,expectedIssues,expectedNative,expectedAlternate}){
 let native=0,alt=0,pauses=0;const issues=[],checked=[];
 const check=build(async()=>{native++;if(native===1&&firstError)throw firstError;return nodeResponse??makeResponse(url,goodText);},eligibleTpwdInventoryAlternate,async(u,o)=>{
   alt++;assert.equal(u,url);assert.equal(o.timeoutMs,16000);assert.equal(o.failure,firstError);
   if(alternateResponse instanceof Error)throw alternateResponse;
   return alternateResponse??makeResponse(url,goodText);
 },(a,b)=>new URL(a).origin===new URL(b).origin,()=>true,(fn)=>{pauses++;fn();},issues,checked);
 await check(url,["Public Ramp"],["Public Access Facilities"],[],true,false);
 assert.equal(native,expectedNative);assert.equal(alt,expectedAlternate);assert.equal(issues.length,expectedIssues);assert.equal(checked.length,1);assert.equal(pauses,native+alt-1);
 return {issues,checked};
}
await scenario({firstError:null,expectedNative:1,expectedAlternate:0,expectedIssues:0});
await scenario({expectedNative:1,expectedAlternate:1,expectedIssues:0});
const failed=await scenario({alternateResponse:new Error("official curl transport failed (connect; exit 7)"),expectedNative:1,expectedAlternate:1,expectedIssues:1});
assert.match(failed.issues[0].error,/connect; exit 7/);
const malformed=await scenario({alternateResponse:makeResponse(A,"Public Access Facilities but no named facility "+"x".repeat(100)),expectedNative:1,expectedAlternate:1,expectedIssues:1});
assert.deepEqual(malformed.issues[0].missingFacilityNames,["Public Ramp"]);
await scenario({firstError:{cause:{code:"UND_ERR_CONNECT_TIMEOUT"}},expectedNative:2,expectedAlternate:0,expectedIssues:0});
await scenario({url:"https://operator.invalid/",expectedNative:2,expectedAlternate:0,expectedIssues:0});
console.log("Actual inventory checker preserves two-attempt budget, official-only alternate and semantic fail-closed behavior.");

const officialAccessWitnesses=JSON.parse(readFileSync(new URL("./fishing-access-source-witnesses.json",import.meta.url),"utf8"));
const reviewedExactUrls=[
  "https://www.swf-wc.usace.army.mil/belton/Recreation/Boating/Boatramps.shtml",
  "https://www.swf-wc.usace.army.mil/belton/Recreation/Boating/Marinas.shtml",
  "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/lop/access2.phtml",
  "https://weatherfordtx.gov/3223/The-Boardwalk-at-Lake-Weatherford",
];
assert.equal(Object.values(officialAccessWitnesses).flatMap(Object.values).filter(w=>reviewedExactUrls.includes(w.url)).length,17);
for(const [lake,label,name] of [
 ["lake-abilene","Lake Abilene Dam ramp — closed under drought alert","A: Dam"],
 ["lake-abilene","Lake Abilene Creek ramp — closed under drought alert","B: Creek"],
 ["lake-tyler","Fritz & Opal's Barge (WEST fishing ONLY)","Fritz & Opal's Barge"],
 ["belton-lake","Live Oak Ridge Park","Live Oake Ridge Park"],
 ["lake-weatherford","Floating Boardwalk — East Lake Drive trailhead","2864 East Lake Drive"],
]) {
 const witness=officialAccessWitnesses[lake][label];
 assert.equal(witness.name,name);
 assert.ok(witness.requires.length>0,"Specific source qualifiers required for renamed or alternate identity");
}
const exactSetBegin=audit.indexOf("const exactReviewedAlternateUrls = new Set(");
const exactSetEnd=audit.indexOf(";",exactSetBegin);
assert.ok(exactSetBegin>=0&&exactSetEnd>exactSetBegin);
const exactSet=new Function(audit.slice(exactSetBegin,exactSetEnd+1)+"\nreturn exactReviewedAlternateUrls;")();
assert.deepEqual([...exactSet].sort(),reviewedExactUrls.sort());
assert.equal(exactSet.has("https://weatherfordtx.gov/other"),false);
assert.equal(exactSet.has("https://www.swf-wc.usace.army.mil/other"),false);
async function exactAlternateScenario({responseUrl,content,names,required,issuesExpected}){
 let requests=0;const issues=[],checked=[];
 const check=build(async()=>{requests++;return makeResponse(responseUrl,content);},eligibleTpwdInventoryAlternate,
   async()=>{throw Error("Unexpected alternate transport");},(a,b)=>new URL(a).origin===new URL(b).origin,()=>true,
   ()=>{throw Error("Unexpected retry");},issues,checked);
 const url="https://weatherfordtx.gov/3223/The-Boardwalk-at-Lake-Weatherford";
 await check(url,names,[],required,false,false,"official-alternate",url);
 assert.equal(requests,1);assert.equal(issues.length,issuesExpected);assert.equal(checked.length,1);
 return issues;
}
const boardwalk=officialAccessWitnesses["lake-weatherford"]["Floating Boardwalk — East Lake Drive trailhead"];
const exactBoardwalkText="The Boardwalk at Lake Weatherford 2864 East Lake Drive 1198 West Lake Drive "+ "official public park information ".repeat(8);
await exactAlternateScenario({responseUrl:boardwalk.url,content:exactBoardwalkText,names:[boardwalk.name],required:boardwalk.requires,issuesExpected:0});
const wrong=await exactAlternateScenario({responseUrl:"https://weatherfordtx.gov/other",content:exactBoardwalkText,names:[boardwalk.name],required:boardwalk.requires,issuesExpected:1});
assert.match(wrong[0].error,/outside exact reviewed URL/);
const gone=await exactAlternateScenario({responseUrl:boardwalk.url,content:exactBoardwalkText.replace("2864 East Lake Drive","unrelated trailhead"),names:[boardwalk.name],required:boardwalk.requires,issuesExpected:1});
assert.deepEqual(gone[0].missingFacilityNames,[boardwalk.name]);
const qualifierGone=await exactAlternateScenario({responseUrl:boardwalk.url,content:exactBoardwalkText.replace("1198 West Lake Drive","unrelated trailhead"),names:[boardwalk.name],required:boardwalk.requires,issuesExpected:1});
assert.ok(qualifierGone[0].missingOfficialFacts.includes("1198 West Lake Drive"));
console.log("Exact official alternate source identity, wrong-location redirects, missing facility and missing qualifiers fail closed.");
