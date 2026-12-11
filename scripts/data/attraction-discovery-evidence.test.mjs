import test from "node:test";
import assert from "node:assert/strict";
import { summarize, sitemapHints, collectSitemapPaths } from "./attraction-discovery-evidence.mjs";

const row=(providerId,extra={})=>({providerId,...extra});
const report=(a,b=[],failures=[])=>({markets:[{market:"a",candidates:a},{market:"b",candidates:b}],failures});

test("counts unique provider IDs instead of repeated market rows",()=>{
  const prev=report([row("a"),row("b")],[row("a")]);
  const next=report([row("b",{possibleExistingPaths:["/destination/example"]}),row("c")],[row("c")]);
  assert.deepEqual(summarize(next,prev),{
    references:3,uniqueReferences:2,repeatedReferences:1,uniqueWithPossibleExistingCoverage:1,
    comparison:"comparable-bounded-snapshots",newlyObserved:1,noLongerObserved:1,previouslyObserved:1
  });
});
test("reordering and market movement do not turn recurring IDs into new opportunities",()=>{
  const prev=report([row("a"),row("b")],[row("c")]);
  const next=report([row("c"),row("b")],[row("a")]);
  assert.equal(summarize(next,prev).newlyObserved,0);
  assert.equal(summarize(next,prev).noLongerObserved,0);
  assert.equal(summarize(next,prev).previouslyObserved,3);
});
test("unavailable or incomplete baseline is unknown rather than new",()=>{
  const next=report([row("a")]);
  for(const prior of [null,{},report([row("b")],[],[{market:"b"}]),{markets:[{market:"a",candidates:[]}],failures:[]},report([row("")])]){
    const x=summarize(next,prior);
    assert.equal(x.comparison,"unavailable-or-incomplete");
    assert.equal(x.newlyObserved,null);
    assert.equal(x.noLongerObserved,null);
  }
  assert.equal(summarize(report([row("a")],[],[{market:"b"}]),next).newlyObserved,null);
});
test("sitemap paths are suggestions with sensible normalization and no shop or football matches",()=>{
  const paths=["/destination/mount-example","/shop/mount-example","/texas-high-school-football-teams/mount-example","/destination/mount-example-texas","/destination/example-only","/article/other"];
  assert.deepEqual(sitemapHints("Mt. Example (Scenic View)",paths),["/destination/mount-example","/destination/mount-example-texas"]);
  assert.deepEqual(sitemapHints("Museum",paths),[]);
  assert.deepEqual(sitemapHints("The Garden of Roses",["/destination/rose-garden","/destination/garden-of-roses"]),["/destination/garden-of-roses"]);
  assert.deepEqual(sitemapHints("Example",["/destination/example","/destination/example-only"]),["/destination/example"]);
});
const origin="https://example.test";
const loc=url=>"<loc>"+url+"</loc>";
const urlset=paths=>"<urlset>"+paths.map(p=>loc(origin+p)).join("")+"</urlset>";
const index=urls=>"<sitemapindex>"+urls.map(loc).join("")+"</sitemapindex>";
const fixtures=new Map([
  [origin+"/robots.txt","Sitemap: "+origin+"/sitemap-index.xml\nSitemap: "+origin+"/rss.xml"],
  [origin+"/sitemap-index.xml",index([origin+"/sitemap.xml",origin+"/sitemap-explore.xml"])],
  [origin+"/sitemap.xml",urlset(Array.from({length:10},(_,i)=>"/destination/sample-"+i))],
  [origin+"/sitemap-explore.xml",urlset(["/destination/sample-1","/destination/other"])],
]);
const request=async url=>new Response(fixtures.get(url)??"",{status:fixtures.has(url)?200:404});
test("reads advertised sitemap index and child sets, deduplicates paths, skips RSS",async()=>{
  const x=await collectSitemapPaths(origin,request);
  assert.equal(x.status,"complete");
  assert.equal(x.documentCount,3);
  assert.equal(x.uniquePathCount,11);
  assert.equal(x.paths.filter(p=>p==="/destination/sample-1").length,1);
});
test("missing sitemap fails closed rather than reporting full coverage",async()=>{
  const x=await collectSitemapPaths(origin,async url=>url.endsWith("sitemap-explore.xml")?new Response("error",{status:503}):request(url));
  assert.equal(x.status,"unavailable-or-incomplete");
  assert.equal(x.uniquePathCount,null);
  assert.deepEqual(x.paths,[]);
});
test("invalid or external sitemap entries fail closed",async()=>{
  const x=await collectSitemapPaths(origin,async url=>url.endsWith("sitemap-explore.xml")?new Response(urlset(["/destination/test"]).replace(origin,"https://other.test")):request(url));
  assert.equal(x.status,"unavailable-or-incomplete");
});
