import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateRentalHold} from '../../src/lib/financial/rental-hold.ts';
import {calculateRental,rentalDefaults} from '../../src/lib/financial/rental-investment.ts';
import {buildAmortizationSchedule} from '../../src/lib/financial/mortgage.ts';
const a={years:5,rentGrowth:0,costGrowth:0,valueGrowth:0,sellingCostRate:0};
const close=(n,m)=>assert.ok(Math.abs(n-m)<0.01,`${n} != ${m}`);
test('first-year unchanged and five-year amortization/cumulative equity',()=>{
 const base=calculateRental(rentalDefaults).result;
 const rows=calculateRentalHold(rentalDefaults,a).rows;
 assert.equal(rows.length,5);
 close(rows[0].annualCashFlow,base.cashFlow);
 close(rows[4].cumulativeCashFlow,base.cashFlow*5);
 const schedule=buildAmortizationSchedule({principal:base.principal,annualRatePercent:rentalDefaults.rate,termYears:rentalDefaults.term});
 close(rows[4].endingBalance,schedule[59].endingBalance);
 close(rows[4].equity,rentalDefaults.price-rows[4].endingBalance);
 close(rows[4].netResult,rows[4].cumulativeCashFlow+rows[4].equity-base.cash);
 close(rows[4].totalReturnOnInitialCash,100*rows[4].netResult/base.cash);
});
test('explicit growth timing, sale costs, signed equity and negative cash are independent',()=>{
 const rows=calculateRentalHold(rentalDefaults,{...a,rentGrowth:-10,costGrowth:20,valueGrowth:-50,sellingCostRate:6}).rows;
 close(rows[0].monthlyRent,rentalDefaults.monthlyRent);
 close(rows[1].monthlyRent,rentalDefaults.monthlyRent*.9);
 close(rows[1].annualOperatingAndReserve,rows[0].annualOperatingAndReserve*1.2);
 close(rows[0].value,rentalDefaults.price*.5);
 assert.ok(rows[0].equity<0&&rows[0].netSale<0&&rows[4].cumulativeCashFlow<0&&rows[4].netResult<0);
 close(rows[0].sellingCosts,rows[0].value*.06);
});
test('cash purchase, zero rent, no debt, reserve retained at sale',()=>{
 const i={...rentalDefaults,down:rentalDefaults.price,monthlyRent:0};
 const base=calculateRental(i).result;
 const rows=calculateRentalHold(i,a).rows;
 assert.ok(rows.every(r=>r.debt===0&&r.endingBalance===0&&r.annualCashFlow<0));
 close(rows[4].netResult,base.cashFlow*5+i.price-base.cash);
});
test('zero cash denominator, 100% vacancy, and payoff in first year',()=>{
 const i={...rentalDefaults,down:0,closing:0,initialRepairs:0,rate:0,term:1,vacancy:100,monthlyLoanExtras:100};
 const rows=calculateRentalHold(i,a).rows;
 assert.equal(rows[0].annualCashOnInitialCash,null);assert.equal(rows[0].totalReturnOnInitialCash,null);
 close(rows[0].debt,i.price+1200);
 assert.equal(rows[1].debt,0);assert.equal(rows[1].endingBalance,0);assert.equal(rows[1].equity,i.price);
});
test('invalid base, invalid assumption bounds and unreliable high-rate schedule fail closed',()=>{
 for(const change of [{years:0},{years:21},{years:1.5},{rentGrowth:NaN},{costGrowth:Infinity},{valueGrowth:-51},{sellingCostRate:-1},{sellingCostRate:101}]){
   const got=calculateRentalHold(rentalDefaults,{...a,...change});assert.equal(got.rows,null);assert.ok(got.error);
 }
 for(const i of [{...rentalDefaults,monthlyRent:NaN},{...rentalDefaults,down:300000},{...rentalDefaults,rate:100,term:50},{...rentalDefaults,rate:0.00001},{...rentalDefaults,down:rentalDefaults.price-0.001}]){
   const got=calculateRentalHold(i,a);assert.equal(got.rows,null);assert.ok(got.error);
 }
});
test('existing base result immutable after hold calculation',()=>{
 const before=calculateRental(rentalDefaults);
 const input=structuredClone(rentalDefaults), assumptions=structuredClone(a);
 calculateRentalHold(input,assumptions);
 assert.deepEqual(input,rentalDefaults);assert.deepEqual(assumptions,a);assert.deepEqual(calculateRental(rentalDefaults),before);
});
