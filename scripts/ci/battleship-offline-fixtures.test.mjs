import test from "node:test";
import assert from "node:assert/strict";
import {fixtureEnv,outboundFixture} from "./battleship-offline-fixtures.mjs";
const base=fixtureEnv.SUPABASE_URL;
const graphSelect=["*","explore_entity_types(key,name)","explore_locations(city,county,latitude,longitude)","explore_entity_sources(source_url,retrieved_at,verified_at)","explore_entity_activities(explore_activities(key,name))","explore_entity_amenities(explore_amenities(key,name))"].join(",");
const catalogSelect=["*","explore_entity_types(key,name)","explore_locations(address_line_1,city,county,state_code,postal_code,latitude,longitude,directions)","explore_park_profiles(park_type,acreage,managing_authority,entrance_fee_cents,fee_notes,reservations_required,reservations_url,pets_allowed,camping_available,visitor_center_available,playground_available,restrooms_available,accessibility_notes)","explore_lake_profiles(surface_area_acres,shoreline_miles,max_depth_feet,water_type,reservoir,managing_authority,swimming_allowed,fishing_allowed,boating_allowed,wake_restrictions)","explore_entity_activities(suitability,best_months,notes,explore_activities(key,name))","explore_entity_amenities(availability,notes,explore_amenities(key,name))","explore_entity_media(role,sort_order,is_primary,explore_media(storage_bucket,storage_path,external_url,title,alt_text,caption,credit_text,photographer,license_name,license_url,width,height))","explore_entity_sources(source_url,retrieved_at,verified_at,confidence)"].join(",");
const articleSelect="id,slug,title,dek,category,region,hero_url,hero_alt,hero_credit,author_id,published_at,tags,body_json,related_collections,related_destinations,source_name,source_url,updated_at";
const req=(origin,path,p={})=>origin+path+(Object.keys(p).length?"?"+new URLSearchParams(p):"");
const graph={select:graphSelect,visibility:"eq.public",status:"in.(published,verified)",order:"featured.desc,popularity_score.desc,name.asc",offset:"0",limit:"500"};
const census={where:"STATE='48'",outFields:"COUNTY,POP100,AREALAND,AREAWATER,INTPTLAT,INTPTLON",returnGeometry:"false",f:"json"};
const tsl=req("https://www.tsl.texas.gov","/ref/abouttx/countyseats.html");
const tiger=req("https://tigerweb.geo.census.gov","/arcgis/rest/services/Census2020/State_County/MapServer/1/query",census);
test("fixture never uses deployed credentials or endpoint",()=>{
 assert.equal(base,"https://bb35-fixture.invalid");assert.equal(fixtureEnv.VITE_TEXASDEFINED_REMOTE_EXPLORE_ENABLED,"true");
 for(const [k,v]of Object.entries(fixtureEnv))if(/KEY/.test(k))assert.ok(v.endsWith("_fixture"));
});
test("known exact statewide official response parsers receive labelled synthetic shapes",()=>{
 const t=outboundFixture(tsl,"GET");assert.equal(t.kind,"county-seats");assert.match(t.body,/<td>Galveston County<\/td><td>Galveston<\/td>/);
 const c=outboundFixture(tiger,"GET");assert.equal(c.kind,"county-census");assert.deepEqual(JSON.parse(c.body).features.map(x=>x.attributes.COUNTY),["167","201"]);
});
test("real graph and direct detail shapes are allowlisted, nothing else",()=>{
 const g=outboundFixture(req(base,"/rest/v1/explore_entities",graph),"GET");assert.equal(g.kind,"graph");assert.equal(JSON.parse(g.body)[0].slug,"fixture-harbor-unmatched");
 const core={select:"*",order:"is_featured.desc,popularity_score.desc,name.asc",slug:"eq.battleship-texas",limit:"1"};
 assert.equal(outboundFixture(req(base,"/rest/v1/explore_public_entities",core),"GET").body,"[]");
 const cat={select:catalogSelect,slug:"eq.moody-gardens",visibility:"eq.public",status:"in.(published,verified)",limit:"1"};
 assert.equal(outboundFixture(req(base,"/rest/v1/explore_entities",cat),"GET").kind,"catalog-detail");
 const coreList={select:"*",order:"is_featured.desc,popularity_score.desc,name.asc",offset:"0",limit:"500"};
 assert.equal(outboundFixture(req(base,"/rest/v1/explore_public_entities",coreList),"GET").kind,"core-list");
 const catalogList={...graph,select:catalogSelect};
 assert.equal(outboundFixture(req(base,"/rest/v1/explore_entities",catalogList),"GET").kind,"catalog-list");
 const article={select:articleSelect,status:"eq.published",slug:"eq.battleship-texas-bb-35-history-restoration",limit:"1",source_feed_id:"is.null"};
 assert.equal(outboundFixture(req(base,"/rest/v1/texasdefined_articles",article),"GET").kind,"evergreen-detail");
});
test("unknown method/host/path/duplicate or edited query fail closed",()=>{
 for(const [u,m]of [[tsl,"POST"],[tsl+"?extra=1","GET"],[tiger+"&f=json","GET"],[req("https://tigerweb.geo.census.gov","/arcgis/rest/services/Census2020/State_County/MapServer/1/query",{...census,where:"STATE='49'"}),"GET"],[req("https://not-fixture.invalid","/rest/v1/explore_entities",graph),"GET"],[req(base,"/rest/v1/explore_entities",{...graph,offset:"500"}),"GET"],[req(base,"/rest/v1/explore_entities",{...graph,limit:"501"}),"GET"],[req(base,"/rest/v1/explore_entities",{...graph,visibility:"eq.private"}),"GET"],[req(base,"/rest/v1/explore_entities",graph),"POST"],[base+"/rest/v1/unknown","GET"],[base+"/rest/v1/explore_entities?select=*","GET"]])assert.equal(outboundFixture(u,m),null,u);
});
