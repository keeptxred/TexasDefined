import snapshot from '../../data/hud-texas-fmr.snapshot.json' with { type: 'json' };

export type HudBedroomCount = 0 | 1 | 2 | 3 | 4;
export type HudRentRow = {geoid:string; county:string; areaCode:string; areaName:string; metro:boolean; rents:number[]};

export function validateHudRentRows(rows: readonly HudRentRow[]): boolean {
  if (rows.length !== 254) return false;
  const geoids = new Set<string>();
  const areas = new Map<string,HudRentRow>();
  for(const row of rows) {
    const countyNumber = Number(row.geoid.slice(2));
    if(!/^48\d{3}$/.test(row.geoid) || countyNumber < 1 || countyNumber > 507 || countyNumber % 2 !== 1 || geoids.has(row.geoid)) return false;
    if(!row.county.endsWith(' County') || !row.areaName || !/^(METRO|NCNTY)[A-Z0-9]+$/.test(row.areaCode) || typeof row.metro !== 'boolean' || row.metro !== row.areaCode.startsWith('METRO') || row.rents.length !== 5 || row.rents.some(v => !Number.isSafeInteger(v) || v <= 0)) return false;
    if(!row.metro && row.areaCode !== 'NCNTY'+row.geoid+'N'+row.geoid) return false;
    const area = areas.get(row.areaCode);
    if(area && (area.areaName!==row.areaName || area.metro!==row.metro || area.rents.some((v,i)=>v!==row.rents[i]))) return false;
    areas.set(row.areaCode,row);geoids.add(row.geoid);
  }
  return true;
}
if(!validateHudRentRows(snapshot.rows)) throw new Error('Invalid statewide HUD FMR snapshot');
const rowsByGeoid = new Map(snapshot.rows.map(row => [row.geoid,row]));
export const hudRentSource = { fiscalYear:snapshot.fiscalYear, effectiveDate:snapshot.effectiveDate, source:snapshot.source, notice:snapshot.notice, methodology:snapshot.methodology, reevaluation:snapshot.reevaluation, limitations:snapshot.limitations };
export const hudRentCounties = snapshot.rows.map(({geoid,county})=>({geoid,county}));
export function getHudRentBenchmark(countyFips:string, bedrooms:number) {
  if(!Number.isInteger(bedrooms) || bedrooms < 0 || bedrooms > 4) return null;
  const row=rowsByGeoid.get(countyFips);
  return row ? {geoid:row.geoid,county:row.county,areaCode:row.areaCode,areaName:row.areaName,metro:row.metro,bedrooms:bedrooms as HudBedroomCount,monthlyGrossRent:row.rents[bedrooms],allBedroomMonthlyGrossRents:[...row.rents],fiscalYear:snapshot.fiscalYear,effectiveDate:snapshot.effectiveDate} : null;
}
export function getHudStatewideRange(bedrooms:number) {
  if(!Number.isInteger(bedrooms) || bedrooms < 0 || bedrooms > 4) return null;
  const values = snapshot.rows.map(r=>r.rents[bedrooms]);
  return {minimum:Math.min(...values),maximum:Math.max(...values),countyCount:values.length,areaCount:new Set(snapshot.rows.map(r=>r.areaCode)).size};
}
