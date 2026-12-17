import type { TaxAuthorityDossier, TaxAuthorityRow } from '@/data/property/tax-unit-authority-cohort';
import type { TexasTaxRateRecord } from '@/data/property/texas-tax-rates.generated';

const formatRate = (value: number) => value.toFixed(6);
const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
const charge = (value: number, rate: number) => value / 100 * rate;
const signedMoney = (value: number) => value === 0 ? money(0) : `${value > 0 ? '+' : '−'}${money(Math.abs(value))}`;
const linkClass = 'font-semibold text-primary underline underline-offset-2';

function localConflict(row: TaxAuthorityRow, history: TexasTaxRateRecord[]) {
  const statewide = history.find(item => item.year === row.year);
  return statewide && !statewide.rateUnavailable && statewide.totalRate != null && Math.abs(statewide.totalRate - row.totalRate) >= 0.0000001 ? statewide.totalRate : null;
}

/** Independent local adopted-rate evidence; no modification of statewide data or estimator inputs. */
export function TaxUnitAuthorityCohort({ evidence, history, name }: { evidence: TaxAuthorityDossier; history: TexasTaxRateRecord[]; name: string }) {
  const current = evidence.rows.at(-1)!;
  const prior = evidence.rows.at(-2)!;
  const lastStateYear = history.at(-1)?.year ?? 0;
  const conflict = localConflict(current, history);
  const olderThanState = lastStateYear > current.year;
  const hasRoad = evidence.rows.some(row => row.roadRate != null);
  return <section id="local-tax-authority" aria-labelledby="local-tax-authority-heading" className="border-b border-border py-10">
    <p className="mb-4 text-sm leading-6 text-muted-foreground">Research and source review: <a className={linkClass} href="/authors/a-homes-land">Texas Defined Homes &amp; Property Desk</a>. Official records reviewed <time dateTime={evidence.reviewedOn}>{evidence.reviewedOn}</time>. Independent reference, not an official assessment.</p>
    <h2 id="local-tax-authority-heading" className="font-display text-3xl sm:text-4xl">What is {name}’s {current.year} property tax rate?</h2>
    <p className="mt-4 max-w-4xl text-lg leading-8"><strong>${formatRate(current.totalRate)} per $100 of taxable value</strong> is the independently documented local rate for tax year {current.year}, according to <a href={evidence.sources[current.source].url} className={linkClass}>{evidence.sources[current.source].label}</a>. Local record identifier: {evidence.identifier}. {current.year < 2026 ? 'This is a prior-year rate; an adopted 2026 rate has not been confirmed in the cited sources.' : 'This is a local adopted-rate record, not a finalized 2026 statewide Comptroller levy.'}</p>
    {evidence.note ? <p className="mt-4 max-w-4xl border-l-2 border-primary pl-4 text-sm leading-7"><strong>Source reconciliation:</strong> {evidence.note}</p> : null}
    {olderThanState ? <p className="mt-4 max-w-4xl text-sm leading-7"><strong>Newer statewide reporting is available.</strong> This local review is historical; the newer statewide source is displayed below. Verify the newest local order before relying on this rate.</p> : null}
    {conflict == null && !olderThanState ? <p className="mt-4 max-w-4xl leading-7">{evidence.insight}</p> : null}
    <div className="mt-7 overflow-x-auto"><table className="w-full min-w-[38rem] text-left text-sm">
      <caption className="mb-3 text-left font-semibold">Adopted local rates per $100 of taxable value — source-by-source comparison</caption>
      <thead><tr className="border-b border-border"><th scope="col" className="py-3">Tax year</th><th scope="col">Total</th><th scope="col">M&amp;O</th><th scope="col">Debt{hasRoad ? ' / combined if not itemized' : ' / I&S'}</th>{hasRoad ? <th scope="col">Road debt (if itemized)</th> : null}<th scope="col" className="pl-3">Source</th></tr></thead>
      <tbody>{[...evidence.rows].reverse().map(row => {
        const different = localConflict(row, history);
        return <tr key={row.year} className="border-b border-border"><th scope="row" className="py-3 font-semibold">{row.year}</th><td className="tabular-nums">{formatRate(row.totalRate)}</td><td className="tabular-nums">{row.operationsRate == null ? 'Not shown' : formatRate(row.operationsRate)}</td><td className="tabular-nums">{row.debtRate == null ? 'Not shown' : formatRate(row.debtRate)}</td>{hasRoad ? <td className="tabular-nums">{row.roadRate == null ? 'Not itemized' : formatRate(row.roadRate)}</td> : null}<td className="pl-3 py-2"><a href={evidence.sources[row.source].url} className={linkClass}>{evidence.sources[row.source].label}</a>{different != null ? <span className="block mt-1 text-muted-foreground">Statewide total {formatRate(different)} differs; conflict unresolved. No statewide substitution.</span> : null}</td></tr>;
      })}</tbody>
    </table></div>
    <p className="mt-3 max-w-4xl text-sm leading-6 text-muted-foreground">A missing component does not mean zero. Local district and county sources may use different debt classifications; a separately itemized road rate is included in the total. The statewide record below is unchanged, including gaps and conflicts.</p>
    {conflict != null || olderThanState ? <p className="mt-5 max-w-4xl text-sm leading-6"><strong>Local estimate withheld:</strong> the newest locally documented row and statewide reporting need reconciliation before a rate-only estimate is presented.</p> : <>
      <h3 className="mt-8 font-display text-2xl">Illustrative {current.year} tax on a fixed taxable value</h3>
      <p className="mt-2 max-w-4xl text-sm leading-6">Taxable value ÷ 100 × adopted rate. These are hypothetical values already taxable by this specific unit, after any applicable unit-specific exemptions. They are not market values, parcel assessments or a complete bill.</p>
      <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm" style={{ minWidth: '30rem' }}>
        <thead><tr className="border-b border-border"><th scope="col" className="py-3">Assumed taxable value</th><th scope="col">{prior.year} local rate</th><th scope="col">{current.year} local rate</th><th scope="col">Rate-only difference</th></tr></thead>
        <tbody>{[100000,250000,500000].map(value => <tr key={value} className="border-b border-border"><th scope="row" className="py-3 font-semibold">{money(value)}</th><td>{money(charge(value, prior.totalRate))}</td><td>{money(charge(value, current.totalRate))}</td><td>{signedMoney(charge(value, current.totalRate - prior.totalRate))}</td></tr>)}</tbody>
      </table></div>
      {current.operationsRate != null && current.debtRate != null ? <p className="mt-3 text-sm leading-6">At $250,000 already taxable by the unit, {money(charge(250000, current.operationsRate))} is attributable to operations and {money(charge(250000, current.debtRate))} to {hasRoad && current.roadRate != null ? 'utility debt' : 'reported debt service'}{current.roadRate != null ? `, plus ${money(charge(250000, current.roadRate))} for the separately itemized road debt` : ''}. These component charges are parts of the total, not additional taxes.</p> : null}
    </>}
    <h3 className="mt-8 font-display text-2xl">Verify which rate applies to your property</h3>
    <p className="mt-3 max-w-4xl leading-7">{evidence.verify} Start with the <a href={evidence.parcel.url} className={linkClass}>{evidence.parcel.label}</a>, then check the adopted rate and the taxing-unit-specific taxable value on the tax bill. Rates and exemptions are distinct; see the <a href="https://comptroller.texas.gov/taxes/property-tax/exemptions/" className={linkClass}>Texas Comptroller’s property-tax exemption information</a> and the <a href="/texas-property-tax-bill-breakdown" className={linkClass}>Texas Defined bill breakdown</a> for the role of separate jurisdictions.</p>
    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm">{evidence.sources.map(source => <a key={source.url} className={linkClass} href={source.url}>{source.label} ↗</a>)}<a className={linkClass} href="/texas-property-tax-rate-history">Explore other Texas taxing units</a></div>
    <p className="mt-4 max-w-4xl text-xs leading-6 text-muted-foreground">Method: the local table uses adopted-rate totals, not no-new-revenue or voter-approval calculations. Source checks are scheduled; the next editorial review is due {evidence.recheckBy}. The statewide history and calculators retain their own data policy.</p>
  </section>;
}
