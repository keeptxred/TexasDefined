export type CountyValueRow=readonly [fips:string,name:string,estimates:readonly (number|null)[],moes:readonly (number|null)[],medianGrossRent:number|null,medianHomeValue:number|null];
export type CountyValueSnapshot={year:number;release:string;source:string;sourceSha256:string;bounds:readonly (number|null)[];rows:readonly CountyValueRow[]};
export const VALUE_BAND_UPPERS=[10000,15000,20000,25000,30000,35000,40000,50000,60000,70000,80000,90000,100000,125000,150000,175000,200000,250000,300000,400000,500000,750000,1000000,1500000,2000000,null] as const;
type Count={count:number|null;moe:number|null;share:number|null};
const validCount=(x:unknown):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0;
export function isCountyValueSnapshot(s:CountyValueSnapshot):boolean{
 if(!Number.isSafeInteger(s.year)||s.year<2024||s.rows.length!==254||s.bounds.length!==26||!s.bounds.every((v,i)=>v===VALUE_BAND_UPPERS[i]))return false;
 const expected=new Set(Array.from({length:254},(_,i)=>'48'+String(i*2+1).padStart(3,'0')));
 for(const row of s.rows){
  const [fips,name,est,moe,rent,value]=row;
  if(!expected.delete(fips)||!name.endsWith(' County')||est.length!==27||moe.length!==27)return false;
  if([...est,...moe,rent,value].some(x=>x!==null&&!validCount(x)))return false;
  if(est[0]!==null&&est.slice(1).every(validCount)&&est.slice(1).reduce<number>((n,x)=>n+(x??0),0)!==est[0])return false;
 }
 return expected.size===0;
}
function aggregate(row:CountyValueRow,end:number):Count{
 if(end===0)return {count:0,moe:0,share:row[2][0]&&row[2][0]>0?0:null};
 if(end===26){
  const total=row[2][0];
  return {count:total,moe:row[3][0],share:total!==null&&total>0?100:null};
 }
 const e=row[2].slice(1,end+1),m=row[3].slice(1,end+1);
 const count=e.every(validCount)?e.reduce<number>((a,b)=>a+(b??0),0):null;
 const moe=m.every(validCount)?Math.ceil(Math.sqrt(m.reduce<number>((a,b)=>a+(b??0)**2,0))):null;
 const total=row[2][0];
 return {count,moe,share:count!==null&&total!==null&&total>0?100*count/total:null};
}
export function summarizeValueThreshold(row:CountyValueRow,threshold:number){
 if(!Number.isSafeInteger(threshold)||threshold<=0||threshold>1_000_000_000)return null;
 const full=VALUE_BAND_UPPERS.filter((upper):upper is number=>upper!==null&&upper<=threshold).length;
 const exact=(VALUE_BAND_UPPERS as readonly (number|null)[]).includes(threshold);
 const lower=aggregate(row,full),upper=exact?lower:aggregate(row,full+1);
 return {threshold,exact,lower,upper,total:row[2][0],totalMoe:row[3][0],bandLower:full===0?0:VALUE_BAND_UPPERS[full-1],bandUpper:VALUE_BAND_UPPERS[full],medianGrossRent:row[4],medianHomeValue:row[5]};
}
export function hypotheticalGrossYield(purchasePrice:number,monthlyRent:number):number|null{
 if(!Number.isFinite(purchasePrice)||purchasePrice<=0||!Number.isFinite(monthlyRent)||monthlyRent<0)return null;
 const result=1200*monthlyRent/purchasePrice;
 return Number.isFinite(result)?result:null;
}

/** Counts for [minimum, maximum), using only complete or intersecting published
 * bands. Partial bands are never interpolated; MOEs apply to sums, not bounds. */
export function summarizeValueRange(row:CountyValueRow,minimum:number,maximum:number){
 if(!Number.isSafeInteger(minimum)||minimum<0||!Number.isSafeInteger(maximum)||maximum<=minimum||maximum>1_000_000_000)return null;
 if(minimum===0)return summarizeValueThreshold(row,maximum);
 const full:number[]=[],possible:number[]=[];
 for(let i=0;i<VALUE_BAND_UPPERS.length;i++){
  const lo=i===0?0:VALUE_BAND_UPPERS[i-1]!;
  const hi=VALUE_BAND_UPPERS[i]??Infinity;
  if(lo>=minimum&&hi<=maximum)full.push(i+1);
  if(lo<maximum&&hi>minimum)possible.push(i+1);
 }
 const sum=(indices:number[]):Count=>{
  const counts=indices.map(i=>row[2][i]),margins=indices.map(i=>row[3][i]);
  const count=counts.every(validCount)?counts.reduce<number>((a,b)=>a+(b??0),0):null;
  const moe=margins.every(validCount)?Math.ceil(Math.sqrt(margins.reduce<number>((a,b)=>a+(b??0)**2,0))):null;
  const total=row[2][0];
  return {count,moe,share:count!==null&&total!==null&&total>0?100*count/total:null};
 };
 const lower=sum(full),exact=full.length===possible.length,upper=exact?lower:sum(possible);
 return {threshold:maximum,exact,lower,upper,total:row[2][0],totalMoe:row[3][0],medianGrossRent:row[4],medianHomeValue:row[5]};
}
