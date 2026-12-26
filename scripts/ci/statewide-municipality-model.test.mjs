import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildMunicipalities,filterMunicipalities,toggleMunicipality,municipalityCsv,certifiedGuideByGeoid} from '../../src/data/statewide-municipality-model.ts';
import { TEXAS_COUNTIES } from '../../src/data/texas-places.ts';
const roster=JSON.parse(readFileSync('src/data/statewide-municipalities.bas27.json','utf8'));
const counties=[{code:'085',name:'Collin County',slug:'collin'},{code:'121',name:'Denton County',slug:'denton'}];
const fakeHousing={year:2024,release:'2020–2024 ACS 5-Year Estimates',rows:[['1600000US4827684','incorporated','Frisco city, Texas',2300,100,500000,null,'','','','-333333333'],['1600000US4845744','incorporated','McKinney city, Texas',1800,50,400000,10000,'','','',''],['1600000US4870070','cdp','Not the city',100,10,1000,20,'','','','']]};
const parts={source:'https://www2.census.gov',sourceVintage:'2025',limitation:'Statistical county components only',rows:[{geoid:'4827684',countyGeoids:['48085','48121']}]};
const make=(support={})=>buildMunicipalities(roster.rows,counties,support,new Set(['plano']));
const filter={search:'',status:'all',county:'',sort:'name'};
test('native original exact legal roster and collisions never create duplicate routes',()=>{
  assert.equal(roster.sourceBoundaryDate,'2026-11-30');
  assert.equal(roster.nativeArtifact.sha256,'a42eaeb00164730c1fb198a4a83549fd825f825341c3ed5e54b510a938a24274');
  const r=make(); assert.equal(r.length,1230);assert.equal(new Set(r.map(x=>x.geoid)).size,1230);
  assert.equal(r.filter(x=>x.status==='A').length,1227);
  assert.deepEqual(r.filter(x=>x.status==='I').map(x=>x.geoid).sort(),['4832684','4850184','4850724']);
  for(const name of ['Reno','Lakeside','Oak Ridge'])assert.equal(r.filter(x=>x.name===name).length,2);
  assert.equal(Object.keys(certifiedGuideByGeoid).length,16);
  assert.equal(r.find(x=>x.geoid==='4858016').guideSlug,'plano');
  assert.equal(r.find(x=>x.geoid==='4827684').guideSlug,undefined);
  assert.ok(r.every(x=>x.counties.length===0&&x.housing===undefined));
});
test('exact identifier joins, no CDP fallback, county components, nullable MOE',()=>{
  const r=make({housing:fakeHousing,countyParts:parts});
  const f=r.find(x=>x.geoid==='4827684');
  assert.equal(f.housing[3],2300);assert.equal(f.housing[6],null);
  assert.deepEqual(f.counties.map(c=>c.code),['085','121']);
  assert.equal(r.find(x=>x.geoid==='4870070').housing,undefined);
  const sorted=filterMunicipalities(r,{...filter,sort:'rent'});
  assert.equal(sorted[0].geoid,'4845744');assert.equal(sorted[1].geoid,'4827684');
  assert.equal(filterMunicipalities(r,{...filter,county:'121'}).length,1);
  assert.equal(filterMunicipalities(r,{...filter,search:'4870070'}).length,1);
  assert.equal(filterMunicipalities(r,{...filter,status:'I'}).length,3);
  assert.throws(()=>make({housing:{...fakeHousing,year:2023}}));
  assert.throws(()=>make({countyParts:{...parts,rows:[{geoid:'4827684',countyGeoids:['49999']}]}}));
  assert.throws(()=>make({housing:{...fakeHousing,rows:[fakeHousing.rows[0],fakeHousing.rows[0]]}}));
});
test('compare selection limit, distinct IDs, data export and suppression',()=>{
  const r=make({housing:fakeHousing,countyParts:parts}),ids=new Set(r.map(x=>x.geoid));
  let selected=[];for(const id of ['4861592','4861604','4827684','4845744','4870070'])selected=toggleMunicipality(selected,id,ids);
  assert.deepEqual(selected,['4861592','4861604','4827684','4845744']);
  selected=toggleMunicipality(selected,'4861592',ids);assert.equal(selected.length,3);
  assert.equal(toggleMunicipality(selected,'9999999',ids).length,3);
  let csv=municipalityCsv([r.find(x=>x.geoid==='4827684'),r.find(x=>x.geoid==='4870070')],roster.sourceBoundaryDate,fakeHousing.release,parts.sourceVintage);
  assert.ok(csv.includes('48085;48121'));assert.ok(csv.includes('"-333333333"'));
  assert.equal(csv.split('\r\n').filter(Boolean).length,3);
  assert.ok(csv.includes('4870070'));assert.ok(!csv.includes('Not the city'));
});

test('integrated original source assets reconcile all legal places without assuming date equivalence',()=>{
 const housing=JSON.parse(readFileSync('src/data/texas-investor-market.snapshot.json','utf8'));
 const geometry=JSON.parse(readFileSync('src/data/statewide-municipality-county-geometry.json','utf8'));
 assert.equal(housing.year,2024);assert.equal(geometry.rows.length,1230);
 const r=buildMunicipalities(roster.rows,TEXAS_COUNTIES,{housing,countyParts:geometry},new Set(['plano']));
 assert.equal(r.length,1230);assert.equal(r.filter(x=>x.housing).length,1228);
 assert.deepEqual(r.filter(x=>!x.housing).map(x=>x.geoid).sort(),['4808800','4870070']);
 assert.equal(r.filter(x=>x.housing?.[3]!=null).length,1050);assert.equal(r.filter(x=>x.housing?.[4]!=null).length,1041);
 assert.equal(r.filter(x=>x.housing?.[5]!=null).length,1187);assert.equal(r.filter(x=>x.housing?.[6]!=null).length,1180);
 assert.equal(r.filter(x=>x.housing?.slice(3,7).every(n=>n!=null)).length,1025);
 assert.equal(r.filter(x=>x.counties.length>0).length,1230);
 assert.equal(r.reduce((n,x)=>n+x.counties.length,0),1417);assert.equal(r.filter(x=>x.counties.length>1).length,152);
 assert.equal(r.find(x=>x.geoid==='4829000').countyCaveats.length,1);
 assert.equal(r.find(x=>x.geoid==='4873316').countyCaveats.length,1);
 assert.deepEqual(r.find(x=>x.geoid==='4829000').counties.map(c=>c.code).sort(),['085','113']);
 const reno=r.filter(x=>x.name==='Reno');assert.equal(reno.length,2);assert.notEqual(reno[0].housing[0],reno[1].housing[0]);
 assert.equal(r.find(x=>x.geoid==='4870070').counties[0].name,'Cameron County');
});

test('neutral actual ACS exact incorporated joins preserve historical CDP exclusion and no imputation',()=>{
 const housing=JSON.parse(readFileSync('src/data/texas-investor-market.snapshot.json','utf8'));
 const neutral=JSON.parse(readFileSync('src/data/acs-2024-neutral-aggregates.json','utf8'));
 const r=buildMunicipalities(roster.rows,TEXAS_COUNTIES,{housing,neutral});
 assert.equal(r.filter(x=>x.neutral).length,1228);
 assert.ok(neutral.rows['1600000US4808800']);assert.equal(r.find(x=>x.geoid==='4808800').neutral,undefined);
 assert.equal(r.find(x=>x.geoid==='4870070').neutral,undefined);
 assert.equal(r.filter(x=>x.neutral?.[2]>=0).length,1188);
 assert.equal(r.filter(x=>x.neutral?.[3]>=0).length,1175);
 assert.equal(r.filter(x=>x.neutral?.[10]>0&&x.neutral?.[12]>0).length,1209);
 const h=r.find(x=>x.geoid==='4835000');assert.deepEqual(h.neutral,[2328253,196,64813,822,930404,3659,391519,4830,538885,4871,978341,7818,26646980,315288]);
 const csv=municipalityCsv([h],roster.sourceBoundaryDate,housing.release,undefined,neutral.vintage);
 assert.match(csv,/Derived mean one-way commute minutes \(MOE not calculated\)/);
 assert.ok(csv.includes('"27.24"'));
 assert.throws(()=>buildMunicipalities(roster.rows,TEXAS_COUNTIES,{housing,neutral:{...neutral,rows:{}}}));
 const bad={...neutral,rows:{...neutral.rows,'1600000US4835000':[...h.neutral.slice(0,4),1,...h.neutral.slice(5)]}};
 assert.throws(()=>buildMunicipalities(roster.rows,TEXAS_COUNTIES,{housing,neutral:bad}));
});

test('explicit statewide planning thresholds combine inclusively and fail closed for missing data',()=>{
 const housing=JSON.parse(readFileSync('src/data/texas-investor-market.snapshot.json','utf8'));
 const neutral=JSON.parse(readFileSync('src/data/acs-2024-neutral-aggregates.json','utf8'));
 const r=buildMunicipalities(roster.rows,TEXAS_COUNTIES,{housing,neutral});
 const all=filterMunicipalities(r,filter);assert.equal(all.length,1230);
 const matched=filterMunicipalities(r,{...filter,maxRent:1500,maxValue:250000,maxCommute:30});
 assert.ok(matched.length>0&&matched.length<all.length);
 for(const x of matched){assert.ok(x.housing[3]<=1500&&x.housing[5]<=250000);assert.ok(x.neutral&&x.neutral[10]>0&&x.neutral[12]/x.neutral[10]<=30);}
 const f=make({housing:fakeHousing});
 assert.deepEqual(filterMunicipalities(f,{...filter,maxRent:1800,maxValue:400000}).map(x=>x.geoid),['4845744']);
 assert.equal(filterMunicipalities(f,{...filter,maxCommute:60}).length,0);
 for(const invalid of [NaN,Infinity,-1])assert.equal(filterMunicipalities(f,{...filter,maxRent:invalid}).length,0);
 assert.equal(filterMunicipalities(f,{...filter,maxRent:0}).length,0);
});
