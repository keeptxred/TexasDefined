import {useEffect,useState} from 'react';
import {SELLER_EXAMPLE, RENOVATION_EXAMPLE, calculateSellerProceeds, calculateRenovationReturn, parseCalculatorNumber, calculatorCsv, type SellerInputs} from '@/lib/financial/seller-proceeds';
const money = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const percent = new Intl.NumberFormat('en-US',{style:'percent',maximumFractionDigits:1});
const moneyText=(n:number)=>money.format(n);
const percentage=(n:number|null)=>n===null?'Not defined':percent.format(n/100);
const inputClass='mt-1 w-full min-w-0 rounded-md border border-border bg-background p-2 text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary';
const panelClass='min-w-0 rounded-lg border border-border bg-surface p-4 sm:p-6';
const rowsClass='space-y-3 text-sm';
const SellerFields = [
  ['salePrice','Sale price ($)'],['mortgagePayoff','Mortgage payoff quote ($)'],['otherLiens','Other lien payoffs ($)'],
  ['brokerPercent','Seller-paid brokerage (%)'],['brokerFlat','Seller-paid brokerage flat amount ($)'],['buyerConcessions','Other buyer concessions ($)'],
  ['titleQuote','Seller title policy / fee quote ($)'],['settlementFees','Other settlement / deed fees ($)'],['hoaFees','HOA fees / dues adjustment ($)'],
  ['repairsAtClosing','Repair credits at closing ($)'],['otherCosts','Other seller costs at closing ($)'],
  ['annualTax','Estimated full-year property tax ($)'],['taxAlreadyPaid','Current-year tax already paid by seller ($)'],
  ['closingDate','Closing date'],['priorReceipts','Sale proceeds received earlier ($)'],
] as const;
type SellerDraft=Record<keyof SellerInputs,string>;
function sellerDraft(x:SellerInputs):SellerDraft {return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,String(v)])) as SellerDraft}
function sellerInput(s:SellerDraft):SellerInputs {return Object.fromEntries(Object.entries(s).map(([k,v])=>[k,k==='closingDate'?v:parseCalculatorNumber(v)])) as SellerInputs}
function downloadCsv(filename:string,rows:readonly (readonly (string|number)[])[]) {
  const url=URL.createObjectURL(new Blob([calculatorCsv(rows)],{type:'text/csv;charset=utf-8'}));
  const anchor=document.createElement('a');anchor.href=url;anchor.download=filename;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function Metric({name,value}:{name:string;value:string}) {return <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-2"><dt>{name}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>}
function SellerScenario({label,draft,setDraft}:{label:string;draft:SellerDraft;setDraft:(d:SellerDraft)=>void}) {
  const result=calculateSellerProceeds(sellerInput(draft));return <section className={panelClass} aria-label={'Scenario '+label}>
    <h2 className="font-display text-2xl">Scenario {label}</h2>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {SellerFields.map(([key,name])=><label key={key} className="block min-w-0 text-sm font-medium">{name}
        <input className={inputClass} aria-label={label+' '+name} type={key==='closingDate'?'date':'number'} min={key==='closingDate'?'1900-01-01':0} max={key==='closingDate'?'2200-12-31':key==='brokerPercent'?100:100000000} step={key==='closingDate'?undefined:0.01} value={draft[key]} onChange={e=>setDraft({...draft,[key]:e.currentTarget.value})}/>
      </label>)}
    </div>
    <div aria-live="polite" className="mt-6 rounded-md border border-border bg-background p-4">
      {!result.ok ? <p role="alert">Check these inputs before estimating: {SellerFields.filter(([k])=>result.errors.includes(k)).map(([,n])=>n).join(', ')}.</p> : <>
        <p className="text-sm font-medium">{result.cashAtClosing<0?'Estimated cash needed at closing':'Estimated cash received at closing'}</p>
        <p className="mt-1 break-words font-display text-3xl tabular-nums" data-testid={'seller-cash-'+label}>{moneyText(Math.abs(result.cashAtClosing))}</p>
        <dl className={'mt-4 '+rowsClass}>
          <Metric name="Total mortgage / lien payoff" value={moneyText(result.payoff)}/>
          <Metric name="Seller brokerage" value={moneyText(result.broker)}/>
          <Metric name={'Seller tax share ('+result.days+'/'+result.yearDays+' days)'} value={moneyText(result.sellerTaxShare)}/>
          <Metric name={result.taxAdjustment<0?'Tax adjustment (credit)':'Tax adjustment (charge)'} value={moneyText(result.taxAdjustment)}/>
          <Metric name="Net closing costs / tax adjustment" value={moneyText(result.closingCosts)}/>
          <Metric name="Modeled proceeds incl. prior receipts, before income tax" value={moneyText(result.netTransactionProceeds)}/>
        </dl>
      </>}
    </div>
  </section>
}
export function SellerProceedsCalculator(){
  const [hydrated,setHydrated]=useState(false);useEffect(()=>setHydrated(true),[]);
  const [a,setA]=useState(()=>sellerDraft(SELLER_EXAMPLE));
  const [b,setB]=useState(()=>sellerDraft({...SELLER_EXAMPLE,salePrice:410000,buyerConcessions:6000}));
  const ra=calculateSellerProceeds(sellerInput(a)),rb=calculateSellerProceeds(sellerInput(b));
  const both=ra.ok&&rb.ok;
  function exportComparison(){if(!ra.ok||!rb.ok)return;downloadCsv('texas-seller-proceeds.csv',[
    ['Input or result','Scenario A','Scenario B'],...SellerFields.map(([key,name])=>[name,a[key],b[key]]),
    ['Proration days',ra.days,rb.days],['Days in year',ra.yearDays,rb.yearDays],['Seller tax share',ra.sellerTaxShare,rb.sellerTaxShare],
    ['Tax charge (+) or credit (-)',ra.taxAdjustment,rb.taxAdjustment],['Brokerage',ra.broker,rb.broker],['Payoff',ra.payoff,rb.payoff],['Net settlement costs',ra.closingCosts,rb.closingCosts],
    ['Net transaction proceeds',ra.netTransactionProceeds,rb.netTransactionProceeds],['Closing cash signed',ra.cashAtClosing,rb.cashAtClosing],['Planning estimate; not settlement statement','',''],
  ])}
  return <div data-seller-proceeds-hydrated={hydrated?"true":"false"} className="space-y-4">
    <p className="text-sm leading-6 text-muted-foreground">All numbers are illustrative assumptions, not typical Texas charges. Replace them with your written payoff, contract, tax and settlement amounts. Enter zero only if a charge does not apply. Do not enter personal information.</p>
    <div className="grid gap-4 lg:grid-cols-2"><SellerScenario label="A" draft={a} setDraft={setA}/><SellerScenario label="B" draft={b} setDraft={setB}/></div>
    <section className={panelClass} aria-label="Compare seller scenarios">
      <h2 className="font-display text-2xl">Compare the offers</h2>
      <p className="mt-2" aria-live="polite" data-testid="seller-comparison">{both?('Scenario B modeled closing cash minus A: '+moneyText(rb.cashAtClosing-ra.cashAtClosing)+'. A negative difference means B leaves less closing cash.'):'Enter valid numbers in both scenarios to compare.'}</p>
      <div className="mt-4 flex flex-wrap gap-2"><button type="button" className="rounded-md border border-primary px-4 py-2 font-medium" onClick={()=>setB({...a})}>Copy A to B</button><button type="button" className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50" disabled={!both} onClick={exportComparison}>Download comparison CSV</button></div>
      <p className="mt-3 text-sm text-muted-foreground">Inputs stay in this tab; the download is generated locally. No loan IDs, addresses or contact information are requested.</p>
    </section>
  </div>
}
const RenovationFields=[['projectCost','Project budget ($)'],['contingencyCost','Contingency allowance ($)'],['carryingCost','Added holding / financing costs ($)'],['addedSaleCost','Added fixed selling costs ($)'],['saleFeePercent','Incremental sale-based fee (%)'],['lowLift','Lower resale price lift ($)'],['baseLift','Middle resale price lift ($)'],['highLift','Higher resale price lift ($)']] as const;
type RenoDraft=Record<(typeof RenovationFields)[number][0],string>;
export function RenovationReturnCalculator(){
  const [hydrated,setHydrated]=useState(false);useEffect(()=>setHydrated(true),[]);
  const [s,setS]=useState<RenoDraft>(()=>Object.fromEntries(Object.entries(RENOVATION_EXAMPLE).map(([k,v])=>[k,String(v)])) as RenoDraft);
  const n=(k:keyof RenoDraft)=>parseCalculatorNumber(s[k]);
  const base={projectCost:n('projectCost'),contingencyCost:n('contingencyCost'),carryingCost:n('carryingCost'),addedSaleCost:n('addedSaleCost'),saleFeePercent:n('saleFeePercent')};
  const values=[n('lowLift'),n('baseLift'),n('highLift')];
  const ordered=values[0]<=values[1]&&values[1]<=values[2];
  const results=values.map(resaleLift=>calculateRenovationReturn({...base,resaleLift}));
  const valid=ordered&&results.every(x=>x!==null);
  function exportReno(){if(!valid)return;downloadCsv('texas-renovation-scenarios.csv',[
    ['Input','Value'],...RenovationFields.map(([k,l])=>[l,s[k]]),['Scenario','Price lift','Project costs','Variable selling fee change','Net sale price benefit','Net impact','Gross cost recoup %','Net return %','Break-even lift'],
    ...results.flatMap((r,i)=>r?[[['Lower','Middle','Higher'][i],values[i],r.totalProjectCost,r.variableFeeDelta,r.netSaleLift,r.netImpact,r.grossRecoupPercent??'Not defined',r.netReturnPercent??'Not defined',r.breakEvenLift]]:[]),
  ])}
  return <div data-renovation-return-hydrated={hydrated?"true":"false"} className="space-y-4">
    <section className={panelClass}><h2 className="font-display text-2xl">Project budget and resale scenarios</h2><p className="mt-2 text-sm text-muted-foreground">Illustrative assumptions, never a valuation or a published average. Use local comparable evidence and project bids. You may enter a negative resale lift.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">{RenovationFields.map(([key,label])=><label className="block min-w-0 text-sm font-medium" key={key}>{label}<input className={inputClass} aria-label={label} type="number" min={key.endsWith('Lift')?-100000000:0} max={key==='saleFeePercent'?99.99:100000000} step="0.01" value={s[key]} onChange={e=>setS({...s,[key]:e.currentTarget.value})}/></label>)}</div>
    </section>
    <div aria-live="polite">
      {!valid?<p role="alert" className={panelClass}>Enter valid finite expenses and a sale-fee percent from 0 to 99.99; order the three resale price assumptions from lower to higher.</p>:<div className="grid gap-3 md:grid-cols-3">{results.map((r,i)=>r&&<section key={i} className={panelClass} aria-label={['Lower','Middle','Higher'][i]+' return'}>
        <h2 className="font-display text-xl">{['Lower','Middle','Higher'][i]} price lift</h2>
        <p className="mt-2 text-sm">Net financial impact</p><p className="break-words font-display text-3xl tabular-nums" data-testid={'reno-net-'+i}>{moneyText(r.netImpact)}</p>
        <dl className={'mt-4 '+rowsClass}><Metric name="Project / carry cost" value={moneyText(r.totalProjectCost)}/><Metric name="Incremental sale-fee change" value={moneyText(r.variableFeeDelta)}/><Metric name="Net sale lift after incremental fees" value={moneyText(r.netSaleLift)}/><Metric name="Gross cost recoupment" value={percentage(r.grossRecoupPercent)}/><Metric name="Net return on project cost" value={percentage(r.netReturnPercent)}/><Metric name="Break-even price lift" value={moneyText(r.breakEvenLift)}/></dl>
      </section>)}</div>}
    </div>
    <div className="flex flex-wrap gap-2"><button type="button" disabled={!valid} className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50" onClick={exportReno}>Download scenarios CSV</button></div>
  </div>
}
