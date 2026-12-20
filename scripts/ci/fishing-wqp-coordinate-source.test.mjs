import test from 'node:test';
import assert from 'node:assert/strict';
import {wqpQueryForStationPage,inspectWqpPoint} from './fishing-wqp-coordinate-source.mjs';
const id='TCEQMAIN-12329', page='https://www.waterqualitydata.us/provider/STORET/TCEQMAIN/'+id+'/';
const record={sourceNeedle:'LAKE LBJ NEAR FM 1431',lat:30.6411,lng:-98.4169};
const expected={type:'FeatureCollection',features:[{type:'Feature',properties:{ProviderName:'STORET',OrganizationIdentifier:'TCEQMAIN',MonitoringLocationIdentifier:id,MonitoringLocationName:record.sourceNeedle},geometry:{type:'Point',coordinates:[record.lng,record.lat]}}]};
test('limits exact TCEQ pages to documented EPA station search',()=>{
 const v=wqpQueryForStationPage(page), url=new URL(v.queryUrl);
 assert.equal(v.sourceId,id); assert.equal(url.origin,'https://waterqualitydata.epa.gov'); assert.equal(url.searchParams.get('siteid'),id);
 assert.ok(wqpQueryForStationPage(page.replace('12329','17017')));
 for(const x of [page.replace('https:','http:'),page+'?x=1',page.replace('12329','12330'),page.replace('waterqualitydata.us','example.com')])assert.equal(wqpQueryForStationPage(x),null);
});
test('requires one exact organization, station ID, name and geometry',()=>{
 assert.equal(inspectWqpPoint(expected,id,record).issue,null);
 for(const mutate of [x=>x.features.push(x.features[0]),x=>x.features[0].properties.OrganizationIdentifier='WRONG',x=>x.features[0].properties.MonitoringLocationIdentifier='TCEQMAIN-17017',x=>x.features[0].properties.MonitoringLocationName+=' EAST',x=>x.features[0].geometry.coordinates.reverse(),x=>x.features[0].geometry.coordinates[0]+=0.01,x=>x.features[0].geometry.type='LineString']){
  const x=structuredClone(expected);mutate(x);assert.notEqual(inspectWqpPoint(x,id,record).issue,null);
 }
});
