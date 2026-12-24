import { readNeutralAggregates, type NeutralTuple } from '../lib/acs-neutral-aggregates.ts';
export type MunicipalityRow = readonly [geoid: string, name: string, legalName: string, status: 'A' | 'I', lat: number, lon: number];
export type HousingRow = readonly [geoid: string, kind: string, name: string, rent: number | null, rentMoe: number | null, value: number | null, valueMoe: number | null, rentRaw: string, rentMoeRaw: string, valueRaw: string, valueMoeRaw: string];
export type CountyRecord = { code: string; name: string; slug: string };
export type CountyParts = { source: string; countySource?: string; sourceVintage: string; limitation: string; tinyAssociations?: readonly {geoid:string;countyGeoid:string;areaM2:number}[]; localCaveats?: readonly {geoid:string;countyGeoid:string;note:string;source:string}[]; rows: readonly { geoid: string; countyGeoids: readonly string[] }[] };
export type HousingSnapshot = { year: number; release: string; rows: readonly HousingRow[] };
export type NeutralSnapshot = { vintage:string; rows:Readonly<Record<string,NeutralTuple>> };
export type SupportingData = { housing?: HousingSnapshot; countyParts?: CountyParts; neutral?: NeutralSnapshot };
export type Municipality = { geoid: string; name: string; legalName: string; status: 'A' | 'I'; lat: number; lon: number; housing?: HousingRow; neutral?: NeutralTuple; counties: CountyRecord[]; countyCaveats: {text:string;source?:string}[]; guideSlug?: string };
export const certifiedGuideByGeoid: Readonly<Record<string,string>> = {
  "4802272": "alvin",
  "4804000": "arlington",
  "4805000": "austin",
  "4810912": "bryan",
  "4817000": "corpus-christi",
  "4819000": "dallas",
  "4819792": "del-rio",
  "4824000": "el-paso",
  "4827000": "fort-worth",
  "4835000": "houston",
  "4835576": "hurst",
  "4845000": "lubbock",
  "4858016": "plano",
  "4865000": "san-antonio",
  "4874912": "van",
  "4875308": "vernon"
};
export function buildMunicipalities(rows:readonly MunicipalityRow[],counties:readonly CountyRecord[],support:SupportingData={}, eligibleGuides:ReadonlySet<string>=new Set()):Municipality[]{
  const seen=new Set<string>();
  const countyByFips=new Map(counties.map(c=>['48'+c.code,c]));
  if(countyByFips.size!==counties.length)throw new Error('Duplicate county FIPS');
  const housingById=new Map<string,HousingRow>();
  if(support.housing){
    if(support.housing.year!==2024) throw new Error('Unreviewed ACS dataset vintage');
    for(const h of support.housing.rows){
      if(h[1]!=='incorporated')continue;
      if(!/^1600000US48\d{5}$/.test(h[0])||housingById.has(h[0]))throw new Error('Malformed or duplicate incorporated ACS GEOID');
      for(const value of h.slice(3,7))if(value!==null&&(typeof value!=='number'||!Number.isFinite(value)||value<0))throw new Error('Invalid ACS estimate or MOE');
      housingById.set(h[0],h);
    }
  }
  if(support.neutral && support.neutral.vintage!=='2020–2024 ACS 5-year detailed tables')throw new Error('Unreviewed neutral ACS vintage');
  if(support.neutral)for(const id of housingById.keys()){
    const row=support.neutral.rows[id];if(!row)throw new Error('Missing incorporated neutral ACS row');
    const a=readNeutralAggregates(row);
    if(a.occupied.estimate===null||a.owner.estimate===null||a.renter.estimate===null||a.occupied.estimate!==a.owner.estimate+a.renter.estimate)throw new Error('Invalid ACS tenure partition');
  }
  const partsById=new Map<string,CountyRecord[]>();
  const caveatsById=new Map<string,{text:string;source?:string}[]>();
  const addCaveat=(geoid:string,caveat:{text:string;source?:string})=>caveatsById.set(geoid,[...(caveatsById.get(geoid)??[]),caveat]);
  if(support.countyParts){
    for(const tiny of support.countyParts.tinyAssociations??[]){
      const county=countyByFips.get(tiny.countyGeoid);
      if(!county||!Number.isFinite(tiny.areaM2)||tiny.areaM2<=0||tiny.areaM2>=10000)throw new Error('Invalid small-area geometry caveat');
      addCaveat(tiny.geoid,{text:`Very small positive-area intersection with ${county.name} (${tiny.areaM2.toLocaleString('en-US')} m²); may be a geometric sliver, not a parcel determination.`});
    }
    for(const local of support.countyParts.localCaveats??[]){
      if(!countyByFips.has(local.countyGeoid)||!local.note||!local.source.startsWith('https://'))throw new Error('Invalid local boundary caveat');
      addCaveat(local.geoid,{text:local.note,source:local.source});
    }
    for(const row of support.countyParts.rows){
      if(!/^48\d{5}$/.test(row.geoid)||partsById.has(row.geoid))throw new Error('Malformed or duplicate county-parts identity');
      if(new Set(row.countyGeoids).size!==row.countyGeoids.length)throw new Error('Duplicate county component');
      const mapped=row.countyGeoids.map(id=>{const county=countyByFips.get(id);if(!county)throw new Error('Unknown county FIPS');return county});
      partsById.set(row.geoid,mapped.sort((a,b)=>a.name.localeCompare(b.name)));
    }
  }
  return rows.map(([geoid,name,legalName,status,lat,lon])=>{
    if(!/^48\d{5}$/.test(geoid)||seen.has(geoid)||!name||!legalName||!['A','I'].includes(status)||!Number.isFinite(lat)||!Number.isFinite(lon))throw new Error('Malformed legal roster identity');
    seen.add(geoid);
    const guide=certifiedGuideByGeoid[geoid];
    const housing=housingById.get('1600000US'+geoid);
    const neutral=housing?support.neutral?.rows[housing[0]]:undefined;
    return {geoid,name,legalName,status,lat,lon,housing,neutral,counties:partsById.get(geoid)??[],countyCaveats:caveatsById.get(geoid)??[],guideSlug:guide&&eligibleGuides.has(guide)?guide:undefined};
  });
}
export type MunicipalityFilter = { search:string; status:'all'|'A'|'I'; county:string; sort:'name'|'rent'|'value'; maxRent?:number; maxValue?:number; maxCommute?:number };
// Inclusive user-chosen historical estimates, never a weighted city ranking.
export function matchesMunicipalityLimits(r:Municipality,filter:Pick<MunicipalityFilter,'maxRent'|'maxValue'|'maxCommute'>){
  const commute=r.neutral?readNeutralAggregates(r.neutral).meanOneWayMinutes:undefined;
  const meets=(estimate:number|null|undefined,max:number|undefined)=>max===undefined||(Number.isFinite(max)&&max>=0&&estimate!=null&&Number.isFinite(estimate)&&estimate>=0&&estimate<=max);
  return meets(r.housing?.[3],filter.maxRent)&&meets(r.housing?.[5],filter.maxValue)&&meets(commute,filter.maxCommute);
}
export function filterMunicipalities(records:readonly Municipality[],filter:MunicipalityFilter){
  const query=filter.search.trim().toLowerCase();
  const result=records.filter(r=>matchesMunicipalityLimits(r,filter)&&(filter.status==='all'||r.status===filter.status)&&(!filter.county||r.counties.some(c=>c.code===filter.county))&&(!query||[r.name,r.legalName,r.geoid,...r.counties.map(c=>c.name)].some(v=>v.toLowerCase().includes(query))));
  const measure=(r:Municipality)=>filter.sort==='rent'?r.housing?.[3]:r.housing?.[5];
  return result.sort((a,b)=>{
    if(filter.sort!=='name'){
      const x=measure(a),y=measure(b);
      if(x==null&&y!=null)return 1;if(y==null&&x!=null)return -1;if(x!=null&&y!=null&&x!==y)return x-y;
    }
    return a.name.localeCompare(b.name)||a.geoid.localeCompare(b.geoid);
  });
}
export const compareLimit=4;
export function toggleMunicipality(selected:readonly string[],geoid:string,valid:ReadonlySet<string>){
  if(!valid.has(geoid))return [...selected];
  if(selected.includes(geoid))return selected.filter(id=>id!==geoid);
  return selected.length<compareLimit?[...selected,geoid]:[...selected];
}
const cell=(v:string|number|null|undefined)=>{if(v==null)return '';const s=typeof v==='string'&&/^[=+\-@\t\r]/.test(v)&&!/^[-+]?\d+(?:\.\d+)?$/.test(v)?"'"+v:String(v);return '"'+s.replaceAll('"','""')+'"'};
export function municipalityCsv(records:readonly Municipality[],sourceBoundaryDate:string,housingRelease?:string,countyVintage?:string,neutralVintage?:string){
  const header=['GEOID','Name','Legal Census name','Functional status','BAS boundary date','Centroid latitude','Centroid longitude','ACS release','Gross rent estimate','Gross rent MOE','Owner value estimate','Owner value MOE','Rent raw missing code','Rent MOE raw missing code','Value raw missing code','Value MOE raw missing code','County component vintage','County FIPS components','County names','County geometry caveats','Neutral ACS vintage',...['Population','Median household income','Occupied housing units','Owner occupied units','Renter occupied units','Non-home workers age 16+','Aggregate one-way commute minutes'].flatMap(name=>[name+' estimate',name+' MOE',name+' raw estimate',name+' raw MOE']),'Derived mean one-way commute minutes (MOE not calculated)'];
  const body=records.map(r=>{const a=r.neutral?readNeutralAggregates(r.neutral):undefined;
  const raw=a?[a.population,a.householdIncome,a.occupied,a.owner,a.renter,a.commutingWorkers,a.aggregateMinutes].flatMap(v=>[v.estimate,v.margin,v.estimateRaw,v.marginRaw]):Array(28).fill(null);
  return [r.geoid,r.name,r.legalName,r.status==='A'?'Active':'Inactive',sourceBoundaryDate,r.lat,r.lon,r.housing?housingRelease:undefined,r.housing?.[3],r.housing?.[4],r.housing?.[5],r.housing?.[6],r.housing?.[7],r.housing?.[8],r.housing?.[9],r.housing?.[10],r.counties.length?countyVintage:undefined,r.counties.map(c=>'48'+c.code).join(';'),r.counties.map(c=>c.name).join(';'),r.countyCaveats.map(c=>c.text+(c.source?' '+c.source:'')).join('; '),r.neutral?neutralVintage:undefined,...raw,a?.meanOneWayMinutes==null?null:Number(a.meanOneWayMinutes.toFixed(2))].map(cell).join(',')});
  return [header.map(cell).join(','),...body].join('\r\n')+'\r\n';
}
