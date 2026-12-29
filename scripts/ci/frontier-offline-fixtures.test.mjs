import test from "node:test";
import assert from "node:assert/strict";
import {fixtureEnv,outboundFixture} from "./frontier-offline-fixtures.mjs";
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
 assert.equal(base,"https://frontier-fixture.invalid");assert.equal(fixtureEnv.VITE_TEXASDEFINED_REMOTE_EXPLORE_ENABLED,"true");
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

test("exact previously unavailable Commons image requests keep 599 and unknowns fail closed",()=>{
 const paths=["USS_Texas_%28BB-35%29_underway_off_San_Pedro%2C_California_%28USA%29%2C_in_December_1944_%2880-G-288338%29.jpg","USS%20Texas%20(1895-1911).jpg","A%20US%20Navy%20destroyer%20bombards%20the%20coast%20near%20Pointe%20du%20Hoc%2C%20France%2C%206%20June%201944%20(80-G-352840).jpg","USS%20Texas%20(BB-35)%201914.jpg","USS%20Texas%20recognition%20photo.jpg","USS%20Texas%20(BB-35)-%20Booklet%20of%20General%20Plans%20-%20Half%20%26%20Berth%20Decks%20-%20Third%20Deck%20-%20First%20Platform%20-%20DPLA%20-%202d62172122677e32447c33e6597a7543.jpg","Texas%20%28unnumbered%29%2C%20renamed%20the%20San%20Marcos.%20Port%20bow%2C%20underway%2C%20ca.%201900%20-%20NARA%20-%20512957.jpg","US%20Battleship%20Texas.jpg","PostcardChesapeakeBayUSSTexasCloseupDamage1911.jpg","USSTexas(1892)Diagram.png","USS%20Texas%20in%20Cuba%20waters.jpg","USS%20Texas%20in%201898.jpg","United%20States%20Battleship%20Texas%20while%20coaling.jpg"];
 for(const p of paths){const u="https://commons.wikimedia.org/wiki/Special:Redirect/file/"+p; for(const suffix of ["","?width=1200","?width=1600"]){assert.deepEqual(outboundFixture(u+suffix,"GET"),{kind:"known-image-unavailable",status:599,type:"text/plain",body:"denied"});}
 for(const suffix of ["?width=1601","?width=0","?width=1200&width=1200","?x=1","?width=1200#other","?width=1e3"]){assert.equal(outboundFixture(u+suffix,"GET"),null);} assert.equal(outboundFixture(u,"POST"),null);assert.equal(outboundFixture(u.replace("commons.wikimedia.org","unknown.invalid"),"GET"),null);}
 assert.equal(outboundFixture("https://commons.wikimedia.org/wiki/Special:Redirect/file/unlisted.jpg?width=1200","GET"),null);
});

test("exact Frontier source images keep synthetic 599; other paths stay denied",()=>{for(const p of ["Fort_martin_scott_2008.jpg","0011FortGriffinTxAdminBuilding.jpg","Fort_McKavett%2C_Texas.jpg","Fort_lancaster_1861.jpg","Part_of_the_State_of_Texas%27s_official_longhorn_herd%2C_kept_at_Fort_Griffin%2C_a_state_historic_site_in_Shackelford_County%2C_Texas_LCCN2015630038.tif"]){const u="https://commons.wikimedia.org/wiki/Special:Redirect/file/"+p;assert.equal(outboundFixture(u,"GET").status,599);assert.equal(outboundFixture(u+"?width=1200","GET").status,599);assert.equal(outboundFixture(u+"?unexpected=1","GET"),null);assert.equal(outboundFixture(u,"POST"),null);}});
