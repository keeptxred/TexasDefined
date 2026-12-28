import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isRentalStockSnapshot,rentalVacancy} from '../../src/lib/financial/texas-rental-stock.ts';

export const csvPath='public/data/texas-housing-market-2020-2024.csv';
export const metadataPath='public/data/texas-housing-market-2020-2024.metadata.json';
const canonical='https://texasdefined.com/texas-investor-market-finder';
const assetBase='https://texasdefined.com/data/';
const censusRoot='https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/';
const sourcePaths={geo:'documentation/Geos20245YR.txt',rent:'data/5YRData/acsdt5y2024-b25064.dat',value:'data/5YRData/acsdt5y2024-b25077.dat',tenure:'data/5YRData/acsdt5y2024-b25003.dat',vacancy:'data/5YRData/acsdt5y2024-b25004.dat'};
const jam=new Set(['-999999999','-888888888','-666666666','-555555555','-333333333','-222222222']);
const integer=v=>Number.isSafeInteger(v)&&v>=0;
const identity=/^(?:0400000US48|0500000US48\d{3}|1600000US48\d{5})$/;
const kinds=['state','county','incorporated','cdp'];
const keyFields=['geoid','geography_type','geography_name','acs_end_year'];
const observed=[
 ['B25064_E001','median monthly gross rent','2024 USD'],
 ['B25064_M001','median gross rent 90% margin of error','2024 USD'],
 ['B25077_E001','median owner-occupied home value','2024 USD'],
 ['B25077_M001','median owner-occupied home value 90% margin of error','2024 USD'],
 ['B25003_E003','renter-occupied housing units','housing units'],
 ['B25003_M003','renter-occupied housing units 90% margin of error','housing units'],
 ['B25004_E002','vacant for rent','housing units'],
 ['B25004_M002','vacant-for-rent units 90% margin of error','housing units'],
 ['B25004_E003','rented, not occupied','housing units'],
 ['B25004_M003','rented-but-unoccupied units 90% margin of error','housing units'],
];
const derivedFields=['derived_inventory_units','derived_inventory_moe90_units','derived_vacancy_rate_pct','derived_vacancy_moe90_percentage_points','derived_vacancy_method','derived_vacancy_status'];
export const headers=[...keyFields,...observed.flatMap(([field])=>[field,field+'_source_code']),...derivedFields];
const srcHash=bytes=>createHash('sha256').update(bytes).digest('hex');
const csvCell=v=>{
 if(v===null||v===undefined)return '';
 assert.ok(typeof v==='string'||Number.isFinite(v),'Unexpected CSV cell');
 return '"'+String(v).replaceAll('"','""')+'"';
};
const checkedName=v=>{
 assert.ok(typeof v==='string'&&v.length>0&&!/^[\s=+\-@]/u.test(v)&&!/[\u0000-\u001f\u007f]/u.test(v),'Unsafe geography spreadsheet text');
 return v;
};
const paired=(v,code)=>{
 if(v===null){assert.ok(jam.has(code),'Unexpected Census source code');return [null,code]}
 assert.ok(integer(v)&&code==='','Unexpected present Census estimate');return [v,''];
};
const stockPair=v=>{
 if(integer(v))return [v,''];
 if(v===null)return [null,''];
 assert.ok(jam.has(String(v)),'Unexpected retained rental-stock source code');
 return [null,String(v)];
};
const source=(v,k)=>{
 assert.ok(v&&v.url===censusRoot+sourcePaths[k]&&Number.isSafeInteger(v.bytes)&&v.bytes>0&&/^[a-f0-9]{64}$/.test(v.sha256),'Unexpected source '+k);
 return {url:v.url,bytes:v.bytes,sha256:v.sha256};
};
export function buildHousingResearchExport(market,stock){
 assert.equal(market.year,2024);assert.equal(market.release,'2020–2024 ACS 5-Year Estimates');
 assert.equal(market.sourcePage,'https://www.census.gov/programs-surveys/acs/data/summary-file.2024.html');
 assert.ok(Array.isArray(market.rows));
 assert.ok(isRentalStockSnapshot(stock,market.year,market.rows.map(r=>r[0])),'Rental stock source validation failed');
 const sources={geo:source(market.sources.geo,'geo'),rent:source(market.sources.rent,'rent'),value:source(market.sources.value,'value'),tenure:source(stock.sources.tenure,'tenure'),vacancy:source(stock.sources.vacancy,'vacancy')};
 const byId=new Map(stock.rows.map(r=>[r[0],r]));
 const counts={state:0,county:0,incorporated:0,cdp:0};
 const rateStatuses={available:0,'missing-estimate':0,'zero-denominator':0,'missing-moe':0,'unstable-denominator':0};
 const lines=[headers.join(',')];
 const seen=new Set();
 for(const r of [...market.rows].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)){
  assert.equal(r.length,11);assert.ok(identity.test(r[0])&&!seen.has(r[0]));seen.add(r[0]);
  assert.ok(kinds.includes(r[1]));counts[r[1]]++;
  const name=checkedName(r[2]);
  assert.ok((r[1]==='state'&&r[0]==='0400000US48'&&name==='Texas')||(r[1]==='county'&&r[0].startsWith('050')&&name.endsWith(' County, Texas'))||(r[1]==='incorporated'&&r[0].startsWith('160')&&/ (city|town|village)(?: \([^)]*\))?, Texas$/.test(name))||(r[1]==='cdp'&&r[0].startsWith('160')&&/ CDP(?: \([^)]*\))?, Texas$/.test(name)),'Mismatched geography identity/type');
  assert.ok((r[3]!==null||r[4]===null)&&(r[5]!==null||r[6]===null),'Present MOE with missing median');
  const medians=[3,4,5,6].flatMap(i=>paired(r[i],r[i+4]));
  const row=byId.get(r[0]);assert.ok(row);
  const rental=row.slice(1).flatMap(stockPair);
  const rate=rentalVacancy(row);
  const status=rate.kind==='available'?'available':rate.reason;rateStatuses[status]++;
  const fixed=n=>{assert.ok(Number.isFinite(n)&&n>=0);return n.toFixed(6)};
  const deriv=rate.kind==='available'?[rate.denominator,fixed(rate.denominatorMoe),fixed(rate.rate),fixed(rate.moe),rate.method,status]:[null,null,null,null,'',status];
  const line=[r[0],r[1],name,market.year,...medians,...rental,...deriv];assert.equal(line.length,headers.length);
  lines.push(line.map(csvCell).join(','));
 }
 assert.equal(seen.size,2118);assert.equal(counts.state,1);assert.equal(counts.county,254);
 assert.deepEqual(counts,market.counts);
 // Deterministic CRLF and no generated timestamp: a recheck of unchanged source is not a revision.
 const csv=lines.join('\r\n')+'\r\n';
 const metadata={
  schemaVersion:1,name:'Texas housing and rental-inventory research table, 2020–2024 ACS',
  canonical,compiledBy:'Texas Defined',sourceAgency:'U.S. Census Bureau, American Community Survey',
  surveyPeriod:{startYear:2020,endYear:2024},release:market.release,sourcePage:market.sourcePage,
  geographyCounts:counts,totalRows:seen.size,derivedRateStatusCounts:rateStatuses,
  csv:{url:assetBase+'texas-housing-market-2020-2024.csv',encoding:'UTF-8',mediaType:'text/csv',lineEndings:'CRLF',bytes:Buffer.byteLength(csv),sha256:srcHash(csv)},
  citation:'Texas Defined, Texas housing and rental-inventory research table, 2020–2024 ACS, derived from U.S. Census Bureau ACS five-year tables B25064, B25077, B25003 and B25004 and the same-vintage geography file. Derived rates and exclusions are Texas Defined calculations, not Census Bureau estimates.',
  sourceCitationPolicy:'https://www.census.gov/about/policies/citation.html',
  sourceAccessPolicy:'https://www.census.gov/topics/research/research-transparency-public-access/open-data.html',
  sources,
  columnDefinitions:[
    {name:'geoid',meaning:'Exact full Census geographic identifier. Use this as the join key.'},
    {name:'geography_type',meaning:'state, county, incorporated (city/town/village), or cdp (Census-designated place).'},
    {name:'geography_name',meaning:'Exact same-vintage Census geography name.'},
    {name:'acs_end_year',meaning:'2024; estimates cover calendar years 2020–2024.'},
    ...observed.flatMap(([field,meaning,unit])=>[{name:field,meaning,unit,missing:'Blank means unavailable, not zero.'},{name:field+'_source_code',meaning:'Original Census negative annotation code when present; otherwise blank. Never interpret the code as a numeric estimate.'}]),
    {name:'derived_inventory_units',meaning:'Renter-occupied + vacant-for-rent + rented-but-unoccupied estimates; shown only with a qualified rate.'},
    {name:'derived_inventory_moe90_units',meaning:'Approximate 90% margin of error, sum in quadrature, housing units.'},
    {name:'derived_vacancy_rate_pct',meaning:'Texas Defined derived percentage: vacant-for-rent / derived inventory × 100.'},
    {name:'derived_vacancy_moe90_percentage_points',meaning:'Approximate 90% margin of error in percentage points; subset-proportion formula or ratio fallback.'},
    {name:'derived_vacancy_method',meaning:'proportion or ratio-fallback; blank when rate withheld.'},
    {name:'derived_vacancy_status',meaning:'available, missing-estimate, zero-denominator, missing-moe, or unstable-denominator.'},
  ],
  method:{
    join:'Exact same-vintage full GEO_ID only. All Texas counties and all Census published incorporated/CDP places. No imputation, ZIP aggregation, property matching or ranking.',
    vacancy:'N = renter-occupied + vacant-for-rent + rented-but-unoccupied. D = sqrt(sum of squared three published count MOEs). p = vacant-for-rent / N. Rate = 100p; approximate 90% MOE = 100 sqrt(vacant-for-rent MOE^2 - p^2 D^2)/N, using plus instead of minus when the radicand is negative. All derived decimals are rounded to six places; calculation uses unrounded inputs.',
    exclusion:'Blank all derived numbers and method when a count estimate or count MOE is missing, denominator is zero, or N <= D (lower 90% bound includes zero). This is a conservative Texas Defined display policy, not Census suppression.',
    caveats:'Historical survey period, not live property listings, signed contracts, appraisal, investment yield, forecasts, or the Census Data Profile DP04 published vacancy estimate or exact MOE. Counts and medians have different populations; state, counties and places overlap and must not be summed. Do not infer significance from overlapping intervals or a reported zero count.',
    definitions:'https://www2.census.gov/programs-surveys/acs/tech_docs/subject_definitions/2024_ACSSubjectDefinitions.pdf',
    statisticalTesting:'https://www2.census.gov/programs-surveys/acs/tech_docs/statistical_testing/2025_Instructions_for_Stat_Testing_ACS.pdf',
    annotations:'https://www.census.gov/data/developers/data-sets/acs-1year/data-notes.html'
  }
 };
 assert.deepEqual(metadata.columnDefinitions.map(c=>c.name),headers);
 return {csv,metadata:JSON.stringify(metadata,null,2)+'\n'};
}
function main(){
 const args=process.argv.slice(2);
 assert.ok(args.length===1&&['--check','--write'].includes(args[0]),'Use --check or --write');
 const input=p=>JSON.parse(readFileSync(p,'utf8'));
 const built=buildHousingResearchExport(input('src/data/texas-investor-market.snapshot.json'),input('src/data/texas-rental-stock.snapshot.json'));
 for(const [path,content] of [[csvPath,built.csv],[metadataPath,built.metadata]]){
  if(args[0]==='--write'){mkdirSync(dirname(path),{recursive:true});writeFileSync(path,content);}
  else assert.equal(readFileSync(path,'utf8'),content,'Stale housing research export '+path);
 }
 console.log('Exact statewide housing export verified against both retained same-vintage snapshots.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main();
