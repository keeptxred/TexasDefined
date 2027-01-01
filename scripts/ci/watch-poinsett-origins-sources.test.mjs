import test from "node:test";
import assert from "node:assert/strict";
import {review,witnesses,quarterlyDue,page,documentaryReference} from "./watch-poinsett-origins-sources.mjs";
const reply=(url,html,status=200)=>{const r=new Response(html,{status,headers:{"content-type":"text/html"}});Object.defineProperty(r,"url",{value:url});return r;};
const full=row=>"<main>"+row.markers.join(" | ")+" "+ "x".repeat(170)+"</main>";
test("quarterly existing first Fridays only, no interim requests or false factual restamp",async()=>{
 for(const d of ["2027-01-01","2027-04-02","2027-07-02","2027-10-01"])assert.ok(quarterlyDue(d));
 for(const d of ["2027-01-08","2027-02-05","2027-04-03","2027-12-03"]){assert.ok(!quarterlyDue(d));const r=await review(d,()=>assert.fail("unexpected fetch"));assert.equal(r.requests,0);assert.equal(r.factualReviewAdvanced,false);}
 assert.throws(()=>quarterlyDue("2027-02-31"));
});
test("exact two sources once, no retry, bounded and owner action on successful witness",async()=>{
 const calls=[];const r=await review("2027-01-01",async(url,opt)=>{assert.equal(opt.redirect,"manual");assert.ok(opt.signal);calls.push(url);return reply(url,full(witnesses.find(w=>w.url===url)));});
 assert.deepEqual(calls,witnesses.map(w=>w.url));assert.equal(r.page,page);assert.equal(r.documentaryReference,documentaryReference);assert.equal(r.requests,2);assert.ok(r.rows.every(x=>x.state==="manual-claim-review-required"&&x.digest.length===64));assert.equal(r.factualReviewAdvanced,false);
});
test("missing claim, blocked redirect, transport and script spoof fail closed",async()=>{
 for(const fetcher of [async url=>reply(url,"<main>"+ "y".repeat(200)+"</main>"),async url=>reply(url,"x",302),async url=>reply(url,"x",403),async url=>reply(url,"<section hidden>"+full(witnesses.find(w=>w.url===url))+"</section>"+"x".repeat(200)),async()=>{throw Error("transport")},async url=>reply(url,"<script>"+full(witnesses.find(w=>w.url===url))+"</script>"+"x".repeat(200))]){
 const r=await review("2027-01-01",fetcher);assert.equal(r.requests,2);assert.ok(r.rows.every(x=>["witness-missing","unavailable"].includes(x.state)));assert.equal(r.factualReviewAdvanced,false);
 }
});
