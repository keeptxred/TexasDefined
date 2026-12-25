import {estimateRentVsBuy,type RentVsBuyInputs,type RentVsBuyEstimate} from './rent-vs-buy.ts';
export const COST_TIE_CENTS=0.005;
type Side='buying'|'renting'|'tie';
export type TrajectoryRow={month:number;year:number;estimate:RentVsBuyEstimate;side:Side;opportunity:null|{renterSavings:number;ownerSavings:number;signedSaleEquity:number;buyerEndingWealth:number;renterEndingWealth:number;buyerWealthAdvantage:number}};
export type Transition={fromMonth:number;toMonth:number;from:Side;to:Side};
const side=(difference:number):Side=>difference>COST_TIE_CENTS?'buying':difference<-COST_TIE_CENTS?'renting':'tie';
export function summarizeTrajectory(rows:TrajectoryRow[]){
 const firstBuyingOrTie=rows.find(row=>row.side!=='renting')??null;
 const transitions:Transition[]=[];
 for(let i=1;i<rows.length;i++){const a=rows[i-1],b=rows[i];if(a.side!==b.side)transitions.push({fromMonth:a.month,toMonth:b.month,from:a.side,to:b.side})}
 return {firstBuyingOrTie,transitions};
}
const expectedKeys=['monthlyRent','annualRentGrowthRate','monthlyRentersInsurance','homePrice','downPayment','mortgageRate','loanTermYears','propertyTaxRate','annualHomeInsurance','annualMaintenanceRate','monthlyHoa','buyerClosingCostRate','sellerClosingCostRate','comparisonYears','annualAppreciationRate'] as const;
const growth=['annualRentGrowthRate','annualAppreciationRate'] as const;
const rates=['mortgageRate','annualMaintenanceRate','buyerClosingCostRate','sellerClosingCostRate'] as const;
function issues(input:RentVsBuyInputs,opportunityRate:number|null):string[]{
 const errors:string[]=[];
 for(const key of expectedKeys){const v=input[key];if(!Number.isFinite(v)){errors.push(key+' must be a finite value.');continue}
  if(growth.some(k=>k===key)){if(v< -99.9||v>100)errors.push(key+' must be between −99.9% and 100%.')}
  else if(rates.some(k=>k===key)){if(v<0||v>100)errors.push(key+' must be between 0% and 100%.')}
  else if(key==='propertyTaxRate'){if(v<0||v>20)errors.push('propertyTaxRate must be between 0 and 20%.')}
  else if(key==='loanTermYears'||key==='comparisonYears'){if(v<1||v>50)errors.push(key+' must be between 1 and 50 years.')}
  else if(v<0||v>100_000_000)errors.push(key+' must be between zero and $100 million.');
 }
 if(input.homePrice<=0)errors.push('Home price must be greater than zero.');
 if(input.downPayment>input.homePrice)errors.push('Down payment cannot exceed home price.');
 if(input.mortgageRate>0&&input.mortgageRate<0.0001)errors.push('Use zero or at least 0.0001% for numerical stability.');
 if(opportunityRate!==null&&(!Number.isFinite(opportunityRate)||opportunityRate< -99.9||opportunityRate>100))errors.push('Enter a finite after-cost annual savings return between −99.9% and 100%.');
 return errors;
}
export function estimateRentVsBuyTrajectory(input:RentVsBuyInputs,opportunityRate:number|null=null){
 const errors=issues(input,opportunityRate);
 if(errors.length)return {errors,rows:[] as TrajectoryRow[],firstBuyingOrTie:null,transitions:[] as Transition[]};
 const horizon=Math.round(input.comparisonYears*12),rows:TrajectoryRow[]=[];
 const upfront=input.downPayment+input.homePrice*input.buyerClosingCostRate/100;
 let renterSavings=upfront,ownerSavings=0,previousRenterCost=0,previousOwnerOutflow=upfront;
 const growthFactor=opportunityRate===null?1:Math.pow(1+opportunityRate/100,1/12);
 // With opportunity off, only annual checkpoints execute. With it on, use the
 // existing engine at every elapsed month; incremental cash costs are derived
 // from cumulative outputs, not a second mortgage or appreciation model.
 for(let month=opportunityRate===null?Math.min(12,horizon):1;month<=horizon;){
  const checkpoint=month%12===0||month===horizon;
  const estimate=estimateRentVsBuy({...input,comparisonYears:month/12});
  let opportunity:TrajectoryRow['opportunity']=null;
  if(opportunityRate!==null){
   const rentCash=estimate.renterCost-previousRenterCost,ownerCash=estimate.ownerCashOutflow-previousOwnerOutflow;
   const cashDifference=ownerCash-rentCash;
   renterSavings=renterSavings*growthFactor+Math.max(0,cashDifference);
   ownerSavings=ownerSavings*growthFactor+Math.max(0,-cashDifference);
   previousRenterCost=estimate.renterCost;previousOwnerOutflow=estimate.ownerCashOutflow;
   // Unlike the legacy cost display, the advanced wealth comparison includes a sale shortfall.
   const signedSaleEquity=estimate.futureHomeValue-estimate.remainingLoanBalance-estimate.sellingCosts;
   const buyerEndingWealth=ownerSavings+signedSaleEquity;
   opportunity={renterSavings,ownerSavings,signedSaleEquity,buyerEndingWealth,renterEndingWealth:renterSavings,buyerWealthAdvantage:buyerEndingWealth-renterSavings};
  }
  if(checkpoint)rows.push({month,year:month/12,estimate,side:side(estimate.difference),opportunity});
  if(month===horizon)break;
  month=opportunityRate===null?Math.min(month+12,horizon):month+1;
 }
 if(rows.some(row=>Object.values(row.estimate).some(v=>!Number.isFinite(v))||row.opportunity&&Object.values(row.opportunity).some(v=>!Number.isFinite(v))))return {errors:['This extreme combination produced an unbounded result. Enter a smaller scenario.'],rows:[] as TrajectoryRow[],firstBuyingOrTie:null,transitions:[] as Transition[]};
 return {errors,rows,...summarizeTrajectory(rows)};
}
