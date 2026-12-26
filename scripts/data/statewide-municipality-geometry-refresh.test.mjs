import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planGeometryRefresh} from './statewide-municipality-geometry-refresh.mjs';
const old=JSON.parse(readFileSync('src/data/statewide-municipality-county-geometry.json','utf8'));
const roster=JSON.parse(readFileSync('src/data/statewide-municipalities.bas27.json','utf8'));
const validator=readFileSync('scripts/data/validate-statewide-municipality-county-geometry.test.mjs','utf8');
const state=new Map(roster.rows.map(r=>[r[0],r[3]]));
const research=()=>({source:old.source,countySource:old.countySource,sourceVintage:old.sourceVintage,placeSha256:old.placeSha256,countySha256:old.countySha256,placeBytes:old.placeBytes,countyBytes:old.countyBytes,repaired:[],uncovered:[],discrepancies:[],tiny:old.tinyAssociations.map(t=>[t.geoid,t.countyGeoid,t.areaM2]),rows:old.rows.map(r=>({geoid:r.geoid,funcstat:state.get(r.geoid),parts:r.countyGeoids.map(c=>[c,100000])}))});
const checked=r=>({place:r.placeSha256,county:r.countySha256});
test('same official source pins and exact memberships never create churn',()=>{const r=research();assert.equal(planGeometryRefresh(old,roster,r,checked(r),validator),null);});
test('verified changed source creates exact corrective data and pin candidate, leaving local case assertions',()=>{
 const r=research();r.placeSha256='a'.repeat(64);
 const next=planGeometryRefresh(old,roster,r,checked(r),validator);
 assert.equal(next.next.placeSha256,r.placeSha256);assert.deepEqual(next.next.rows,old.rows);
 assert.deepEqual(next.next.localCaveats,old.localCaveats);assert.equal(next.sameRows,true);
 assert.match(next.test,/by.get\('4829000'\)/);
});
test('different source identity, inconsistent second retrieval, missing components, status, repaired or discrepancy fail closed',()=>{
 for(const change of [r=>{r.source='https://example.com'},r=>{r.rows.pop()},r=>{r.rows[0].funcstat='X'},r=>{r.rows[0].parts=[]},r=>{r.repaired.push('bad')},r=>{r.discrepancies.push('bad')},r=>{r.uncovered.push('bad')}]){const r=research();change(r);assert.throws(()=>planGeometryRefresh(old,roster,r,checked(r),validator));}
 const r=research();assert.throws(()=>planGeometryRefresh(old,roster,r,{place:'b'.repeat(64),county:r.countySha256},validator));
});
