import assert from 'node:assert/strict';
const url=new URL(process.argv[2]??'http://127.0.0.1:4173');
assert.ok(['127.0.0.1','localhost','[::1]'].includes(url.hostname),'local built preview only; never hit production');
assert.ok(['http:','https:'].includes(url.protocol));
const prefix='/texas-high-school-football-teams/', old=prefix+'san-antonio-legacy', canonical=prefix+'southwest-legacy';
const req=(path,options={})=>fetch(new URL(path,url),{redirect:'manual',signal:AbortSignal.timeout(30000),...options});
const page=async path=>{const r=await req(path);assert.equal(r.status,200,path);return r.text();};
for(const method of ['GET','HEAD']){const r=await req(old,{method});assert.equal(r.status,301,method);assert.equal(new URL(r.headers.get('location'),url).pathname,canonical);}
const official=await page(canonical);
assert.match(official,/<link[^>]+rel="canonical"[^>]+href="https:\/\/texasdefined\.com\/texas-high-school-football-teams\/southwest-legacy"/);
assert.match(official,/Southwest Legacy/);
for(const slug of ['san-antonio-lee','san-antonio-southwest','san-antonio-antonian']){const p=prefix+slug;const html=await page(p);assert.ok(html.includes('https://texasdefined.com'+p),slug);}
const [google,bing,dir]=await Promise.all([page('/sitemap.xml'),page('/sitemap-bing-football.xml'),page(prefix.slice(0,-1))]);
for(const body of [google,bing,dir]) assert.ok(!body.includes(old),'legacy alias must not be advertised');
assert.equal(google.split('<loc>https://texasdefined.com'+canonical+'</loc>').length,2);
assert.ok(!bing.includes(canonical),'already Google-eligible canonical is not Bing-only');
assert.ok(dir.includes(canonical),'official directory listing is present');
console.log('PASS: actual built Worker redirect, canonical, Google/Bing XML and directory controls');
