import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { texasBasicTitlePremium as currentBasic, estimateTexasTitle as currentTitle, TITLE_SMALL_PREMIUMS as currentSmall, TITLE_RATE_BANDS as currentBands, TITLE_GUARANTY_DOLLARS, TITLE_RATE_EFFECTIVE, TITLE_GUARANTY_EFFECTIVE } from '../../src/lib/financial/texas-title-premium.ts';
import { convertLandArea as area, rectangularLandArea as rect, AREA_IN_SQUARE_FEET } from '../../src/lib/financial/texas-acre-conversion.ts';
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<=Math.max(tol,Math.abs(b)*1e-12),[a,b].join(' ≠ '));
const small=[308, 310, 314, 317, 319, 322, 325, 328, 333, 336, 339, 341, 345, 348, 351, 355, 357, 361, 364, 368, 371, 373, 376, 380, 383, 386, 390, 393, 395, 399, 401, 406, 408, 412, 415, 418, 420, 424, 428, 431, 434, 437, 440, 444, 446, 448, 453, 457, 460, 462, 465, 468, 470, 474, 478, 482, 484, 488, 491, 493, 496, 499, 504, 507, 509, 513, 517, 519, 522, 525, 529, 533, 536, 537, 541, 545, 547, 551, 554, 557, 560, 563, 567, 571, 574, 575, 579, 582, 585, 588, 592, 596, 599, 601, 604, 608, 611, 613, 617, 621, 625, 627, 629, 632, 636, 639, 643, 646, 650, 651, 655, 658, 662, 664, 667, 672, 675, 677, 680, 684, 687, 689, 692, 697, 701, 703, 705, 709, 713, 715, 718, 721, 725, 729, 731, 734, 737, 741, 742, 747, 751, 754, 755, 759, 763, 766, 769, 773, 776, 779, 780];
const bands=[
  [1_000_000, 100_000, 494, 780],
  [5_000_000, 1_000_000, 406, 5_226],
  [15_000_000, 5_000_000, 335, 21_466],
  [25_000_000, 15_000_000, 238, 54_966],
  [50_000_000, 25_000_000, 143, 78_766],
  [100_000_000, 50_000_000, 129, 114_516],
  [Number.MAX_SAFE_INTEGER, 100_000_000, 116, 179_016],
];
const historical={small,bands};
const basic=(x)=>currentBasic(x,historical), title=(x)=>currentTitle(x,historical);
const plain = {ownerFace:400000,loanFace:320000,confirmsR5:false,residentialSurveyAmendment:false};
test('adopted 2026 schedule identity and per-issued-policy guaranty date',()=>{
  assert.match(TITLE_RATE_EFFECTIVE,/^\d{4}-\d{2}-\d{2}$/); assert.equal(TITLE_GUARANTY_EFFECTIVE,'2026-10-01'); assert.equal(TITLE_GUARANTY_DOLLARS,3);
});
test('current release all 151 bracket boundaries and official worked examples match signed receipt',()=>{const r=JSON.parse(readFileSync(new URL('../../src/data/property/title-premium-source.receipt.json',import.meta.url),'utf8'));assert.equal(r.effective,TITLE_RATE_EFFECTIVE);assert.deepEqual(currentSmall,r.small);assert.deepEqual(currentBands,r.bands.map(z=>z.map(v=>v===null?Number.MAX_SAFE_INTEGER:v)));assert.equal(currentSmall.length,151);assert.equal(currentBands.length,7);currentSmall.forEach((v,i)=>assert.equal(currentBasic(25000+i*500),v));for(const [x,y] of r.examples)assert.equal(currentBasic(x),y);});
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
