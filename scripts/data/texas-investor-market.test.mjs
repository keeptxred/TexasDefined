import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { marketMatches,toggleComparison,grossRentScenario } from '../../src/lib/financial/texas-investor-market.ts';
const snapshot=JSON.parse(readFileSync(new URL('../../src/data/texas-investor-market.snapshot.json',import.meta.url),'utf8'));
const county=JSON.parse(readFileSync(new URL('../../src/data/acs-county-housing-costs.snapshot.json',import.meta.url),'utf8'));
const rows=snapshot.rows;
const by=new Map(rows.map(x=>[x[0],x]));
const exactInitialRelease=snapshot.year===2024&&snapshot.sources.geo.sha256==='b87a1d1a4db9f826d0d133d20cbf7d011932f9ec2cfa74eacf8c9cf387aea344'&&snapshot.sources.rent.sha256==='b36e6dc1fcef36b8b307d31b37517b64c80d8b9c70d48c9b1894242860f42eb0'&&snapshot.sources.value.sha256==='89eb2153764a2330b23959d8bbc29b3a8f3016f087b990f2a8ea0d5096d9a816';
const jam=new Set(['-999999999','-888888888','-666666666','-555555555','-333333333','-222222222']);
test('all complete statewide geographies, same vintage, full distinct IDs, including CDPs',()=>{
 assert.equal(by.size,rows.length);
 assert.equal(snapshot.counts.state,1);assert.equal(snapshot.counts.county,254);
 for(const k of ['state','county','incorporated','cdp'])assert.equal(rows.filter(r=>r[1]===k).length,snapshot.counts[k]);
 for(const r of rows){assert.equal(r.length,11);assert.match(r[0],/^(?:0400000US48|0500000US48\d{3}|1600000US48\d{5})$/);
  if(r[1]==='county'){assert.match(r[0],/^0500000US48\d{3}$/);assert.match(r[2],/ County, Texas$/);}
  if(r[1]==='cdp')assert.match(r[2],/ CDP(?: \([^)]*\))?, Texas$/);
  if(r[1]==='incorporated')assert.match(r[2],/ (city|town|village)(?: \([^)]*\))?, Texas$/);
 }
 const y=snapshot.year;assert.equal(snapshot.release,`${y-4}–${y} ACS 5-Year Estimates`);
 assert.equal(snapshot.sourcePage,`https://www.census.gov/programs-surveys/acs/data/summary-file.${y}.html`);
 for(const [k,v] of Object.entries(snapshot.sources)){assert.match(v.sha256,/^[0-9a-f]{64}$/);assert.ok(v.bytes>1_000_000);assert.ok(v.url.startsWith(`https://www2.census.gov/programs-surveys/acs/summary_file/${y}/table-based-SF/`));}
});
test('all suppression and open-ended margin markers remain explicit',()=>{
 for(const r of rows){for(let i=3;i<=6;i++){if(r[i]===null)assert.ok(jam.has(r[i+4]),r[0]);else{assert.ok(Number.isSafeInteger(r[i])&&r[i]>=0);assert.equal(r[i+4],'');}}
 if(r[3]===null)assert.equal(r[4],null); if(r[5]===null)assert.equal(r[6],null);}
 if(exactInitialRelease){assert.equal(rows.filter(r=>r[3]===null).length,654);assert.equal(rows.filter(r=>r[4]===null).length,663);assert.equal(rows.filter(r=>r[5]===null).length,325);assert.equal(rows.filter(r=>r[6]===null).length,334);}
});
test('2024 independent official anchor and complete existing county parity',()=>{
 if(exactInitialRelease){assert.deepEqual(snapshot.counts,{state:1,county:254,incorporated:1228,cdp:635});
 assert.deepEqual(by.get('0400000US48').slice(3,7),[1403,4,283800,738]);
 assert.deepEqual(by.get('0500000US48201').slice(3,7),[1401,7,276600,1878]);
 assert.deepEqual(by.get('1600000US4835000').slice(3,7),[1361,8,277800,3403]);
 assert.deepEqual(by.get('1600000US4819000').slice(3,7),[1472,9,320700,5461]);}
 if(exactInitialRelease&&county.year===snapshot.year){assert.equal(county.rows.length,254);for(const c of county.rows){const r=by.get('0500000US'+c.fips);assert.equal(r[3],c.medianGrossRent,c.fips);assert.equal(r[5],c.medianHomeValue,c.fips);}}
});
test('name, full GEOID and exact type filters; sorted values always missing last',()=>{
 assert.ok(marketMatches(rows,'houston','incorporated','name').some(r=>r[0]==='1600000US4835000'));
 assert.equal(marketMatches(rows,'0500000US48201','county','name').length,1);
 assert.equal(marketMatches(rows,'0500000US48201','cdp','name').length,0);
 for(const sort of ['rent-asc','rent-desc','value-asc','value-desc']){let got=marketMatches(rows,'','all',sort);let col=sort.startsWith('rent')?3:5;
 for(let i=1;i<got.length;i++){const a=got[i-1][col],b=got[i][col];if(a===null)assert.equal(b,null);else if(b!==null)assert.ok(sort.endsWith('asc')?a<=b:a>=b);}}
 assert.equal(rows.length,by.size);
});
test('comparisons cap at three IDs, removal works without changing original',()=>{
 const a=toggleComparison([],'1');assert.deepEqual(a,['1']);assert.deepEqual(toggleComparison(['1','2','3'],'4'),['1','2','3']);assert.deepEqual(toggleComparison(['1','2','3'],'2'),['1','3']);
});
test('gross contract-rent scenario is independent of all area medians',()=>{
 let s=grossRentScenario(250000,1800,8);assert.equal(s.grossYield,8.64);assert.equal(s.targetPrice,270000);assert.ok(Math.abs(s.targetRent-1666.6666666667)<1e-6);
 assert.equal(grossRentScenario(100000,0,5).targetPrice,0);
 for(const args of [[0,1000,5],[NaN,1000,5],[100000,-1,5],[100000,1000,0],[100000,1000,101]])assert.throws(()=>grossRentScenario(...args),RangeError);
});
