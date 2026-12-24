import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateSellerProceeds as calc, sellerTaxProration as tax, calculateRenovationReturn as roi, SELLER_EXAMPLE as ex, calculatorCsv, parseCalculatorNumber} from '../../src/lib/financial/seller-proceeds.ts';
import {SELLER_FAQS, RENOVATION_FAQS, SELLER_SOURCES, RENOVATION_SOURCES} from '../../src/data/seller-planning-calculators.ts';
test('seller worked example: payoff, title, brokerage and exact date',()=>{
 const r=calc(ex);assert.equal(r.ok,true);assert.deepEqual([r.days,r.yearDays,r.sellerTaxShare,r.cashAtClosing],[181,365,3620,132630]);
 assert.equal(r.broker,16000);assert.equal(r.payoff,240000);assert.equal(r.closingCosts,27370);
});
test('exact 365 and leap 366 dates, inclusive contract model',()=>{
 assert.deepEqual(tax(365,0,'2027-01-01'),{days:1,yearDays:365,sellerTaxShare:1,taxAdjustment:1});
 assert.equal(tax(365,0,'2027-12-31').sellerTaxShare,365);
 assert.deepEqual(tax(366,0,'2028-02-29'),{days:60,yearDays:366,sellerTaxShare:60,taxAdjustment:60});
 assert.equal(tax(365,0,'2027-02-29'),null);assert.equal(tax(365,0,'2027-04-31'),null);
 assert.equal(tax(365,0,'2027-1-01'),null);assert.equal(tax(365,0,'2201-01-01'),null);
});
test('already paid tax creates credit, prior receipt changes closing cash only',()=>{
 const r=calc({...ex,taxAlreadyPaid:7300,priorReceipts:500});assert.equal(r.ok,true);
 assert.equal(r.taxAdjustment,-3680);assert.equal(r.netTransactionProceeds,139930);assert.equal(r.cashAtClosing,139430);
});
test('payoff exceeding price preserves negative cash requirement',()=>{
 const r=calc({...ex,mortgagePayoff:430000,brokerPercent:0});assert.equal(r.ok,true);assert.ok(r.cashAtClosing<0);assert.equal(r.cashNeeded,-r.cashAtClosing);
});
test('commissions are editable rate plus flat, precise signed cents',()=>{
 const r=calc({...ex,brokerPercent:0,brokerFlat:1234.56});assert.equal(r.ok,true);assert.equal(r.broker,1234.56);
 for(const bad of [{salePrice:0},{mortgagePayoff:-1},{brokerPercent:101},{brokerPercent:NaN},{taxAlreadyPaid:7301},{priorReceipts:400001},{annualTax:Infinity},{titleQuote:-5},{closingDate:'2027-02-29'}])assert.equal(calc({...ex,...bad}).ok,false);
 assert.ok(Number.isNaN(parseCalculatorNumber('')));
});
const renovation={projectCost:18000,contingencyCost:2000,carryingCost:600,addedSaleCost:0,saleFeePercent:4,resaleLift:18000};
test('renovation worked example and break-even',()=>{
 const r=roi(renovation);assert.equal(r.netImpact,-3320);assert.equal(r.totalProjectCost,20600);assert.equal(r.variableFeeDelta,720);assert.equal(r.breakEvenLift,21458.33);
 assert.equal(roi({...renovation,resaleLift:21458.33}).netImpact,0);assert.equal(roi({...renovation,resaleLift:21458.32}).netImpact,-0.01);
 assert.equal(roi({...renovation,resaleLift:28000}).netImpact,6280);
});
test('no added resale value, negative lift, zero spend and invalid inputs',()=>{
 assert.equal(roi({...renovation,resaleLift:0}).netImpact,-20600);
 assert.equal(roi({...renovation,resaleLift:-1000}).netImpact,-21560);
 const zero=roi({...renovation,projectCost:0,contingencyCost:0,carryingCost:0});assert.equal(zero.netReturnPercent,null);assert.equal(zero.grossRecoupPercent,null);
 assert.equal(roi({...renovation,saleFeePercent:100}),null);assert.equal(roi({...renovation,saleFeePercent:-1}),null);assert.equal(roi({...renovation,carryingCost:-1}),null);assert.equal(roi({...renovation,resaleLift:Infinity}),null);
});
test('CSV preserves quote escaping and negative values; source and FAQ coverage',()=>{
 assert.equal(calculatorCsv([['A "quote"',-100]]),'"A ""quote""","-100"\r\n');
 assert.equal(SELLER_FAQS.length,7);assert.equal(RENOVATION_FAQS.length,6);assert.equal(SELLER_SOURCES.length,6);assert.equal(RENOVATION_SOURCES.length,3);
 assert.ok([...SELLER_SOURCES,...RENOVATION_SOURCES].every(x=>x.url.startsWith('https://')));
});
