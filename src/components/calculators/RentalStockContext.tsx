import {useMemo} from 'react';
import snapshotRaw from '@/data/texas-rental-stock.snapshot.json';
import {isRentalStockSnapshot,rentalVacancy,type RentalStockSnapshot,type RentalStockRow,type RentalVacancyResult} from '@/lib/financial/texas-rental-stock';
const snapshot=snapshotRaw as unknown as RentalStockSnapshot;
const whole=new Intl.NumberFormat('en-US');
const pct=new Intl.NumberFormat('en-US',{minimumFractionDigits:1,maximumFractionDigits:2});
const valid=(n:number|null)=>n!==null&&Number.isSafeInteger(n)&&n>=0;
function estimate(value:number|null,moe:number|null){return <>{valid(value)?whole.format(value!):'Unavailable'}{valid(moe)?<small className="block text-muted-foreground">±{whole.format(moe!)}</small>:<small className="block text-muted-foreground">MOE unavailable</small>}</>;}
const unavailable:Record<Extract<RentalVacancyResult,{kind:'unavailable'}>['reason'],string>={'missing-estimate':'One or more source counts are unavailable.','zero-denominator':'No estimated rental inventory; the percentage is undefined.','missing-moe':'One or more source margins of error are unavailable; the rate is not shown.','unstable-denominator':'The estimated inventory’s lower 90% confidence bound includes zero; the rate is not shown.'};
export function RentalStockContext({selected,marketYear,marketIds}:{selected:readonly {id:string,name:string}[],marketYear:number,marketIds:readonly string[]}){
 const ok=useMemo(()=>isRentalStockSnapshot(snapshot,marketYear,marketIds),[marketYear,marketIds]);
 const areas=selected.length?selected:[{id:'0400000US48',name:'Texas'}];
 return <section aria-labelledby="rental-stock-heading" className="mt-4 space-y-4" data-rental-stock-ready="true">
 <h3 id="rental-stock-heading" className="text-xl font-semibold">Rental housing inventory and vacancy context</h3>
 <p className="leading-7">{ok?snapshot.release:'Historical ACS source context'}. This is an estimated historical survey of housing units, not an inventory of available properties, a live market vacancy measure, or a forecast. It never fills any property scenario's vacancy input. Select up to three areas in the market table above to compare their separate rental inventories; without a selection, Texas is shown. Census places include both incorporated places and census-designated places. State, county and place boundaries can overlap; do not add these rows together or treat all places as incorporated municipalities.</p>
 {!ok?<p role="alert">Same-vintage rental stock data could not be verified. No estimates have been substituted.</p>:<div className="grid gap-4 md:grid-cols-2">{areas.map(area=>{
  const row=snapshot.rows.find(r=>r[0]===area.id);
  if(!row)return <article key={area.id} className="rounded border p-3"><h4 className="font-semibold">{area.name}</h4><p>Exact Census geography unavailable; no substitute is used.</p></article>;
  const result=rentalVacancy(row as RentalStockRow);
  return <article key={area.id} data-rental-stock-geoid={area.id} className="min-w-0 rounded border p-3"><h4 className="font-semibold break-words">{area.name}</h4><dl className="mt-3 grid gap-3">
   <div><dt>Renter-occupied units</dt><dd className="font-semibold">{estimate(row[1],row[2])}</dd></div>
   <div><dt>Vacant for rent</dt><dd className="font-semibold">{estimate(row[3],row[4])}</dd></div>
   <div><dt>Rented, not occupied</dt><dd className="font-semibold">{estimate(row[5],row[6])}</dd></div>
   <div><dt>Derived rental vacancy rate</dt><dd data-rental-vacancy-rate={result.kind==='available'?'available':result.reason} className="font-semibold break-words">{result.kind==='available'?<>{pct.format(result.rate)}% <small className="block text-muted-foreground">Approx. ±{pct.format(result.moe)} percentage points (90% MOE)</small><small className="block text-muted-foreground">Estimated rental inventory: {whole.format(result.denominator)} units</small></>:<span>{unavailable[result.reason]}</span>}</dd></div>
  </dl></article>;
 })}</div>}
 <p className="text-sm leading-6">The numerator is vacant-for-rent housing; the denominator also includes renter-occupied and rented-but-unoccupied housing. Published count margins are 90% MOEs. The derived denominator MOE approximates the sum in quadrature; the subset proportion approximation uses the Census ratio-formula fallback if the radicand is negative. This derived rate is not the Census Data Profile DP04 published estimate or its exact MOE; correlation can change the approximation. Our display omits the rate if any estimate or MOE is missing, the denominator is zero, or its lower 90% bound includes zero. A reported zero count is not proof there are no rentals. Do not use overlapping intervals to rank investment opportunities.</p>
 {ok&&<ul className="list-disc space-y-1 pl-5 text-sm"><li><a href={snapshot.sources.tenure.url} className="underline break-words">Census B25003 original tenure counts</a></li><li><a href={snapshot.sources.vacancy.url} className="underline break-words">Census B25004 original vacancy-status counts</a></li><li><a href="https://www2.census.gov/programs-surveys/acs/tech_docs/subject_definitions/2024_ACSSubjectDefinitions.pdf" className="underline break-words">ACS 2024 vacancy definitions</a></li><li><a href="https://www2.census.gov/programs-surveys/acs/tech_docs/statistical_testing/2025_Instructions_for_Stat_Testing_ACS.pdf" className="underline break-words">Census derived estimates and statistical-testing guidance</a></li></ul>}
 </section>;
}
