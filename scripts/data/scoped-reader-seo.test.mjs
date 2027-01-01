import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cleanMetaDescription } from '../../src/lib/seo-snippet-trim.ts';
import { TEXAS_VS_STATES, texasVsCanonicalPath } from '../../src/data/texas-vs-states-index.ts';

const read = path => readFileSync(path, 'utf8');
const cases = [
  [
    "corporate events",
    "src/routes/corporate-events.tsx",
    "description: 'Find source-backed Texas corporate event venues in Houston, DFW, Austin, San Antonio, Bryan–College Station and more. Compare group size and budget.'",
    "Find source-backed Texas corporate event venues in Houston, DFW, Austin, San Antonio, Bryan–College Station and more. Compare group size and budget."
  ],
  [
    "Old West",
    "src/routes/texas-old-west.tsx",
    "const description = \"Explore Texas ranching, cattle trails, frontier forts, Buffalo Soldiers, Native history, longhorns, rodeo and dance halls beyond the cowboy myth.\";",
    "Explore Texas ranching, cattle trails, frontier forts, Buffalo Soldiers, Native history, longhorns, rodeo and dance halls beyond the cowboy myth."
  ],
  [
    "Texas flag",
    "src/routes/texas-flag.tsx",
    "description: \"Compare the 1836 Burnet flag and the 1839 Lone Star flag, with primary records, design meaning, adoption history and Texas display rules.\",",
    "Compare the 1836 Burnet flag and the 1839 Lone Star flag, with primary records, design meaning, adoption history and Texas display rules."
  ],
  [
    "Lubbock music",
    "src/routes/lubbock-music-history.tsx",
    "description: \"Trace Lubbock's music history through local radio, Buddy Holly, the Crickets and the wider West Texas network that shaped early rock and roll.\",",
    "Trace Lubbock's music history through local radio, Buddy Holly, the Crickets and the wider West Texas network that shaped early rock and roll."
  ],
  [
    "Editorial Policy",
    "src/routes/editorial-policy.tsx",
    "const searchDescription = \"Texas Defined's editorial policy explains bylines, sourcing, verification, corrections, independence, automated tools and the limits of editorial guidance.\";",
    "Texas Defined's editorial policy explains bylines, sourcing, verification, corrections, independence, automated tools and the limits of editorial guidance."
  ],
  [
    "Sourcing Methodology",
    "src/routes/sourcing-methodology.tsx",
    "const searchDescription = \"How Texas Defined evaluates official, primary, archival and secondary sources, records verification dates and separates documented facts from analysis.\";",
    "How Texas Defined evaluates official, primary, archival and secondary sources, records verification dates and separates documented facts from analysis."
  ],
  [
    "Citation Guide",
    "src/routes/citation-guide.tsx",
    "const searchDescription = 'Learn how to cite Texas Defined guides and datasets using canonical URLs, source precedence, dates and machine-readable reference resources.';",
    "Learn how to cite Texas Defined guides and datasets using canonical URLs, source precedence, dates and machine-readable reference resources."
  ],
  [
    "Texas vs hub",
    "src/routes/texas-vs-every-state.tsx",
    "const description = \"Compare Texas with all 49 other U.S. states across living costs, housing, taxes, jobs, climate, geography and everyday life in one consistent guide.\";",
    "Compare Texas with all 49 other U.S. states across living costs, housing, taxes, jobs, climate, geography and everyday life in one consistent guide."
  ],
  [
    "Painted Churches how-to-read",
    "src/routes/explore.painted-churches.how-to-read.tsx",
    "const description = \"Learn to read Texas Painted Churches on a visit: architecture, visual illusion, decorative techniques, symbols, immigrant context and preservation.\";",
    "Learn to read Texas Painted Churches on a visit: architecture, visual illusion, decorative techniques, symbols, immigrant context and preservation."
  ]
];
function complete(description) {
  assert.equal(cleanMetaDescription(description), description, 'Description must survive the real metadata budget unchanged');
  assert.match(description, /[.!?]$/);
}
test('nine exact source descriptions preserve complete search wording', () => {
  for (const [label,path,marker,description] of cases) {
    const source = read(path);
    assert.ok(source.includes(marker), label + ': missing exact reader-scoped snippet');
    complete(description);
    if (marker.startsWith('const searchDescription')) {
      assert.ok(source.includes('description: searchDescription'), label + ': search-only description must be consumed by metadata');
      assert.ok(source.includes('const description = '), label + ': original reader-facing copy must remain separate');
    }
  }
});
test('47 canonical state comparisons fit both source templates without clipping; the two legacy aliases remain separate', () => {
  const source = read('src/routes/texas-vs.$state.tsx');
  const match = /const description = priorityMoveIntent\s*\? `([^\n]+)`\s*:\s*`([^\n]+)`;/.exec(source);
  assert.ok(match, 'Both comparison search descriptions must remain present');
  assert.equal(match[1], "Moving from ${loaderData.name} to Texas? Compare housing, taxes, jobs, climate, transportation and everyday costs using official sources and planning tools.");
  assert.equal(match[2], "Compare Texas and ${loaderData.name} on taxes, housing, jobs, living costs, climate, transportation and everyday life using official state-specific data.");
  const priority = new Set(['California', 'New York', 'Illinois', 'Florida', 'Colorado']);
  const rendered = TEXAS_VS_STATES.filter(name => texasVsCanonicalPath(name).startsWith('/texas-vs/'));
  assert.equal(rendered.length, 47);
  assert.equal(texasVsCanonicalPath('California'), '/article/texas-vs-california-differences');
  assert.equal(texasVsCanonicalPath('Florida'), '/article/texas-vs-florida-differences');
  for (const name of rendered) {
    const template = priority.has(name) ? match[1] : match[2];
    const description = template.replace('${loaderData.name}', name);
    complete(description);
    assert.ok(description.includes(name) && description.includes('taxes'), name + ': state context lost');
  }
});
test('five proven reader wrappers do not duplicate the single shared root main landmark', () => {
  const root = read('src/routes/__root.tsx');
  assert.equal((root.match(/<main\b[^>]*\bid="main"/g) ?? []).length, 1);
  for (const path of [
    'src/routes/corporate-events.lazy.tsx',
    'src/routes/texas-symbols.lazy.tsx',
    'src/routes/texas-vs.$state.tsx',
    'src/routes/things-unique-to-texas_.methodology.tsx',
    'src/routes/explore.painted-churches.how-to-read.tsx',
  ]) {
    const source = read(path);
    assert.ok(!/<\/?main\b/i.test(source), path + ': inner main landmark reintroduced');
    assert.ok(!/\bid=["']main["']/i.test(source), path + ': duplicate skip-link target');
  }
  const corporate = read('src/routes/corporate-events.lazy.tsx');
  assert.ok(corporate.includes('<div data-corporate-hydrated='));
  const browser = read('scripts/ci/verify-corporate-events-browser.mjs');
  assert.ok(browser.includes('main#main [data-corporate-hydrated="true"]'));
  assert.ok(browser.includes("page.locator('main').count()"));
  assert.ok(browser.includes("page.locator('[id=\"main\"]').count()"));
  assert.ok(browser.includes("head meta[name=\"description\"]"));
});
test('negative snippet budget control remains fail-closed', () => {
  assert.throws(() => complete('A deliberately overlong sentence '.repeat(10) + '.'));
  assert.throws(() => complete('An incomplete thought'));
});

test('driver reader rejects a loading-only or metadata-only native receipt and every omitted critical field', async () => {
  const { validateDriverReaderEvidence, DRIVER_READER_PATH } = await import('../ci/driver-license-reader-proof.mjs');
  const { readerSeoPaths, readerSeoBrowserSpecs } = await import('../ci/reader-seo-release-scope.mjs');
  const record = {readerCount:1,hydrated:true,loading:false,quickAnswer:true,cta:true,support:true,eligibility:true,privacy:true,mainCount:1,skipTargetCount:1,h1Count:1,privateInputs:0,overflow:false,pageErrors:[],delayedModuleAssets:1};
  validateDriverReaderEvidence(record,390);
  for (const [key,value] of Object.entries({readerCount:0,hydrated:false,loading:true,quickAnswer:false,cta:false,support:false,eligibility:false,privacy:false,mainCount:2,skipTargetCount:0,h1Count:0,privateInputs:1,overflow:true,pageErrors:['hydration failed'],delayedModuleAssets:0})) {
    assert.throws(()=>validateDriverReaderEvidence({...record,[key]:value},390),key);
  }
  assert.throws(()=>validateDriverReaderEvidence({h1Count:1,title:'How to Track Your Texas Driver License or ID Card',canonical:'https://texasdefined.com/track-texas-drivers-license'},1366));
  const files=["src/routes/track-texas-drivers-license.tsx","src/lib/driver-license-reader-route-module.tsx","src/components/editorial/TrackTexasDriverLicensePage.tsx","scripts/ci/driver-license-reader-proof.mjs","scripts/ci/verify-reader-seo-production.mjs","scripts/ci/reader-seo-release-scope.mjs","scripts/ci/verify-built-worker-ssr-core.mjs","scripts/data/scoped-reader-seo.test.mjs","scripts/ci/update-scan-policy.test.mjs"];
  assert.deepEqual(readerSeoPaths(files),[DRIVER_READER_PATH]);
  const specs=readerSeoBrowserSpecs([DRIVER_READER_PATH]);
  assert.equal(specs.length,4);
  assert.deepEqual([...new Set(specs.map(s=>s.width))],[1366,390]);
  assert.equal(new Set(specs.map(s=>s.origin)).size,2);
  assert.throws(()=>readerSeoPaths([...files,'src/routes/corporate-events.lazy.tsx']));
  assert.throws(()=>readerSeoPaths([...files,files[0]]));
  assert.throws(()=>readerSeoPaths(files.filter(path=>path!=='scripts/ci/update-scan-policy.test.mjs')));
  assert.equal(readerSeoPaths(['scripts/ci/verify-reader-seo-production.mjs']).length,15);
  const route=read('src/routes/track-texas-drivers-license.tsx');
  assert.ok(route.includes('component: DriverLicenseReaderRouteComponent'));
  assert.ok(!route.includes('<Suspense')&&!route.includes('React.lazy'));
  const module=read('src/lib/driver-license-reader-route-module.tsx');
  assert.ok(module.includes('readerPromise ??= import(')&&module.includes('preload: preloadDriverLicenseReader')&&module.includes('readerModule?.TrackTexasDriverLicensePage ?? ReaderLazyFallback'));
  const component=read('src/components/editorial/TrackTexasDriverLicensePage.tsx');
  assert.ok(component.includes('data-driver-license-reader="true"')&&component.includes('useEffect(() => setHydrated(true), [])')&&component.includes('TexasDefined never requests them.'));
  assert.ok(!/<(?:form|input|textarea)\b/i.test(component));
  const browser=read('scripts/ci/verify-reader-seo-production.mjs');
  assert.ok(browser.includes('validateDriverReaderEvidence(rec.driver,spec.width)')&&browser.includes('rec.delayedModuleAssets++')&&browser.includes("const article=isArticleProof(spec.path), driver=spec.path===DRIVER_READER_PATH, safeRead=article||driver"));
});

test('driver module shares and awaits the real delayed import before synchronous reader rendering', async () => {
  const source=read('src/lib/driver-license-reader-route-module.tsx');
  const executable=source.replace(/^import[^\n]*\n/gm,'').replace(/^export /gm,'').replace(/^type DriverLicenseReaderModule[^\n]*\n/m,'').replace(': DriverLicenseReaderModule | undefined','').replace(': Promise<DriverLicenseReaderModule> | undefined','').replace('import("@/components/editorial/TrackTexasDriverLicensePage")','actualModuleImport()');
  let imports=0, resolveImport;
  const delayed=new Promise(resolve=>{resolveImport=resolve;});
  const realPage=()=>null;
  const exported=new Function('actualModuleImport','lazyRouteComponent','createElement',executable+'\nreturn {DriverLicenseReaderRouteComponent,preloadDriverLicenseReader};')(
    ()=>{imports++;return delayed;},
    load=>Object.assign(function fallback(){return null;},{preload:load}),
    fn=>fn,
  );
  const a=exported.DriverLicenseReaderRouteComponent.preload(),b=exported.preloadDriverLicenseReader();
  assert.equal(imports,1);
  assert.notEqual(exported.DriverLicenseReaderRouteComponent(),realPage);
  resolveImport({TrackTexasDriverLicensePage:realPage});
  await Promise.all([a,b]);
  assert.equal(exported.DriverLicenseReaderRouteComponent(),realPage);
  await exported.preloadDriverLicenseReader();
  assert.equal(imports,1);
});

test('Poinsett reader enrolls only its exact four browser cases without widening prior protected scope', async () => {
  const { POINSETT_READER_PATH, POINSETT_READER_REGISTRATION, poinsettReaderScope, poinsettReaderSpecs }=await import('../ci/poinsett-reader-browser-proof.mjs');
  const { readerSeoPaths, readerSeoBrowserSpecs, readerSeoDescriptionValid }=await import('../ci/reader-seo-release-scope.mjs');
  const path=POINSETT_READER_PATH;
  assert.deepEqual(readerSeoPaths(POINSETT_READER_REGISTRATION),[path]);
  assert.deepEqual(readerSeoBrowserSpecs([path]),[
    {path,origin:'https://texasdefined.com',width:1366},
    {path,origin:'https://texasdefined.com',width:390},
    {path,origin:'https://texasdefined-site.freddy-coppola.workers.dev',width:1366},
    {path,origin:'https://texasdefined-site.freddy-coppola.workers.dev',width:390}
  ]);
  assert.deepEqual(readerSeoPaths(['src/components/layout/Footer.tsx']),[path]);
  assert.deepEqual(readerSeoPaths(['src/data/fixtures/texas-before-united-states-how-texas-began.ts']),[path]);
  assert.deepEqual(poinsettReaderScope(['src/data/local-article-authority-sources.ts']),{registration:false,paths:[]});
  assert.deepEqual(readerSeoPaths(['scripts/data/validate-layout-dead-space.mjs']),[]);
  assert.throws(()=>readerSeoPaths([...POINSETT_READER_REGISTRATION,'src/routes/corporate-events.lazy.tsx']));
  assert.throws(()=>readerSeoPaths([...POINSETT_READER_REGISTRATION,POINSETT_READER_REGISTRATION[0]]));
  assert.throws(()=>readerSeoPaths(POINSETT_READER_REGISTRATION.slice(0,3)));
  assert.equal(readerSeoPaths(['scripts/ci/verify-reader-seo-production.mjs']).length,15);
  assert.throws(()=>readerSeoPaths(['scripts/ci/verify-reader-seo-production.mjs','src/components/layout/Footer.tsx']));
  assert.throws(()=>readerSeoBrowserSpecs([path,path]));
  assert.throws(()=>poinsettReaderSpecs('/article/unrelated'));
  assert.equal(readerSeoDescriptionValid(path,'A complete history guide.'),true);
  assert.equal(readerSeoDescriptionValid(path,''),false);
  assert.equal(readerSeoDescriptionValid(path,'x'.repeat(161)),false);
});

test('Poinsett native reader rejects missing facts, hydration, footer SSR, citation, and responsive proof', async () => {
  const { POINSETT_READER_PATH, POINSETT_SOURCE_URLS, POINSETT_CLAIMS, poinsettReaderSpecs, isPoinsettHydrationConsole, neutralFooterSSRCount, validatePoinsettReaderEvidence }=await import('../ci/poinsett-reader-browser-proof.mjs');
  const path=POINSETT_READER_PATH, title='Texas Before the United States: How Texas Began';
  const fixture={observedAt:Date.parse('2027-01-01T03:02:49Z'),title:title+' | Texas Defined',mainCount:1,skipTargetCount:1,h1Count:1,h1Text:[title],rootHydrated:true,articleHydratedPath:path,overflow:false,loading:false,claimParagraphs:[POINSETT_CLAIMS.join(' — ')],timelineCount:1,visibleSourceHrefs:[...POINSETT_SOURCE_URLS],ssrNeutralCopyrightCount:1,footerNotices:['© 2026 Texas Defined'],pageErrors:[],consoleHydrationMessages:[]};
  for(const spec of poinsettReaderSpecs(path))validatePoinsettReaderEvidence({...fixture,viewport:spec.width},spec);
  const spec=poinsettReaderSpecs(path)[1],valid={...fixture,viewport:390};
  validatePoinsettReaderEvidence({...valid,observedAt:Date.parse('2027-01-01T06:00:00Z'),footerNotices:['© 2027 Texas Defined']},spec);
  const invalid={viewport:1366,title:'Wrong',mainCount:2,skipTargetCount:0,h1Count:2,h1Text:[],rootHydrated:false,articleHydratedPath:'/article/unrelated',overflow:true,loading:true,claimParagraphs:['No purchase history'],timelineCount:0,visibleSourceHrefs:POINSETT_SOURCE_URLS.slice(1),ssrNeutralCopyrightCount:0,observedAt:NaN,footerNotices:['© 2027 Texas Defined'],pageErrors:['React hydration'],consoleHydrationMessages:['Minified React error #418']};
  for(const [key,value] of Object.entries(invalid))assert.throws(()=>validatePoinsettReaderEvidence({...valid,[key]:value},spec),key);
  for(const marker of POINSETT_CLAIMS)assert.throws(()=>validatePoinsettReaderEvidence({...valid,claimParagraphs:[POINSETT_CLAIMS.filter(x=>x!==marker).join(' — ')]},spec),marker);
  for(const url of POINSETT_SOURCE_URLS)assert.throws(()=>validatePoinsettReaderEvidence({...valid,visibleSourceHrefs:[...POINSETT_SOURCE_URLS,url]},spec),url);
  assert.equal(neutralFooterSSRCount('<footer class="site"><p>© Texas Defined</p></footer>'),1);
  assert.equal(neutralFooterSSRCount('<footer><p>&copy; Texas Defined</p></footer>'),1);
  assert.equal(neutralFooterSSRCount('<footer><p>© 2026 Texas Defined</p></footer>'),0);
  assert.equal(neutralFooterSSRCount('<footer><p>© Texas Defined</p><p>© Texas Defined</p></footer>'),2);
  assert.equal(neutralFooterSSRCount('<script>const spoof="<footer><p>© Texas Defined</p></footer>"</script><p>© Texas Defined</p>'),0);
  assert.equal(neutralFooterSSRCount('<!--<footer><p>© Texas Defined</p></footer>-->'),0);
  assert.throws(()=>neutralFooterSSRCount('x'.repeat(2500001)));
  for(const message of ['Minified React error #418','Warning: Text content did not match','Hydration failed because the server rendered HTML did not match'])assert.ok(isPoinsettHydrationConsole('error',message));
  assert.ok(isPoinsettHydrationConsole('warning','React hydration mismatch'));
  assert.equal(isPoinsettHydrationConsole('error','Failed to load resource: net::ERR_FAILED'),false);
  assert.equal(isPoinsettHydrationConsole('log','hydration analytics event'),false);
  const browser=read('scripts/ci/verify-reader-seo-production.mjs');
  assert.ok(browser.includes('safeRead=article||driver||held||poinsett')&&browser.includes("timezoneId:'America/Chicago'")&&browser.includes('neutralFooterSSRCount(await res.text())')&&browser.includes("page.on('console'")&&browser.includes('validatePoinsettReaderEvidence(rec.poinsett,spec)')&&browser.includes('assert.equal(rec.documentAttempts,1)'));
});

test('Practical reader exact isolated eight browser cases preserve prior caps and owner scopes',async()=>{
 const {PRACTICAL_EXPECTED,PRACTICAL_READER_REGISTRATION,practicalReaderSpecs,practicalReaderScope}=await import('../ci/flyover-practical-reader-browser-proof.mjs');
 const {readerSeoPaths,readerSeoBrowserSpecs,readerSeoDescriptionValid}=await import('../ci/reader-seo-release-scope.mjs');
 const paths=Object.keys(PRACTICAL_EXPECTED),specs=readerSeoBrowserSpecs(paths);
 assert.deepEqual(readerSeoPaths(PRACTICAL_READER_REGISTRATION),paths);assert.equal(specs.length,8);
 assert.deepEqual(specs,paths.flatMap(practicalReaderSpecs));assert.equal(new Set(specs.map(x=>x.path+'|'+x.origin+'|'+x.width)).size,8);
 assert.deepEqual(readerSeoPaths(['src/data/fixtures/concho-county-paint-rock-eden-pictographs-ranching-west-central-texas.ts']),[paths[0]]);
 assert.deepEqual(readerSeoPaths(['src/data/fixtures/relocation-evergreen-depth-2.ts']),[paths[1]]);
 assert.deepEqual(practicalReaderScope(['src/data/fixtures/lazy-migrated-editorial.ts']),{registration:false,paths:[]});
 assert.throws(()=>readerSeoPaths([...PRACTICAL_READER_REGISTRATION,'src/routes/corporate-events.lazy.tsx']));assert.throws(()=>readerSeoPaths([...PRACTICAL_READER_REGISTRATION,PRACTICAL_READER_REGISTRATION[0]]));assert.throws(()=>readerSeoPaths(PRACTICAL_READER_REGISTRATION.slice(0,3)));
 assert.equal(readerSeoPaths(['scripts/ci/verify-reader-seo-production.mjs']).length,15);assert.throws(()=>readerSeoPaths(['scripts/ci/verify-reader-seo-production.mjs','src/data/fixtures/relocation-evergreen-depth-2.ts']));
 assert.throws(()=>readerSeoBrowserSpecs([paths[0],paths[0]]));assert.ok(readerSeoDescriptionValid(paths[0],'Verified county description.'));assert.equal(readerSeoDescriptionValid(paths[0],''),false);
});
test('Practical reader actual evidence rejects missing eligibility, source, link, hydration, and layout',async()=>{
 const {PRACTICAL_EXPECTED,practicalReaderSpecs,validatePracticalEvidence}=await import('../ci/flyover-practical-reader-browser-proof.mjs');
 for(const [path,x] of Object.entries(PRACTICAL_EXPECTED)){
  const specs=practicalReaderSpecs(path),e={viewport:390,title:x.title+' | Texas Defined',mainCount:1,skipTargetCount:1,h1Count:1,h1Text:[x.title],rootHydrated:true,countyHydrated:x.hydration==='county',articleHydratedPath:x.hydration==='article'?path:null,overflow:false,loading:false,headingCount:1,paragraphs:x.starts.map((start,i)=>start+' '+x.claims[i].join(' — ')),sourceHrefs:[...x.sources],internalHrefs:[...x.links],pageErrors:[],consoleHydrationMessages:[]};
  for(const spec of specs)validatePracticalEvidence({...e,viewport:spec.width},spec);
  const spec=specs[1];
  for(const [key,value] of Object.entries({viewport:1366,title:'Wrong',mainCount:2,skipTargetCount:0,h1Count:2,h1Text:[],rootHydrated:false,overflow:true,loading:true,headingCount:0,paragraphs:[],sourceHrefs:x.sources.slice(1),pageErrors:['error'],consoleHydrationMessages:['React hydration mismatch']}))assert.throws(()=>validatePracticalEvidence({...e,[key]:value},spec),key);
  assert.throws(()=>validatePracticalEvidence({...e,...(x.hydration==='county'?{countyHydrated:false}:{articleHydratedPath:'/article/other'})},spec));
  for(let i=0;i<x.starts.length;i++)for(const marker of x.claims[i])assert.throws(()=>validatePracticalEvidence({...e,paragraphs:e.paragraphs.map((p,j)=>i===j?p.replace(marker,''):p)},spec),marker);
  for(const url of x.sources)assert.throws(()=>validatePracticalEvidence({...e,sourceHrefs:[...e.sourceHrefs,url]},spec));
  for(const url of x.links)assert.throws(()=>validatePracticalEvidence({...e,internalHrefs:e.internalHrefs.filter(y=>y!==url)},spec));
 }
});

test('Practical landmark observer latches any actual post-ready disappearance, replacement, or duplicate',async()=>{
 const {PRACTICAL_READER_TRACE_REPAIR,PRACTICAL_READER_REGISTRATION,practicalReaderScope,installPracticalLandmarkTrace,validatePracticalTrace}=await import('../ci/flyover-practical-reader-browser-proof.mjs');
 const {readerSeoPaths,readerSeoBrowserSpecs}=await import('../ci/reader-seo-release-scope.mjs');
 const expected=readerSeoPaths(PRACTICAL_READER_REGISTRATION);
 assert.deepEqual(readerSeoPaths(PRACTICAL_READER_TRACE_REPAIR),expected);assert.equal(readerSeoBrowserSpecs(expected).length,8);
 assert.throws(()=>practicalReaderScope([...PRACTICAL_READER_TRACE_REPAIR,'src/routes/__root.tsx']));
 assert.throws(()=>practicalReaderScope(PRACTICAL_READER_TRACE_REPAIR.slice(0,2)));
 const simulate=(scenario)=>{
  const main={id:'main'},different={id:'main'},root={dataset:{}};
  let mains=[],ids=[],callback,initial=null;
  const doc={documentElement:root,querySelectorAll:s=>s==='main'?mains:ids,querySelector:()=>mains.find(x=>x.id==='main')||null};
  const win={};
  class Observer{constructor(fn){callback=fn;}observe(){}}
  // Execute the actual standalone init script with fake document and observer; no network.
  Function('document','window','MutationObserver','return ('+installPracticalLandmarkTrace.toString()+')') (doc,win,Observer)({path:'/county/concho',kind:'county'});
  root.dataset.tdRootHydrated='1';root.dataset.tdFootballCountyHydrated='1';mains=[main];ids=[main];
  callback([]);initial=win.__tdPracticalLandmarkTrace();validatePracticalTrace(initial);
  if(scenario==='loss'){mains=[];ids=[];callback([{removedNodes:[main]}]);mains=[main];ids=[main];callback([]);}
  if(scenario==='replace'){mains=[different];ids=[different];callback([{removedNodes:[main]}]);}
  if(scenario==='duplicate'){mains=[main,different];ids=[main,different];callback([]);mains=[main];ids=[main];callback([]);}
  if(scenario==='same-turn'){callback([{removedNodes:[main]}]);}
  if(scenario==='marker'){root.dataset.tdFootballCountyHydrated='0';callback([]);root.dataset.tdFootballCountyHydrated='1';callback([]);}
  const last=win.__tdPracticalLandmarkTrace();return {initial,last};
 };
 validatePracticalTrace(simulate('stable').last);
 for(const type of ['loss','replace','duplicate','same-turn','marker'])assert.throws(()=>validatePracticalTrace(simulate(type).last),type);
 assert.throws(()=>validatePracticalTrace({armed:false,samples:0,losses:[]}));
 const browser=read('scripts/ci/verify-reader-seo-production.mjs');
 assert.ok(browser.includes('addInitScript(installPracticalLandmarkTrace')&&browser.includes('validatePracticalEvidence(rec.practical,spec); // no second try')&&browser.includes('waitForTimeout(300)')&&browser.includes('validatePracticalTrace(rec.practicalLandmarkTrace)')&&browser.includes('validatePracticalEvidence(rec.practicalFinal,spec)')&&browser.includes("page.on('framenavigated'"));
});

test('Concho optional county server-function rejection is isolated, while the original resolved data is preserved',async()=>{
 const {CountyOptionalSectionBoundary}=await import('../../src/components/content/CountyOptionalSectionBoundary.ts');
 const {createElement}=await import('react');
 const {renderToStaticMarkup}=await import('react-dom/server');
 const {isPoinsettHydrationConsole}=await import('../ci/poinsett-reader-browser-proof.mjs');
 const actualStatewide=read('src/data/county-statewide-context.remote.ts');
 const loaderSource=actualStatewide.slice(actualStatewide.indexOf('const countyContextCache')).replace('new Map<string, Promise<TexasCountyStatewideContext>>()','new Map()').replace('export function loadCountyStatewideContext(slug: string): Promise<TexasCountyStatewideContext>','function loadCountyStatewideContext(slug)');
 const statewide=server=>Function('countyContextServerFn',loaderSource+'\nreturn loadCountyStatewideContext;')(server);
 const actualHistoric=read('src/components/content/CountyHistoricSites.tsx');
 const querySource=actualHistoric.slice(actualHistoric.indexOf('function countyHistoricSitesQuery'),actualHistoric.indexOf('export function CountyHistoricSites')).replace('countyName: string','countyName');
 const historic=server=>Function('normalizeHistoricSiteCounty','queryOptions','getCountyHistoricSites',querySource+'\nreturn countyHistoricSitesQuery;')(value=>value.replace(/ County$/,'').toLowerCase(),options=>options,server);
 const blocked=new TypeError('Failed to fetch');
 let attempted=0;
 const failingStatewide=statewide(()=>{attempted++;return Promise.reject(blocked);});
 const a=failingStatewide('concho'),b=failingStatewide('concho');
 assert.equal(a,b);assert.equal(attempted,1);
 await assert.rejects(a,error=>error===blocked);await assert.rejects(b,error=>error===blocked);
 const failingHistoric=historic(()=>Promise.reject(blocked))('Concho County');
 assert.deepEqual(failingHistoric.queryKey,['county-historic-sites','texasdefined','concho']);
 await assert.rejects(failingHistoric.queryFn(),error=>error===blocked);
 const rank={population:{rank:17,comparedCount:254},landArea:null,density:null,waterShare:null};
 const resolved=statewide(()=>Promise.resolve(rank));assert.equal(await resolved('concho'),rank);
 const sites=[{slug:'test-fixture',name:'Local synthetic historic site',county:'Concho'}];
 assert.equal(await historic(()=>Promise.resolve(sites))('Concho County').queryFn(),sites);
 // Healthy child markup remains unchanged during SSR. Only the React error
 // boundary state chooses unavailable copy; neither source loader is altered.
 const child=createElement('span',null,'resolved optional source facts');
 const fallback=createElement('p',{role:'status'},'optional source unavailable');
 for(const section of ['historic-sites','statewide-context']){
   const props={section,children:child,fallback};
   const healthy=renderToStaticMarkup(createElement('main',{id:'main'},createElement('h1',null,'Concho County'),createElement(CountyOptionalSectionBoundary,props)));
   assert.match(healthy,/main id="main".*Concho County.*resolved optional source facts/);assert.doesNotMatch(healthy,/optional source unavailable/);
   const instance=new CountyOptionalSectionBoundary(props);
   assert.equal(instance.render(),child);instance.state=CountyOptionalSectionBoundary.getDerivedStateFromError(blocked);
   assert.equal(instance.render(),fallback);
   const failed=renderToStaticMarkup(createElement('main',{id:'main'},createElement('h1',null,'Concho County'),instance.render()));
   assert.match(failed,/main id="main".*Concho County.*role="status".*optional source unavailable/);assert.doesNotMatch(failed,/resolved optional source facts/);
   const original=console.error,logs=[];try{console.error=(...args)=>logs.push(args);instance.componentDidCatch(blocked,{componentStack:'x'.repeat(2000)});}finally{console.error=original;}
   assert.equal(logs.length,1);assert.equal(logs[0][1],section);assert.equal(logs[0][3],blocked.message);assert.equal(logs[0][4].length,1200);assert.equal(isPoinsettHydrationConsole('error',logs[0].join(' ')),false);
   const actualHydration=[];try{console.error=(...args)=>actualHydration.push(args);instance.componentDidCatch(new Error('Hydration failed because the server rendered HTML did not match'),{componentStack:'component'});}finally{console.error=original;}
   assert.equal(isPoinsettHydrationConsole('error',actualHydration[0].join(' ')),true);
 }
});
test('only two optional county readers are bounded; mandatory main and exact eight browser gates remain strict',async()=>{
 const identity=read('src/components/content/CountyIdentitySection.tsx');
 const generic=read('src/routes/$kind.$slug.tsx');
 const layout=read('src/routes/__root.tsx');
 assert.equal((identity.match(/<CountyOptionalSectionBoundary\b/g)||[]).length,2);
 assert.equal((identity.match(/<\/CountyOptionalSectionBoundary>/g)||[]).length,2);
 assert.match(identity,/section="historic-sites"[^\n]+temporarily unavailable[^\n]+does not mean the county has no historic places[^\n]+\/explore\/historic-sites/);
 assert.match(identity,/section="statewide-context"[^\n]+temporarily unavailable[^\n]+No ranking is inferred[^\n]+\/browse\/counties/);
 assert.match(identity,/section="historic-sites"[\s\S]*?<Suspense fallback=\{null\}><CountyHistoricSites[^\n]+<\/Suspense>\s*<\/CountyOptionalSectionBoundary>/);
 assert.match(identity,/section="statewide-context"[\s\S]*?<Suspense fallback=\{null\}><CountyStatewideContextSection[^\n]+<\/Suspense>\s*<\/CountyOptionalSectionBoundary>/);
 assert.ok(identity.indexOf('What the data says about')<identity.indexOf('<CountyOptionalSectionBoundary'));
 assert.ok(identity.lastIndexOf('<CountyTaxRateSection')>identity.lastIndexOf('</CountyOptionalSectionBoundary>'));
 assert.ok(!layout.includes('CountyOptionalSectionBoundary')&&!generic.includes('CountyOptionalSectionBoundary'));
 assert.match(layout,/<main id="main"[^>]*><Outlet\s*\/><\/main>/);
 const {PRACTICAL_READER_BOUNDARY_REPAIR,PRACTICAL_READER_REGISTRATION,validatePracticalTrace,practicalReaderScope}=await import('../ci/flyover-practical-reader-browser-proof.mjs');
 const {readerSeoPaths,readerSeoBrowserSpecs}=await import('../ci/reader-seo-release-scope.mjs');
 assert.deepEqual(readerSeoPaths(PRACTICAL_READER_BOUNDARY_REPAIR),readerSeoPaths(PRACTICAL_READER_REGISTRATION));
 assert.equal(readerSeoBrowserSpecs(readerSeoPaths(PRACTICAL_READER_BOUNDARY_REPAIR)).length,8);
 assert.deepEqual(readerSeoPaths(['src/components/content/CountyOptionalSectionBoundary.ts']),['/county/concho']);
 assert.throws(()=>practicalReaderScope(PRACTICAL_READER_BOUNDARY_REPAIR.slice(0,3)));assert.throws(()=>practicalReaderScope([...PRACTICAL_READER_BOUNDARY_REPAIR,'src/routes/__root.tsx']));
 const good={rootHydrated:true,routeHydrated:true,mainCount:1,skipTargetCount:1,hasMain:true};
 assert.throws(()=>validatePracticalTrace({armed:true,samples:2,first:good,last:{...good,mainCount:0,hasMain:false},losses:[]}));
 assert.throws(()=>validatePracticalTrace({armed:true,samples:2,first:good,last:good,losses:[{reason:'root main removed'}]}));
});

test('Only the exact last-signed cumulative optional repair can reuse the eight original reader cases',async()=>{
 const {PRACTICAL_CUMULATIVE_BASE,PRACTICAL_CUMULATIVE_PARENT,PRACTICAL_CUMULATIVE_RECOVERY,PRACTICAL_READER_REGISTRATION,PRACTICAL_READER_TRACE_REPAIR,PRACTICAL_READER_BOUNDARY_REPAIR}=await import('../ci/flyover-practical-reader-browser-proof.mjs');
 const {readerSeoPaths,readerSeoBrowserSpecs}=await import('../ci/reader-seo-release-scope.mjs');
 const context={baseline:PRACTICAL_CUMULATIVE_BASE,parent:PRACTICAL_CUMULATIVE_PARENT,head:'a'.repeat(40)};
 const files=[...PRACTICAL_CUMULATIVE_RECOVERY];
 assert.equal(files.length,8);assert.equal(new Set(files).size,8);
 const expected=readerSeoPaths(PRACTICAL_READER_REGISTRATION);
 assert.deepEqual(readerSeoPaths(files,context),expected);
 assert.equal(readerSeoBrowserSpecs(readerSeoPaths(files,context)).length,8);
 for(const isolated of [PRACTICAL_READER_REGISTRATION,PRACTICAL_READER_TRACE_REPAIR,PRACTICAL_READER_BOUNDARY_REPAIR])assert.deepEqual(readerSeoPaths(isolated),expected);
 for(const invalid of [null,{}, {...context,baseline:null},{...context,baseline:'b'.repeat(40)},{...context,parent:null},{...context,parent:'c'.repeat(40)},{...context,head:null},{...context,head:'not-a-sha'},{...context,head:PRACTICAL_CUMULATIVE_BASE},{...context,head:PRACTICAL_CUMULATIVE_PARENT}])assert.throws(()=>readerSeoPaths(files,invalid));
 for(const invalid of [[...files,'src/routes/__root.tsx'],[...files,files[0]],...files.map((_,i)=>files.filter((__,j)=>i!==j))]) assert.throws(()=>readerSeoPaths(invalid,context));
 for(const exact of [PRACTICAL_READER_REGISTRATION,PRACTICAL_READER_TRACE_REPAIR,PRACTICAL_READER_BOUNDARY_REPAIR]) assert.throws(()=>readerSeoPaths([...exact,'src/routes/__root.tsx'],context));
});
