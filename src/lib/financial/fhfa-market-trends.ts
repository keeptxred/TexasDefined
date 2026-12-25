import snapshot from '../../data/texas-fhfa-hpi.snapshot.json' with { type: 'json' };
export type MarketTrendKind='county'|'zip5';
export type TrendPair=readonly [number|null,number|null];
export type TrendArea={release:string;years:readonly number[];coverage:{possible:number;anySourceRow:number;latestIndex:number;latestAnnualChange:number};rows:Record<string,readonly TrendPair[]>};
const data=snapshot as unknown as {schema:number;county:TrendArea;zip5:TrendArea;crossStateZcta:Record<string,readonly string[]>;sources:Record<string,{url:string;sha256:string;bytes:number}>};
export function validateFhfaArea(kind:MarketTrendKind,area:TrendArea) {
 const entries=Object.entries(area.rows);
 if(area.years.length!==6 || area.years.some((n,i)=>!Number.isInteger(n)||n!==area.years[0]+i) || !/^\d{4}-\d{2}-\d{2}$/.test(area.release) || area.coverage.possible!==entries.length) return false;
 if(kind==='county' && entries.length!==254) return false;
 for(const [id,observations] of entries) {
  if(!/^\d{5}$/.test(id) || (kind==='county' && (!id.startsWith('48')||Number(id.slice(2))<1||Number(id.slice(2))>507||Number(id.slice(2))%2!==1))||observations.length!==area.years.length) return false;
  if(observations.some(p=>p.length!==2 || (p[0]!==null&&(!Number.isFinite(p[0])||p[0]<=-100))||(p[1]!==null&&(!Number.isFinite(p[1])||p[1]<=0))))return false;
 }
 return area.coverage.latestIndex===entries.filter(([,r])=>r[r.length-1][1]!==null).length && area.coverage.latestAnnualChange===entries.filter(([,r])=>r[r.length-1][0]!==null).length;
}
if(data.schema!==1||!validateFhfaArea('county',data.county)||!validateFhfaArea('zip5',data.zip5))throw new Error('Invalid FHFA market trend snapshot');
export const fhfaTrendSource={method:'https://www.fhfa.gov/faqs/hpi',datasets:'https://www.fhfa.gov/data/house-price-index',zcta:'https://www.census.gov/programs-surveys/geography/guidance/geo-areas/zctas.html',sourceFiles:data.sources};
export function getFhfaCoverage(kind:MarketTrendKind){const area=data[kind];return {release:area.release,years:[...area.years],...area.coverage};}
export function getFhfaTrend(kind:MarketTrendKind,code:string) {
 if(!/^\d{5}$/.test(code)||!Object.hasOwn(data[kind].rows,code))return null;
 const area=data[kind];const row=area.rows[code];
 return {kind,code,release:area.release,crossState:kind==='zip5'&&Object.hasOwn(data.crossStateZcta,code),observations:area.years.map((year,i)=>({year,annualChange:row[i][0],nativeIndex:row[i][1]})),hasObservedIndex:row.some(v=>v[1]!==null),hasAnnualChange:row.some(v=>v[0]!==null)};
}
export function formatAnnualChange(n:number|null){return n===null?'Not published':(n>0?'+':'')+n.toFixed(2)+'%';}
