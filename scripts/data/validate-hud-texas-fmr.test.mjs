import assert from 'node:assert/strict';
import {test} from 'node:test';
import snapshot from '../../src/data/hud-texas-fmr.snapshot.json' with { type: 'json' };
import {hudRentCounties,validateHudRentRows,getHudRentBenchmark,getHudStatewideRange} from '../../src/lib/financial/hud-rent-benchmark.ts';
test('all 254 exact counties and 1,270 published values are reachable',()=>{
 assert.equal(hudRentCounties.length,254);
 assert.equal(validateHudRentRows(snapshot.rows),true);
 for(let i=1;i<=507;i+=2)for(let b=0;b<=4;b++){
 const geoid='48'+String(i).padStart(3,'0');
 const source=snapshot.rows.find(r=>r.geoid===geoid);
 assert.equal(getHudRentBenchmark(geoid,b)?.monthlyGrossRent,source.rents[b]);
 }
});
test('exact metro areas and nonmetro benchmark',()=>{
 assert.equal(getHudRentBenchmark('48085',2)?.monthlyGrossRent,1807);
 assert.equal(getHudRentBenchmark('48113',2)?.areaCode,getHudRentBenchmark('48121',2)?.areaCode);
 assert.equal(getHudRentBenchmark('48439',2)?.monthlyGrossRent,1745);
 assert.equal(getHudRentBenchmark('48201',2)?.monthlyGrossRent,1497);
 assert.equal(getHudRentBenchmark('48453',2)?.monthlyGrossRent,1817);
 assert.equal(getHudRentBenchmark('48301',2)?.metro,false);
 assert.equal(getHudRentBenchmark('48301',2)?.monthlyGrossRent,1078);
 assert.deepEqual(getHudStatewideRange(2),{minimum:1014,maximum:1817,countyCount:254,areaCount:215});
});
test('invalid user input is rejected, and no interpolation',()=>{for(const v of [-1,5,1.2,NaN,Infinity,'2'])assert.equal(getHudRentBenchmark('48085',v),null);assert.equal(getHudRentBenchmark('Collin',2),null);assert.equal(getHudRentBenchmark('48000',2),null);assert.equal(getHudStatewideRange(5),null);});
test('reject invalid source rows',()=>{const mutate=f=>{const rows=structuredClone(snapshot.rows);f(rows);assert.equal(validateHudRentRows(rows),false)};mutate(r=>r.pop());mutate(r=>r[1].geoid=r[0].geoid);mutate(r=>r[0].geoid='48002');mutate(r=>r[0].rents[0]=0);mutate(r=>r[0].rents.pop());mutate(r=>r[0].metro=true);mutate(r=>r[0].areaCode='NCNTY48002N48002');mutate(r=>r.find(x=>x.geoid==='48085').rents[2]=1);});
