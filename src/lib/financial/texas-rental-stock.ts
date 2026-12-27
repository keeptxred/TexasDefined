/** Official ACS B25003/B25004 small-area rental inventory context, never a live availability estimate. */
export type RentalStockRow = readonly [geoid:string, renter:number|null, renterMoe:number|null, forRent:number|null, forRentMoe:number|null, rentedUnoccupied:number|null, rentedUnoccupiedMoe:number|null];
export const rentalStockFields=['GEO_ID','B25003_E003','B25003_M003','B25004_E002','B25004_M002','B25004_E003','B25004_M003'] as const;
export type RentalStockSource={url:string,bytes:number,sha256:string};
export type RentalStockSnapshot={year:number,release:string,sources:{tenure:RentalStockSource,vacancy:RentalStockSource},fields:readonly string[],rows:readonly RentalStockRow[]};
const id=/^(?:0400000US48|0500000US48\d{3}|1600000US48\d{5})$/;
const jam=new Set([-999999999,-888888888,-666666666,-555555555,-333333333,-222222222]);
const validRaw=(v:unknown):v is number|null=>v===null||typeof v==='number'&&Number.isSafeInteger(v)&&(v>=0||jam.has(v));
const source=(v:unknown,year:number,table:string):v is RentalStockSource=>{
 if(!v||typeof v!=='object')return false;
 const x=v as RentalStockSource;
 return x.url==='https://www2.census.gov/programs-surveys/acs/summary_file/'+year+'/table-based-SF/data/5YRData/acsdt5y'+year+'-'+table+'.dat'&&Number.isSafeInteger(x.bytes)&&x.bytes>0&&/^[a-f0-9]{64}$/.test(x.sha256);
};
export function isRentalStockSnapshot(v:unknown,marketYear:number,marketIds:readonly string[]):v is RentalStockSnapshot{
 if(!v||typeof v!=='object')return false;
 const s=v as RentalStockSnapshot;
 if(s.year!==marketYear||s.year!==2024||s.release!=='2020–2024 ACS 5-Year Estimates'||!Array.isArray(s.fields)||s.fields.join('|')!==rentalStockFields.join('|')||!source(s.sources?.tenure,s.year,'b25003')||!source(s.sources?.vacancy,s.year,'b25004')||!Array.isArray(s.rows))return false;
 const expected=new Set(marketIds),seen=new Set<string>();
 if(expected.size!==marketIds.length||expected.size!==2118||s.rows.length!==expected.size)return false;
 for(const row of s.rows){if(!Array.isArray(row)||row.length!==7||typeof row[0]!=='string'||!id.test(row[0])||seen.has(row[0])||!expected.has(row[0])||!row.slice(1).every(validRaw))return false;seen.add(row[0]);}
 return seen.size===expected.size&&seen.has('0400000US48')&&[...seen].filter(x=>x.startsWith('050')).length===254;
}
const count=(n:number|null)=>n!==null&&Number.isSafeInteger(n)&&n>=0?n:null;
export type RentalVacancyResult={kind:'available',denominator:number,denominatorMoe:number,rate:number,moe:number,method:'proportion'|'ratio-fallback'}|{kind:'unavailable',reason:'missing-estimate'|'zero-denominator'|'missing-moe'|'unstable-denominator'};
/** Census ACS approximations: sum MOEs in quadrature; subset proportion formula, ratio fallback if negative. */
export function rentalVacancy(row:RentalStockRow):RentalVacancyResult{
 const o=count(row[1]),v=count(row[3]),n=count(row[5]);
 if(o===null||v===null||n===null)return {kind:'unavailable',reason:'missing-estimate'};
 const den=o+v+n;
 if(!den)return {kind:'unavailable',reason:'zero-denominator'};
 const om=count(row[2]),vm=count(row[4]),nm=count(row[6]);
 if(om===null||vm===null||nm===null)return {kind:'unavailable',reason:'missing-moe'};
 const dm=Math.hypot(om,vm,nm);
 // A conservative local display policy, not a Census suppression: no rate if estimated inventory's lower 90% bound includes zero.
 if(den<=dm)return {kind:'unavailable',reason:'unstable-denominator'};
 const p=v/den,rad=vm*vm-p*p*dm*dm;
 return {kind:'available',denominator:den,denominatorMoe:dm,rate:p*100,moe:Math.sqrt(rad>=0?rad:vm*vm+p*p*dm*dm)/den*100,method:rad>=0?'proportion':'ratio-fallback'};
}
