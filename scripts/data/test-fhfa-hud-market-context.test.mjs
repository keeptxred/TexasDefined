import {test} from 'node:test';
import assert from 'node:assert/strict';
import {getFhfaTrend,getFhfaCoverage,formatAnnualChange,validateFhfaArea} from '../../src/lib/financial/fhfa-market-trends.ts';
import snapshot from '../../src/data/texas-fhfa-hpi.snapshot.json' with {type:'json'};
import {getHudRentBenchmark,hudRentCounties,hudRentSource} from '../../src/lib/financial/hud-rent-benchmark.ts';
test('official coverage and exact shared 254-county skeleton',()=>{
 for(const kind of ['county','zip5'])assert.ok(validateFhfaArea(kind,snapshot[kind]));
 assert.deepEqual(Object.keys(snapshot.county.rows).sort(),hudRentCounties.map(r=>r.geoid).sort());
 for(const c of hudRentCounties)assert.ok(getHudRentBenchmark(c.geoid,2));
 const cov=getFhfaCoverage('county');assert.equal(cov.possible,254);
 assert.equal(getFhfaCoverage('zip5').possible,Object.keys(snapshot.zip5.rows).length);
});
test('current snapshot controls: exact latest observation, gaps remain missing, HUD remains independent',()=>{
 if(snapshot.county.release==='2026-03-31') {
  assert.equal(getFhfaTrend('county','48201').observations.at(-1).annualChange,0.62);
  assert.equal(getFhfaTrend('county','48011').observations.at(-1).annualChange,null);
  assert.equal(getFhfaTrend('zip5','75001').observations.at(-1).annualChange,-3.05);
  assert.ok(getFhfaTrend('zip5','79922').crossState);
 }
 assert.ok(getHudRentBenchmark('48011',2));
 if(hudRentSource.fiscalYear===2027){
  assert.equal(getHudRentBenchmark('48011',0).monthlyGrossRent,797);
  assert.equal(getHudRentBenchmark('48011',2).monthlyGrossRent,1107);
 }
 assert.equal(getHudRentBenchmark('',2),null);
 assert.equal(getHudRentBenchmark('79922',2),null); // ZIP is never an inferred county
 assert.equal(getHudRentBenchmark('75001',2),null);

 assert.equal(getFhfaTrend('zip5','00000'),null);assert.equal(getFhfaTrend('county','75001'),null);
 assert.equal(formatAnnualChange(null),'Not published');assert.equal(formatAnnualChange(0),'0.00%');assert.equal(formatAnnualChange(-3.05),'-3.05%');
});
test('reject corrupted shape and nonpositive index; do not confuse zero change and absent',()=>{
 const bad=structuredClone(snapshot.county);
 bad.rows['48201'][0]=[0,0];assert.equal(validateFhfaArea('county',bad),false);
 const omitted=structuredClone(snapshot.county);delete omitted.rows['48001'];assert.equal(validateFhfaArea('county',omitted),false);
 const wrong=structuredClone(snapshot.zip5);wrong.coverage.latestIndex++;assert.equal(validateFhfaArea('zip5',wrong),false);
});
