import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const FILE='src/data/statewide-municipality-county-geometry.json';
const TEST='scripts/data/validate-statewide-municipality-county-geometry.test.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const exactlyReplace=(s,before,after)=>{assert.equal(s.split(before).length,2,'Expected unique validator pin');return s.replace(before,after)};
export function planGeometryRefresh(old,roster,research,verified,newTest){
  assert.equal(research.source,old.source);assert.equal(research.countySource,old.countySource);assert.equal(research.sourceVintage,old.sourceVintage);
  assert.ok(hash(verified.place)&&hash(verified.county));assert.equal(research.placeSha256,verified.place);assert.equal(research.countySha256,verified.county);
  assert.ok(Number.isSafeInteger(research.placeBytes)&&research.placeBytes>0&&Number.isSafeInteger(research.countyBytes)&&research.countyBytes>0);
  for(const field of ['repaired','discrepancies','uncovered'])assert.deepEqual(research[field],[],'Unverified geometry '+field);
  const ids=new Map(roster.rows.map(r=>[r[0],r[3]]));assert.equal(ids.size,1230);
  assert.equal(research.rows.length,1230);
  const rows=research.rows.map(r=>{
    assert.equal(ids.get(r.geoid),r.funcstat,'Legal identity or functional status differs across source vintages; investigate');
    assert.ok(r.parts.length>0&&r.parts.every(p=>/^48\d{3}$/.test(p[0])&&Number(p[0].slice(2))%2===1&&Number(p[0].slice(2))<=507&&Number.isFinite(p[1])&&p[1]>0));
    const countyGeoids=r.parts.map(p=>p[0]).sort();assert.equal(new Set(countyGeoids).size,countyGeoids.length);
    return {geoid:r.geoid,countyGeoids};
  }).sort((a,b)=>a.geoid.localeCompare(b.geoid));
  assert.equal(new Set(rows.map(r=>r.geoid)).size,ids.size);
  let tiny=research.tiny.map(([geoid,countyGeoid,areaM2])=>({geoid,countyGeoid,areaM2})).sort((a,b)=>a.geoid.localeCompare(b.geoid)||a.countyGeoid.localeCompare(b.countyGeoid));
  for(const t of tiny)assert.ok(rows.some(r=>r.geoid===t.geoid&&r.countyGeoids.includes(t.countyGeoid))&&Number.isFinite(t.areaM2)&&t.areaM2>0&&t.areaM2<10000);
  const oldTinySorted=[...old.tinyAssociations].sort((a,b)=>a.geoid.localeCompare(b.geoid)||a.countyGeoid.localeCompare(b.countyGeoid));
  if(JSON.stringify(tiny)===JSON.stringify(oldTinySorted))tiny=old.tinyAssociations;
  const currentRows=[...old.rows].sort((a,b)=>a.geoid.localeCompare(b.geoid));
  // Do not convert a changed legal boundary/source conflict into a silent
  // assertion rewrite. A changed official geometry can still be proposed as
  // a protected research draft; existing independent case assertions remain.
  const counts={...old.counts,associations:rows.reduce((n,r)=>n+r.countyGeoids.length,0),multiCounty:rows.filter(r=>r.countyGeoids.length>1).length,tinyPositiveAreaUnder10000M2:tiny.length};
  const sameRows=JSON.stringify(rows)===JSON.stringify(currentRows);
  if(research.placeSha256===old.placeSha256&&research.countySha256===old.countySha256){
    assert.ok(sameRows,'Identical source bytes cannot support changed geometry membership');
    return null;
  }
  const next={...old,placeSha256:research.placeSha256,placeBytes:research.placeBytes,countySha256:research.countySha256,countyBytes:research.countyBytes,rows,counts,tinyAssociations:tiny};
  let test=newTest;
  test=exactlyReplace(test,old.placeSha256,next.placeSha256);
  test=exactlyReplace(test,old.countySha256,next.countySha256);
  test=exactlyReplace(test,sha(JSON.stringify(old.rows)),sha(JSON.stringify(next.rows)));
  test=exactlyReplace(test,'assert.equal(parts,'+old.counts.associations+');','assert.equal(parts,'+next.counts.associations+');');
  test=exactlyReplace(test,'assert.equal(multi,'+old.counts.multiCounty+');','assert.equal(multi,'+next.counts.multiCounty+');');
  return {next,test,sameRows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const old=JSON.parse(readFileSync(FILE,'utf8')),roster=JSON.parse(readFileSync('src/data/statewide-municipalities.bas27.json','utf8'));
  const research=JSON.parse(readFileSync(process.argv[2],'utf8'));
  const result=planGeometryRefresh(old,roster,research,{place:process.env.CHECKED_PLACE_SHA,county:process.env.CHECKED_COUNTY_SHA},readFileSync(TEST,'utf8'));
  if(result){writeFileSync(FILE,JSON.stringify(result.next)+'\n');writeFileSync(TEST,result.test);console.log('Exact verified source-change corrective candidate; membership unchanged: '+result.sameRows);}
}
