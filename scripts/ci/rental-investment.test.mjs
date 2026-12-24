import test from 'node:test';import assert from 'node:assert/strict';
import {calculateRental,calculateBrrrr,rentalDefaults,brrrrDefaults,parseRentalFields} from '../../src/lib/financial/rental-investment.ts';
import {calculateMonthlyPrincipalInterest} from '../../src/lib/financial/mortgage.ts';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
test('rental golden operating waterfall and shared mortgage parity',()=>{
 const x={...rentalDefaults,price:200000,down:50000,closing:5000,initialRepairs:5000,monthlyRent:2000,vacancy:10,annualTax:3000,annualInsurance:1200,monthlyHoa:50,monthlyMaintenance:100,monthlyManagement:100,monthlyOther:50,monthlyReserve:100,rate:0,term:25,monthlyLoanExtras:0};
 const out=calculateRental(x);assert.deepEqual(out.issues,[]);const r=out.result;close(r.scheduledRent,24000);close(r.vacancyLoss,2400);close(r.operatingExpenses,7800);close(r.noi,13800);close(r.monthlyPI,500);close(r.cashFlow,6600);close(r.monthlyCashFlow,550);close(r.capRate,6.9);close(r.cashOnCash,11);close(r.operatingDscr,2.3);close(r.afterReserveDscr,2.1);close(r.grossRentToHousing,2000/900);
 close(calculateRental({...rentalDefaults}).result.monthlyPI,calculateMonthlyPrincipalInterest(200000,6.5,30));assert.ok(out.stress.monthlyCashFlow<r.monthlyCashFlow);
});
test('zero rent, all cash, full vacancy, invalid and blank states remain distinct',()=>{
 const all=calculateRental({...rentalDefaults,down:rentalDefaults.price,monthlyRent:0,vacancy:100});assert.equal(all.result.monthlyPI,0);assert.equal(all.result.operatingDscr,null);assert.equal(all.result.grossRentToHousing,null);assert.ok(all.result.cashFlow<0);
 for(const invalid of [{price:0},{down:1e7},{term:0},{term:1.5},{vacancy:101},{annualTax:-1},{rate:Infinity},{rate:1e-15},{monthlyRent:NaN},{annualInsurance:undefined}])assert.equal(calculateRental({...rentalDefaults,...invalid}).result,null);
 const fields=Object.fromEntries(Object.entries(rentalDefaults).map(([k,v])=>[k,String(v)]));assert.equal(calculateRental(parseRentalFields(rentalDefaults,{...fields,monthlyRent:''})).result,null);assert.equal(calculateRental(parseRentalFields(rentalDefaults,{...fields,monthlyRent:'0'})).result.scheduledRent,0);
});
test('BRRRR capital waterfall, negative remaining cash not profit and refinance stress',()=>{
 const x={...brrrrDefaults,purchase:100000,acquisitionLoan:70000,acquisitionClosing:5000,rehab:20000,holding:5000,payoff:65000,appraised:200000,refiLtv:75,refiCosts:5000};
 const r=calculateBrrrr(x);assert.deepEqual(r.issues,[]);close(r.result.costBasis,130000);close(r.result.initialCash,60000);close(r.result.refiPrincipal,150000);close(r.result.netProceeds,80000);close(r.result.remainingCash,-20000);close(r.result.equity,50000);assert.equal(r.result.cashOnCash,null);close(r.result.monthlyPI,calculateMonthlyPrincipalInterest(150000,x.refiRate,x.refiTerm));assert.ok(r.stress.netProceeds<r.result.netProceeds);assert.ok(r.stress.remainingCash>r.result.remainingCash);
 const low=calculateBrrrr({...x,refiLtv:0});close(low.result.netProceeds,-70000);close(low.result.remainingCash,130000);assert.equal(low.result.operatingDscr,null);assert.equal(calculateBrrrr({...x,appraised:0}).result,null);assert.equal(calculateBrrrr({...x,acquisitionLoan:0,payoff:1}).result,null);assert.equal(calculateBrrrr({...x,refiLtv:101}).result,null);
});