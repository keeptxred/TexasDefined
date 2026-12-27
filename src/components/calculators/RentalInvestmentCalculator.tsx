import { useEffect,useState } from 'react';
import { RentalHoldProjection } from './RentalHoldProjection';
import { calculateRental,calculateBrrrr,rentalDefaults,brrrrDefaults,parseRentalFields } from '@/lib/financial/rental-investment';
const commonFields = {
 monthlyRent:['Expected monthly rent ($)','Enter a comparable lease or your own scenario.'],vacancy:['Vacancy / collection loss (%)','Percent of potential annual rent not collected.'],
 annualTax:['Annual property tax ($)','Enter the parcel’s tax bill or an estimate using applicable taxing units and taxable values.'],
 annualInsurance:['Annual landlord insurance ($)','Use a property-specific quote including applicable coverage.'],
 monthlyHoa:['Monthly HOA / assessments ($)','Include recurring charges not already included elsewhere.'],
 monthlyMaintenance:['Monthly routine repairs ($)','Do not include one-time acquisition rehabilitation here.'],
 monthlyManagement:['Monthly management / leasing allowance ($)','Use an expected average dollar cost.'],
 monthlyOther:['Other monthly operating costs ($)','Owner-paid utilities, grounds or other recurring costs.'],
 monthlyReserve:['Monthly capital replacement reserve ($)','Separate from operating expenses; deducted in spendable cash flow.'],
 monthlyLoanExtras:['Monthly recurring loan charges ($)','Mortgage insurance or recurring lender charges; not property tax or insurance already entered.'],
} as const;
const rentalFields={price:['Purchase price ($)','Use actual negotiated price or scenario.'],down:['Down payment ($)','Zero is allowed only as a hypothetical scenario.'],closing:['Acquisition closing costs ($)','Cash-paid transaction fees, excluding down payment.'],initialRepairs:['Initial repairs ($)','Cash paid at acquisition; excludes routine monthly repairs.'],rate:['Fixed annual interest rate (%)','A quote or scenario; not APR.'],term:['Amortization term (years)','Whole years, 1–50.'],...commonFields} as const;
const brrrrFields={purchase:['Purchase price ($)','Acquisition contract amount.'],acquisitionLoan:['Acquisition financing proceeds ($)','Actual loan proceeds used toward modeled purchase and project costs, not loan limit.'],acquisitionClosing:['Acquisition closing / financing costs ($)','One-time cash costs; include points/fees here, not again in holding.'],rehab:['Rehabilitation cost ($)','Total work and capital improvement budget.'],holding:['Total holding and financing costs before refinance ($)','Cash-paid interest, carrying costs, insurance, taxes, utilities and lease-up expenses net of any cash receipts; do not also include these in purchase or rehab. Enter zero if none.'],payoff:['Loan payoff at refinance ($)','Actual outstanding principal plus any unpaid fees or interest; not necessarily original loan proceeds. Do not double-count paid holding costs.'],appraised:['After-repair value estimate ($)','Independent appraisal or hypothetical value; not a guaranteed appraisal.'],refiLtv:['New loan-to-value (%)','Assumed refinance loan as a percent of appraised value, not an approval.'],refiCosts:['Cash refinance closing costs ($)','Deducted from gross new loan proceeds; include any applicable fees.'],refiRate:['Refinance fixed interest (%)','Quote or sensitivity assumption; not APR.'],refiTerm:['Refinance amortization (years)','Whole years, 1–50.'],...commonFields} as const;
const toStrings=(x:Record<string,number>):Record<string,string>=>Object.fromEntries(Object.entries(x).map(([k,v])=>[k,String(v)]));
const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
const fmt=(n:number|null,kind:'money'|'percent'|'ratio'='money')=>n===null?'Not applicable':kind==='money'?money.format(n):kind==='percent'?n.toFixed(2)+'%':n.toFixed(2)+'×';
type Metric=[string,string];
export function RentalInvestmentCalculator({mode}:{mode:'rental'|'brrrr'}){
 const isBrrrr=mode==='brrrr', defaults=isBrrrr?brrrrDefaults:rentalDefaults, fields=isBrrrr?brrrrFields:rentalFields;
 const [hydrated,setHydrated]=useState(false);
 useEffect(()=>setHydrated(true),[]);
 const [raw,setRaw]=useState(()=>toStrings(defaults));
 const [saved,setSaved]=useState<Metric[]|null>(null);
 const rental=mode==='rental'?calculateRental(parseRentalFields(rentalDefaults,raw)):null;
 const brrrr=mode==='brrrr'?calculateBrrrr(parseRentalFields(brrrrDefaults,raw)):null;
 const analysis=rental??brrrr!;
 const r=analysis.result;
 const metrics:Metric[]=r?[
  ['Potential rent per year',fmt(r.scheduledRent)],['Vacancy / collection loss',fmt(r.vacancyLoss)],['Collected rent',fmt(r.effectiveRent)],['Operating expenses',fmt(r.operatingExpenses)],
  ['Net operating income (NOI)',fmt(r.noi)],['Annual capital reserve',fmt(r.reserves)],['Monthly principal & interest',fmt(r.monthlyPI)],['Annual financing payments and recurring loan charges',fmt(r.annualDebt)],['Annual net cash flow after reserve and debt',fmt(r.cashFlow)],['Monthly net cash flow',fmt(r.monthlyCashFlow)],['Capitalization rate',fmt(r.capRate,'percent')],['Annual cash-on-cash return',fmt(r.cashOnCash,'percent')],['Operating DSCR (NOI / annual loan charges)',fmt(r.operatingDscr,'ratio')],['After-reserve operating coverage',fmt(r.afterReserveDscr,'ratio')],['Gross rent / modeled housing payments (lender-style illustration)',fmt(r.grossRentToHousing,'ratio')],
 ]:[];
 if(rental?.result) metrics.unshift(['Acquisition cash invested',fmt(rental.result.cash)],['Loan principal',fmt(rental.result.principal)]);
 if(brrrr?.result) metrics.unshift(['Total acquisition / rehab / holding cost',fmt(brrrr.result.costBasis)],['Initial cash invested',fmt(brrrr.result.initialCash)],['Gross refinance principal',fmt(brrrr.result.refiPrincipal)],['Net refinance proceeds (negative = cash needed)',fmt(brrrr.result.netProceeds)],['Net cash remaining in project (negative = proceeds exceed initial cash)',fmt(brrrr.result.remainingCash)],['Modeled equity after refinance',fmt(brrrr.result.equity)],['NOI yield on cost',fmt(brrrr.result.costYield,'percent')]);
 const issues=Object.fromEntries(analysis.issues.map(x=>[x.field,x.message]));
 const stress=analysis.stress;
 function download(){
  const escape=(s:string)=>'"'+s.replace(/"/g,'""')+'"';
  const csv=['Metric,Current scenario',...metrics.map(x=>x.map(escape).join(','))].join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a'); a.href=url;a.download=mode+'-scenario.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <section data-hydrated={hydrated?"true":"false"} aria-label={isBrrrr?'BRRRR property scenario':'Rental property scenario'} className="my-8 space-y-8">
 <p className="rounded border border-border p-4 text-sm">Illustrative editable assumptions only, not Texas market averages. Enter zero for an inapplicable cost; blank or invalid fields suppress results. No property address, identity, lender application, external submission or data storage is required.</p>
 <fieldset disabled={!hydrated}><legend className="mb-4 text-xl font-semibold">{isBrrrr?'Acquisition, rehabilitation, refinance and rent':'Acquisition, rent, operating costs and financing'}</legend>
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(fields).map(([k,[label,help]])=><div key={k} className="min-w-0">
 <label htmlFor={mode+'-'+k} className="block text-sm font-semibold">{label}</label><input id={mode+'-'+k} className="mt-2 w-full min-w-0 rounded border border-border bg-background px-3 py-2 text-base" type="number" min={0} step="any" value={raw[k]??''} aria-invalid={Boolean(issues[k])} aria-describedby={mode+'-'+k+'-help'} onChange={e=>setRaw(old=>({...old,[k]:e.target.value}))}/><p id={mode+'-'+k+'-help'} className="mt-1 text-xs leading-5 text-muted-foreground">{issues[k]??help}</p></div>)}</div></fieldset>
 <div className="flex flex-wrap items-center gap-3"><button className="rounded border border-border px-3 py-2" type="button" disabled={!hydrated} onClick={()=>{setRaw(toStrings(defaults));setSaved(null)}}>Reset example</button><button className="rounded border border-border px-3 py-2 disabled:opacity-50" disabled={!hydrated||!r} type="button" onClick={()=>setSaved(metrics)}>Save comparison in this session</button><button className="rounded border border-border px-3 py-2 disabled:opacity-50" disabled={!hydrated||!r} type="button" onClick={download}>Export results CSV</button><button className="rounded border border-border px-3 py-2" type="button" onClick={()=>window.print()}>Print</button></div>
 <section aria-labelledby={mode+'-results'} aria-live="polite" aria-atomic="false"><h2 id={mode+'-results'} className="text-2xl font-semibold">Scenario results</h2>
 {!r?<p role="alert">Correct the highlighted inputs to calculate; no zero substituted for missing information.</p>:<>
 <p className="mt-3 text-lg">Monthly cash flow after debt and reserve: <strong>{fmt(r.monthlyCashFlow)}</strong></p>
 <dl className="mt-4 grid gap-3 sm:grid-cols-2">{metrics.map(([label,value])=><div className="min-w-0 border border-border p-3" key={label}><dt className="text-sm font-medium">{label}</dt><dd className="mt-1 break-words text-xl font-semibold">{value}</dd>{saved&&<dd className="text-sm text-muted-foreground">Saved: {saved.find(x=>x[0]===label)?.[1]??'Not applicable'}</dd>}</div>)}</dl>
 {stress&&<section className="mt-8 border-t border-border pt-5"><h3 className="text-lg font-semibold">Downside sensitivity (illustration, not a forecast)</h3><p>Reduce expected rent 10%, increase vacancy five percentage points (up to 100%) and interest one percentage point (up to 100%). {isBrrrr?'The estimated after-repair value also falls 10%, so refinance proceeds are smaller.':''}</p><p>Monthly cash flow: <strong>{fmt(stress.monthlyCashFlow)}</strong>; operating DSCR: <strong>{fmt(stress.operatingDscr,'ratio')}</strong>.</p>{brrrr?.stress&&<p>Net refinance proceeds: <strong>{fmt(brrrr.stress.netProceeds)}</strong>; cash remaining in project: <strong>{fmt(brrrr.stress.remainingCash)}</strong>.</p>}</section>}
 </>}
 </section>
 {!isBrrrr&&<RentalHoldProjection key={String(mode)} input={parseRentalFields(rentalDefaults,raw)} hydrated={hydrated}/>}
 </section>;
}