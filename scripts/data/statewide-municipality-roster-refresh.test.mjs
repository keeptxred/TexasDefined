import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planMunicipalityRoster} from './statewide-municipality-roster-refresh.mjs';
const old=JSON.parse(readFileSync('src/data/statewide-municipalities.bas27.json','utf8'));
const audit=()=>({source:old.source,sourceBoundaryDate:old.sourceBoundaryDate,summary:{totalIncorporated:1230,activeLegalPlaces:1227,inactiveLegalPlaces:3},places:old.rows.map(([geoid,name,censusName,funcstat,lat,lon])=>({geoid,name,censusName,funcstat,lat,lon}))});
const receipt={id:1,run:2,sha256:'a'.repeat(64)};
test('unchanged source does not churn date or artifact provenance',()=>assert.equal(planMunicipalityRoster(old,audit(),receipt),null));
test('substantive exact coordinate correction retains all 1230 exact identities',()=>{
 const a=audit();a.places[0].lat+=0.0001;
 const next=planMunicipalityRoster(old,a,receipt);assert.deepEqual(next.nativeArtifact,receipt);
 assert.equal(next.rows[0][4],a.places[0].lat);
 assert.deepEqual(next.rows.slice(1),old.rows.slice(1));assert.deepEqual(next.rows[0].slice(0,4),old.rows[0].slice(0,4));
});
test('wrong edition, duplicated identity, changed status, missing or invalid source fail closed',()=>{
 for(const mutate of [a=>{a.source='https://example.com'},a=>{a.sourceBoundaryDate='2025-11-30'},a=>{a.places.pop()},a=>{a.places[1]=a.places[0]},a=>{a.places[0].funcstat='I'},a=>{a.places[0].name='Wrong place'},a=>{a.places[0].lat=0}]){
  const a=audit();mutate(a);assert.throws(()=>planMunicipalityRoster(old,a,receipt));
 }
 assert.throws(()=>planMunicipalityRoster(old,audit(),{...receipt,sha256:'not a digest'}));
});
