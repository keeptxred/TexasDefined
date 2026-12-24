import {useEffect,useMemo,useState} from 'react';
import snapshotRaw from '@/data/acs-county-home-value-bands.snapshot.json';
import {isCountyValueSnapshot,summarizeValueThreshold,hypotheticalGrossYield,type CountyValueSnapshot} from '@/lib/financial/county-home-value-screen';
const snapshot=snapshotRaw as unknown as CountyValueSnapshot;
const ok=isCountyValueSnapshot(snapshot);
const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const integer=(n:number|null)=>n===null?'Unavailable':n.toLocaleString('en-US');
const percent=(n:number|null)=>n===null?'Unavailable':n.toFixed(1)+'%';
const cash=(n:number|null)=>n===null?'Unavailable':money.format(n);
const slug=(name:string)=>name.replace(/ County$/,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const valueRange=(a:number|null,b:number|null,format:(n:number|null)=>string)=>a===null||b===null?'Unavailable':a===b?format(a):format(a)+'–'+format(b);
export function CountyHousingValueScreen(){
 const [hydrated,setHydrated]=useState(false);useEffect(()=>setHydrated(true),[]);
 const [threshold,setThreshold]=useState('250000'),[county,setCounty]=useState(''),[minShare,setMinShare]=useState('0'),[sort,setSort]=useState('share'),[page,setPage]=useState(1),[price,setPrice]=useState('250000'),[rent,setRent]=useState(''),[show,setShow]=useState(false);
 const thresholdValue=threshold.trim()?Number(threshold):NaN,share=Number(minShare.trim()),valid=Number.isSafeInteger(thresholdValue)&&thresholdValue>0&&thresholdValue<=1_000_000_000&&minShare.trim()!==''&&Number.isFinite(share)&&share>=0&&share<=100;
 const matches=useMemo(()=>{
 if(!valid||!ok)return [];
 return snapshot.rows.flatMap(row=>{
 if(county&&row[0]!==county)return [];
 const value=summarizeValueThreshold(row,thresholdValue);
 if(!value||value.lower.share===null||value.lower.share<share)return [];
 return [{row,value}];
 }).sort((a,b)=>{
  if(sort==='count')return (b.value.lower.count??0)-(a.value.lower.count??0)||a.row[1].localeCompare(b.row[1]);
  if(sort==='median')return (a.value.medianHomeValue??Infinity)-(b.value.medianHomeValue??Infinity)||a.row[1].localeCompare(b.row[1]);
  return (b.value.lower.share??0)-(a.value.lower.share??0)||a.row[1].localeCompare(b.row[1]);
 });
 },[thresholdValue,county,valid,share,sort]);
 const pages=Math.max(1,Math.ceil(matches.length/12)),current=Math.min(page,pages);
 const scenarioYield=price.trim()&&rent.trim()?hypotheticalGrossYield(Number(price),Number(rent)):null;
 return <section data-hydrated={hydrated?"true":"false"} aria-labelledby="county-housing-value-title" className="my-8 space-y-4 border border-border p-4 rounded-md">
 <h2 id="county-housing-value-title" className="text-2xl font-semibold">Screen Texas counties by reported home value</h2>
 <p className="leading-7">Explore all 254 Texas counties using {snapshot.release} public Census estimates. These are historical, respondent-reported values for owner-occupied housing units. This is not an appraisal roll, a list of homes for sale, recorded sales or a property-level rental estimate. It does not find or contact owners.</p>
 <button type="button" disabled={!hydrated} onClick={()=>setShow(v=>!v)} aria-expanded={show} aria-controls="county-housing-value-controls" className="rounded border px-3 py-2 font-semibold">{show?'Hide county value screener':'Open free county value screener'}</button>
 {show&&<div id="county-housing-value-controls" className="space-y-4">
 {!ok?<p role="alert">The source data are unavailable; no estimates have been substituted.</p>:<>
 <fieldset className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><legend className="sr-only">County value screening criteria</legend>
 <label>Reported value strictly below ($)<input aria-describedby="county-band-note" className="block w-full min-w-0 rounded border bg-background px-3 py-2" type="number" min="1" step="1" value={threshold} onChange={e=>{setThreshold(e.target.value);setPage(1)}}/></label>
 <label htmlFor="county-value-county">County<select id="county-value-county" aria-label="County" className="block w-full min-w-0 rounded border bg-background px-3 py-2" value={county} onChange={e=>{setCounty(e.target.value);setPage(1)}}><option value="">All 254 counties</option>{[...snapshot.rows].sort((a,b)=>a[1].localeCompare(b[1])).map(r=><option value={r[0]} key={r[0]}>{r[1]}</option>)}</select></label>
 <label>Minimum share below threshold (%)<input type="number" className="block w-full min-w-0 rounded border bg-background px-3 py-2" min="0" max="100" step="any" value={minShare} onChange={e=>{setMinShare(e.target.value);setPage(1)}}/></label>
 <label>Order by<select className="block w-full min-w-0 rounded border bg-background px-3 py-2" value={sort} onChange={e=>{setSort(e.target.value);setPage(1)}}><option value="share">Estimated threshold share (highest)</option><option value="count">Estimated count below (highest)</option><option value="median">Median reported home value (lowest)</option></select></label></fieldset>
 <p id="county-band-note" className="text-sm leading-6">At published endpoints, add complete value bands. For an in-between value, show the lower and upper complete-band estimates rather than inventing an estimate inside the band; filtering and ordering use the lower estimate. Estimates are not exact counts. A sum’s approximate 90% margin of error is calculated from the published component margins using the root-sum-of-squares formula; sampling uncertainty may overlap between counties.</p>
 {!valid?<p role="alert">Enter a positive whole-dollar value and a percent between 0 and 100.</p>:<section aria-live="polite" aria-label="County housing value results"><p data-testid="county-value-matches">{matches.length} matching counties of 254; {money.format(thresholdValue)} threshold</p>
 {matches.length===0&&<p>No county matches this filter.</p>}
 <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{matches.slice((current-1)*12,current*12).map(({row,value})=><article className="min-w-0 rounded border border-border p-3" key={row[0]}><h3 className="font-semibold break-words">{row[1]}</h3><dl className="mt-2 space-y-2"><div><dt className="text-sm">Estimated units below threshold</dt><dd className="font-semibold break-words" data-testid={'county-value-count-'+row[0]}>{valueRange(value.lower.count,value.upper.count,integer)}{value.exact&&value.lower.moe!==null?' ± '+integer(value.lower.moe):''}</dd></div><div><dt className="text-sm">Estimated share of owner-occupied units</dt><dd className="font-semibold">{valueRange(value.lower.share,value.upper.share,percent)}</dd></div><div><dt className="text-sm">Total owner-occupied units</dt><dd>{integer(value.total)}{value.totalMoe===null?'':' ± '+integer(value.totalMoe)}</dd></div><div><dt className="text-sm">Median reported owner-occupied value</dt><dd>{cash(value.medianHomeValue)}</dd></div><div><dt className="text-sm">Median gross rent, renter-occupied units paying cash rent</dt><dd>{cash(value.medianGrossRent)}</dd></div></dl>{!value.exact&&<p className="mt-2 text-xs">Value is between published bands; this range is not an uncertainty interval.</p>}<a className="mt-3 inline-block text-primary underline" href={'/county/'+slug(row[1])}>County guide and official property lookup links</a></article>)}</div>
 <div className="mt-3 flex flex-wrap gap-3 items-center"><button type="button" className="rounded border px-3 py-2 disabled:opacity-50" disabled={current===1} onClick={()=>setPage(current-1)}>Previous 12</button><span>Page {current} of {pages}</span><button type="button" className="rounded border px-3 py-2 disabled:opacity-50" disabled={current===pages} onClick={()=>setPage(current+1)}>Next 12</button></div></section>}
 <fieldset className="grid gap-3 sm:grid-cols-2"><legend className="font-semibold">Your hypothetical property inputs</legend><p className="sm:col-span-2 text-sm">Enter an imagined purchase price and rent quote. County medians are not copied into the scenario. Gross yield excludes vacancy, tax, insurance, repairs, HOA and finance.</p><label>Hypothetical price ($)<input className="block w-full rounded border px-3 py-2 bg-background" type="number" min="0" value={price} onChange={e=>setPrice(e.target.value)}/></label><label>Hypothetical monthly rent ($)<input className="block w-full rounded border px-3 py-2 bg-background" type="number" min="0" value={rent} onChange={e=>setRent(e.target.value)}/></label><p className="sm:col-span-2" aria-live="polite">Hypothetical annual gross yield: <strong data-testid="county-hypothetical-yield">{scenarioYield===null?'Enter a price and rent':scenarioYield.toFixed(2)+'%'}</strong></p></fieldset></>}
 <p className="text-sm leading-6">Sources: <a className="underline" href={snapshot.source}>Census B25075 raw table</a>, <a className="underline" href="https://api.census.gov/data/2024/acs/acs5/groups/B25075.html">value band definitions</a>, <a className="underline" href="/texas-data/county-housing-costs">same-vintage county rent/value estimates</a> (gross rent includes applicable utilities), <a className="underline" href="https://www.texas.gov/PropertyTaxes">official county property tax databases</a>. For a specific parcel, search the appraisal district yourself; we do not collect its address or owner information.</p></div>}
 </section>;
}
