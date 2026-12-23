import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {expectedBingFootballLocations,assertBingFootballLocations} from './football-google-eligibility-policy.mjs';
const registry=JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8'));
const manifest=JSON.parse(readFileSync(new URL('../../src/data/high-school-football/google-index-eligibility.generated.json',import.meta.url),'utf8'));
const origin='https://texasdefined.com/texas-high-school-football-';
const pathway=origin+'teams/pathway-academy',ptaa=origin+'teams/mesquite-ptaa',priddy=origin+'teams/priddy';
const current=expectedBingFootballLocations(registry,manifest);
const alias=origin+'teams/san-antonio-legacy',perlita=origin+'teams/san-perlita';
const xml=urls=>'<urlset>'+urls.map(url=>'<url><loc>'+url+'</loc></url>').join('')+'</urlset>';
test('exact Pathway and Priddy changes from prior Mesquite-only status policy',()=>{
 const priorTeams=registry.schoolRecords.map(x=>x.slug).filter(slug=>slug!=='mesquite-ptaa'&&!manifest.teamIndexableSlugs.includes(slug));
 const prior=[...priorTeams.map(slug=>origin+'teams/'+slug),...current.districts.map(slug=>origin+'districts/'+slug)].sort();
 assert.deepEqual(prior.filter(url=>!current.locations.includes(url)),[pathway,priddy,alias,perlita].sort());
 assert.deepEqual(current.locations.filter(url=>!prior.includes(url)),[]);
 assert.equal(prior.length,current.locations.length+4);
 assert.equal(current.teams.length,1292-manifest.teamIndexableSlugs.length-5);
 assert.equal(current.districts.length,192-manifest.districtIndexableSlugs.length);
 assert.ok(current.locations.includes(origin+'teams/pawnee'),'Pawnee remains staged on this source, not an exclusion');
 assert.ok(!current.locations.includes(ptaa)&&!current.locations.includes(pathway)&&!current.locations.includes(priddy)&&!current.locations.includes(alias)&&!current.locations.includes(perlita));
});
test('accept exact current full membership in either order',()=>{
 assert.deepEqual(assertBingFootballLocations(xml(current.locations),current),current.locations);
 assert.deepEqual(assertBingFootballLocations(xml([...current.locations].reverse()),current),[...current.locations].reverse());
});
test('reject every missing, repeated, injected, same-count substituted or wrong-origin URL',()=>{
 const [first,...rest]=current.locations;
 for(const bad of [rest,[...current.locations,first],[...rest,rest[0]],[...rest,pathway],[...rest,ptaa],[...rest,priddy],[...rest,alias],[...rest,perlita],[...rest,origin+'teams/nonexistent-football-program'],[...rest,first.replace('texasdefined.com','example.com')],[...rest,origin+'teams/'+manifest.teamIndexableSlugs[0]],[...rest,origin+'districts/'+manifest.districtIndexableSlugs[0]]]){
  assert.throws(()=>assertBingFootballLocations(xml(bad),current));
 }
});
test('reject altered/duplicated holds and malformed manifest/registry membership',()=>{
 for(const slug of ['mesquite-ptaa','pathway-academy','priddy','san-antonio-legacy','san-perlita']){
  const changed=structuredClone(registry);changed.schoolRecords.find(row=>row.slug===slug).status='VERIFIED';
  assert.throws(()=>expectedBingFootballLocations(changed,manifest));
  const duplicate=structuredClone(registry);duplicate.schoolRecords[0]=duplicate.schoolRecords.find(row=>row.slug===slug);
  assert.throws(()=>expectedBingFootballLocations(duplicate,manifest));
  assert.throws(()=>expectedBingFootballLocations(registry,{...manifest,teamIndexableSlugs:[...manifest.teamIndexableSlugs,slug]}));
 }
 for(const [key,value] of [['teamIndexableSlugs','unlisted-team'],['districtIndexableSlugs','99a-district-999']]){
  assert.throws(()=>expectedBingFootballLocations(registry,{...manifest,[key]:[...manifest[key],value]}));
  assert.throws(()=>expectedBingFootballLocations(registry,{...manifest,[key]:[...manifest[key],manifest[key][0]]}));
 }
});
