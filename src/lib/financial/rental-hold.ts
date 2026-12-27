import { buildAmortizationSchedule } from './mortgage.ts';
import { calculateRental, type RentalInputs } from './rental-investment.ts';

export type RentalHoldAssumptions = { years:number; rentGrowth:number; costGrowth:number; valueGrowth:number; sellingCostRate:number };
export function calculateRentalHold(input:RentalInputs, assumptions:RentalHoldAssumptions) {
  const base=calculateRental(input).result;
  if(!base)return {error:'Correct the rental scenario first.',rows:null};
  const {years,rentGrowth,costGrowth,valueGrowth,sellingCostRate}=assumptions;
  if(!Number.isInteger(years)||years<1||years>20||
     ![rentGrowth,costGrowth,valueGrowth].every(x=>Number.isFinite(x)&&x>=-50&&x<=50)||
     !Number.isFinite(sellingCostRate)||sellingCostRate<0||sellingCostRate>100)
    return {error:'Enter 1–20 whole years, annual changes from −50% to 50%, and selling costs from 0% to 100%.',rows:null};
  const amortization=buildAmortizationSchedule({principal:base.principal,annualRatePercent:input.rate,termYears:input.term});
  // Existing engine can lose precision at exceptionally high rates or tiny balances. Never
  // suggest a false release of debt: only a complete, finite schedule is usable here.
  if(base.principal>0 && (!amortization.length||amortization.length>input.term*12||
     amortization.some(r=>![r.payment,r.principal,r.interest,r.endingBalance].every(Number.isFinite)||r.payment<0||r.principal<0||r.endingBalance<0)||
     amortization[amortization.length-1].endingBalance>0.005))
    return {error:'The loan schedule cannot be resolved reliably for these inputs. No hold projection is shown.',rows:null};
  let cumulative=0;
  const rows=Array.from({length:years},(_,index)=>{
    const year=index+1;
    const debtRows=amortization.slice(index*12,year*12);
    const debt=debtRows.reduce((sum,r)=>sum+r.payment+input.monthlyLoanExtras,0);
    const monthlyRent=input.monthlyRent*(1+rentGrowth/100)**index;
    const annualOperatingAndReserve=(base.operatingExpenses+base.reserves)*(1+costGrowth/100)**index;
    const annualCashFlow=12*monthlyRent*(1-input.vacancy/100)-annualOperatingAndReserve-debt;
    cumulative+=annualCashFlow;
    const value=input.price*(1+valueGrowth/100)**year;
    const endingBalance=debtRows.length?debtRows[debtRows.length-1].endingBalance:0;
    const equity=value-endingBalance;
    const sellingCosts=value*sellingCostRate/100;
    const netSale=equity-sellingCosts;
    const netResult=cumulative+netSale-base.cash;
    return {year,monthlyRent,annualOperatingAndReserve,debt,annualCashFlow,cumulativeCashFlow:cumulative,value,endingBalance,equity,sellingCosts,netSale,netResult,
      annualCashOnInitialCash:base.cash>0?annualCashFlow/base.cash*100:null,
      totalReturnOnInitialCash:base.cash>0?netResult/base.cash*100:null};
  });
  if(rows.some(row=>Object.values(row).some(x=>x!==null&&!Number.isFinite(x))))
    return {error:'These assumptions exceed the supported numerical range.',rows:null};
  return {error:null,rows};
}
