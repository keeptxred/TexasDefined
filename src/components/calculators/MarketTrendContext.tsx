import { useEffect, useState } from 'react';
import { getFhfaCoverage,getFhfaTrend,formatAnnualChange,fhfaTrendSource,type MarketTrendKind } from '@/lib/financial/fhfa-market-trends';
import { hudRentCounties } from '@/lib/financial/hud-rent-benchmark';
import { HudRentBenchmark } from '@/components/calculators/HudRentBenchmark';

const control='w-full min-w-0 border border-border bg-background p-2 text-foreground';
export function MarketTrendContext(){
 const [county,setCounty]=useState(''),[kind,setKind]=useState<MarketTrendKind>('county'),[zip,setZip]=useState(''),[ready,setReady]=useState(false);
 useEffect(()=>setReady(true),[]);
 const trend=getFhfaTrend(kind,kind==='county'?county:zip.trim());
 const coverage=getFhfaCoverage(kind);
 const countyName=hudRentCounties.find(r=>r.geoid===county)?.county;
 return <div data-market-context-body data-hydrated={ready?'true':'false'}>
  <section className="mt-5 space-y-4" aria-labelledby="local-market-context-heading">
   <h2 id="local-market-context-heading" className="font-display text-2xl">Explore published local market context</h2>
   <p>Compare observed area history without treating it as an appraisal, current listing, contract rent, or investment forecast. These are separate federal datasets with different dates, coverage and definitions; neither fills in your property scenario.</p>
   <fieldset disabled={!ready} className="grid gap-4 sm:grid-cols-2">
    <legend className="sr-only">Local market context filters</legend>
    <label className="grid min-w-0 gap-1 font-semibold">Benchmark county<select className={control} value={county} onChange={e=>setCounty(e.target.value)}><option value="">Select county</option>{hudRentCounties.map(r=><option key={r.geoid} value={r.geoid}>{r.county}</option>)}</select></label>
    <label className="grid min-w-0 gap-1 font-semibold">FHFA history geography<select className={control} value={kind} onChange={e=>setKind(e.target.value as MarketTrendKind)}><option value="county">Selected county</option><option value="zip5">Look up 5-digit ZIP code</option></select></label>
    {kind==='zip5'&&<label className="grid min-w-0 gap-1 font-semibold">Five-digit ZIP code<input className={control} value={zip} onChange={e=>setZip(e.target.value)} inputMode="numeric" maxLength={5} autoComplete="off" aria-describedby="market-zip-caveat"/></label>}
   </fieldset>
   <fieldset disabled={!ready}><legend className="sr-only">HUD rent benchmark</legend><HudRentBenchmark countyFips={county}/></fieldset>
   <section aria-labelledby="market-fhfa-heading" className="border-t border-border pt-4">
    <h3 id="market-fhfa-heading" className="font-display text-xl">FHFA annual house-price change</h3>
    <p className="mt-2 text-sm">Published {coverage.release}, observations {coverage.years[0]}–{coverage.years.at(-1)}. {coverage.latestAnnualChange} of {coverage.possible} {kind==='county'?'Texas counties':'Texas-intersecting Census ZIP lookup codes'} have a published annual change for {coverage.years.at(-1)}; {coverage.latestIndex} have a published index. Missing observations remain unavailable.</p>
    <p id="market-zip-caveat" className="mt-2 text-sm">ZIP lookup selects codes matching a 2020 Census ZIP Code Tabulation Area (ZCTA) with Texas land overlap. ZCTA boundaries differ from USPS ZIP service areas. This is FHFA's ZIP series, not a city or county estimate; some matched codes also extend into another state.</p>
    <div className="mt-3" aria-live="polite" aria-atomic="true">
    {trend?<>{trend.crossState&&<p className="font-semibold">This 2020 ZCTA crosses the Texas state boundary; its ZIP history is not Texas-only.</p>}
     {!trend.hasObservedIndex&&!trend.hasAnnualChange&&<p>No observations published for this code in the displayed years.</p>}
     <table className="mt-3 w-full table-fixed text-sm"><caption className="pb-2 text-left">{kind==='county'?countyName:'ZIP '+trend.code}: nominal annual changes (not adjusted for inflation)</caption><thead><tr><th scope="col" className="text-left">Year</th><th scope="col" className="text-left">Annual change</th></tr></thead><tbody>{trend.observations.map(o=><tr className="border-t border-border" key={o.year}><th scope="row" className="py-2 text-left">{o.year}</th><td className="py-2">{formatAnnualChange(o.annualChange)}</td></tr>)}</tbody></table>
    </>:<p>{kind==='zip5'?'Enter a five-digit matching Texas-intersecting lookup code. Unmatched codes have no supplied lookup; no fallback price is shown.':'Select a county to view its published history.'}</p>}
    </div>
    <p className="mt-3 text-sm">FHFA's developmental All-Transactions series uses repeat mortgage transactions and appraisals of single-family homes with Enterprise-backed mortgages. Index levels have local base years, not comparable market dollar values. Annual changes are historical nominal percentages; late data and technical revisions may change them. No appreciation prediction or investment recommendation.</p>
    <p className="mt-2 text-sm"><a className="underline" href={fhfaTrendSource.datasets}>FHFA published datasets</a> · <a className="underline" href={fhfaTrendSource.method}>FHFA methodology and FAQ</a> · <a className="underline" href={fhfaTrendSource.zcta}>Census ZIP vs ZCTA definitions</a>.</p>
   </section>
  </section>
 </div>
}
