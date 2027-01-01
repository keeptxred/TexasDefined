// Publication ceiling is an explicit editorial/source acceptance boundary, not
// a claim that every older workbook version is final. Raise it only after
// separate approval of all exact independent workbook status and identity evidence.
export const MAX_REVIEWED_PUBLICATION_TAX_YEAR=2025;
// No historical workbook version/signature has been independently re-approved
// for a new database write in this operation. An environment flag alone cannot
// authorize publishing. A future owner-approved release must pin all four
// exact source hashes (via the signature), version evidence and year here.
const APPROVED_HISTORICAL_SOURCE_SIGNATURES=Object.freeze({});
export function historicalSourceSignatureApproved(year,signature){
 return Object.hasOwn(APPROVED_HISTORICAL_SOURCE_SIGNATURES,String(year))&&APPROVED_HISTORICAL_SOURCE_SIGNATURES[year]===signature;
}
const TITLES={county:'COUNTY',city:'CITY','school-district':'ISD','special-district':'SPECIAL DISTRICT'};
const clean=v=>String(v??'').replace(/\s+/g,' ').trim();
const upper=v=>clean(v).toUpperCase();
export function taxImportMode({year,currentYear,validateOnly,allowPublish}){
 if(!Number.isInteger(year)||year<2021||year>currentYear)return 'unsupported';
 if(validateOnly===true)return 'read-only';
 if(year>MAX_REVIEWED_PUBLICATION_TAX_YEAR)return 'publication-held';
 if(allowPublish!==true)return 'approval-required';
 if(!Object.hasOwn(APPROVED_HISTORICAL_SOURCE_SIGNATURES,String(year)))return 'historical-source-review-required';
 return 'approved-publication';
}
export function inspectTaxWorkbookPublication(type,year,sheetNames,readRows){
 if(!TITLES[type]||!Number.isInteger(year))throw Error('Invalid workbook identity');
 const names=sheetNames.filter(s=>String(s).toLowerCase()==='detail');
 if(names.length!==1)throw Error('Missing or duplicate Detail worksheet');
 const rows=readRows(names[0]);
 const title=TITLES[type];
 const headersAt=rows.slice(0,15).map((row,index)=>({index,headers:row.map(upper)})).filter(x=>x.headers.includes('TAXING UNIT ID'));
 if(headersAt.length!==1)throw Error('Invalid exact Detail header');
 const {index,headers:h}=headersAt[0];
 const titles=rows.slice(0,index).flatMap(row=>row.map(upper));
 if(!titles.includes(title+' RATES AND LEVIES')||!titles.includes(year+' '+title+' REPORT OF PROPERTY VALUE'))throw Error('Wrong workbook year/type');
 const required=['COUNTY ID','COUNTY NAME','TAXING UNIT ID','VERSION NAME','VERSION DATE',type==='county'?'TOTAL COUNTY TAX RATE':'TOTAL TAX RATE',...(type==='county'?[]:[type==='special-district'?'TU NAME':'TAXING UNIT NAME'])];
 if(required.some(k=>h.filter(x=>x===k).length!==1))throw Error('Missing or duplicate required Detail columns');
 const idx=k=>h.indexOf(k);
 const versions=new Set(),versionDates=new Set(),seen=new Set();let zeroTotals=0,records=0;
 for(const row of rows.slice(index+1)){
   if(!row.some(v=>v!=null&&clean(v)!==''))continue;
   const cid=clean(row[idx('COUNTY ID')]),oid=clean(row[idx('TAXING UNIT ID')]),county=clean(row[idx('COUNTY NAME')]),version=clean(row[idx('VERSION NAME')]),date=clean(row[idx('VERSION DATE')]);
   if(!/^\d{3}$/.test(cid)||Number(cid)<1||Number(cid)>254||!/^\d{3}-\d{3}-\d{2}-\d{3}-\d{3}$/.test(oid)||!county||!version||!date)throw Error('Malformed exact Detail row');
   const dateParts=date.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
   if(!dateParts)throw Error('Unrecognized exact version date');
   const [,m,d,y]=dateParts,iso=new Date(Date.UTC(Number(y),Number(m)-1,Number(d)));
   if(iso.getUTCFullYear()!==Number(y)||iso.getUTCMonth()!==Number(m)-1||iso.getUTCDate()!==Number(d))throw Error('Invalid exact version date');
   const name=type==='county'?county:clean(row[idx(type==='special-district'?'TU NAME':'TAXING UNIT NAME')]);
   if(!name)throw Error('Missing exact taxing-unit name');
   const key=cid+':'+oid;if(seen.has(key))throw Error('Duplicate county/unit identity');seen.add(key);
   const total=row[idx(type==='county'?'TOTAL COUNTY TAX RATE':'TOTAL TAX RATE')];
   if(total!==null&&total!==undefined&&total!==''&&(typeof total!=='number'||!Number.isFinite(total)||total<0||total>10))throw Error('Invalid exact adopted total');
   if(total===0)zeroTotals++;
   records++;versions.add(version);versionDates.add(iso.toISOString().slice(0,10));
 }
 if(!records)throw Error('Empty exact Detail cohort');
 return {type,year,records,versionNames:[...versions].sort(),versionDates:[...versionDates].sort(),zeroTotals,
  publication:'held',reason:versions.size===1&&[...versions][0].toLowerCase()==='working'?'official-working-source':'reviewed-publication-required'};
}
