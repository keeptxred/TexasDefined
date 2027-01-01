import assert from 'node:assert/strict';
export const PRACTICAL_READER_FILE='scripts/ci/flyover-practical-reader-browser-proof.mjs';
export const PRACTICAL_READER_REGISTRATION=Object.freeze([PRACTICAL_READER_FILE,'scripts/ci/reader-seo-release-scope.mjs','scripts/ci/verify-reader-seo-production.mjs','scripts/data/scoped-reader-seo.test.mjs']);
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
export function practicalReaderScope(files){
  const registration=files.includes(PRACTICAL_READER_FILE);
  const paths=Object.keys(PRACTICAL_EXPECTED);
  if(registration){
    assert.ok(files.length===PRACTICAL_READER_REGISTRATION.length&&new Set(files).size===files.length&&PRACTICAL_READER_REGISTRATION.every(p=>files.includes(p)),'Practical reader registration requires exactly its isolated four paths');
    return {registration,paths};
  }
  return {registration,paths:paths.filter((_,i)=>i===0?files.includes(COUNTY):files.includes(RELOCATION))};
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
