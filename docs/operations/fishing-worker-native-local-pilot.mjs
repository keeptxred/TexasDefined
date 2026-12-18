// Local-only Miniflare proof; no deployment entry point. Run from a checkout with npm ci already completed.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Miniflare } from 'miniflare';
const origin = 'https://texasdefined.com';
const directory = '/fishing/species';
const enabled = true;
const exactFamily = [
  "/fishing/species",
  "/fishing/species/largemouth-bass",
  "/fishing/species/smallmouth-bass",
  "/fishing/species/guadalupe-bass",
  "/fishing/species/spotted-bass",
  "/fishing/species/crappie",
  "/fishing/species/black-crappie",
  "/fishing/species/white-crappie",
  "/fishing/species/catfish",
  "/fishing/species/blue-catfish",
  "/fishing/species/channel-catfish",
  "/fishing/species/flathead-catfish",
  "/fishing/species/white-bass",
  "/fishing/species/striped-bass",
  "/fishing/species/hybrid-striped-bass",
  "/fishing/species/alligator-gar",
  "/fishing/species/freshwater-drum",
  "/fishing/species/sunfish",
  "/fishing/species/bluegill",
  "/fishing/species/rainbow-trout",
  "/fishing/species/bowfin",
  "/fishing/species/common-carp",
  "/fishing/species/spotted-gar",
  "/fishing/species/redear-sunfish",
  "/fishing/species/green-sunfish",
  "/fishing/species/warmouth",
  "/fishing/species/longear-sunfish",
  "/fishing/species/redbreast-sunfish",
  "/fishing/species/rio-grande-cichlid"
];
assert.equal(new Set(exactFamily).size,29);
const prodSlugs = (await readFile(new URL('../../src/data/fishing/slugs.ts',import.meta.url),'utf8'))
  .split('export const COMPLETE_FISHING_SPECIES_SLUGS = [')[1].split('] as const')[0];
assert.deepEqual([...prodSlugs.matchAll(/"([^"]+)"/g)].map(m=>directory+'/'+m[1]), exactFamily.slice(1));
const fixture = (await readFile(new URL('./fishing-worker-offline-pilot.mjs',import.meta.url),'utf8'))
  .split('let checks=0;')[0];
const scripts = [{
  name:'fishing-local-pilot',
  modules:true,
  script: fixture + `
  export default { async fetch(request, env) {
    const u = new URL(request.url);
    // Delegate slash variants to legacy until its exact compiled behavior is proven.
    if (u.hostname !== 'texasdefined.com' || u.pathname.endsWith('/')) return env.MAIN.fetch(request);
    const result = run(u.pathname+u.search,{authority:u.hostname,method:request.method,enabled:env.PILOT_ENABLED});
    if (result.owner === 'main') return env.MAIN.fetch(request);
    if (u.pathname === css && result.status === 200) return env.ASSET_REPLICA.fetch(request);
    return new Response(request.method === 'HEAD' ? null : result.body,{status:result.status,headers:{...result.headers,'x-test-owner':'fishing-local'}});
  }};`,
  bindings:{PILOT_ENABLED:enabled},
  serviceBindings:{MAIN:'main-mock',ASSET_REPLICA:'asset-replica'}
},{
  name:'main-mock', modules:true,
  script:`export default { fetch(request) {
    return new Response(request.method === 'HEAD' ? null : new URL(request.url).pathname+new URL(request.url).search,{headers:{'x-test-owner':'main-mock'}});
  }};`
},{
  name:'asset-replica', modules:true,
  script:`export default { fetch(request) {
    if (new URL(request.url).pathname !== '/_td-fishing-assets/pilot-v1/species.css') return new Response(null,{status:404});
    return new Response(request.method === 'HEAD' ? null : 'body{font:1rem system-ui}a:focus-visible{outline:3px solid currentColor}',{headers:{'x-test-owner':'asset-replica','content-type':'text/css','cache-control':'public, max-age=31536000, immutable'}});
  }};`
}];
const local = new Miniflare({ workers:scripts.map(({name,script,bindings,serviceBindings})=>({config:{name,type:'worker',compatibilityDate:'2026-08-11',manifest:{mainModule:'index.mjs',modulesRoot:process.cwd(),modules:{'index.mjs':{type:'esm',contents:script}}}, env:{...Object.fromEntries(Object.entries(bindings??{}).map(([k,value])=>[k,{type:'json',value}])),...Object.fromEntries(Object.entries(serviceBindings??{}).map(([k,workerName])=>[k,{type:'worker',workerName}]))}}})), host:'127.0.0.1',port:0 });
try {
  for (const p of exactFamily) {
    const response = await local.dispatchFetch(origin+p+'?pilot=1',{redirect:'manual'});
    const active = [directory,directory+'/bluegill'].includes(p);
    assert.equal(response.headers.get('x-test-owner'),active?'fishing-local':'main-mock',p);
    if (active) assert.ok((await response.text()).includes('rel="canonical" href="'+origin+p+'"'));
  }
  const p = await local.dispatchFetch(origin+'/_td-fishing-assets/pilot-v1/species.css');
  assert.equal(p.headers.get('x-test-owner'),'asset-replica');
  assert.equal(p.headers.get('content-type'),'text/css');
  assert.match(await p.text(),/focus-visible/);
  const head = await local.dispatchFetch(origin+directory+'/bluegill',{method:'HEAD'});
  assert.equal(head.status,200); assert.equal(await head.text(),'');
  const old = await local.dispatchFetch(origin+'/_td-fishing-assets/pilot-v0/species.css');
  assert.equal(old.status,404);
  for (const p of ['/fishing/species/?pilot=1','/fishing/species/bluegill/?pilot=1','/fishing/species-old','/fishing/lakes','/property-tax/collin','/sitemap.xml','/robots.txt','/assets/main.js']) {
    const response = await local.dispatchFetch(origin+p,{redirect:'manual'});
    assert.equal(response.headers.get('x-test-owner'),'main-mock');
    assert.equal(await response.text(),p);
  }
  console.log('PASS: native Workerd fetch and service bindings; 29 canonical ownership checks');
} finally { await local.dispose(); }
