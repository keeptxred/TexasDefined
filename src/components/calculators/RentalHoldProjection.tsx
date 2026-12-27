import {useState} from 'react';
import {calculateRentalHold,type RentalHoldAssumptions} from '@/lib/financial/rental-hold';
import type {RentalInputs} from '@/lib/financial/rental-investment';

const labels:[keyof RentalHoldAssumptions,string,number,number][]=[
 ['years','Whole years to hold',1,20],['rentGrowth','Annual rent change (%)',-50,50],
 ['costGrowth','Annual operating and reserve cost change (%)',-50,50],['valueGrowth','Annual property value change (%)',-50,50],
 ['sellingCostRate','Estimated total selling costs (% of sale price)',0,100]
];
const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const pct=(v:number|null)=>v===null?'Not applicable':v.toFixed(1)+'%';
const empty={years:'',rentGrowth:'',costGrowth:'',valueGrowth:'',sellingCostRate:''};
export function RentalHoldProjection({input,hydrated}:{input:RentalInputs;hydrated:boolean}){
 const [raw,setRaw]=useState<Record<keyof RentalHoldAssumptions,string>>(empty);
 const assumptions=Object.fromEntries(labels.map(([key])=>[key,raw[key].trim()!==''?Number(raw[key]):NaN])) as RentalHoldAssumptions;
 const complete=labels.every(([key])=>raw[key].trim()!=='');
 const result=complete?calculateRentalHold(input,assumptions):null;
 const last=result?.rows?.at(-1);
 return <details className="mt-8 rounded border border-border p-4" data-rental-hold-projection>
  <summary className="cursor-pointer text-lg font-semibold">Optional multi-year rental hold and sale scenario</summary>
  <p className="mt-3 text-sm">Enter your own assumptions, including zero if unchanged. Nothing is filled from market data. This is a nominal, before-income-tax illustration, not a property appraisal, rate or sale forecast. Year one uses the current rental income and costs; annual rent and costs change from year two, and property value changes from purchase at each year end.</p>
  <fieldset disabled={!hydrated} className="mt-4"><legend className="font-semibold">Hold assumptions</legend>
  <div className="mt-2 grid gap-3 sm:grid-cols-2">{labels.map(([key,label,min,max])=><div className="min-w-0" key={key}>
    <label className="block text-sm font-semibold" htmlFor={'rental-hold-'+key}>{label}</label>
    <input id={'rental-hold-'+key} type="number" min={min} max={max} step={key==='years'?1:'any'} value={raw[key]} className="mt-1 w-full min-w-0 rounded border border-border bg-background px-3 py-2" onChange={e=>setRaw(p=>({...p,[key]:e.target.value}))}/>
  </div>)}</div>
  <button type="button" className="mt-3 rounded border border-border px-3 py-2" onClick={()=>setRaw(empty)}>Clear hold assumptions</button>
  </fieldset>
  <div aria-live="polite" className="mt-4">
  {!complete?<p>Enter all five assumptions to see the multi-year scenario.</p>:result?.error?<p role="alert">{result.error}</p>:last&&<>
   <p className="font-semibold">At year {last.year}: cumulative spendable cash flow {money.format(last.cumulativeCashFlow)}; net sale proceeds {money.format(last.netSale)}; net result after initial cash {money.format(last.netResult)}.</p>
   <p className="text-sm">Cumulative nominal return on initial cash: {pct(last.totalReturnOnInitialCash)}. The denominator is your original down payment, closing costs and initial repairs; it does not include later cash shortfalls, so this is not an annualized or time-weighted return.</p>
   <div className="mt-4 max-w-full overflow-x-auto" tabIndex={0} aria-label="Scrollable annual rental hold calculations"><table className="w-full text-left text-sm"><caption className="text-left">Annual hold results and hypothetical year-end sale (rounded dollars)</caption><thead><tr>{['Year','Monthly rent','Annual costs + reserve','Annual debt charges','Annual cash flow','Cumulative cash flow','Value','Loan balance','Equity before sale','Selling costs','Net sale proceeds','Net result after initial cash','Annual cash / initial cash','Total return / initial cash'].map(x=><th className="p-2" scope="col" key={x}>{x}</th>)}</tr></thead><tbody>{result!.rows!.map(r=><tr className="border-t border-border" key={r.year}><th scope="row" className="p-2">{r.year}</th>{[r.monthlyRent,r.annualOperatingAndReserve,r.debt,r.annualCashFlow,r.cumulativeCashFlow,r.value,r.endingBalance,r.equity,r.sellingCosts,r.netSale,r.netResult].map((x,i)=><td className="whitespace-nowrap p-2" key={i}>{money.format(x)}</td>)}<td className="p-2">{pct(r.annualCashOnInitialCash)}</td><td className="p-2">{pct(r.totalReturnOnInitialCash)}</td></tr>)}</tbody></table></div>
  </>}
  </div>
  <p className="mt-3 text-sm">Vacancy stays at the entered percentage; all operating expenses including property tax, insurance and capital reserve change at the single cost rate. This is not a Texas tax appraisal forecast. Loan extras are held flat while the modeled loan is outstanding, then stop. The reserve is treated as unavailable cash throughout, including on sale. Equity is property value less loan balance; sale proceeds also subtract the entered selling costs. Negative amounts are retained. No federal income tax, depreciation, recapture, reinvestment, actual payoff quote or timing adjustments are calculated.</p>
  <p className="mt-2 text-sm">See the <a className="underline" href="https://www.consumerfinance.gov/ask-cfpb/how-does-paying-down-a-mortgage-work-en-1943/">CFPB amortization explanation</a>, <a className="underline" href="https://www.consumerfinance.gov/ask-cfpb/what-is-a-payoff-amount-and-is-it-the-same-as-my-current-balance-en-205/">CFPB payoff amount distinction</a> and <a className="underline" href="https://www.irs.gov/publications/p527">IRS rental property tax publication</a>. Confirm actual financing, costs and tax treatment with qualified professionals.</p>
 </details>;
}
