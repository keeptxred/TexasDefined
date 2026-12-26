import test from 'node:test';import assert from 'node:assert/strict';
import {estimateRentVsBuy} from '../../src/lib/rent-vs-buy.ts';
import {estimateRentVsBuyTrajectory,summarizeTrajectory} from '../../src/lib/rent-vs-buy-trajectory.ts';
const base={monthlyRent:2200,annualRentGrowthRate:3,monthlyRentersInsurance:25,homePrice:400000,downPayment:80000,mortgageRate:6.5,loanTermYears:30,propertyTaxRate:2.1,annualHomeInsurance:2400,annualMaintenanceRate:1,monthlyHoa:0,buyerClosingCostRate:3,sellerClosingCostRate:6,comparisonYears:7,annualAppreciationRate:3};
const allCash={...base,monthlyRent:1000,annualRentGrowthRate:0,monthlyRentersInsurance:0,homePrice:100000,downPayment:100000,mortgageRate:0,propertyTaxRate:0,annualHomeInsurance:0,annualMaintenanceRate:0,monthlyHoa:0,buyerClosingCostRate:15,sellerClosingCostRate:0,annualAppreciationRate:0,comparisonYears:3};
const close=(a,b)=>assert.ok(Math.abs(a-b)<0.0001,`${a} != ${b}`);
test('every annual checkpoint and final partial checkpoint equals existing stable engine',()=>{
 for(const input of [base,{...base,comparisonYears:1.25},{...base,comparisonYears:50,mortgageRate:0,loanTermYears:10,annualRentGrowthRate:-5,annualAppreciationRate:-2},{...allCash,comparisonYears:1.25}]){
  const x=estimateRentVsBuyTrajectory(input);assert.equal(x.errors.length,0);assert.equal(x.rows.at(-1).month,Math.round(input.comparisonYears*12));assert.deepEqual(x.rows.at(-1).estimate,estimateRentVsBuy(input));for(const r of x.rows){assert.deepEqual(r.estimate,estimateRentVsBuy({...input,comparisonYears:r.month/12}));assert.equal(r.opportunity,null)}
 }
});
test('first annual buying-or-tie checkpoint, no crossover, first checkpoint and multiple transitions',()=>{
 const x=estimateRentVsBuyTrajectory(allCash);assert.equal(x.firstBuyingOrTie.month,24);assert.deepEqual(x.rows.map(r=>r.side),['renting','buying','buying']);assert.equal(x.transitions.length,1);
 const no=estimateRentVsBuyTrajectory({...allCash,monthlyRent:0});assert.equal(no.firstBuyingOrTie,null);assert.equal(no.transitions.length,0);
 assert.equal(estimateRentVsBuyTrajectory({...allCash,buyerClosingCostRate:0}).firstBuyingOrTie.month,12);
 const partial=estimateRentVsBuyTrajectory({...allCash,comparisonYears:1.25});assert.equal(partial.firstBuyingOrTie.month,15);assert.equal(partial.firstBuyingOrTie.side,'tie');
 const summary=summarizeTrajectory([{month:12,side:'renting'},{month:24,side:'tie'},{month:36,side:'buying'},{month:48,side:'renting'},{month:60,side:'buying'}]);assert.equal(summary.transitions.length,4);assert.equal(summary.firstBuyingOrTie.month,24);
});
test('optional opportunity return is separately equal-budget with month-end contributions and no implicit assumed rate',()=>{
 const x={...allCash,homePrice:10000,downPayment:10000,monthlyRent:100,buyerClosingCostRate:0,comparisonYears:1};
 const zero=estimateRentVsBuyTrajectory(x,0).rows.at(-1).opportunity;close(zero.renterSavings,10000);close(zero.ownerSavings,1200);close(zero.buyerWealthAdvantage,1200);
 const annual=12,g=Math.pow(1+annual/100,1/12),pos=estimateRentVsBuyTrajectory(x,annual).rows.at(-1).opportunity;
 close(pos.renterSavings,11200);close(pos.ownerSavings,100*(Math.pow(g,12)-1)/(g-1));close(pos.buyerWealthAdvantage,pos.ownerSavings+10000-11200);
 const neg=estimateRentVsBuyTrajectory(x,-10).rows.at(-1).opportunity;close(neg.renterSavings,9000);assert.ok(neg.ownerSavings<1200);
 const underwater=estimateRentVsBuyTrajectory({...base,downPayment:0,annualAppreciationRate:-50,comparisonYears:1},0).rows.at(-1);assert.equal(underwater.estimate.endingSaleEquity,0);assert.ok(underwater.opportunity.signedSaleEquity<0);assert.equal(underwater.opportunity.buyerEndingWealth,underwater.opportunity.ownerSavings+underwater.opportunity.signedSaleEquity);
});
test('invalid values fail closed for new views without modifying legacy engine',()=>{
 for(const o of [{homePrice:0},{downPayment:500000},{monthlyRent:-1},{mortgageRate:NaN},{mortgageRate:1e-15},{annualAppreciationRate:-100},{loanTermYears:0},{comparisonYears:51},{comparisonYears:Infinity},{buyerClosingCostRate:101}]){const r=estimateRentVsBuyTrajectory({...base,...o});assert.ok(r.errors.length);assert.equal(r.rows.length,0)}
 for(const rate of [NaN,101,-100,Infinity])assert.ok(estimateRentVsBuyTrajectory(base,rate).errors.length);
 const extreme=estimateRentVsBuyTrajectory({...base,comparisonYears:50,annualAppreciationRate:100,annualRentGrowthRate:100},100);assert.equal(extreme.errors.length,0);assert.equal(extreme.rows.length,50);
});