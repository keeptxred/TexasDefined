import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseFriscoRates,planFriscoRateRefresh,SOURCE,FILE} from './refresh-frisco-municipal-tax.mjs';
const header=year=>`<h3>City of Frisco Tax Rates (For Fiscal Year ${year})</h3><a href="/DocumentCenter/View/42924/Adoption-of-FY27-Tax-Rate-Notice-PDF">NOTICE - Adoption of FY${String(year).slice(2)} Tax Rate (PDF)</a>`;
const table=(county,rate)=>`<table class="telerik-reTable-2 fr-alternate-rows"><thead><tr><th>Taxing Entity</th><th>Tax Rate</th></tr></thead><tbody><tr><td data-label="Taxing Entity">City of Frisco</td><td data-label="Tax Rate">${rate}</td></tr><tr><td>${county}</td><td>0.151414</td></tr><tr><td>Frisco Independent School District</td><td>1.019400<br></td></tr></tbody></table>`;
const snapshot=(year=2027,left='0.425517',right=left)=>header(year)+table('Collin County',left)+table('Denton County',right);
const loaded=readFileSync(FILE,'utf8');
const actual='export const friscoCityAuthorityProfile: CityAuthorityProfile = {"faq":"The city’s adopted FY 2027 rate is $0.425517 per $100 of taxable value.","example":"Using the adopted FY 2027 municipal rate of $0.425517 per $100 and a hypothetical $500,000 taxable value gives about $2,128 in city tax, rounded to the nearest dollar."};\nexport const mckinneyCityAuthorityProfile: CityAuthorityProfile = {};';
test('actual checked-in Frisco claims reconcile without edits to unrelated text',()=>{
  const m=loaded.match(/The city’s adopted FY (20\d{2}) rate is \$(0\.\d{6}) per \$100/);
  assert.ok(m);assert.deepEqual(planFriscoRateRefresh(loaded,{year:Number(m[1]),rate:m[2]}),{content:loaded,changes:0});
});
test('recognized county table shape from Dec24 browser evidence',()=>assert.deepEqual(parseFriscoRates(snapshot()),{year:2027,rate:'0.425517'}));
test('official source and two county rows are mandatory',()=>{
  for(const bad of [snapshot(2027,'0.425517','0.435517'),header(2027)+table('Collin County','0.425517'),snapshot().replace('Taxing Entity','Entity'),snapshot().replace('Adoption of FY27','Adoption of FY26'),snapshot().replace('0.425517','1.425517'),snapshot()+table('Collin County','0.425517')])
    assert.throws(()=>parseFriscoRates(bad));
  assert.throws(()=>parseFriscoRates(snapshot(),'https://example.com/'));
});
test('unchanged current official rate does not restamp or write',()=>assert.deepEqual(planFriscoRateRefresh(actual,parseFriscoRates(snapshot())),{content:actual,changes:0}));
test('substantive rate updates only the two exact Frisco slots and recalculates example',()=>{
  const observed=parseFriscoRates(snapshot(2027,'0.430000'));
  const next=planFriscoRateRefresh(actual,observed);
  assert.equal(next.changes,2);
  assert.match(next.content,/FY 2027 rate is \$0\.430000/);
  assert.match(next.content,/hypothetical \$500,000 taxable value gives about \$2,150/);
  const boundary='export const mckinneyCityAuthorityProfile';
  assert.equal(next.content.split(boundary)[1],actual.split(boundary)[1]);
  assert.equal(next.content.replaceAll('0.430000','0.425517').replace('$2,150','$2,128'),actual);
});
test('drift, old year and malformed observations fail closed',()=>{
  assert.throws(()=>planFriscoRateRefresh(actual,{year:2026,rate:'0.425517'}));
  assert.throws(()=>planFriscoRateRefresh(actual,{year:2027,rate:'0.4'}));
  assert.throws(()=>planFriscoRateRefresh(actual.replace('$2,128','$2,999'),{year:2027,rate:'0.430000'}));
});
