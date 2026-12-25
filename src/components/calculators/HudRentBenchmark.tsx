import { useState } from 'react';
import { getHudRentBenchmark, getHudStatewideRange, hudRentCounties, hudRentSource } from '@/lib/financial/hud-rent-benchmark';

const usd = new Intl.NumberFormat('en-US',{ style:'currency',currency:'USD',maximumFractionDigits:0 });
export function HudRentBenchmark({initialCountyFips = '',countyFips}:{initialCountyFips?:string;countyFips?:string}) {
  const [selectedCounty,setCounty]=useState(initialCountyFips);
  const county=countyFips===undefined?selectedCounty:countyFips;
  const controlled=countyFips!==undefined;
  const [bedrooms,setBedrooms]=useState(2);
  const value=getHudRentBenchmark(county,bedrooms);
  const range=getHudStatewideRange(bedrooms);
  return <section className="space-y-4 rounded-xl border p-4 sm:p-6" aria-labelledby="hud-fmr-heading">
    <h2 id="hud-fmr-heading" className="text-xl font-bold">Texas HUD rental benchmarks by bedroom count</h2>
    <p>Compare all 254 Texas counties with FY {hudRentSource.fiscalYear} HUD Fair Market Rents. These are area-level estimates of the 40th percentile of gross rents for standard-quality units occupied by recent movers, including tenant-paid utilities except telephone, cable/satellite TV and internet.</p>
    <div className="grid gap-3 sm:grid-cols-2">
      {!controlled && <label className="grid min-w-0 gap-1">County
        <select className="w-full min-w-0 rounded border bg-background p-2" value={county} onChange={e=>setCounty(e.target.value)}>
          <option value="">Select county</option>
          {hudRentCounties.map(r=><option value={r.geoid} key={r.geoid}>{r.county}</option>)}
        </select></label>}
      <label className="grid min-w-0 gap-1">Bedrooms
        <select className="w-full min-w-0 rounded border bg-background p-2" value={bedrooms} onChange={e=>setBedrooms(Number(e.target.value))}>
          {[0,1,2,3,4].map(n=><option key={n} value={n}>{n===0?'Studio / 0 bedrooms':n+' bedroom'+(n===1?'':'s')}</option>)}
        </select></label>
    </div>
    <div aria-live="polite" className="space-y-2">
      {value ? <><p className="text-2xl font-bold">{usd.format(value.monthlyGrossRent)} / month</p><p>{value.county} · {value.areaName} · {value.metro?'Metropolitan FMR area':'Nonmetropolitan county'}</p></> : <p>Select a county for its HUD benchmark.</p>}
      {range && <p>Across the state's {range.countyCount} counties ({range.areaCount} HUD FMR areas), the same-bedroom benchmarks range from {usd.format(range.minimum)} to {usd.format(range.maximum)} per month. This is a geographic range, not a statewide average.</p>}
    </div>
    <p>Use as a separate planning reference, never as an advertised rent, lease quote, address-level prediction, return guarantee, or voucher-entitlement figure. Ask local housing authorities about program-specific payment standards. Different counties can share a HUD rent area; smaller-area ZIP benchmarks may differ.</p>
    <p>Effective {hudRentSource.effectiveDate}. Source: <a className="underline" href={hudRentSource.methodology}>HUD Fair Market Rents</a>, <a className="underline" href={hudRentSource.source}>official county data workbook</a>, <a className="underline" href={hudRentSource.notice}>Federal Register notice</a>, <a className="underline" href={hudRentSource.reevaluation}>reevaluation list</a>.</p>
  </section>;
}
