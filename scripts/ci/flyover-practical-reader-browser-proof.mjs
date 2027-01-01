import assert from 'node:assert/strict';
export const PRACTICAL_READER_FILE='scripts/ci/flyover-practical-reader-browser-proof.mjs';
export const PRACTICAL_READER_REGISTRATION=Object.freeze([PRACTICAL_READER_FILE,'scripts/ci/reader-seo-release-scope.mjs','scripts/ci/verify-reader-seo-production.mjs','scripts/data/scoped-reader-seo.test.mjs']);
export const PRACTICAL_READER_TRACE_REPAIR=Object.freeze([PRACTICAL_READER_FILE,'scripts/ci/verify-reader-seo-production.mjs','scripts/data/scoped-reader-seo.test.mjs']);
const COUNTY_IDENTITY='src/components/content/CountyIdentitySection.tsx';
const COUNTY_OPTIONAL_BOUNDARY='src/components/content/CountyOptionalSectionBoundary.ts';
export const PRACTICAL_READER_BOUNDARY_REPAIR=Object.freeze([PRACTICAL_READER_FILE,COUNTY_IDENTITY,COUNTY_OPTIONAL_BOUNDARY,'scripts/data/scoped-reader-seo.test.mjs']);
// A one-time recovery of the exact previously unsigned reader sequence. This is
// only valid with the ordinary planner's authenticated last-success ledger
// and direct parent, never a general multi-change registration allowance.
export const PRACTICAL_CUMULATIVE_BASE='9618ef3c801a94edb3e9dfc10887560451d4fc4f';
export const PRACTICAL_CUMULATIVE_PARENT='9cc553f8f3b8bbf19f17fecdc07cf7c6105ce2ee';
export const PRACTICAL_CUMULATIVE_RECOVERY=Object.freeze([...new Set([...PRACTICAL_READER_REGISTRATION,...PRACTICAL_READER_TRACE_REPAIR,...PRACTICAL_READER_BOUNDARY_REPAIR,'scripts/ci/production-change-scope.mjs','.github/workflows/deploy-production.yml'])]);
const COUNTY='src/data/fixtures/concho-county-paint-rock-eden-pictographs-ranching-west-central-texas.ts';
const RELOCATION='src/data/fixtures/relocation-evergreen-depth-2.ts';
export const PRACTICAL_EXPECTED=Object.freeze({
  '/county/concho':{
    title:'Concho County',
    heading:"Eden's hospital wellness program is a patient service, not a visitor gym",
    starts:["Concho County Hospital District announced", "The operator describes initial opening"],
    claims:[["January 4, 2027","614 Eaker Street","free for district patients","no-charge initial physical","not a general walk-in fitness facility"],["planned, not confirmed completed","(325) 869-9250","actual opening still needs confirmation"]],
    sources:['https://conchocounty.hospital/services/wellness-center/','https://conchocounty.hospital/hospitals-wellness-center-widens-availability/'],
    links:[], hydration:'county'
  },
  '/article/moving-to-san-antonio-guide':{
    title:'Moving to San Antonio',
    heading:'Older adults: compare neighborhood learning and senior services',
    starts:["Senior Planet from AARP offers", "City-operated senior-center services"],
    claims:[["free local learning sessions","888-713-3495","December class that has already passed"],["Bexar County residency and age 60","not automatically identical","210-207-7172"]],
    sources:['https://seniorplanet.org/locations/san-antonio','https://seniorplanet.org/locations/san-antonio/in-person-classes','https://www.sa.gov/Directory/Departments/DHS/Senior-Services/Senior-Centers/About'],
    links:['/city/san-antonio','/county/bexar'],hydration:'article'
  }
});
export function practicalReaderScope(files,provenance=null){
  const registration=files.includes(PRACTICAL_READER_FILE);
  const paths=Object.keys(PRACTICAL_EXPECTED);
  if(registration){
    const exact=scope=>files.length===scope.length&&new Set(files).size===files.length&&scope.every(p=>files.includes(p));
    const exactRecovery=exact(PRACTICAL_CUMULATIVE_RECOVERY)&&provenance?.baseline===PRACTICAL_CUMULATIVE_BASE&&provenance?.parent===PRACTICAL_CUMULATIVE_PARENT&&/^[a-f0-9]{40}$/.test(provenance?.head||'')&&provenance.head!==PRACTICAL_CUMULATIVE_BASE&&provenance.head!==PRACTICAL_CUMULATIVE_PARENT;
    assert.ok(exact(PRACTICAL_READER_REGISTRATION)||exact(PRACTICAL_READER_TRACE_REPAIR)||exact(PRACTICAL_READER_BOUNDARY_REPAIR)||exactRecovery,'Practical reader registration requires exactly its isolated four paths or exact three-path landmark trace repair or exact four-path optional county boundary repair or exact ledger-pinned cumulative recovery');
    return {registration,paths};
  }
  return {registration,paths:paths.filter((_,i)=>i===0?[COUNTY,COUNTY_IDENTITY,COUNTY_OPTIONAL_BOUNDARY].some(p=>files.includes(p)):files.includes(RELOCATION))};
}
export const isPracticalReaderProof=path=>Object.hasOwn(PRACTICAL_EXPECTED,path);
export function practicalReaderSpecs(path){
  assert.ok(isPracticalReaderProof(path));
  return ['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'].flatMap(origin=>[1366,390].map(width=>({path,origin,width})));
}
export const practicalDescriptionValid=description=>typeof description==='string'&&description.trim().length>0&&description.length<=160;
export function validatePracticalEvidence(e,spec){
  assert.ok(practicalReaderSpecs(spec.path).some(s=>s.origin===spec.origin&&s.width===spec.width));
  const expected=PRACTICAL_EXPECTED[spec.path];
  assert.equal(e.viewport,spec.width);
  assert.equal(e.mainCount,1);assert.equal(e.skipTargetCount,1);assert.equal(e.h1Count,1);
  assert.equal(e.h1Text.length,1);assert.ok(e.h1Text[0].includes(expected.title));assert.ok(e.title.includes(expected.title));
  assert.equal(e.rootHydrated,true);
  if(expected.hydration==='county')assert.equal(e.countyHydrated,true);else assert.equal(e.articleHydratedPath,spec.path);
  assert.equal(e.overflow,false);assert.equal(e.loading,false);
  assert.equal(e.headingCount,1);
  assert.equal(e.paragraphs.length,2);
  for(let i=0;i<2;i++){
    assert.ok(e.paragraphs[i].startsWith(expected.starts[i]));
    for(const marker of expected.claims[i])assert.ok(e.paragraphs[i].includes(marker),'Missing actual fact marker '+marker);
  }
  for(const url of expected.sources)assert.equal(e.sourceHrefs.filter(x=>x===url).length,1,'Missing or duplicated official citation '+url);
  assert.equal(e.sourceHrefs.length,expected.sources.length);
  for(const url of expected.links)assert.ok(e.internalHrefs.includes(url),'Missing actual internal link '+url);
  assert.deepEqual(e.pageErrors,[]);assert.deepEqual(e.consoleHydrationMessages,[]);
}

// Browser init script: no fetching, no DOM modification, and no retry of a document.
// The first post-ready loss latches permanently even if a later mutation restores it.
export function installPracticalLandmarkTrace({path,kind}){
  const trace={armed:false,first:null,last:null,losses:[],samples:0};
  let mainAtArm=null,guarded=false;
  function loss(reason,counts){if(trace.losses.length<12)trace.losses.push({reason,...counts});}
  function sample(reason='sample'){
    const root=document.documentElement;
    const rootHydrated=root?.dataset.tdRootHydrated==='1';
    const routeHydrated=kind==='county'?root?.dataset.tdFootballCountyHydrated==='1':root?.dataset.tdArticleHydratedPath===path;
    const mainCount=document.querySelectorAll('main').length,skipTargetCount=document.querySelectorAll('[id="main"]').length;
    const main=document.querySelector('main#main');
    const counts={rootHydrated,routeHydrated,mainCount,skipTargetCount,hasMain:Boolean(main)};
    if(!guarded&&rootHydrated&&routeHydrated){guarded=true;trace.first=counts;}
    if(guarded){
      trace.samples++;trace.last=counts;
      if(!rootHydrated||!routeHydrated||mainCount!==1||skipTargetCount!==1||!main)loss(reason,counts);
      else if(!trace.armed){trace.armed=true;mainAtArm=main;}
      else if(mainAtArm!==main)loss('root main replaced after readiness',counts);
    }
    return {...trace,losses:[...trace.losses]};
  }
  const observer=new MutationObserver(records=>{
    if(trace.armed&&mainAtArm&&records.some(record=>[...record.removedNodes].some(node=>node===mainAtArm||node.contains?.(mainAtArm))))loss('root main removed after readiness',trace.last);
    sample('mutation');
  });
  observer.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['id','data-td-root-hydrated','data-td-football-county-hydrated','data-td-article-hydrated-path']});
  window.__tdPracticalLandmarkTrace=()=>sample('explicit sample');
  sample('start');
}
export function validatePracticalTrace(trace){
  assert.ok(trace?.armed&&trace.samples>=2,'Landmark trace must observe real route readiness twice');
  for(const sample of [trace.first,trace.last]){
    assert.ok(sample?.rootHydrated&&sample.routeHydrated&&sample.mainCount===1&&sample.skipTargetCount===1&&sample.hasMain,'Missing or duplicated ready root main');
  }
  assert.deepEqual(trace.losses,[],'Previously observed root landmark loss remains a failure');
}
