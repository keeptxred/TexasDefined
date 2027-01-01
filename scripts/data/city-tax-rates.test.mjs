import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {safeRate,delta,estimate,findRows,nnrDelta,cityCsv,flagLabel,citySourceAvailability,citySourceLink} from '../../src/lib/financial/city-tax-rates.ts';
const dir='src/data/property/city-rates';
const index=JSON.parse(readFileSync(dir+'/index.json','utf8'));
const snapshots=index.years.map(y=>JSON.parse(readFileSync(dir+'/'+y+'.json','utf8')));
test('every official workbook year and row has valid exact identity, provenance, and county membership',()=>{
 assert.deepEqual(index.years,Array.from({length:index.years.at(-1)-2021+1},(_,i)=>2021+i));
 assert.deepEqual(readdirSync(dir).filter(f=>/^\d{4}\.json$/.test(f)).sort(),index.years.map(y=>y+'.json'));
 for(const s of snapshots){
  assert.equal(s.sourceUrl,'https://comptroller.texas.gov/taxes/property-tax/docs/'+s.year+'-city-rates-levies.xlsx');
  assert.match(s.sourceSha256,/^[a-f0-9]{64}$/);assert.ok(s.sourceBytes>100000);
  assert.equal(s.rows.length,s.summaryCount);assert.ok(s.detailCount>=s.summaryCount&&s.summaryCount>=1000);
  assert.equal(new Set(s.rows.map(r=>r[0])).size,s.rows.length);
  for(const r of s.rows){
   assert.match(r[0],/^\d{3}-\d{3}-03$/);assert.ok(r[1]&&r[2].length&&new Set(r[2]).size===r[2].length);
   assert.ok(r.slice(3,8).every(v=>v===null||Number.isFinite(v)&&v>=0&&v<=20));
   assert.ok(r[8].every(f=>flagLabel(f)!==f));assert.match(r[9],/^[a-z0-9-]+$/);
  }
 }
});
test('current frozen original fixture and independent workbook anchors, not future-count constants',()=>{
 const s=snapshots.find(s=>s.year===2025);
 if(s.sourceSha256==='47f878ee5a74bf68ec711e5e52f6c6653d797ffc41b5239b40aa06360870e4fc'){
  assert.equal(s.summaryCount,1092);assert.equal(s.detailCount,1244);assert.deepEqual(s.versionDates,['2026-01-28']);
  assert.deepEqual(s.rows.find(r=>r[0]==='101-124-03').slice(0,8),['101-124-03','Houston',['Fort Bend','Harris','Montgomery'],0.51919,0.528223,0.55342,0.403259,0.115931]);
  assert.deepEqual(s.rows.find(r=>r[0]==='057-117-03').slice(0,8),['057-117-03','Dallas',['Collin','Dallas','Denton','Rockwall'],0.6988,0.673196,0.703274,0.5075,0.1913]);
 }
});
const example=['001-101-03','Example',['A','B'],.5,.4,.6,.3,.2,[],'example'];
const missing=['002-101-03','Missing',['B'],0,.4,0,0,0,['not-fully-reported','zero-or-missing-adopted'],'missing'];
const zeroBenchmark=['003-101-03','Zero benchmark',['C'],.6,0,0,.6,0,['zero-or-missing-nnr','zero-or-missing-voter'],'zero'];
test('archived 2021 source is visibly distinguished; exact historical origin remains in CSV',()=>{
 const a=snapshots.find(s=>s.year===2021), b=snapshots.find(s=>s.year===2022);
 assert.equal(citySourceAvailability(a.year),'historical-retained-source-unavailable');
 assert.equal(citySourceLink(a),'https://comptroller.texas.gov/taxes/property-tax/rates/index.php');
 assert.equal(citySourceAvailability(b.year),'official-source-reference');
 assert.equal(citySourceLink(b),b.sourceUrl);
 assert.ok(cityCsv(a,[a.rows[0]]).includes(a.sourceUrl));
 assert.ok(cityCsv(a,[a.rows[0]]).includes('historical-retained-source-unavailable'));
 assert.ok(cityCsv(b,[b.rows[0]]).includes('official-source-reference'));
 const page=readFileSync('src/routes/texas-city-property-tax-rates.lazy.tsx','utf8');
 assert.ok(page.includes('Historical retained snapshot; original source unavailable'));
 assert.ok(page.includes('Not freshly reverified'));
 assert.ok(page.includes('Original provenance: {s.sourceUrl}'));
 assert.doesNotMatch(page,/href=\{(?:snapshot|s)\.sourceUrl\}/);
});
test('estimators preserve entered zero, decline ambiguous source, and use per-$100 units',()=>{
 assert.equal(estimate(example,300000),1500);assert.equal(estimate(example,0),0);
 assert.equal(estimate(example,NaN),null);assert.equal(estimate(example,-1),null);assert.equal(estimate(missing,300000),null);
 assert.ok(Math.abs(nnrDelta(example)-.1)<1e-9);assert.equal(nnrDelta(zeroBenchmark),null);assert.equal(nnrDelta(missing),null);
 assert.equal(safeRate(missing),null);assert.equal(delta(.5,null),null);
});
test('multi-county and ID search, null-last both sort directions, explicit comparability',()=>{
 const rows=[example,missing,zeroBenchmark], prior=new Map();
 assert.deepEqual(findRows(rows,prior,'','B','name',true).map(r=>r[0]),[example[0],missing[0]]);
 assert.deepEqual(findRows(rows,prior,'001-101','B','name',true),[example]);
 assert.deepEqual(findRows(rows,prior,'','','total',false).map(r=>r[0]),[zeroBenchmark[0],example[0],missing[0]]);
 assert.deepEqual(findRows(rows,prior,'','','total',true,true).map(r=>r[0]),[example[0],zeroBenchmark[0]]);
});
test('CSV includes raw benchmark, quoted multi-county/source fields and same-ID prior delta; preserves uncertainty',()=>{
 const s={year:2025,sourceUrl:'https://comptroller.texas.gov/example',sourceSha256:'a'.repeat(64),sourceBytes:10,versionDates:['2026-01-28'],rows:[example,missing],summaryCount:2,detailCount:3};
 const p={...s,year:2024,rows:[[...example.slice(0,3),.4,...example.slice(4)]]};
 const csv=cityCsv(s,[example,missing],p);
 assert.ok(csv.includes('"source_sha256"'));assert.ok(csv.includes('"A; B"'));assert.ok(csv.includes('"0.5","0.4","0.6"'));assert.ok(csv.includes('"0.1","0.1"'));assert.ok(csv.includes('"Starred source record: not fully reported; Zero or missing adopted total; verify locally"'));
 assert.equal(csv.trim().split('\r\n').length,3);
 const formula=[...example];formula[1]='=1+2';assert.ok(cityCsv(s,[formula]).includes("\"'=1+2\""));
});

test('SSR keeps database-free city rows visible, but interactive controls wait for the route mount',()=>{
 const page=readFileSync('src/routes/texas-city-property-tax-rates.lazy.tsx','utf8');
 assert.match(page,/\[hydrated,setHydrated\]=useState\(false\)/);
 assert.match(page,/useEffect\(\(\)=>setHydrated\(true\),\[\]\)/);
 assert.match(page,/data-city-tax-hydrated=\{hydrated\?"true":"false"\}/);
 assert.match(page,/type="search"[^\n]*disabled=\{!hydrated\}/);
 assert.match(page,/Official records|official records/);
 assert.match(page,/role="status" aria-live="polite"/);
});
