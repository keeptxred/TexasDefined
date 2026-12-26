import {test} from 'node:test';
import assert from 'node:assert/strict';
import {censusPlaces,classifyPlaces,expectedRoster,sourceUrl} from './audit-statewide-texas-towns.mjs';
const columns=['MTFCC','GEOID','STATE','PLACE','BASENAME','NAME','FUNCSTAT','CENTLAT','CENTLON'];
const contents=(rows,head=columns)=>'<title>State of Texas Incorporated Places - Current/BAS27 - Data as of November 30, 2026</title><table><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table>';
const row=(geoid,name,status='A')=>['G4110',geoid,'48',geoid.slice(2),name,name+' city',status,'+32.5','-096.5'];
const rows=[row('4827684','Frisco'),row('4845744','McKinney'),row('4832684','Harwood','I')];
const pin={total:3,active:2,inactiveGeoids:['4832684']};
test('exact current edition identity and independent inactive checkpoint',()=>{
 assert.match(sourceUrl,/bas27/);assert.deepEqual(expectedRoster,{total:1230,active:1227,inactiveGeoids:['4832684','4850184','4850724']});
 const parsed=censusPlaces(contents(rows),pin);
 const frisco=parsed.find(p=>p.slug==='frisco');
 assert.equal(frisco.geoid,'4827684');assert.equal(frisco.funcstat,'A');
 const classified=classifyPlaces(parsed,{towns:new Set(),cities:new Set(['frisco','mckinney']),authorities:new Set()});
 assert.equal(classified.find(p=>p.slug==='harwood').status,'inactive-legal-place-research-separately');
 assert.equal(classified.find(p=>p.slug==='frisco').status,'city-reference-needs-depth-review');
});
test('source edition, identity, duplicate and incomplete rosters refuse silent acceptance',()=>{
 const corruptions=[
  contents(rows).replace('November 30, 2026','November 30, 2025'),
  contents(rows.slice(0,2)),
  contents([...rows,rows[0]]),
  contents(rows).replace('G4110','G4210'),
  contents(rows).replace('<td>48</td>','<td>49</td>'),
  contents(rows).replace('<td>27684</td>','<td>45744</td>'),
  contents(rows).replace('<td>A</td>','<td>Q</td>'),
  contents(rows).replace('<td>+32.5</td>','<td></td>'),
  contents(rows).replace('<th>FUNCSTAT</th>','<th>UNKNOWN</th>'),
  contents(rows).replace('<td>Harwood</td>','<td>Wrong name</td>'),
  contents(rows).replace('<td>I</td>','<td>A</td>')
 ];
 for(const bad of corruptions)assert.throws(()=>censusPlaces(bad,pin));
});
test('name collision cannot auto-attach one city route to two distinct GEOIDs',()=>{
 const two=[row('4827684','Frisco'),row('4845744','Frisco')];
 const parsed=censusPlaces(contents(two),{total:2,active:2,inactiveGeoids:[]});
 assert.ok(classifyPlaces(parsed,{towns:new Set(['frisco']),cities:new Set(['frisco']),authorities:new Set(['frisco'])}).every(p=>p.status==='slug-identity-needs-review'));
});
