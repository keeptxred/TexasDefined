import test from "node:test";
import assert from "node:assert/strict";
import { collectAustinSourceEvidence,normalizeAustinSource } from "./austin-source-watch.mjs";
test("all unique URLs are reviewed; blocked provider does not hide later source or witness failures",async()=>{
 const base="https://example.test/";
 const records=[{slug:"one",authorityGuide:{sources:["ok","blocked","missing","changed","later"].map(x=>({url:base+x}))},visitorFaqs:[{sourceUrl:base+"ok"}],visitorFacts:[{sourceUrl:base+"later"}]}];
 const seen=[];const fetchImpl=async url=>{seen.push(url);return new Response(url.endsWith("ok")?"<p>6&#8217;6&rdquo; and 20-person</p>":url.endsWith("changed")?"changed":"available",{status:url.endsWith("blocked")?403:url.endsWith("missing")?404:200});};
 const report=await collectAustinSourceEvidence(records,[{slug:"one",url:base+"ok",patterns:[/6’6”/,/20-person/]},{slug:"one",url:base+"changed",patterns:[/previous price/]}],{fetchImpl});
 assert.equal(report.sourceCount,5);assert.equal(seen.length,5);assert.ok(seen.includes(base+"later"));
 assert.deepEqual(report.unresolved.map(x=>x.outcome).sort(),["claim-review-required","manual-review-access-restricted","missing-source"]);
 assert.equal(report.results.find(x=>x.url===base+"ok").outcome,"witnesses-present");
 assert.equal(report.results.find(x=>x.url===base+"later").outcome,"reachable-not-fact-verified");
});
test("visible witness excludes scripts and decodes actual punctuation",()=>assert.equal(normalizeAustinSource("<script>unseen</script><p>6&#x2019;6&rdquo; &amp; parking</p>").trim(),"6’6” & parking"));
