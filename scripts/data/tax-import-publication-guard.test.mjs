import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {MAX_REVIEWED_PUBLICATION_TAX_YEAR, taxImportMode, inspectTaxWorkbookPublication, historicalSourceSignatureApproved} from '../../supabase/functions/import-texas-property-tax-rates/source-publication-guard.mjs';
const HEADERS={"county":[["COUNTY RATES AND LEVIES",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],["2026 COUNTY REPORT OF PROPERTY VALUE",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],["CAD ID","CAD NAME","COUNTY ID","COUNTY NAME","TAXING UNIT ID","VERSION NAME","VERSION DATE","MARKET VALUE","TAXABLE VALUE FOR GENERAL/ROAD AND BRIDGE FUNDS","TAXABLE VALUE FOR FMFC FUND","NO-NEW-REVENUE RATE","VOTER-APPROVAL RATE","GF M&O TAX RATE","GF I&S TAX RATE","GF TOTAL RATE","R&B M&O TAX RATE","R&B I&S TAX RATE","R&B TOTAL RATE","FMFC M&O RATE","FMFC I&S RATE","FMFC TOTAL  RATE",null,"TOTAL COUNTY TAX RATE","CALCULATED LEVY"]],"city":[["CITY RATES AND LEVIES",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],["2026 CITY REPORT OF PROPERTY VALUE",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],["CAD ID","CAD NAME","COUNTY ID","COUNTY NAME","TAXING UNIT ID","TAXING UNIT NAME","SPLIT","VERSION NAME","VERSION DATE","MARKET VALUE","TAXABLE VALUE","NO-NEW-REVENUE RATE","VOTER-APPROVAL RATE","M&O RATE","I&S RATE","TOTAL TAX RATE","CALCULATED LEVY"]],"school":[["ISD RATES AND LEVIES",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],["2026 ISD REPORT OF PROPERTY VALUE",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],["CAD ID","CAD NAME","COUNTY ID","COUNTY NAME","TAXING UNIT ID","TAXING UNIT NAME","SPLIT","VERSION NAME","VERSION DATE","MARKET VALUE","TAXABLE VALUE M&O","TAXABLE VALUE I&S","NO-NEW-REVENUE RATE","VOTER-APPROVAL RATE","M&O RATE","I&S RATE","TOTAL TAX RATE","CALCULATED LEVY"]],"special":[["SPECIAL DISTRICT RATES AND LEVIES",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],["2026 SPECIAL DISTRICT REPORT OF PROPERTY VALUE",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],["CAD ID","CAD NAME","COUNTY ID","COUNTY NAME","TAXING UNIT ID","TU NAME","SPLIT","VERSION NAME","VERSION DATE","MARKET VALUE","TAXABLE VALUE","NO-NEW-REVENUE-RATE","VOTER-APPROVAL RATE","M&O RATE",null,"I&S RATE","TOTAL TAX RATE","CALCULATED LEVY"]]};
function actual(type,values,opts={}){
 const key=type==='school-district'?'school':type==='special-district'?'special':type;
 const rows=structuredClone(HEADERS[key]),h=rows[2];
 for(const value of values){const row=Array(h.length).fill(null);for(const [k,v] of Object.entries(value))row[h.indexOf(k)]=v;rows.push(row);}
 return inspectTaxWorkbookPublication(type,2026,opts.sheets??['Summary','Detail'],name=>{assert.equal(name,'Detail');return opts.mutate?opts.mutate(rows):rows});
}
const row=(cid,county,oid,extra)=>({'COUNTY ID':cid,'COUNTY NAME':county,'TAXING UNIT ID':oid,'VERSION NAME':'Working','VERSION DATE':'12/30/2026',...extra});
const counties=[row('001','Anderson','001-000-00-001-001',{'TOTAL COUNTY TAX RATE':0.821795,'NO-NEW-REVENUE RATE':0.453014}),row('055','Culberson','055-000-00-055-055',{'TOTAL COUNTY TAX RATE':0,'NO-NEW-REVENUE RATE':0}),row('192','Reagan','192-000-00-192-192',{'TOTAL COUNTY TAX RATE':0,'NO-NEW-REVENUE RATE':0.219604}),row('204','San Jacinto','204-000-00-204-204',{'TOTAL COUNTY TAX RATE':0}),row('191','Randall','191-000-00-188-191',{'TOTAL COUNTY TAX RATE':null})];
test('writer permission denied before network and newer year held even with permission',()=>{
 for(const y of [2021,2025]){assert.equal(taxImportMode({year:y,currentYear:2027}), 'approval-required');assert.equal(taxImportMode({year:y,currentYear:2027,allowPublish:true}), 'historical-source-review-required');assert.equal(historicalSourceSignatureApproved(y,'unknown'),false);}
 for(const y of [2026,2027]){assert.equal(taxImportMode({year:y,currentYear:2027,allowPublish:true}),'publication-held');assert.equal(taxImportMode({year:y,currentYear:2027,validateOnly:true,allowPublish:true}),'read-only');}
 for(const y of [2020,2028,2026.5])assert.equal(taxImportMode({year:y,currentYear:2027,allowPublish:true}),'unsupported');
 assert.equal(MAX_REVIEWED_PUBLICATION_TAX_YEAR,2025);
});
test('official exact 2026 Detail schemas, observed county zero distinct from NNR and special TU identity',()=>{
 const r=actual('county',counties);assert.equal(r.records,5);assert.equal(r.zeroTotals,3);assert.deepEqual(r.versionNames,['Working']);assert.deepEqual(r.versionDates,['2026-12-30']);assert.equal(r.publication,'held');assert.equal(r.reason,'official-working-source');
 const special=actual('special-district',[row('001','Anderson','107-201-07-001-001',{'TU NAME':'Henderson County LID #3','TOTAL TAX RATE':1.846557,'CAD NAME':'Anderson'}),row('001','Anderson','107-202-15-001-001',{'TU NAME':'Trinity Valley Comm Coll - Palestine #2','TOTAL TAX RATE':0.04504})]);assert.equal(special.records,2);assert.equal(special.publication,'held');
 for(const type of ['city','school-district'])assert.equal(actual(type,[row('001','Anderson',type==='city'?'001-101-03-001-001':'001-901-02-001-001',{'TAXING UNIT NAME':'Synthetic exact-schema sample','TOTAL TAX RATE':0.5})]).publication,'held');
});
test('no unreviewed version label promotes: unknown, mixed, wrong year, wrong source, identity or column fail closed',()=>{
 assert.equal(actual('county',[{...counties[0],'VERSION NAME':'Unrecognized'}]).reason,'reviewed-publication-required');
 assert.equal(actual('county',[counties[0],{...counties[1],'VERSION NAME':'Unrecognized'}]).publication,'held');
 for(const mutate of [r=>{r[1][0]='2025 COUNTY REPORT OF PROPERTY VALUE';return r},r=>{r[2][r[2].indexOf('TOTAL COUNTY TAX RATE')]='NO-NEW-REVENUE RATE';return r},r=>[...r,r[3]],r=>{r[3][r[2].indexOf('VERSION DATE')]='2/30/2026';return r}])assert.throws(()=>actual('county',counties,{mutate}));
 assert.throws(()=>actual('county',counties,{sheets:['Summary']}));
 assert.throws(()=>actual('special-district',[row('001','Anderson','107-201-07-001-001',{'CAD NAME':'Anderson','TOTAL TAX RATE':1.846557})]));
});
test('actual writer code and workflow fences before client initialization or any staging call',()=>{
 const importer=fs.readFileSync('supabase/functions/import-texas-property-tax-rates/index.ts','utf8');
 const workflow=fs.readFileSync('.github/workflows/sync-property-tax-rates.yml','utf8');
 const staticCity=fs.readFileSync('scripts/data/refresh-city-tax-rates.py','utf8');
 const server=fs.readFileSync('src/data/property/texas-tax-rates.server.ts','utf8');
 const meta=fs.readFileSync('src/data/property/texas-tax-rates.generated.ts','utf8');
 const writer=importer.indexOf('const supabase=createClient');
 assert.ok(writer>importer.indexOf('if(mode==="read-only")return json'));
 assert.ok(writer>importer.indexOf('if(year>MAX_REVIEWED_PUBLICATION_TAX_YEAR)return json'));
 assert.ok(importer.indexOf('if(mode==="publication-held")return json')<importer.indexOf('await fetch(sourceUrl'));
 assert.ok(importer.indexOf('if(mode==="approval-required")return json')<importer.indexOf('await fetch(sourceUrl'));
 assert.ok(importer.indexOf('if(mode==="historical-source-review-required")return json')<importer.indexOf('await fetch(sourceUrl'));
 assert.ok(importer.indexOf('!historicalSourceSignatureApproved(year,signature)')<writer);
 for(const action of ['.delete()','.insert({','.insert(stage)','supabase.rpc('])assert.ok(importer.indexOf(action)>writer);
 assert.match(workflow,/TEXAS_TAX_IMPORT_VALIDATE_ONLY: '1'/);
 assert.match(workflow,/TEXAS_TAX_IMPORT_ALLOW_PUBLISH: '0'/);
 assert.match(workflow,/env -u SUPABASE_URL -u SUPABASE_SERVICE_ROLE_KEY TEXAS_TAX_IMPORT_YEAR/);
 assert.match(workflow,/status.*outcome.*publication-held/);
 assert.match(staticCity,/MAX_REVIEWED_PUBLICATION_TAX_YEAR = 2025/);
 assert.match(staticCity,/if y > MAX_REVIEWED_PUBLICATION_TAX_YEAR:/);
 assert.match(meta,/MAX_REVIEWED_PUBLICATION_TAX_YEAR = 2025/);
 assert.ok((server.match(/\.lte\('year', MAX_REVIEWED_PUBLICATION_TAX_YEAR\)/g)||[]).length>=3);
 assert.match(server,/latestFinalizedYear: Math.min\(latestYear, MAX_REVIEWED_PUBLICATION_TAX_YEAR\)/);
});
