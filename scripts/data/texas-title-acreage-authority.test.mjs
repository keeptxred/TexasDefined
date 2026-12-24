import assert from 'node:assert/strict';
import { test } from 'node:test';
import { texasBasicTitlePremium as basic, estimateTexasTitle as title, TITLE_SMALL_PREMIUMS as small, TITLE_RATE_BANDS as bands, TITLE_GUARANTY_DOLLARS, TITLE_RATE_EFFECTIVE, TITLE_GUARANTY_EFFECTIVE } from '../../src/lib/financial/texas-title-premium.ts';
import { convertLandArea as area, rectangularLandArea as rect, AREA_IN_SQUARE_FEET } from '../../src/lib/financial/texas-acre-conversion.ts';
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<=Math.max(tol,Math.abs(b)*1e-12),[a,b].join(' ≠ '));
const plain = {ownerFace:400000,loanFace:320000,confirmsR5:false,residentialSurveyAmendment:false};
test('adopted 2026 schedule identity and per-issued-policy guaranty date',()=>{
  assert.equal(TITLE_RATE_EFFECTIVE,'2026-03-01'); assert.equal(TITLE_GUARANTY_EFFECTIVE,'2026-10-01'); assert.equal(TITLE_GUARANTY_DOLLARS,3);
});
test('all 151 upper-inclusive low-value brackets and cents-free whole-dollar input',()=>{
  assert.equal(small.length,151); assert.equal(basic(1),308); assert.equal(basic(25000),308);
  small.forEach((premium,i)=>{const upper=25000+500*i;assert.equal(basic(upper),premium);if(i>0)assert.equal(basic(upper-499),premium);});
  assert.equal(basic(25001),310); assert.equal(basic(49999),465); assert.equal(basic(50000),465); assert.equal(basic(50001),468); assert.equal(basic(100000),780);
});
test('all seven independent adopted TDI worked cases',()=>{
  for(const [face,premium] of [[268500,1612],[4826600,20762],[10902800,41240],[17295100,60428],[39351800,99289],[75300200,147153],[151250300,238466]])assert.equal(basic(face),premium);
});
test('seven bracket edges, exact rounding and continuity',()=>{
  assert.equal(bands.length,7);
  for(const [x,y] of [[100000,780],[1000000,5226],[5000000,21466],[15000000,54966],[25000000,78766],[50000000,114516],[100000000,179016]]){assert.equal(basic(x),y);assert.equal(basic(x+1),y);}
  assert.equal(basic(400000),2262); assert.equal(basic(600000),3250); assert.equal(basic(125000),904); 
});
test('R-5 not inferred; base rate for separate loan, $100 only confirmed',()=>{
  assert.equal(title(plain).loanCents,basic(plain.loanFace)*100);
  const t=title({...plain,confirmsR5:true});assert.equal(t.ownerCents,226200);assert.equal(t.loanCents,10000);assert.equal(t.guarantyCents,600);assert.equal(t.totalCents,236800);
  assert.equal(title({...plain,confirmsR5:true,loanFace:400000}).loanCents,10000);
  assert.equal(title({...plain,confirmsR5:true,loanFace:600000}).loanCents,108800);
});
test('cash purchase only one guaranty fee; R-16 minimum and precise cents',()=>{
  const cash=title({...plain,loanFace:0,confirmsR5:true,residentialSurveyAmendment:true});assert.equal(cash.guarantyCents,300);assert.equal(cash.loanCents,0);assert.equal(cash.surveyCents,11310);
  const low=title({...plain,ownerFace:25000,loanFace:0,residentialSurveyAmendment:true});assert.equal(low.surveyCents,2000);
  assert.equal(title({...plain,confirmsR5:true,residentialSurveyAmendment:true}).totalCents,248110);
});
test('invalid input cannot produce a plausible title quote',()=>{
  for(const x of [0,-1,NaN,Infinity,0.5,1e10])assert.throws(()=>basic(x),RangeError);
  for(const x of [-1,NaN,Infinity,1.5,1e10])assert.throws(()=>title({...plain,loanFace:x}),RangeError);
});
test('exact NIST area conversions and both football conventions',()=>{
  const a=area(1,'acres');assert.equal(a.squareFeet,43560);assert.equal(a.squareYards,4840);near(a.squareMeters,4046.8564224);near(a.hectares,.40468564224);near(a.squareMiles,1/640);near(a.metricDunams,4.0468564224);near(a.squareSideFeet,Math.sqrt(43560));near(a.footballFieldsIncludingEndZones,0.75625);near(a.footballFieldsExcludingEndZones,0.9075);
  assert.equal(area(1,'squareMiles').acres,640);near(area(1,'hectares').squareMeters,10000);
});
test('all eight supported unit round trips',()=>{for(const unit of Object.keys(AREA_IN_SQUARE_FEET)){const x=area(3.14159,unit);near(x[unit],3.14159);}});
test('rectangular dimensions and length units',()=>{
  assert.equal(rect(660,66,'feet').acres,1);near(rect(200,100,'feet').acres,20000/43560);near(rect(100,100,'meters').hectares,1);assert.equal(rect(220,22,'yards').acres,1);
  for(const ratio of [1,2,10,1000]){const x=area(3,'acres',ratio);near(x.lengthFeet/x.widthFeet,ratio);near(x.lengthFeet*x.widthFeet,x.squareFeet);}
});
test('invalid land inputs fail closed; zero permitted',()=>{
  assert.equal(area(0,'acres').squareFeet,0);
  for(const x of [-1,NaN,Infinity,1e16])assert.throws(()=>area(x,'acres'),RangeError);
  for(const x of [0,NaN,Infinity,1001])assert.throws(()=>area(1,'acres',x),RangeError);
  assert.throws(()=>area(1,'__proto__'),RangeError);assert.throws(()=>rect(-1,2,'feet'),RangeError);assert.throws(()=>rect(1,1,'bad'),RangeError);
});
