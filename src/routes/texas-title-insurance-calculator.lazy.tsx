import { createLazyFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { CalculatorPage } from '@/components/calculators/CalculatorPage';
import { estimateTexasTitle, texasBasicTitlePremium, TITLE_SOURCES, TITLE_SOURCE_CHECKED, TITLE_RATE_EFFECTIVE, TITLE_GUARANTY_EFFECTIVE } from '@/lib/financial/texas-title-premium';

const formatDate = (value: string) => new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));
const workedInput={ownerFace:400000,loanFace:320000,confirmsR5:true,residentialSurveyAmendment:false};
const worked=estimateTexasTitle(workedInput),workedSurvey=estimateTexasTitle({...workedInput,residentialSurveyAmendment:true});
export const Route = createLazyFileRoute('/texas-title-insurance-calculator')({ component: TexasTitleInsuranceCalculatorPage });
const dollars = (cents: number) => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'}).format(cents / 100);
const inputStyle = 'mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-foreground';
function TexasTitleInsuranceCalculatorPage() {
  const [hydrated,setHydrated]=useState(false);useEffect(()=>setHydrated(true),[]);
  const [ownerFace,setOwnerFace] = useState('400000');
  const [loanFace,setLoanFace] = useState('320000');
  const [confirmsR5,setConfirmsR5] = useState(false);
  const [survey,setSurvey] = useState(false);
  const entered = (x: string) => /^\d+$/.test(x.trim()) ? Number(x) : NaN;
  const amount = entered(ownerFace);
  const loan = entered(loanFace);
  let result: ReturnType<typeof estimateTexasTitle> | null = null;
  let error = '';
  try { result = estimateTexasTitle({ownerFace:amount, loanFace:loan, confirmsR5, residentialSurveyAmendment:survey}); }
  catch (e) { error = e instanceof RangeError ? e.message : 'Check your inputs.'; }
  return <CalculatorPage eyebrow="Texas closing costs • official premium schedule" title="Texas title insurance calculator" description="Use the state-adopted premium schedule to estimate owner and lender title policies, a residential survey exception amendment and the current per-policy guaranty fee.">
    <p className="max-w-3xl text-sm leading-7 text-muted-foreground">Basic premium schedule effective <time dateTime={TITLE_RATE_EFFECTIVE}>{formatDate(TITLE_RATE_EFFECTIVE)}</time>; the $3 guaranty fee applies to closings after September 30, 2026. This current-rate residential planning model is not a settlement statement. Enter policy face amounts, which can differ from the purchase price or outstanding mortgage.</p>
    <section className="mt-8 grid gap-6 lg:grid-cols-2" aria-labelledby="title-inputs" data-hydrated={hydrated?"true":"false"}><div className="min-w-0 space-y-5">
      <h2 id="title-inputs" className="font-display text-3xl">Enter your policy amounts</h2>
      <label className="block font-semibold">Owner policy face amount ($)<input disabled={!hydrated} className={inputStyle} type="text" inputMode="numeric" value={ownerFace} onChange={e=>setOwnerFace(e.target.value)} aria-describedby="title-face-hint" /></label>
      <p id="title-face-hint" className="text-sm text-muted-foreground">Whole dollars, $1 to $1 billion. A policy of $25,000 or less uses the minimum basic premium.</p>
      <label className="block font-semibold">Loan policy face amount ($)<input disabled={!hydrated} className={inputStyle} type="text" inputMode="numeric" value={loanFace} onChange={e=>setLoanFace(e.target.value)} /></label>
      <p className="text-sm text-muted-foreground">Enter zero if no lender policy is issued. This supports one lender policy only.</p>
      <fieldset className="border border-border p-4"><legend className="font-semibold">Simultaneous issue eligibility (Rate Rule R-5)</legend>
        <label className="flex gap-3"><input type="checkbox" checked={confirmsR5} disabled={!hydrated||loan===0} onChange={e=>setConfirmsR5(e.target.checked)} /><span>All four conditions below have been confirmed by the title agent.</span></label>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground"><li>Owner and lender policies are issued at the same time.</li><li>Both policies have the same date.</li><li>The lender policy covers only land included in the owner policy.</li><li>The owner policy identifies the insured lender lien as an exception.</li></ul>
        <p className="mt-2 text-sm text-muted-foreground">When the lender coverage does not exceed owner coverage, R-5 yields a $100 lender-policy premium. If lender coverage exceeds owner coverage, the regulation adds the difference in basic premiums to $100. Without confirmation, this tool uses the separate basic lender rate.</p>
      </fieldset>
      <label className="flex gap-3"><input disabled={!hydrated} type="checkbox" checked={survey} onChange={e=>setSurvey(e.target.checked)} /><span className="font-semibold">Add the owner policy residential area-and-boundary exception amendment (R-16).</span></label>
      <p className="text-sm text-muted-foreground">Five percent of the owner basic premium, minimum $20. Under R-16 the lender policy amendment itself is $0. Confirm applicability with the agent.</p>
      <button disabled={!hydrated} className="border border-border px-4 py-2 font-semibold hover:border-primary" type="button" onClick={()=>{setOwnerFace('400000');setLoanFace('320000');setConfirmsR5(false);setSurvey(false);}}>Reset</button>
    </div><div className="min-w-0 border border-border bg-surface p-5 sm:p-7" aria-live="polite" aria-atomic="true">
      <p className="eyebrow text-primary">Estimated title premiums and guaranty fees</p>
      {result ? <><p className="mt-3 break-words font-display text-4xl sm:text-5xl">{dollars(result.totalCents)}</p>
        <dl className="mt-5 space-y-3">{[['Owner basic premium',result.ownerCents],['Lender premium',result.loanCents],['Residential amendment',result.surveyCents],['Guaranty fees ($3 per issued policy)',result.guarantyCents]].map(([label,cents])=><div key={String(label)} className="flex flex-wrap justify-between gap-2 border-b border-border pb-2"><dt>{label}</dt><dd className="font-semibold">{dollars(Number(cents))}</dd></div>)}</dl>
        <p className="mt-4 text-sm text-muted-foreground">No additional discounts assumed. Recording, escrow, other endorsements, tax certificates, survey work and additional transaction costs are not included.</p></> : <p role="alert" className="mt-4">{error}</p>}
    </div></section>
    <section className="mt-12 border-t border-border pt-8"><h2 className="font-display text-3xl">How a Texas title premium is calculated</h2><p className="mt-4 leading-7">A policy at or below $100,000 uses an adopted up-to-and-including table. Above $100,000 the schedule subtracts the bracket base from the policy amount, multiplies by the applicable marginal factor, rounds that product to the nearest dollar and then adds the bracket's fixed premium. This avoids applying one percentage across every price range.</p>
      <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><caption className="mb-2 text-left">Selected official basic premiums; guaranty fees and endorsements not included</caption><thead><tr><th scope="col">Policy face value</th><th scope="col">Basic premium</th></tr></thead><tbody>{[25000,50000,100000,250000,400000,600000,1000000,5000000].map(x=><tr key={x} className="border-t border-border"><th scope="row" className="py-2 font-normal">{dollars(x*100)}</th><td>{dollars(texasBasicTitlePremium(x)*100)}</td></tr>)}</tbody></table></div>
      <p className="mt-4 leading-7">Worked example: a $400,000 owner policy has a {dollars(worked.ownerCents)} basic premium; a qualifying $320,000 simultaneously issued lender policy adds {dollars(worked.loanCents)}. For a current closing, two $3 guaranty fees bring the model to {dollars(worked.totalCents)} before optional endorsements and separate settlement charges. A residential R-16 amendment adds {dollars(workedSurvey.surveyCents)} in this example; actual billing rounding should be confirmed with the agent.</p>
    </section>
    <section className="mt-12 border-t border-border pt-8"><h2 className="font-display text-3xl">What buyers and sellers should verify</h2>
      <dl className="mt-4 space-y-5"><div><dt className="font-semibold">Who pays?</dt><dd className="mt-2 leading-7">Read the actual sale contract; the calculator does not allocate costs to the buyer or seller. The parties may negotiate payment responsibilities.</dd></div>
      <div><dt className="font-semibold">Is a title policy a homeowners insurance policy?</dt><dd className="mt-2 leading-7">No. Title insurance protects specified interests in real property against certain title defects; it is different from insurance for physical damage, flooding or personal liability.</dd></div>
      <div><dt className="font-semibold">Do refinance, reissue or special credits apply?</dt><dd className="mt-2 leading-7">They depend on the exact transaction and prior policy. The purchase estimator does not infer these credits or stack them automatically. Ask the title agent for a written quote referencing the applicable rate rule and policy details.</dd></div>
      <div><dt className="font-semibold">What would change the answer?</dt><dd className="mt-2 leading-7">A different insured amount, non-qualifying R-5 issuance, residential amendment, separate endorsements, a future adopted rate change or an earlier closing date. This tool is not intended to reconstruct prior closings.</dd></div></dl>
    </section>
    <section className="mt-12 border-t border-border pt-8"><h2 className="font-display text-3xl">Official rate sources</h2><p className="mt-2 text-sm text-muted-foreground">Source records reviewed <time dateTime={TITLE_SOURCE_CHECKED}>{formatDate(TITLE_SOURCE_CHECKED)}</time>. Guaranty fee effective <time dateTime={TITLE_GUARANTY_EFFECTIVE}>{formatDate(TITLE_GUARANTY_EFFECTIVE)}</time>.</p><ul className="mt-4 list-disc space-y-2 pl-5">
      <li><a className="underline" href={TITLE_SOURCES.schedule}>TDI current basic premium rate table</a></li><li><a className="underline" href={TITLE_SOURCES.adopted}>TDI adopted premium schedule (PDF)</a></li><li><a className="underline" href={TITLE_SOURCES.order}>TDI Commissioner Order 2025-9697</a></li><li><a className="underline" href={TITLE_SOURCES.rules}>TDI rate rules R-5, R-8, R-16 and more</a></li><li><a className="underline" href={TITLE_SOURCES.fee}>TDI title guaranty-fee announcement</a></li>
    </ul><p className="mt-4"><Link className="underline" to="/texas-closing-cost-calculator">Estimate the rest of your closing costs</Link> · <Link className="underline" to="/buying-a-home-in-texas">Texas buyer's guide</Link> · <Link className="underline" to="/texas-mortgage-calculator">Mortgage calculator</Link>.</p></section>
  </CalculatorPage>;
}
