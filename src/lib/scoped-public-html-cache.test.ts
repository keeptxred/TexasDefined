import assert from "node:assert/strict";
import test from "node:test";
import {scopedPublicHtmlCacheKey,isCacheableScopedPublicHtml,serveScopedPublicHtml,preserveReviewedPublicHtml,reviewedDocumentEncoding,austinPublicHtmlCacheKey,serveAustinPublicHtml} from "./scoped-public-html-cache.ts";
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

test("origin encoding respects actual client capabilities rather than the normalized edge header",()=>{
  for (const [header,want] of [
    ["gzip, deflate, br, zstd","br"], ["BR ; q=0.2, gzip;q=0.8","gzip"],
    ["br;q=0, gzip","gzip"], ["br;q=1, gzip;q=0","br"],
    ["br;q=0, gzip;q=0, zstd",null], ["gzip;q=bad",null], ["gzip;q=0, gzip",null],
    ["identity",null], ["*",null], ["",null],
  ] as const) assert.equal(reviewedDocumentEncoding(req("/events",{headers:{"accept-encoding":header}})),want,header);
  const normalized=req("/events",{headers:{"accept-encoding":"br, gzip"}});
  Object.defineProperty(normalized,"cf",{value:{clientAcceptEncoding:"gzip, br;q=0"}});
  assert.equal(reviewedDocumentEncoding(normalized),"gzip");
  const absent=req("/events",{headers:{"accept-encoding":"br, gzip"}});
  Object.defineProperty(absent,"cf",{value:{clientAcceptEncoding:""}});
  assert.equal(reviewedDocumentEncoding(absent),null);
});
test("only exact public HTML gets origin compression and no-transform; preserve body and headers",async()=>{
  for (const p of ["/destination/palestine","/county/anderson","/article/texas-state-railroad-rusk-palestine-history-guide","/events"]) {
    const original=html({"cache-control":"no-store, max-age=0","content-length":"24","x-texasdefined-html-cache":"HIT","x-texasdefined-worker-version":version,"x-content-type-options":"nosniff"});
    const result=preserveReviewedPublicHtml(req(p,{headers:{"accept-encoding":"gzip","cache-control":"no-cache"}}),original);
    assert.notEqual(result,original);
    assert.equal(result.headers.get("cache-control"),"no-store, max-age=0, no-transform");
    assert.equal(result.headers.get("content-encoding"),"gzip");
    assert.equal(result.headers.get("vary"),"Accept-Encoding");
    assert.equal(result.headers.get("content-length"),null);
    assert.equal(result.headers.get("x-texasdefined-html-cache"),"HIT");
    assert.equal(result.headers.get("x-texasdefined-worker-version"),version);
    assert.equal(result.headers.get("x-content-type-options"),"nosniff");
    // Node Response exposes the unencoded body; workerd applies exactly one
    // compression at transmission. Live wire tests check actual decoding.
    assert.equal(await result.text(),"<html>public page</html>");
  }
});
test("transformation leaves unrelated, authenticated, conditional, incompatible and private responses untouched",()=>{
  const normal=req("/events",{headers:{"accept-encoding":"br,gzip"}});
  for (const p of ["/events?start=2026-12-08","/events/","/county/travis","/api/internal"]) {
    const original=html(); assert.equal(preserveReviewedPublicHtml(req(p,{headers:{"accept-encoding":"gzip"}}),original),original,p);
  }
  for (const headers of [{cookie:"private=yes"},{authorization:"Bearer secret"},{range:"bytes=0-8"},{"if-none-match":"abc"}, {accept:"application/json"}]) {
    const original=html(); assert.equal(preserveReviewedPublicHtml(req("/events",{headers:{"accept-encoding":"gzip",...headers}}),original),original);
  }
  for (const headers of [{"set-cookie":"private=1"},{"cache-control":"private,no-store"},{"content-encoding":"br"},{etag:'"abc"'},{vary:"Cookie"},{vary:"*"},{digest:"abc"},{"content-type":"application/json"}]) {
    const original=html(headers); assert.equal(preserveReviewedPublicHtml(normal,original),original);
  }
  for (const method of ["HEAD","POST"]) {
    const original=html(); assert.equal(preserveReviewedPublicHtml(req("/events",{method,headers:{"accept-encoding":"gzip"}}),original),original);
  }
  const unsupported=html();assert.equal(preserveReviewedPublicHtml(req("/events",{headers:{"accept-encoding":"identity"}}),unsupported),unsupported);
  const error=html({},500);assert.equal(preserveReviewedPublicHtml(normal,error),error);
  const noBody=new Response(null,{status:204});assert.equal(preserveReviewedPublicHtml(normal,noBody),noBody);
});

test("Austin's four exact public pages use the internal cache only, never origin transformation", async () => {
  const paths=["/destination/mount-bonnell","/destination/congress-avenue-bridge-bats","/destination/texas-governors-mansion","/destination/historic-driskill-hotel"];
  for (const path of paths) {
    assert.equal(austinPublicHtmlCacheKey(req(path),version)?.ttl,120);
    assert.equal(scopedPublicHtmlCacheKey(req(path),version),null);
    const response=html();
    assert.equal(preserveReviewedPublicHtml(req(path,{headers:{"accept-encoding":"br,gzip"}}),response),response);
    for (const suffix of ["/","?preview=1","?__td_html_release="+version]) assert.equal(austinPublicHtmlCacheKey(req(path+suffix),version),null);
    for(const headers of [{cookie:"session=secret"},{authorization:"Bearer token"},{range:"bytes=0-8"},{"if-none-match":"abc"},{"cache-control":"no-cache"},{pragma:"no-cache"},{accept:"application/json"}]) assert.equal(austinPublicHtmlCacheKey(req(path,{headers}),version),null);
    assert.equal(austinPublicHtmlCacheKey(req(path,{method:"HEAD"}),version),null);
    assert.equal(austinPublicHtmlCacheKey(req(path),"unknown"),null);
  }
  for(const path of ["/destination/palestine","/city/austin","/county/travis","/destination/other"]) assert.equal(austinPublicHtmlCacheKey(req(path),version),null);
  const entries=new Map<string,Response>(); const pending:Promise<unknown>[]=[];
  const cache={match:async(k:Request)=>entries.get(k.url)?.clone(),put:async(k:Request,r:Response)=>{entries.set(k.url,r.clone());}} as unknown as Cache;
  const ctx={waitUntil:(p:Promise<unknown>)=>{pending.push(p);}};
  let renders=0; const render=()=>{renders++;return html({"x-content-type-options":"nosniff"});};
  const env={CF_VERSION_METADATA:{id:version}};
  for (const path of paths) {
    const first=await serveAustinPublicHtml(req(path),env,ctx,render,cache);
    assert.equal(first.headers.get("x-texasdefined-html-cache"),"MISS");
    await Promise.all(pending);
    const second=await serveAustinPublicHtml(req(path),env,ctx,render,cache);
    assert.equal(second.headers.get("x-texasdefined-html-cache"),"HIT");
    for(const h of ["cache-control","cdn-cache-control","cloudflare-cdn-cache-control"]) assert.match(second.headers.get(h)!,/no-store/);
    assert.equal(second.headers.get("content-encoding"),null);
    assert.equal(second.headers.get("x-content-type-options"),"nosniff");
    assert.equal(await second.text(),"<html>public page</html>");
  }
  assert.equal(renders,4,"four warm requests avoid all SSR renders");
  const next=await serveAustinPublicHtml(req(paths[0]),{CF_VERSION_METADATA:{id:other}},ctx,render,cache);
  assert.equal(next.headers.get("x-texasdefined-html-cache"),"MISS");
  assert.equal(renders,5);
  const before=pending.length;
  for(const headers of [{"set-cookie":"session=secret"},{"cache-control":"private"},{"cache-control":"no-store"},{vary:"Cookie"},{"content-encoding":"br"},{"content-disposition":"attachment"},{"content-security-policy":"script-src 'nonce-example'"},{"www-authenticate":"Basic"}]) {
    const original=html(headers);
    assert.equal(await serveAustinPublicHtml(req(paths[0]),{CF_VERSION_METADATA:{id:"1d39cd2e-5191-4e95-a84d-2cac29a8574b"}},ctx,()=>original,cache),original);
  }
  assert.equal(pending.length,before);
});
