import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {review,refs,contracts,route} from "./review-emergency-reader-sources.mjs";
const reply=(url,body,status=200,headers={"content-type":"text/html"})=>{const r=new Response(body,{status,headers});Object.defineProperty(r,"url",{value:url});return r;};
const data=url=>"<main>"+refs.find(r=>r[0]===url)[1].join(" ")+" "+"x".repeat(170)+"</main>";
test("emergency-only reader, safe fallback, exact hold and no address transmission",()=>contracts());
test("six exact Tuesday sources and no interim calls/restamp",async()=>{
 let calls=[];const r=await review("2027-01-05",async(url,opt)=>{calls.push(url);assert.equal(opt.redirect,"manual");assert.ok(opt.signal);return reply(url,data(url));});
 assert.deepEqual(calls,refs.map(r=>r[0]));assert.equal(r.route,route);assert.equal(r.requests,6);assert.equal(r.factualReviewAdvanced,false);assert.ok(r.rows.every(row=>row.state==="manual-claim-review-required"));
 const off=await review("2027-01-01",()=>assert.fail("unexpected call"));assert.equal(off.requests,0);assert.equal(off.factualReviewAdvanced,false);
});
test("hidden or missing source claims, wrong identity and unverified transport fail closed",async()=>{
 for(const f of [async url=>reply(url,"x".repeat(200)),async url=>reply(url,"<script>"+data(url)+"</script>"+"x".repeat(200)),async url=>reply(url,"<section hidden>"+data(url)+"</section>"+"x".repeat(200)),async url=>reply(url,"<!--"+data(url)+"-->"+"x".repeat(200)),async url=>reply(url,"x",302),async url=>reply(url,"x",403),async()=>{throw Error("transport")},async url=>reply(url+"/wrong",data(url)),async url=>reply(url,"x",200,{"content-type":"text/plain"}),async url=>reply(url,"x",200,{"content-type":"text/html","content-length":"850001"})]){
 const r=await review("2027-01-05",f);assert.equal(r.requests,6);assert.equal(r.factualReviewAdvanced,false);assert.ok(r.rows.every(row=>row.state!=="manual-claim-review-required"));
 }
});
test("no live-routing claim, immediate call before local search, fallback, noindex and privacy mutation controls",()=>{
 const reader="src/components/relocation/RelocationServiceFinder.tsx",fallback="src/components/relocation/LazyRelocationServiceFinder.tsx",page="src/routes/find-my-emergency-services.tsx";
 const source=readFileSync(reader,"utf8");
 assert.ok(source.indexOf("call <a href=\"tel:911\"") < source.indexOf("{savedAddresses.length"));
 assert.ok(source.indexOf("Choose the right service before you search") < source.indexOf("Search TexasDefined"));
 assert.equal((source.match(/aria-labelledby="emergency-first"/g)||[]).length,1);
 assert.ok(source.includes("<dl className=")&&source.includes("<dt className=")&&source.includes("<dd className="));
 for(const [path,old,replacement] of [
  [reader,"sms:988","sms:999"],
  [reader,"not live emergency routing","live emergency routing"],
  [reader,"Find non-emergency community services","Verify exact address"],
  [reader,"not establish emergency-service coverage","establish emergency-service coverage"],
  [fallback,'href="tel:911"','href="tel:211"'],
  [page,"robots:'noindex, follow'","robots:'index, follow'"],
  [reader,"TexasDefined does not place the address in the link or URL.","You must send the address."]
 ]){
  assert.ok(readFileSync(path,"utf8").includes(old));
  assert.throws(()=>contracts((p,encoding)=>{const body=readFileSync(p,encoding);return p===path?body.replace(old,replacement):body;}));
 }
});
