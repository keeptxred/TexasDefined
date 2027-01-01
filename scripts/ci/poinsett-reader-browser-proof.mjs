import assert from 'node:assert/strict';

export const POINSETT_READER_PATH='/article/texas-before-united-states-how-texas-began';
export const POINSETT_READER_FILE='scripts/ci/poinsett-reader-browser-proof.mjs';
export const POINSETT_READER_REGISTRATION=Object.freeze([
  POINSETT_READER_FILE,
  'scripts/ci/reader-seo-release-scope.mjs',
  'scripts/ci/verify-reader-seo-production.mjs',
  'scripts/data/scoped-reader-seo.test.mjs',
]);
const OWNERS=Object.freeze([
  'src/data/fixtures/texas-before-united-states-how-texas-began.ts',
  'src/components/layout/Footer.tsx',
]);
const APEX='https://texasdefined.com';
const WORKER='https://texasdefined-site.freddy-coppola.workers.dev';
export const POINSETT_SOURCE_URLS=Object.freeze([
  'https://www.tshaonline.org/handbook/entries/poinsett-joel-roberts',
  'https://history.state.gov/departmenthistory/people/poinsett-joel-roberts',
  'https://tile.loc.gov/storage-services/public/gdcmassbookdig/worksofhenryclay03clay/worksofhenryclay03clay.pdf#page=36',
]);
export const POINSETT_CLAIMS=Object.freeze([
  'In 1827 the United States authorized',
  'for $1 million',
  'did not press that offer',
  'did not make the overture',
  'A separate 1829 instruction authorized a $5 million proposal',
  'recalled before presenting it',
  'Neither proposal transferred Texas to the United States',
]);
export const POINSETT_TIMELINE='1827 and 1829 — U.S. diplomatic purchase instructions concern different proposed boundaries; no acquisition results.';
const TITLE='Texas Before the United States: How Texas Began';
export function poinsettReaderScope(files){
  const registration=files.includes(POINSETT_READER_FILE);
  if(registration){
    assert.ok(files.length===POINSETT_READER_REGISTRATION.length&&new Set(files).size===files.length&&POINSETT_READER_REGISTRATION.every(p=>files.includes(p)), 'Poinsett reader registration must be its exact isolated four-file scope');
    return {registration:true,paths:[POINSETT_READER_PATH]};
  }
  return {registration:false,paths:OWNERS.some(p=>files.includes(p))?[POINSETT_READER_PATH]:[]};
}
export function isPoinsettReaderProof(path){return path===POINSETT_READER_PATH;}
export function poinsettReaderSpecs(path){
  assert.equal(path,POINSETT_READER_PATH);
  return [APEX,WORKER].flatMap(origin=>[1366,390].map(width=>({path,origin,width})));
}
export function poinsettDescriptionValid(description){
  return typeof description==='string'&&description.trim().length>0&&description.length<=160;
}
export function isPoinsettHydrationConsole(type,message){
  return ['error','warning','warn'].includes(type)&&/hydr(?:ation|at(?:e|ed|ing))|minified react error #\d+|server.rendered html|text content (?:does not|did not) match|react.*(?:mismatch|server html)/i.test(String(message));
}
export function neutralFooterSSRCount(html){
  assert.equal(typeof html,'string');
  assert.ok(Buffer.byteLength(html)<=2500000,'Poinsett response exceeds evidence bound');
  const markup=html.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
  const footers=[...markup.matchAll(/<footer(?:\s[^>]*)?>([\s\S]*?)<\/footer>/gi)];
  return footers.reduce((count,footer)=>count+[...footer[1].matchAll(/<p(?:\s[^>]*)?>\s*(?:©|&copy;|&#169;|&#xA9;)\s+Texas Defined\s*<\/p>/gi)].length,0);
}
export function validatePoinsettReaderEvidence(e,spec){
  assert.ok(poinsettReaderSpecs(POINSETT_READER_PATH).some(s=>s.path===spec.path&&s.origin===spec.origin&&s.width===spec.width),'Wrong Poinsett proof case');
  assert.equal(e.viewport,spec.width);assert.equal(e.mainCount,1);assert.equal(e.skipTargetCount,1);assert.equal(e.h1Count,1);
  assert.deepEqual(e.h1Text,[TITLE]);assert.equal(e.title,TITLE+' | Texas Defined');
  assert.equal(e.rootHydrated,true);assert.equal(e.articleHydratedPath,POINSETT_READER_PATH);
  assert.equal(e.overflow,false);assert.equal(e.loading,false);
  assert.equal(e.claimParagraphs.length,1);assert.ok(POINSETT_CLAIMS.every(marker=>e.claimParagraphs[0].includes(marker)));
  assert.equal(e.timelineCount,1);
  for(const url of POINSETT_SOURCE_URLS)assert.equal(e.visibleSourceHrefs.filter(href=>href===url).length,1,'Missing or duplicated actual citation '+url);
  assert.equal(e.ssrNeutralCopyrightCount,1,'Received SSR document must contain the stable neutral copyright text');
  assert.ok(Number.isSafeInteger(e.observedAt)&&e.observedAt>0);
  const expectedYear=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric'}).format(new Date(e.observedAt));
  assert.deepEqual(e.footerNotices,[`© ${expectedYear} Texas Defined`]);
  assert.deepEqual(e.pageErrors,[]);assert.deepEqual(e.consoleHydrationMessages,[]);
}
