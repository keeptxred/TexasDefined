import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isCountyValueSnapshot,summarizeValueThreshold,summarizeValueRange,hypotheticalGrossYield,VALUE_BAND_UPPERS} from '../../src/lib/financial/county-home-value-screen.ts';
const data=JSON.parse(readFileSync('src/data/acs-county-home-value-bands.snapshot.json','utf8'));
const originalAnchors={"48085":["48085","Collin County",[268813,2028,264,300,392,237,972,156,444,591,413,405,359,330,1469,866,2637,1679,9354,12890,52549,60972,75968,28611,10180,2587,2160],[2206,437,114,211,149,109,401,105,138,229,201,161,269,137,407,255,696,362,970,1145,2095,2492,1951,1146,771,438,368],1859,475600],"48113":["48113","Dallas County",[498911,5653,2053,1811,2478,1669,2093,968,2485,2204,2464,2173,3837,4942,16431,12446,24218,26437,71006,61336,92282,51630,53950,22743,13910,6831,10861],[4480,693,387,398,436,390,347,237,382,423,482,455,659,654,1112,1029,1403,1702,2427,2093,2522,1822,1868,1010,844,609,617],1565,303000],"48121":["48121","Denton County",[235923,2568,840,420,486,363,973,517,761,443,303,320,485,309,1678,1107,2313,2426,11743,16007,56579,46610,54658,21245,8384,2096,2289],[2138,496,387,153,169,133,359,213,227,159,106,177,220,119,335,311,353,493,1011,1065,1927,1790,1762,1025,743,376,440],1728,437200]};
const original=data.sourceSha256==='ebc81e97a2c9d29c0534e6ff056c376085ac76a1e576b5eaf2222e3d9cb2ec55';
const by=new Map(data.rows.map(r=>[r[0],r]));
test('actual ACS B25075 statewide 254 exact source identities, same-vintage data, no microdata',()=>{
 assert.equal(data.year,2024);assert.match(data.sourceSha256,/^[0-9a-f]{64}$/);
 assert.ok(data.sourceBytes>1_000_000); if(original)assert.equal(data.sourceBytes,93571338);assert.equal(by.size,254);assert.equal(isCountyValueSnapshot(data),true);
 if(original)for(const [k,r] of Object.entries(originalAnchors))assert.deepEqual(by.get(k).slice(0,4),r.slice(0,4));
 assert.ok(data.rows.every(r=>r[2].every(x=>x===null||Number.isSafeInteger(x)&&x>=0)&&r[3].every(x=>x===null||Number.isSafeInteger(x)&&x>=0)));
});
test('every exact threshold uses complete bins, no off-by-one counts',()=>{
 for(const r of data.rows){
  for(let i=0;i<VALUE_BAND_UPPERS.length-1;i++){
   const t=VALUE_BAND_UPPERS[i],v=summarizeValueThreshold(r,t);
   const values=r[2].slice(1,i+2), margins=r[3].slice(1,i+2);assert.equal(v.exact,true);assert.equal(v.lower.count,values.includes(null)?null:values.reduce((a,b)=>a+b,0));
   assert.equal(v.upper.count,v.lower.count);
   assert.equal(v.lower.moe,margins.includes(null)?null:Math.ceil(Math.sqrt(margins.reduce((a,b)=>a+b*b,0))));
  }
 }
 for(const [fips,count] of [['48085',22896],['48113',185368],['48121',28055]])assert.equal(summarizeValueThreshold(originalAnchors[fips],250000).lower.count,count);
});
test('arbitrary threshold emits band bounds, no fabricated point estimate',()=>{
 const r=originalAnchors['48085'],v=summarizeValueThreshold(r,275000);
 assert.equal(v.exact,false);assert.equal(v.lower.count,22896);assert.equal(v.upper.count,35786);
 assert.equal(v.bandLower,250000);assert.equal(v.bandUpper,300000);
 assert.equal(summarizeValueThreshold(r,5000).lower.count,0);
 assert.equal(summarizeValueThreshold(r,3000000).upper.count,r[2][0]);
 for(const x of [0,-1,1.5,NaN,Infinity,1000000001])assert.equal(summarizeValueThreshold(r,x),null);
});
test('null and zero denominator and rent remain distinct, scenario inputs are hypothetical',()=>{
 const synthetic=['48001','Anderson County',[0,...Array(26).fill(0)],[0,...Array(26).fill(0)],null,null];
 assert.equal(summarizeValueThreshold(synthetic,250000).lower.count,0);
 assert.equal(summarizeValueThreshold(synthetic,250000).lower.share,null);
 assert.equal(summarizeValueThreshold(synthetic,250000).medianGrossRent,null);
 const suppressed=structuredClone(synthetic);suppressed[2][1]=null;assert.equal(summarizeValueThreshold(suppressed,250000).lower.count,null);
 assert.equal(hypotheticalGrossYield(250000,2000),9.6);assert.equal(hypotheticalGrossYield(250000,0),0);
 assert.equal(hypotheticalGrossYield(0,2000),null);assert.equal(hypotheticalGrossYield(250000,-1),null);
});
test('bad source projection rejects duplicate identities, wrong bands, counts, missing rows or negative sentinel',()=>{
 for(const change of [
  x=>x.rows.pop(),x=>x.rows[0][0]=x.rows[1][0],x=>x.bounds[17]=249999,x=>x.rows[0][2][0]++,x=>x.rows[0][3][1]=-1,x=>x.rows[0][4]=-666666666
 ]){const copy=structuredClone(data);change(copy);assert.equal(isCountyValueSnapshot(copy),false);}
});

test('bounded ranges use complete disjoint published bands, never subtract margins or interpolate',()=>{
 for(const r of data.rows)for(let i=0;i<VALUE_BAND_UPPERS.length-2;i++){
  const lo=VALUE_BAND_UPPERS[i],hi=VALUE_BAND_UPPERS[i+1];
  const v=summarizeValueRange(r,lo,hi);
  assert.equal(v.exact,true);assert.equal(v.lower.count,r[2][i+2]);assert.equal(v.lower.moe,r[3][i+2]);
  assert.deepEqual(v.upper,v.lower);
 }
 const r=originalAnchors['48085'];
 assert.equal(summarizeValueRange(r,250000,400000).lower.count,12890+52549);
 const partial=summarizeValueRange(r,275000,350000);
 assert.equal(partial.exact,false);assert.equal(partial.lower.count,0);assert.equal(partial.upper.count,12890+52549);
 const one=summarizeValueRange(r,251000,252000);
 assert.equal(one.lower.count,0);assert.equal(one.upper.count,12890);
 assert.deepEqual(summarizeValueRange(r,0,250000),summarizeValueThreshold(r,250000));
 assert.equal(summarizeValueRange(r,2000000,3000000).upper.count,2160);
 for(const [a,b] of [[-1,2],[1,1],[3,2],[1.2,5],[0,0],[1,Infinity]])assert.equal(summarizeValueRange(r,a,b),null);
 const suppressed=structuredClone(r);suppressed[2][19]=null;
 assert.equal(summarizeValueRange(suppressed,250000,300000).lower.count,null);
});
