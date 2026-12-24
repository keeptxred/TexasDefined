export type SellerInputs = {
  salePrice: number; mortgagePayoff: number; otherLiens: number; brokerPercent: number;
  brokerFlat: number; buyerConcessions: number; titleQuote: number; settlementFees: number;
  hoaFees: number; repairsAtClosing: number; otherCosts: number; annualTax: number;
  taxAlreadyPaid: number; closingDate: string; priorReceipts: number;
};
export type RenovationInputs = { projectCost: number; contingencyCost: number; carryingCost: number; addedSaleCost: number; saleFeePercent: number; resaleLift: number };
export const SELLER_EXAMPLE: SellerInputs = { salePrice: 400000, mortgagePayoff: 240000, otherLiens: 0, brokerPercent: 4, brokerFlat: 0, buyerConcessions: 3000, titleQuote: 2000, settlementFees: 1000, hoaFees: 250, repairsAtClosing: 1000, otherCosts: 500, annualTax: 7300, taxAlreadyPaid: 0, closingDate: '2027-06-30', priorReceipts: 0 };
export const RENOVATION_EXAMPLE = { projectCost: 18000, contingencyCost: 2000, carryingCost: 600, addedSaleCost: 0, saleFeePercent: 4, lowLift: 10000, baseLift: 18000, highLift: 28000 };
const MAX_DOLLARS=100_000_000;
function validDollars(value:number, signed=false) {
  return Number.isFinite(value) && Math.abs(value)<=MAX_DOLLARS && (signed || value>=0);
}
const cents=(v:number)=>Math.round((Math.abs(v)+Number.EPSILON)*100)*Math.sign(v);
const dollars=(v:number)=>v/100;
export function sellerTaxProration(annual:number, alreadyPaid:number, closingDate:string) {
  if(!validDollars(annual)||!validDollars(alreadyPaid)||!/^\d{4}-\d{2}-\d{2}$/.test(closingDate)) return null;
  const year=Number(closingDate.slice(0,4));
  if(year<1900||year>2200)return null;
  const utc=Date.parse(closingDate+'T00:00:00.000Z');
  if(!Number.isFinite(utc)||new Date(utc).toISOString().slice(0,10)!==closingDate)return null;
  const start=Date.UTC(year,0,1),end=Date.UTC(year+1,0,1),day=86_400_000;
  const days=(utc-start)/day+1,yearDays=(end-start)/day;
  const share=Math.round(cents(annual)*days/yearDays);
  return {days,yearDays,sellerTaxShare:dollars(share),taxAdjustment:dollars(share-cents(alreadyPaid))};
}
export function calculateSellerProceeds(input: SellerInputs) {
  const fields = ['salePrice','mortgagePayoff','otherLiens','brokerFlat','buyerConcessions','titleQuote','settlementFees','hoaFees','repairsAtClosing','otherCosts','annualTax','taxAlreadyPaid','priorReceipts'] as const;
  const errors:string[]=[];
  for(const f of fields) if(!validDollars(input[f]))errors.push(f);
  if(input.salePrice<=0)errors.push('salePrice');
  if(!Number.isFinite(input.brokerPercent)||input.brokerPercent<0||input.brokerPercent>100)errors.push('brokerPercent');
  if(input.taxAlreadyPaid>input.annualTax)errors.push('taxAlreadyPaid');
  if(input.priorReceipts>input.salePrice)errors.push('priorReceipts');
  const proration=sellerTaxProration(input.annualTax,input.taxAlreadyPaid,input.closingDate);
  if(!proration)errors.push('closingDate');
  if(errors.length||!proration)return {ok:false as const,errors:[...new Set(errors)]};
  const broker=Math.round(cents(input.salePrice)*input.brokerPercent/100)+cents(input.brokerFlat);
  const payoff=cents(input.mortgagePayoff)+cents(input.otherLiens);
  const costs=broker+cents(input.buyerConcessions)+cents(input.titleQuote)+cents(input.settlementFees)+cents(input.hoaFees)+cents(input.repairsAtClosing)+cents(input.otherCosts)+cents(proration.taxAdjustment);
  const net=cents(input.salePrice)-payoff-costs,closing=net-cents(input.priorReceipts);
  return {ok:true as const,...proration,broker:dollars(broker),payoff:dollars(payoff),closingCosts:dollars(costs),netTransactionProceeds:dollars(net),cashAtClosing:dollars(closing),cashNeeded:dollars(Math.max(0,-closing))};
}
export function calculateRenovationReturn(input:RenovationInputs) {
  const expenses=['projectCost','contingencyCost','carryingCost','addedSaleCost'] as const;
  if(expenses.some(f=>!validDollars(input[f]))||!validDollars(input.resaleLift,true)||!Number.isFinite(input.saleFeePercent)||input.saleFeePercent<0||input.saleFeePercent>99.99)return null;
  const project=cents(input.projectCost)+cents(input.contingencyCost)+cents(input.carryingCost);
  const lift=cents(input.resaleLift);
  // Sale fee change may be negative when modeled sale price is lower; that offsets part of the lost proceeds.
  const feeAt=(amount:number)=>Math.sign(amount)*Math.round(Math.abs(amount)*input.saleFeePercent/100);
  const variableFeeDelta=feeAt(lift);
  const other=cents(input.addedSaleCost);
  const net=lift-variableFeeDelta-other-project;
  const netLift=lift-variableFeeDelta-other;
  // Solve the first whole cent whose rounded fee leaves enough to cover cost.
  // The continuous quotient provides a safe upper bound, then binary search
  // handles exact fee rounding at the boundary without claiming a higher price is required.
  let lo=0, hi=Math.ceil((project+other)/(1-input.saleFeePercent/100))+1;
  while(lo<hi){const mid=Math.floor((lo+hi)/2);if(mid-feeAt(mid)>=project+other)hi=mid;else lo=mid+1}
  return {totalProjectCost:dollars(project),variableFeeDelta:dollars(variableFeeDelta),netSaleLift:dollars(netLift),netImpact:dollars(net),
    grossRecoupPercent:project===0?null:lift/project*100,
    netReturnPercent:project===0?null:net/project*100,
    breakEvenLift:dollars(lo)};
}
export const parseCalculatorNumber=(value:string)=>value.trim()===''?Number.NaN:Number(value);
export function calculatorCsv(rows:readonly (readonly (string|number)[])[]) {
  return rows.map(row=>row.map(cell=>{const v=String(cell);return '"'+v.replaceAll('"','""')+'"'}).join(',')).join('\r\n')+'\r\n';
}
