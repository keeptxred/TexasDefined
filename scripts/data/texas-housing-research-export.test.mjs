import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {buildHousingResearchExport,headers,csvPath,metadataPath} from './build-texas-housing-research-export.mjs';
import {rentalVacancy} from '../../src/lib/financial/texas-rental-stock.ts';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const market=read('src/data/texas-investor-market.snapshot.json');
const stock=read('src/data/texas-rental-stock.snapshot.json');
const exact=market.sources.rent.sha256==='b36e6dc1fcef36b8b307d31b37517b64c80d8b9c70d48c9b1894242860f42eb0'&&market.sources.value.sha256==='89eb2153764a2330b23959d8bbc29b3a8f3016f087b990f2a8ea0d5096d9a816'&&market.sources.geo.sha256==='b87a1d1a4db9f826d0d133d20cbf7d011932f9ec2cfa74eacf8c9cf387aea344'&&stock.sources.tenure.sha256==='68e963e1ed60fcf6b0658579cefc6498b7a9eb780b9f3e87fd1b9775c4d4ac6c'&&stock.sources.vacancy.sha256==='cbc82f087ece808cf269ce8e9eb1c3227c28d82206726339a9a34dda8398ec49';
const built=buildHousingResearchExport(market,stock);
const metadata=JSON.parse(built.metadata);
const parse=line=>[...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(x=>x[1]===undefined?x[2]:x[1].replaceAll('""','"'));
const lines=built.csv.trimEnd().split('\r\n'), header=lines[0].split(',');
const data=new Map(lines.slice(1).map(line=>{const row=parse(line);assert.equal(row.length,header.length);return [row[0],row]}));
const idx=k=>header.indexOf(k),val=(id,k)=>data.get(id)[idx(k)];
test('deterministic public CSV and metadata match both current pinned source snapshots',()=>{
 assert.deepEqual(buildHousingResearchExport(market,stock),built);
 assert.equal(readFileSync(csvPath,'utf8'),built.csv);assert.equal(readFileSync(metadataPath,'utf8'),built.metadata);
 assert.equal(metadata.csv.bytes,Buffer.byteLength(built.csv));
 assert.equal(metadata.csv.sha256,createHash('sha256').update(built.csv).digest('hex'));
 assert.equal(metadata.totalRows,2118);assert.equal(data.size,2118);assert.deepEqual(header,headers);
 assert.deepEqual(metadata.geographyCounts,market.counts);
 assert.deepEqual(metadata.columnDefinitions.map(c=>c.name),headers);
 assert.deepEqual(metadata.sources,{...market.sources,...stock.sources});
 if(exact){assert.deepEqual(metadata.geographyCounts,{state:1,county:254,incorporated:1228,cdp:635});assert.deepEqual(metadata.derivedRateStatusCounts,{available:1408,'missing-estimate':0,'zero-denominator':248,'missing-moe':0,'unstable-denominator':462});}
});
test('every exported geography, estimate, margin, source code and derived rate agrees with the existing model',()=>{
 const byStock=new Map(stock.rows.map(r=>[r[0],r]));let qualified=0;
 for(const r of market.rows){const row=data.get(r[0]);assert.ok(row,r[0]);assert.equal(row[1],r[1]);assert.equal(row[2],r[2]);
  for(let i=0;i<4;i++){assert.equal(row[4+2*i],r[3+i]===null?'':String(r[3+i]));assert.equal(row[5+2*i],r[7+i]);}
  const s=byStock.get(r[0]);for(let i=0;i<6;i++){const v=s[1+i];assert.equal(row[12+2*i],typeof v==='number'&&v>=0?String(v):'');assert.equal(row[13+2*i],typeof v==='number'&&v<0?String(v):'');}
  const d=rentalVacancy(s);assert.equal(val(r[0],'derived_vacancy_status'),d.kind==='available'?'available':d.reason);
  if(d.kind==='available'){assert.equal(val(r[0],'derived_inventory_units'),String(d.denominator));assert.equal(val(r[0],'derived_inventory_moe90_units'),d.denominatorMoe.toFixed(6));assert.equal(val(r[0],'derived_vacancy_rate_pct'),d.rate.toFixed(6));assert.equal(val(r[0],'derived_vacancy_moe90_percentage_points'),d.moe.toFixed(6));assert.equal(val(r[0],'derived_vacancy_method'),d.method);qualified++;}
  else for(const f of ['derived_inventory_units','derived_inventory_moe90_units','derived_vacancy_rate_pct','derived_vacancy_moe90_percentage_points','derived_vacancy_method'])assert.equal(val(r[0],f),'',r[0]+' '+f);
 }
 assert.equal(qualified,metadata.derivedRateStatusCounts.available);
 if(exact){const state='0400000US48',harris='0500000US48201',loving='0500000US48301';
 assert.equal(val(state,'B25064_E001'),'1403');assert.equal(val(state,'B25077_E001'),'283800');assert.equal(val(state,'B25003_E003'),'4113561');assert.equal(Number(val(state,'derived_vacancy_rate_pct')).toFixed(2),'7.67');
 assert.equal(val(harris,'B25003_E003'),'795727');assert.equal(Number(val(harris,'derived_vacancy_rate_pct')).toFixed(2),'9.28');assert.equal(val(loving,'derived_vacancy_status'),'unstable-denominator');assert.equal(val(loving,'derived_vacancy_rate_pct'),'');}
});
test('reject mismatched geography, source, vintage, spreadsheet input and invalid codes',()=>{
 const altered=fn=>{const x=structuredClone(market);fn(x);return x};const altStock=fn=>{const x=structuredClone(stock);fn(x);return x};
 const invalid=[[altered(x=>x.year=2025),stock],[altered(x=>x.rows[0][2]='=evil'),stock],[altered(x=>x.rows[0][0]=x.rows[1][0]),stock],[altered(x=>x.rows[0][1]='county'),stock],[altered(x=>x.rows[0][3]=null),stock],[altered(x=>x.rows[0][3]=-1),stock],[altered(x=>x.rows[0][7]='-666666666'),stock],[altered(x=>x.sources.rent.sha256='z'.repeat(64)),stock],[market,altStock(x=>x.sources.vacancy.url='https://example.invalid')],[market,altStock(x=>x.rows[0][1]=-7)],[market,altStock(x=>x.rows.pop())]];
 for(const [m,s] of invalid)assert.throws(()=>buildHousingResearchExport(m,s));
});
