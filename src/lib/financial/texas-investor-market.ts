/** Neutral aggregate housing indicators; never infer a deal's value, rent or return. */
export type MarketKind = 'state' | 'county' | 'incorporated' | 'cdp';
export type MarketRow = readonly [geoid:string, kind:MarketKind, name:string, rent:number|null, rentMoe:number|null, value:number|null, valueMoe:number|null, rentRaw:string, rentMoeRaw:string, valueRaw:string, valueMoeRaw:string];
export type MarketSort='name'|'rent-asc'|'rent-desc'|'value-asc'|'value-desc';
export function marketMatches(rows: readonly MarketRow[], query:string,kind:MarketKind|'all',sort:MarketSort):MarketRow[] {
 const q=query.trim().toLocaleLowerCase('en-US');
 return rows.filter(r=>(kind==='all'||r[1]===kind)&&(!q||r[2].toLocaleLowerCase('en-US').includes(q)||r[0].toLowerCase().includes(q))).sort((a,b)=>{
  const name=a[2].localeCompare(b[2],'en-US')||a[0].localeCompare(b[0]);
  if(sort==='name')return name;
  const v=sort.startsWith('rent')?3:5;
  if(a[v]===null)return b[v]===null?name:1;
  if(b[v]===null)return -1;
  return (sort.endsWith('asc')?a[v]!-b[v]!:b[v]!-a[v]!)||name;
 });
}
export function toggleComparison(current:readonly string[],geoid:string):string[] {
 if(current.includes(geoid))return current.filter(x=>x!==geoid);
 return current.length<3?[...current,geoid]:[...current];
}
export function grossRentScenario(purchase:number,monthlyContractRent:number,target:number){
 if(!Number.isFinite(purchase)||purchase<=0||purchase>1e9||!Number.isFinite(monthlyContractRent)||monthlyContractRent<0||monthlyContractRent>1e7||!Number.isFinite(target)||target<=0||target>100)throw new RangeError('Enter positive purchase price and target yield, and a nonnegative monthly contracted rent.');
 return {grossYield:monthlyContractRent*12/purchase*100,targetPrice:monthlyContractRent*12/(target/100),targetRent:purchase*(target/100)/12};
}
