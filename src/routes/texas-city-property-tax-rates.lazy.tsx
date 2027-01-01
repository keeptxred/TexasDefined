import { useEffect, useMemo, useState } from 'react';
import { createLazyFileRoute, Link } from '@tanstack/react-router';
import { Container } from '@/components/layout/Container';
import { TEXAS_COUNTY_SLUGS } from '@/data/texas-county-slugs';
import { cityCsv, citySourceAvailability, citySourceLink, delta, estimate, findRows, flagLabel, fmtDelta, fmtRate, nnrDelta, rateSource, safeRate, slugCounty, truthSource, type CityRow, type CityYear, type SortKey } from '@/lib/financial/city-tax-rates';
import yearManifest from '@/data/property/city-rates/index.json';

const data=import.meta.glob('/src/data/property/city-rates/[0-9][0-9][0-9][0-9].json',{eager:true,import:'default'}) as unknown as Record<string,CityYear>;
const snapshots=yearManifest.years.map(year=>data['/src/data/property/city-rates/'+year+'.json']);
const mostRecent=snapshots.at(-1)!;
const perPage=25;
const money=(n:number|null)=>n==null?'Unavailable':n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
const signedMoney=(n:number|null)=>n==null?'—':(n>0?'+':'')+money(n);
const columns:[SortKey,string][]=[['name','City / taxing unit'],['county','County or counties'],['total','Adopted'],['prior','Prior adopted'],['change','Year change'],['nnr','No-new-revenue'],['nnrDiff','Above / below NNR'],['voter','Voter-approval'],['mo','M&O'],['debt','I&S']];
export const Route=createLazyFileRoute('/texas-city-property-tax-rates')({component:Page});
function CountyLinks({names}:{names:string[]}) {
  return <>{names.map((name,i)=>{const slug=slugCounty(name);return <span key={name}>{i>0?', ':''}{TEXAS_COUNTY_SLUGS.has(slug)?<a className="text-primary underline" href={'/property-tax/county/'+slug}>{name}</a>:name}</span>})}</>;
}
function reported(n:number|null, uncertain=false){return <>{fmtRate(n)}{uncertain&&n!=null?<span className="block text-xs text-muted-foreground">Verify locally</span>:null}</>;}
function Page(){
  // SSR still renders source rows and links; client-only controls must not accept input before their handlers mount.
  const [hydrated,setHydrated]=useState(false);
  useEffect(()=>setHydrated(true),[]);
  const [year,setYear]=useState(mostRecent.year);
  const [query,setQuery]=useState('');
  const initialCounty=Route.useSearch().county;
  const [county,setCounty]=useState(()=>mostRecent.rows.flatMap(r=>r[2]).find(c=>slugCounty(c)===initialCounty)??'');
  const [sort,setSort]=useState<SortKey>('name');
  const [ascending,setAscending]=useState(true);
  const [page,setPage]=useState(1);
  const [verified,setVerified]=useState(false);
  const [selected,setSelected]=useState<string[]>([]);
  const [taxableInput,setTaxableInput]=useState('300000');
  const snapshot=snapshots.find(x=>x.year===year)!;
  const prior=snapshots.find(x=>x.year===year-1);
  const priorMap=useMemo(()=>new Map(prior?.rows.map(r=>[r[0],r])??[]),[prior]);
  const latestMap=useMemo(()=>new Map(mostRecent.rows.map(r=>[r[0],r])),[]);
  const countyOptions=useMemo(()=>[...new Set(snapshot.rows.flatMap(r=>r[2]))].sort((a,b)=>a.localeCompare(b)),[snapshot]);
  const filtered=useMemo(()=>findRows(snapshot.rows,priorMap,query,county,sort,ascending,verified),[snapshot,priorMap,query,county,sort,ascending,verified]);
  const maxPage=Math.max(1,Math.ceil(filtered.length/perPage)); const actualPage=Math.min(page,maxPage);
  const visible=filtered.slice((actualPage-1)*perPage,actualPage*perPage);
  const chosen=selected.map(id=>snapshot.rows.find(r=>r[0]===id)).filter((x):x is CityRow=>!!x);
  const taxable=taxableInput.trim()===''?NaN:Number(taxableInput);
  const validValue=Number.isFinite(taxable)&&taxable>=0&&taxable<=1e12;
  const comparable=snapshot.rows.filter(r=>safeRate(r)!=null).length;
  const resetPage=()=>setPage(1);
  function choose(row:CityRow){setSelected(ids=>ids.includes(row[0])?ids.filter(id=>id!==row[0]):ids.length<4?[...ids,row[0]]:ids);}
  function exportRows(rows:CityRow[],suffix:string){
    const blob=new Blob([cityCsv(snapshot,rows,prior)],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='texas-city-property-tax-rates-'+year+'-'+suffix+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function switchYear(v:number){setYear(v);setCounty('');resetPage();}
  function header(key:SortKey,label:string){
    return <th key={key} scope="col" aria-sort={sort===key?(ascending?'ascending':'descending'):'none'} className="p-3 text-left whitespace-nowrap" style={{verticalAlign:"bottom"}}><button className="font-semibold underline underline-offset-2" type="button" disabled={!hydrated} onClick={()=>{setAscending(sort===key?!ascending:true);setSort(key);resetPage();}}>{label}{sort===key?(ascending?' ↑':' ↓'):''}</button></th>;
  }
  const panel='rounded-xl border border-border bg-card p-4 md:p-6';
  return <Container className="py-8 space-y-8">
    <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground flex flex-wrap gap-2"><Link to="/">Home</Link><span>/</span><Link to="/property">Property</Link><span>/</span><span>City tax rates</span></nav>
    <header className="space-y-4 max-w-4xl"><p className="text-sm font-semibold text-primary">Texas municipal tax rate reference</p><h1 className="text-3xl font-bold md:text-5xl">Texas City Property Tax Rates</h1>
      <p className="text-lg">Search the official statewide city taxing-unit records, compare municipal rates from {snapshots[0].year} through {mostRecent.year}, and estimate the city portion of property tax at the same taxable value.</p>
      <p>Texas Comptroller workbooks list <strong>{mostRecent.summaryCount.toLocaleString()} municipal taxing-unit IDs</strong> for {mostRecent.year}. Some jurisdictions occur in several counties; these are taxing-unit records, not a census of every incorporated place. Rates are dollars per $100 of taxable value. School, county and special-district levies are separate.</p>
      <p className="text-sm">Primary data: <a className="underline text-primary" href={rateSource}>Texas Comptroller annual Tax Rates and Levies</a>. The newest statewide file displayed is tax year {mostRecent.year}, not a claim about the latest city council adoption.</p>
    </header>
    <section className={panel} data-city-tax-hydrated={hydrated?"true":"false"} aria-labelledby="find-rates"><h2 id="find-rates" className="text-2xl font-bold">Find and compare a city rate</h2>
      <div className="grid gap-4 mt-4 md:grid-cols-3">
        <label className="grid gap-1 font-medium">Search city, county or official ID<input type="search" className="rounded-md border border-border bg-background p-3 min-w-0" placeholder="Houston, Dallas, 101-…" disabled={!hydrated} aria-describedby="city-tax-search-status" value={query} onChange={e=>{setQuery(e.target.value);resetPage();}} /></label>
        <label className="grid gap-1 font-medium">County<select className="rounded-md border border-border bg-background p-3 min-w-0" disabled={!hydrated} value={county} onChange={e=>{setCounty(e.target.value);resetPage();}}><option value="">All counties</option>{countyOptions.map(c=><option key={c}>{c}</option>)}</select></label>
        <label className="grid gap-1 font-medium">Tax year<select className="rounded-md border border-border bg-background p-3" disabled={!hydrated} value={year} onChange={e=>switchYear(Number(e.target.value))}>{[...snapshots].reverse().map(s=><option key={s.year} value={s.year}>{s.year}</option>)}</select></label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4"><label className="flex items-center gap-2"><input type="checkbox" disabled={!hydrated} checked={verified} onChange={e=>{setVerified(e.target.checked);resetPage();}}/> Comparable adopted rates only</label>
        <button className="rounded-md border px-3 py-2" type="button" disabled={!hydrated} onClick={()=>{setQuery('');setCounty('');setVerified(false);setSort('name');setAscending(true);resetPage();}}>Reset filters</button>
      </div>
      <div className="mt-5 grid grid-cols-2 md:grid-cols-3 gap-3"><div className="rounded-md bg-muted p-3"><strong className="block text-xl">{snapshot.summaryCount.toLocaleString()}</strong><span>Official IDs ({year})</span></div><div className="rounded-md bg-muted p-3"><strong className="block text-xl">{snapshot.detailCount.toLocaleString()}</strong><span>County/CAD Detail rows</span></div><div className="rounded-md bg-muted p-3"><strong className="block text-xl">{comparable.toLocaleString()}</strong><span>Comparable adopted totals</span></div></div>
      <div className="mt-5 flex flex-wrap gap-3"><button type="button" disabled={!hydrated} onClick={()=>exportRows(snapshot.rows,'all')} className="rounded-md bg-primary text-primary-foreground px-4 py-3 font-semibold">Download all {year} CSV</button><button type="button" onClick={()=>exportRows(filtered,'filtered')} disabled={!hydrated||!filtered.length} className="rounded-md border border-border px-4 py-3 disabled:opacity-50">Download filtered CSV ({filtered.length})</button></div>
      <p className="mt-3 text-sm">CSV includes workbook URL, SHA-256, version dates, official ID, all reported rates and verification flags. Filters do not change the official data.</p>
      <p className="mt-4 text-sm" id="city-tax-search-status" role="status" aria-live="polite">{!hydrated?"Interactive filters loading; official records are shown below. ":""}{filtered.length.toLocaleString()} matching records. {filtered.length?('Showing '+((actualPage-1)*perPage+1)+'–'+Math.min(actualPage*perPage,filtered.length)+'.'):''} Select a column heading to sort; choose up to four cities to compare.</p>
      <p id="table-help" className="text-xs text-muted-foreground mb-2">On a narrow screen, swipe or focus and horizontally scroll this table. Rates per $100; flagged raw values are not necessarily safe estimates.</p>
      <div role="region" aria-label="Scrollable municipal tax rates" tabIndex={0} aria-describedby="table-help" className="w-full overflow-x-auto rounded-md border border-border focus-visible:outline focus-visible:outline-2">
      <table className="w-full text-sm border-collapse"><caption className="sr-only">{year} official municipal taxing-unit rates and county memberships</caption><thead className="bg-muted"><tr><th scope="col" className="p-3">Compare</th>{columns.map(([k,l])=>header(k,l))}<th scope="col" className="p-3 text-left" style={{minWidth:"12rem"}}>Source notes</th></tr></thead>
      <tbody>{visible.map(row=>{const p=safeRate(priorMap.get(row[0]));const suspect=safeRate(row)==null;return <tr key={row[0]} className="border-t border-border align-top">
        <td className="p-3"><input type="checkbox" aria-label={'Compare '+row[1]+' '+row[0]} checked={selected.includes(row[0])} disabled={!hydrated||(selected.length>=4&&!selected.includes(row[0]))} onChange={()=>choose(row)}/></td>
        <th scope="row" className="p-3 text-left" style={{minWidth:"10rem"}}><span className="block font-semibold">{row[1]}</span><span className="text-xs font-normal">{row[0]}</span>{latestMap.has(row[0])?<a className="block text-xs font-normal text-primary underline" href={'/property-tax/taxing-unit/'+latestMap.get(row[0])![9]}>Taxing-unit guide</a>:null}</th>
        <td className="p-3" style={{minWidth:"10rem"}}><CountyLinks names={row[2]}/></td>
        <td className="p-3 tabular-nums">{reported(row[3],suspect)}</td><td className="p-3 tabular-nums">{p==null?'—':fmtRate(p)}</td><td className="p-3 tabular-nums">{fmtDelta(delta(safeRate(row),p))}</td>
        <td className="p-3 tabular-nums">{reported(row[4],row[4]===0||suspect)}</td><td className="p-3 tabular-nums">{fmtDelta(nnrDelta(row))}</td><td className="p-3 tabular-nums">{reported(row[5],row[5]===0||suspect)}</td><td className="p-3 tabular-nums">{reported(row[6],suspect||row[8].includes('components-differ'))}</td><td className="p-3 tabular-nums">{reported(row[7],suspect||row[8].includes('components-differ'))}</td>
        <td className="p-3">{row[8].length?row[8].map(f=><div key={f}>{flagLabel(f)}</div>):'No detected rate inconsistency'}<a className="text-primary underline block text-xs" href={citySourceLink(snapshot)}>{citySourceAvailability(year)==='historical-retained-source-unavailable'?'2021 retained snapshot: original source unavailable; current official list':`Official ${year} workbook`}</a></td>
      </tr>})}{!visible.length?<tr><td colSpan={12} className="p-6 text-center">No matching taxing units. Clear a filter or search by official ID.</td></tr>:null}</tbody></table></div>
      <div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" className="border rounded px-3 py-2 disabled:opacity-50" disabled={!hydrated||actualPage===1} onClick={()=>setPage(actualPage-1)}>Previous</button><span>Page {actualPage} of {maxPage}</span><button type="button" className="border rounded px-3 py-2 disabled:opacity-50" disabled={!hydrated||actualPage>=maxPage} onClick={()=>setPage(actualPage+1)}>Next</button></div>
    </section>
    <section className={panel} aria-labelledby="compare-city"><h2 id="compare-city" className="text-2xl font-bold">Compare selected cities at the same taxable value</h2><p className="mt-2">Select up to four taxing units above. Enter the taxable value after city-specific exemptions, not the purchase price. Estimates are municipal-only.</p>
      <label className="block mt-4 font-semibold">Taxable property value ($)<input type="number" min="0" max="1000000000000" step="1" inputMode="decimal" className="block w-full max-w-sm rounded-md border border-border p-3 mt-1 bg-background" disabled={!hydrated} value={taxableInput} onChange={e=>setTaxableInput(e.target.value)}/></label>
      {!validValue?<p role="alert" className="mt-2">Enter a taxable value between $0 and $1 trillion.</p>:null}
      {selected.length>0?<button type="button" disabled={!hydrated} className="mt-3 underline text-primary" onClick={()=>setSelected([])}>Clear comparison</button>:null}
      <div className="mt-4 grid gap-4 md:grid-cols-2">{chosen.map(row=>{const historical=snapshots.map(s=>({year:s.year,row:s.rows.find(r=>r[0]===row[0])})); const max=Math.max(.000001,...historical.map(v=>safeRate(v.row)??0));const priorValue=priorMap.get(row[0]);const annual=validValue?estimate(row,taxable):null;return <article key={row[0]} className="rounded-lg border p-4">
        <div className="flex justify-between gap-2"><h3 className="font-bold text-xl">{row[1]}</h3><button type="button" disabled={!hydrated} className="text-primary underline" onClick={()=>choose(row)}>Remove</button></div>
        <p><CountyLinks names={row[2]}/></p><p className="mt-3 text-2xl font-bold">{money(annual)} <span className="text-sm font-normal">annual city estimate</span></p>
        <p>Monthly: {money(annual==null?null:annual/12)} · Rate: {safeRate(row)==null?'Verify locally':fmtRate(safeRate(row))}</p>
        <p>Same-value annual change vs {year-1}: {signedMoney(validValue&&priorValue&&annual!=null&&estimate(priorValue,taxable)!=null?annual-estimate(priorValue,taxable)!:null)}</p>
        <h4 className="font-semibold mt-3">Official adopted rate history ($ per $100)</h4><ul className="space-y-2 mt-2">{historical.map(v=><li key={v.year}><div className="flex justify-between text-sm"><span>{v.year}</span><span>{safeRate(v.row)==null?'Not comparable':fmtRate(safeRate(v.row))}</span></div><div className="bg-muted rounded h-2" aria-hidden="true"><div className="bg-primary rounded h-2" style={{width:((safeRate(v.row)??0)/max*100)+'%'}}/></div></li>)}</ul>
      </article>})}</div>
      {!chosen.length?<p className="mt-3 text-muted-foreground">No selected cities for this year. Search for a municipality and select Compare in its row.</p>:null}
      {chosen.length!==selected.length?<p className="mt-3 text-sm">Some selected official IDs do not occur in the selected year's file. No rate was fabricated.</p>:null}
    </section>
    <section className={panel}><h2 className="text-2xl font-bold">How to read Texas municipal property-tax rates</h2><div className="space-y-4 mt-4">
      <div><h3 className="font-semibold text-lg">Adopted rate vs. no-new-revenue rate</h3><p>The adopted total is the municipal taxing-unit rate reported in the annual workbook. The no-new-revenue (NNR) calculation is a statutory benchmark intended to compare revenue from property taxed in both years, subject to legal adjustments. It is not an adopted rate or a promise that an individual bill will remain unchanged. A rate below last year's rate can still yield a larger bill if taxable value increases.</p></div>
      <div><h3 className="font-semibold text-lg">Voter-approval, M&O and I&S</h3><p>The voter-approval rate is a separate statutory threshold used in the truth-in-taxation process, subject to the applicable municipality and rules. Maintenance and operations (M&O) funds operations; interest and sinking (I&S) is the debt-service component. Do not add either component to the adopted total again. See the <a className="text-primary underline" href={truthSource}>Comptroller truth-in-taxation guidance</a> and local adopted ordinance for the exact municipality.</p></div>
      <div><h3 className="font-semibold text-lg">Worked example: city-only estimate</h3><p>If a city reports an adopted rate of $0.500000 per $100 and a property has $300,000 in city taxable value, divide $300,000 by 100 and multiply by 0.50: $1,500 annually or $125 per month. At a hypothetical $0.470000 rate and the same taxable value, the city-only amount is $1,410 annually. This is a rate sensitivity example, not a promise about the next bill.</p></div>
      <div><h3 className="font-semibold text-lg">County membership and missing rates</h3><p>Municipalities can cross county boundaries. We join Detail and Summary by exact official taxing-unit ID, never by city name alone; multiple county names are displayed without multiplying the citywide rate. A named city does not prove an address is within its taxing boundaries. A starred, zero or disputed adopted total is shown as reported but excluded from estimates and comparable changes. A zero NNR or voter-approval value is not interpreted as zero revenue or an exemption. Debt component zero can be a reported zero.</p></div>
    </div></section>
    <section className={panel}><h2 className="text-2xl font-bold">Official sources and dataset method</h2><p className="mt-2">Annual city Summary rows provide adopted, no-new-revenue, voter-approval, M&O and I&S figures. The Detail worksheet supplies county memberships and report version dates and is cross-checked against Summary rates. All rates display the statewide reported value, not an independently certified local ordinance. Missing data remains missing; changes are computed only for the identical ID and adjacent year where comparable totals exist.</p>
      <div className="overflow-x-auto mt-4"><table className="w-full text-sm"><caption className="text-left font-semibold">Coverage, source bytes and workbook versions</caption><thead><tr><th scope="col" className="p-2 text-left">Tax year</th><th scope="col" className="p-2">IDs</th><th scope="col" className="p-2">Detail</th><th scope="col" className="p-2">Workbook version</th><th scope="col" className="p-2">Source</th></tr></thead><tbody>{[...snapshots].reverse().map(s=><tr key={s.year} className="border-t"><th scope="row" className="p-2 text-left">{s.year}</th><td className="p-2 text-center">{s.summaryCount}</td><td className="p-2 text-center">{s.detailCount}</td><td className="p-2 text-center">{s.versionDates.join(', ')}</td><td className="p-2">{citySourceAvailability(s.year)==='historical-retained-source-unavailable'?<><span className="block">Historical retained snapshot; original source unavailable (January 1, 2027). Not freshly reverified.</span><a href={citySourceLink(s)} className="text-primary underline">Current official workbook list</a><span className="block break-all text-xs">Original provenance: {s.sourceUrl} ({s.sourceBytes.toLocaleString()} bytes recorded)</span></>:<a href={citySourceLink(s)} className="text-primary underline">Official XLSX ({s.sourceBytes.toLocaleString()} bytes)</a>}</td></tr>)}</tbody></table></div>
      <p className="mt-3 text-sm break-words">Selected source SHA-256: <code className="break-all">{snapshot.sourceSha256}</code>. Our scheduled monthly GitHub refresh checks the available annual files and proposes verified corrections via protected deployment; an absent new statewide file is never extrapolated. The 2021 archive is retained byte-for-byte from its previously verified source, which is no longer available at its original URL. Its original hash and workbook date remain historical evidence, not a fresh source check. Source versions are workbook dates, not editorial review dates. To confirm a later locally adopted rate, check the city tax notice, county appraisal district and signed rate ordinance.</p></section>
    <section className={panel}><h2 className="text-2xl font-bold">Frequently asked questions</h2><dl className="space-y-4 mt-4">
      <div><dt className="font-semibold">Does Texas have one statewide city property-tax rate?</dt><dd>No. Rates are adopted by local municipal taxing units; counties, school districts and other taxing units generally have their own applicable rates.</dd></div>
      <div><dt className="font-semibold">Why does the rate change differ from my tax bill change?</dt><dd>Taxable value, exemptions, taxing-unit membership and rate can all change. The estimated change above holds taxable value constant and measures only the municipal rate difference.</dd></div>
      <div><dt className="font-semibold">Why is an official city row missing or flagged?</dt><dd>Not every municipality levies a property tax or reports identically. The workbook may include a starred record, zero benchmark or other inconsistency. We retain the official row and flag uncertainty rather than converting it to a known zero tax.</dd></div>
      <div><dt className="font-semibold">How do I find the exact rate for my address?</dt><dd>Open the county's property-tax guide or the city's taxing-unit guide, verify your parcel and applicable taxing units using their official links, and consult the local tax assessor or adopted rate ordinance. This statewide tool is educational rather than legal, tax or financial advice.</dd></div>
      <div><dt className="font-semibold">Why isn't the latest council-adopted rate always shown?</dt><dd>The Comptroller statewide Tax Rates and Levies release is periodic and can lag local adoption. We preserve year labels and workbook versions; local official notices are the correct place to check a newer adoption before acting.</dd></div>
      <div><dt className="font-semibold">Can I use the spreadsheet for research?</dt><dd>Yes. Download the full or filtered CSV with source fields, compare the same ID and tax year, and cite the original state workbook. Do not interpret absent or flagged values as verified zero.</dd></div>
    </dl></section>
    <section className={panel}><h2 className="text-2xl font-bold">Continue your Texas property-tax research</h2><ul className="grid gap-3 mt-4 md:grid-cols-2">
      <li><a className="text-primary underline" href="/property-tax-calculators">Property-tax calculator hub</a> for parcel-based planning</li>
      <li><a className="text-primary underline" href="/texas-property-tax-rate-history">All taxing-unit rate history</a> for cities, counties, school and special districts</li>
      <li><a className="text-primary underline" href="/texas-property-tax-estimator">Combined property-tax estimator</a> with applicable local units</li>
      <li><a className="text-primary underline" href="/texas-property-tax-bill-breakdown">Property-tax bill breakdown</a> to see each local levy</li>
      <li><a className="text-primary underline" href="/texas-school-district-property-tax-comparison">School-district property-tax comparison</a></li>
      <li><a className="text-primary underline" href={rateSource}>Official state workbooks</a> for original records</li>
    </ul></section>
  </Container>;
}
