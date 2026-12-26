import test from 'node:test';import assert from 'node:assert/strict';
import {rentalDefaults,calculateRental} from '../../src/lib/financial/rental-investment.ts';
import {headers,template,exampleCsv,csvRow,parseScreeningCsv,screenScenarios,exportScreened,MAX_ROWS} from '../../src/lib/financial/investor-scenario-screener.ts';
const line=(label,county,overrides={})=>[label,county,...Object.values({...rentalDefaults,...overrides})].join(',');
const noFilters={query:'',minGrossYield:null,minCashFlow:null,minDscr:null,maxPrice:null,sort:'monthlyCashFlow',ascending:false};
test('exact rental engine parity, gross yield, county filter and sorting',()=>{
 const data=parseScreeningCsv(exampleCsv);assert.equal(data.errors.length,0);assert.equal(data.rows.length,2);
 for(const r of data.rows){const x=calculateRental(r.input).result;assert.equal(r.noi,x.noi);assert.equal(r.monthlyCashFlow,x.monthlyCashFlow);assert.equal(r.capRate,x.capRate);assert.equal(r.cashOnCash,x.cashOnCash);assert.equal(r.operatingDscr,x.operatingDscr);assert.equal(r.grossYield,r.input.monthlyRent*1200/r.input.price)}
 const rows=parseScreeningCsv(template+line('A','Harris',{price:200000,down:200000})+'\n'+line('B','Bexar',{price:400000,down:100000})+'\n'+line('C','Harris',{price:100000,down:50000})).rows;
 assert.deepEqual(screenScenarios(rows,{...noFilters,query:'hARRIS',sort:'price',ascending:true}).map(x=>x.scenario),['C','A']);
 assert.equal(screenScenarios(rows,{...noFilters,query:'A',minDscr:0}).some(x=>x.scenario==='A'),false);
 assert.equal(screenScenarios(rows,{...noFilters,minGrossYield:20}).length,1);
 assert.equal(screenScenarios(rows,{...noFilters,maxPrice:100000}).length,1);
 assert.equal(screenScenarios(rows,{...noFilters,minCashFlow:1e7}).length,0);
 for(const ascending of [false,true])assert.equal(screenScenarios(rows,{...noFilters,sort:'operatingDscr',ascending}).at(-1).scenario,'A');
});
test('CSV exact strict syntax, malformed/blank invalid, zero valid and bounded batch',()=>{
 assert.deepEqual(csvRow('"A, B","C""D"'),['A, B','C"D']);assert.equal(csvRow('"abcd'),null);assert.equal(csvRow('"abc"x,z'),null);
 assert.equal(parseScreeningCsv('name,address\nx,y').rows.length,0);assert.equal(parseScreeningCsv('x'.repeat(100001)).rows.length,0);
 const bad=line('bad','Texas',{monthlyRent:''}),good=line('"A, B"','Harris',{monthlyRent:0});
 const r=parseScreeningCsv('\uFEFF'+template+bad+'\r\n'+good);assert.equal(r.rows.length,1);assert.equal(r.rows[0].scenario,'A, B');assert.equal(r.rows[0].grossYield,0);assert.ok(r.errors[0].includes('monthlyRent'));
 for(const x of [line('bad','Harris',{price:-1}),line('bad','Harris',{vacancy:101}),line('bad','Harris',{annualInsurance:'1e6'}),line('bad','Harris',{annualTax:'$500'})])assert.equal(parseScreeningCsv(template+x).rows.length,0);
 assert.equal(parseScreeningCsv(template+Array(MAX_ROWS+1).fill(good).join('\n')).rows.length,0);
});
test('safe CSV export and unavailable ratios are blank, not zero',()=>{
 const r=parseScreeningCsv(template+line('=1+1','@Harris',{down:250000})).rows;assert.equal(r.length,1);assert.equal(r[0].operatingDscr,null);
 const csv=exportScreened(r);assert.ok(csv.includes('"\'=1+1","\'@Harris"'));assert.ok(csv.endsWith(','));assert.ok(!csv.includes('NaN'));
});