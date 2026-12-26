import { useEffect, useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Container } from '@/components/layout/Container';
import { CITY_AUTHORITY_SLUGS } from '@/data/city-authority-index';
import { TEXAS_COUNTIES } from '@/data/texas-places';
import roster from '@/data/statewide-municipalities.bas27.json';
import { statewideMunicipalitySupportingData } from '@/data/statewide-municipality-supporting-data';
import { buildMunicipalities, compareLimit, filterMunicipalities, municipalityCsv, toggleMunicipality, type Municipality, type MunicipalityRow, type MunicipalityFilter } from '@/data/statewide-municipality-model';

import {readNeutralAggregates} from '@/lib/acs-neutral-aggregates';
const integer=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
const countMetric=(value:number|null,margin:number|null)=>value==null?'Not available':integer.format(value)+(margin==null?' (margin unavailable)':' ± '+integer.format(margin));
function NeutralFacts({r}:{r:Municipality}){
  const a=r.neutral?readNeutralAggregates(r.neutral):null;
  return <dl className="mt-3 space-y-1 text-sm" data-neutral-acs>
    <dt>Historical population estimate</dt><dd className="font-semibold">{a?countMetric(a.population.estimate,a.population.margin):'Not available'}</dd>
    <dt>Median household income (2024 dollars)</dt><dd className="font-semibold">{metric(a?.householdIncome.estimate,a?.householdIncome.margin)}</dd>
    <dt>Occupied housing units</dt><dd className="font-semibold">{a?countMetric(a.occupied.estimate,a.occupied.margin):'Not available'}</dd>
    <dt>Owner occupied units</dt><dd className="font-semibold">{a?countMetric(a.owner.estimate,a.owner.margin):'Not available'}</dd>
    <dt>Renter occupied units</dt><dd className="font-semibold">{a?countMetric(a.renter.estimate,a.renter.margin):'Not available'}</dd>
    <dt>Mean one-way commute (non-home workers age 16+)</dt><dd className="font-semibold">{a?.meanOneWayMinutes==null?'Not available':a.meanOneWayMinutes.toFixed(1)+' minutes (derived, no MOE calculated)'}</dd>
  </dl>;
}
const currency=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const measure=(value:number|null|undefined)=>value==null?'Not available':currency.format(value);
const metric=(estimate:number|null|undefined,moe:number|null|undefined)=>estimate==null?'Not available':measure(estimate)+(moe==null?' (margin unavailable)':' ± '+measure(moe));
const status=(r:Municipality)=>r.status==='A'?'Active legal municipality':'Inactive legal municipality';
const pageSize=24;
const labelClass='block min-w-0 text-sm font-semibold';
const fieldClass='mt-1 min-w-0 w-full border border-border bg-background p-2 text-sm';
const linkClass='font-semibold text-primary underline underline-offset-4';
const actionClass='border border-primary px-3 py-2 text-sm font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-50';

export function StatewideMunicipalityExplorer(){
  const [hydrated,setHydrated]=useState(false);
  useEffect(()=>setHydrated(true),[]);
  const supporting=statewideMunicipalitySupportingData;
  const records=useMemo(()=>buildMunicipalities(roster.rows as unknown as MunicipalityRow[],TEXAS_COUNTIES,supporting,CITY_AUTHORITY_SLUGS),[supporting]);
  const validIds=useMemo(()=>new Set(records.map(r=>r.geoid)),[records]);
  const [search,setSearch]=useState('');
  const [statusFilter,setStatus]=useState<MunicipalityFilter['status']>('all');
  const [county,setCounty]=useState('');
  const [sort,setSort]=useState<MunicipalityFilter['sort']>('name');
  const [page,setPage]=useState(0);
  const [maxRent,setMaxRent]=useState('');
  const [maxValue,setMaxValue]=useState('');
  const [maxCommute,setMaxCommute]=useState('');
  const max=(s:string)=>s===''?undefined:Number(s);
  const [selected,setSelected]=useState<string[]>([]);
  const hasHousing=!!supporting.housing;
  const hasNeutral=!!supporting.neutral;
  const hasCounty=!!supporting.countyParts;
  const results=useMemo(()=>filterMunicipalities(records,{search,status:statusFilter,county,sort,maxRent:max(maxRent),maxValue:max(maxValue),maxCommute:max(maxCommute)}),[records,search,statusFilter,county,sort,maxRent,maxValue,maxCommute]);
  const compare=selected.map(id=>records.find(r=>r.geoid===id)).filter((r):r is Municipality=>!!r);
  const pages=Math.max(1,Math.ceil(results.length/pageSize));
  const shownPage=Math.min(page,pages-1);
  const visible=results.slice(shownPage*pageSize,(shownPage+1)*pageSize);
  const active=records.filter(r=>r.status==='A').length;
  const matchedHousing=records.filter(r=>!!r.housing).length;
  const matchedNeutral=records.filter(r=>!!r.neutral).length;
  const matchedCounty=records.filter(r=>r.counties.length>0).length;
  const renderCaveats=(r:Municipality)=>r.countyCaveats.map((c,i)=><p key={i} className="mt-2 text-xs leading-5 text-muted-foreground">{c.text} {c.source?<a href={c.source} className={linkClass}>Official local source</a>:null}</p>);
  function download(rows:readonly Municipality[]){
    const csv=municipalityCsv(rows,roster.sourceBoundaryDate,supporting.housing?.release,supporting.countyParts?.sourceVintage,supporting.neutral?.vintage);
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='texas-municipalities.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <Container className="py-10 sm:py-12">
    <section aria-labelledby="statewide-municipality-heading" data-statewide-municipality-explorer data-hydrated={hydrated?'true':'false'}>
      <p className="eyebrow text-primary">Statewide municipal data</p>
      <h2 id="statewide-municipality-heading" className="mt-2 font-display text-3xl leading-tight sm:text-4xl">Search every Texas incorporated municipality</h2>
      <p className="mt-4 max-w-4xl leading-7">Search by legal place name or seven-digit Census GEOID, then compare up to four places. This is a statewide factual directory, not a ranking of cities or neighborhoods. It covers incorporated cities, towns and villages, not every postal community, neighborhood or census-designated place.</p>
      <div className="mt-5 grid gap-2 border-y border-border py-4 sm:grid-cols-3" role="group" aria-label="Municipality roster counts">
        <p><strong className="block text-2xl">{records.length.toLocaleString('en-US')}</strong> Legal place records</p>
        <p><strong className="block text-2xl">{active.toLocaleString('en-US')}</strong> Active functional status</p>
        <p><strong className="block text-2xl">{records.length-active}</strong> Inactive functional status</p>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">Census Boundary and Annexation Survey boundary vintage: {roster.sourceBoundaryDate}. An inactive legal place does not necessarily mean dissolved. Same-named places have distinct GEOIDs. Centroids are mapping reference points, not parcel boundaries.</p>
      {hasHousing?<p className="mt-2 text-sm leading-6 text-muted-foreground">{matchedHousing.toLocaleString('en-US')} legal places have a same-GEOID incorporated-place ACS record ({supporting.housing?.release}); estimates may be suppressed and some margins of error cannot be calculated. ACS five-year historical geography and the current BAS legal roster are different vintages: matching an ID does not establish unchanged boundaries. Gross monthly rent includes utilities and refers to cash-rent renter-occupied units; owner value is an owner-estimated value for occupied owner units. Values are historical 2024 dollars, not listings, current property valuations, investment yield, or household quotes. Displayed margins are 90% confidence estimates.</p>:<p className="mt-2 text-sm text-muted-foreground">The historical housing-data integration is not available in this release. No estimates are inferred or substituted.</p>}
      {hasNeutral?<p className="mt-2 text-sm leading-6 text-muted-foreground">{matchedNeutral.toLocaleString('en-US')} same-GEOID incorporated places have historical ACS population, income, housing tenure and commute records. Income is household median in 2024 inflation-adjusted dollars, not individual salary. Tenure counts occupied units only. Population is an ACS estimate, not a decennial count. Mean one-way minutes are aggregate reported minutes divided by workers age 16+ who did not work from home; a missing or invalid denominator yields no value. This is not a route-time estimate and no margin of error has been calculated for the derived mean. No demographic sorting or targeting is offered.</p>:null}
      {hasCounty?<p className="mt-2 text-sm leading-6 text-muted-foreground">{matchedCounty.toLocaleString('en-US')} records have same-ID Census county geometry ({supporting.countyParts?.sourceVintage}). {supporting.countyParts?.limitation} For a current address, use <Link className={linkClass} to="/find-my-county">Find My County</Link>.</p>:<p className="mt-2 text-sm text-muted-foreground">County-part evidence is not available in this release; city names and mailing addresses do not establish county jurisdiction. <Link className={linkClass} to="/find-my-county">Verify an exact address.</Link></p>}
      {!hydrated?<p className="mt-2 text-sm text-muted-foreground" aria-live="polite">Interactive filters and CSV downloads become available when the directory loads. The initial records and source links are available below.</p>:null}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className={labelClass}>Place name or GEOID<input disabled={!hydrated} id="municipality-query" className={fieldClass} value={search} maxLength={100} onChange={e=>{setSearch(e.target.value);setPage(0)}} placeholder={hasCounty?'Name, county, or GEOID':'Name or GEOID'} /></label>
        <label className={labelClass}>Legal status<select disabled={!hydrated} className={fieldClass} value={statusFilter} onChange={e=>{setStatus(e.target.value as MunicipalityFilter['status']);setPage(0)}}><option value="all">All legal places</option><option value="A">Active</option><option value="I">Inactive</option></select></label>
        <label className={labelClass}>County component<select className={fieldClass} value={county} disabled={!hydrated||!hasCounty} onChange={e=>{setCounty(e.target.value);setPage(0)}}><option value="">All / no county filter</option>{TEXAS_COUNTIES.map(c=><option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
        <label className={labelClass}>Sort<select disabled={!hydrated} className={fieldClass} value={sort} onChange={e=>{setSort(e.target.value as MunicipalityFilter['sort']);setPage(0)}}><option value="name">Place name, then GEOID</option>{hasHousing?<><option value="rent">Historical gross rent, low to high</option><option value="value">Historical owner value, low to high</option></>:null}</select></label>
      </div>
      <fieldset className="mt-5 border border-border p-4" data-municipality-priorities>
        <legend className="px-1 font-semibold">Narrow by your planning priorities</legend>
        <p className="text-sm leading-6">Choose any upper limits to shortlist places using historical ACS estimates, not actual asking prices or travel times. All selected limits must match; places with missing estimates for a selected limit are excluded. Estimates (not their uncertainty bounds) are compared before rounding. No preference scores or neighborhood recommendations.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className={labelClass}>Maximum historical monthly gross rent<select className={fieldClass} disabled={!hydrated||!hasHousing} value={maxRent} onChange={e=>{setMaxRent(e.target.value);setPage(0)}}><option value="">Any / unknown included</option>{[750,1000,1250,1500,1750,2000,2500,3000].map(n=><option key={n} value={n}>{currency.format(n)}</option>)}</select></label>
          <label className={labelClass}>Maximum historical owner home value<select className={fieldClass} disabled={!hydrated||!hasHousing} value={maxValue} onChange={e=>{setMaxValue(e.target.value);setPage(0)}}><option value="">Any / unknown included</option>{[100000,150000,200000,250000,300000,400000,500000,750000,1000000].map(n=><option key={n} value={n}>{currency.format(n)}</option>)}</select></label>
          <label className={labelClass}>Maximum historical mean one-way commute<select className={fieldClass} disabled={!hydrated||!hasNeutral} value={maxCommute} onChange={e=>{setMaxCommute(e.target.value);setPage(0)}}><option value="">Any / unknown included</option>{[10,15,20,25,30,40,50,60].map(n=><option key={n} value={n}>{n} minutes</option>)}</select></label>
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">The commute measure is the reported historical mean for non-home workers age 16+, not a drive from a specific home to work; verify your actual route and travel time. Housing estimates have sampling uncertainty; consult the displayed margins and check actual addresses for taxes and school district boundaries.</p>
        <button type="button" className={'mt-3 '+actionClass} disabled={!hydrated||!(maxRent||maxValue||maxCommute)} onClick={()=>{setMaxRent('');setMaxValue('');setMaxCommute('');setPage(0)}}>Clear planning limits</button>
      </fieldset>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p role="status" aria-live="polite">{results.length.toLocaleString('en-US')} matching legal places · displaying {visible.length?shownPage*pageSize+1:0}–{shownPage*pageSize+visible.length}.</p>
        <button type="button" className={actionClass} disabled={!hydrated||!results.length} onClick={()=>download(results)}>Download filtered CSV ({results.length})</button>
      </div>
      <div className="mt-4 border border-border p-4" role="group" aria-labelledby="compare-municipalities-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="compare-municipalities-heading" className="font-display text-2xl">Selected places ({compare.length}/{compareLimit})</h3>
          <button type="button" className={actionClass} disabled={!hydrated||!compare.length} onClick={()=>setSelected([])}>Clear selections</button>
        </div>
        {compare.length?<><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{compare.map(r=><article key={r.geoid} className="min-w-0 border border-border p-3">
          <h4 className="font-semibold">{r.legalName}</h4><p className="text-sm">GEOID {r.geoid} · {status(r)}</p>
          <p className="mt-2 text-sm">Dated county geometry: {r.counties.length?r.counties.map(c=>c.name).join(', '):'Not available'}</p>
          {renderCaveats(r)}{hasHousing?<dl className="mt-2 text-sm"><dt>Historical ACS gross rent</dt><dd className="font-semibold">{metric(r.housing?.[3],r.housing?.[4])}</dd><dt className="mt-2">Historical ACS owner value</dt><dd className="font-semibold">{metric(r.housing?.[5],r.housing?.[6])}</dd></dl>:null}
          {hasNeutral?<NeutralFacts r={r}/>:null}
          {r.housing&&r.housing[2]!==r.legalName?<p className="mt-2 text-xs text-muted-foreground">ACS geography label: {r.housing[2]}</p>:null}
          <button type="button" disabled={!hydrated} aria-label={'Remove '+r.legalName+' '+r.geoid} className="mt-3 text-sm font-semibold underline" onClick={()=>setSelected(s=>toggleMunicipality(s,r.geoid,validIds))}>Remove</button>
        </article>)}</div><button type="button" className={'mt-4 '+actionClass} disabled={!hydrated} onClick={()=>download(compare)}>Download selected CSV</button></>:<p className="mt-2 text-sm text-muted-foreground">Choose places from the results to compare them side by side. Selections stay selected across filters.</p>}
      </div>
      {visible.length?<ul aria-label="Municipality results" className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{visible.map(r=>{
        const isSelected=selected.includes(r.geoid);
        return <li key={r.geoid} className="min-w-0 border border-border p-4" data-municipality-geoid={r.geoid}>
          <h3 className="font-display text-xl font-semibold">{r.legalName}</h3>
          <p className="mt-1 text-sm text-muted-foreground">Census GEOID {r.geoid} · {status(r)}</p>
          {hasCounty?<p className="mt-2 text-sm">Dated county geometry: {r.counties.length?r.counties.map((c,i)=><span key={c.code}>{i?', ':''}<Link className={linkClass} to="/$kind/$slug" params={{kind:'county',slug:c.slug}}>{c.name}</Link></span>):'Not available'}</p>:null}
          {renderCaveats(r)}{hasHousing?<dl className="mt-2 text-sm"><dt>Historical gross monthly rent</dt><dd className="font-semibold">{metric(r.housing?.[3],r.housing?.[4])}</dd><dt className="mt-2">Historical owner-occupied home value</dt><dd className="font-semibold">{metric(r.housing?.[5],r.housing?.[6])}</dd></dl>:null}
          {hasNeutral?<p className="mt-2 text-sm">Historical mean one-way commute: {r.neutral&&readNeutralAggregates(r.neutral).meanOneWayMinutes!=null?readNeutralAggregates(r.neutral).meanOneWayMinutes?.toFixed(1)+' minutes':'Not available'}</p>:null}
          {hasNeutral?<details className="mt-3"><summary className="cursor-pointer text-sm font-semibold">More historical ACS facts</summary><NeutralFacts r={r}/></details>:null}
          {r.guideSlug?<p className="mt-3 text-sm"><Link className={linkClass} to="/$kind/$slug" params={{kind:'city',slug:r.guideSlug}}>Open existing city guide</Link></p>:null}
          <button type="button" className={'mt-4 '+actionClass} aria-label={(isSelected?'Remove ':'Compare ')+r.legalName+' '+r.geoid} aria-pressed={isSelected} disabled={!hydrated||(!isSelected&&selected.length>=compareLimit)} onClick={()=>setSelected(s=>toggleMunicipality(s,r.geoid,validIds))}>{isSelected?'Remove from comparison':'Compare place'}</button>
        </li>})}</ul>:<p className="mt-6 border-y border-border py-5">No legal municipality matched. Clear a filter or try the exact Census GEOID.</p>}
      <div role="group" aria-label="Municipality result pagination" className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className={actionClass} disabled={!hydrated||shownPage===0} onClick={()=>setPage(shownPage-1)}>Previous</button>
        <span>Page {shownPage+1} of {pages}</span>
        <button type="button" className={actionClass} disabled={!hydrated||shownPage>=pages-1} onClick={()=>setPage(shownPage+1)}>Next</button>
      </div>
      <section aria-labelledby="municipality-address-research" className="mt-8 border-t border-border pt-5">
        <h3 id="municipality-address-research" className="font-display text-2xl">Make the comparison useful at a specific address</h3>
        <p className="mt-2 leading-7">A citywide median cannot settle whether a particular home is affordable or its actual county, school, utility, flood exposure, insurance, or tax unit. No neighborhood demographic ranking, listing-price estimate, school recommendation, or universal commute time is made here. Use the same budget assumptions and test the actual origin and destination when comparing communities.</p>
        <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <li><Link className={linkClass} to="/find-my-property-tax">Find property tax by address</Link> · identify the taxing units, never apply a city rate from a name match.</li>
          <li><Link className={linkClass} to="/texas-city-property-tax-rates">Compare official city property tax rates</Link> · historical taxing-unit records, not a parcel tax bill or a city-name match.</li>
          <li><Link className={linkClass} to="/texas-investor-market-finder">Explore statewide rental market indicators</Link> · separate county and Census place comparisons and individual property scenarios, not listing data.</li>
          <li><Link className={linkClass} to="/find-my-school-district">Find my school district</Link> · confirm assigned campus with the district.</li>
          <li><Link className={linkClass} to="/find-my-utilities">Find my utilities</Link> · verify service territory.</li>
          <li><Link className={linkClass} to="/texas-homeownership-cost-calculator">Estimate homeownership costs</Link> · enter your actual assumptions.</li>
          <li><Link className={linkClass} to="/texas-cost-of-living-calculator">Compare household costs</Link> · use the same budget.</li>
          <li><Link className={linkClass} to="/compare-texas-cities">Compare relocation context</Link> · use available city-specific research.</li>
          <li><Link className={linkClass} to="/texas-data/city-county-relationships">Curated city–county reference</Link> · historically researched directory links.</li>
          <li><Link className={linkClass} to="/moving-to-texas">Moving to Texas</Link> · address research and decision tools.</li>
        </ul>
      </section>
      <aside className="mt-6 border-t border-border pt-4 text-sm leading-6 text-muted-foreground">
        <h3 className="font-semibold text-foreground">Official source and methodology</h3>
        <a className={linkClass} href={roster.source}>Census Current/BAS27 Texas incorporated places</a> · source boundary date {roster.sourceBoundaryDate}. <a className={linkClass} href="https://www.census.gov/programs-surveys/bas.html">Boundary and Annexation Survey methodology</a>. {hasHousing?<><a className={linkClass} href="https://www.census.gov/programs-surveys/acs/data/summary-file.2024.html">Census 2024 ACS summary file</a>. </>:null}{hasCounty?<a className={linkClass} href={supporting.countyParts?.source}>Official incorporated-place boundary source</a>:null}{supporting.countyParts?.countySource?<> · <a className={linkClass} href={supporting.countyParts.countySource}>Official county boundary source</a></>:null} {hasNeutral?<><a className={linkClass} href="https://www2.census.gov/programs-surveys/acs/tech_docs/subject_definitions/2024_ACSSubjectDefinitions.pdf">ACS 2024 subject definitions</a> · <a className={linkClass} href="https://data.census.gov/table/ACSDT5Y2024.B01003">Population</a> · <a className={linkClass} href="https://data.census.gov/table/ACSDT5Y2024.B19013">Household income</a> · <a className={linkClass} href="https://data.census.gov/table/ACSDT5Y2024.B25003">Housing tenure</a> · <a className={linkClass} href="https://data.census.gov/table/ACSDT5Y2024.B08303">Commute workers</a> · <a className={linkClass} href="https://data.census.gov/table/ACSDT5Y2024.B08013">Aggregate commute minutes</a>. </>:null}CSV includes raw ACS missing codes; negative sentinel display values are intentionally absent from numeric columns. This independent research tool does not establish current parcel-level legal boundaries or offer financial advice.
      </aside>
    </section>
  </Container>;
}
