import assert from "node:assert/strict";
import test from "node:test";
import {scopedPublicHtmlCacheKey,isCacheableScopedPublicHtml,serveScopedPublicHtml} from "./scoped-public-html-cache.ts";
const version="9dd9b12b-6c72-436c-9f10-10dc2e5706dc";
const other="859071e5-3391-439f-9b99-e995ddfd4b54";
const base="https://texasdefined.com";
const req=(p:string,init?:RequestInit)=>new Request(base+p,init);
const html=(headers:HeadersInit={},status=200)=>new Response("<html>public page</html>",{status,headers:{"content-type":"text/html; charset=utf-8",...headers}});
test("exact scope, authenticated/conditional/filtered/refresh requests bypass",()=>{
  for (const p of ["/destination/palestine","/county/anderson","/article/texas-state-railroad-rusk-palestine-history-guide","/events"]) assert.ok(scopedPublicHtmlCacheKey(req(p),version));
  for(const p of ["/events?start=2026-12-08","/county/travis","/api/internal","/county/anderson/","/events?__td_html_release="+version]) assert.equal(scopedPublicHtmlCacheKey(req(p),version),null,p);
  for (const h of [{cookie:"session=private"},{authorization:"Bearer token"},{range:"bytes=0-5"},{"if-none-match":"123"},{"cache-control":"no-cache"},{"cache-control":"max-age=0"},{"pragma":"no-cache"},{accept:"application/json"}]) assert.equal(scopedPublicHtmlCacheKey(req("/events",{headers:h}),version),null);
  assert.equal(scopedPublicHtmlCacheKey(req("/events",{method:"POST"}),version),null);
  assert.equal(scopedPublicHtmlCacheKey(new Request("https://example.com/events"),version),null);
  assert.equal(scopedPublicHtmlCacheKey(req("/events"),"missing-version"),null);
});
test("keys isolate release, public and direct origins, and Texas midnight",()=>{
  const old=Date.parse("2026-12-08T05:59:59Z"),next=old+1000;
  assert.notEqual(scopedPublicHtmlCacheKey(req("/events"),version,new Date(old))?.key.url,scopedPublicHtmlCacheKey(req("/events"),version,new Date(next))?.key.url);
  assert.notEqual(scopedPublicHtmlCacheKey(req("/county/anderson"),version)?.key.url,scopedPublicHtmlCacheKey(req("/county/anderson"),other)?.key.url);
  assert.notEqual(scopedPublicHtmlCacheKey(req("/county/anderson"),version)?.key.url,scopedPublicHtmlCacheKey(new Request("https://texasdefined-site.freddy-coppola.workers.dev/county/anderson"),version)?.key.url);
  assert.equal(scopedPublicHtmlCacheKey(req("/events"),version)?.ttl,30);
});
test("reject errors, cookies, uncacheable HTML and varying responses",()=>{
  assert.ok(isCacheableScopedPublicHtml(html({vary:"Accept-Encoding"})));
  for(const h of [{"set-cookie":"session=secret"},{"cache-control":"private"},{"cache-control":"no-store"},{"cdn-cache-control":"no-cache"},{"cloudflare-cdn-cache-control":"private"},{vary:"Cookie"},{vary:"*"},{vary:"User-Agent"},{"content-type":"application/json"}]) assert.equal(isCacheableScopedPublicHtml(html(h)),false);
  assert.equal(isCacheableScopedPublicHtml(html({},404)),false);
});
test("public response is no-store, cache stores versioned bounded response; warm hit avoids rendering",async()=>{
  const entries=new Map<string,Response>(); const pending:Promise<unknown>[]=[];
  const cache={match:async(k:Request)=>entries.get(k.url)?.clone(),put:async(k:Request,r:Response)=>{entries.set(k.url,r.clone());}} as unknown as Cache;
  const ctx={waitUntil:(p:Promise<unknown>)=>{pending.push(p);}};
  let renders=0; const render=()=>{renders++; return html();};
  const env={CF_VERSION_METADATA:{id:version}};
  const first=await serveScopedPublicHtml(req("/county/anderson"),env,ctx,render,cache);
  assert.equal(first.headers.get("x-texasdefined-html-cache"),"MISS");
  assert.match(first.headers.get("cache-control")!,/no-store/);
  assert.equal(await first.text(),"<html>public page</html>");
  await Promise.all(pending);
  assert.equal([...entries.values()][0].headers.get("cache-control"),"public, max-age=120");
  const second=await serveScopedPublicHtml(req("/county/anderson"),env,ctx,render,cache);
  assert.equal(second.headers.get("x-texasdefined-html-cache"),"HIT");
  assert.equal(second.headers.get("x-td-internal-html-cache-version"),null);
  assert.equal(await second.text(),"<html>public page</html>");
  assert.equal(renders,1);
  const fresh=await serveScopedPublicHtml(req("/county/anderson"),{CF_VERSION_METADATA:{id:other}},ctx,render,cache);
  assert.equal(fresh.headers.get("x-texasdefined-html-cache"),"MISS");
  assert.equal(renders,2);
});
test("cache errors fail open, private responses never stored",async()=>{
  const cache={match:async()=>{throw Error("unavailable")},put:async()=>{throw Error("unavailable")}} as unknown as Cache;
  const env={CF_VERSION_METADATA:{id:version}}; const pending:Promise<unknown>[]=[];const ctx={waitUntil:(p:Promise<unknown>)=>{pending.push(p);}};
  const publicPage=await serveScopedPublicHtml(req("/events"),env,ctx,()=>html(),cache);
  assert.equal(publicPage.status,200); await Promise.all(pending);
  const count=pending.length;
  const privatePage=await serveScopedPublicHtml(req("/events"),env,ctx,()=>html({"set-cookie":"private=1"}),cache);
  assert.equal(privatePage.headers.get("set-cookie"),"private=1");assert.equal(pending.length,count);
});
