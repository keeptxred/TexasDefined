// Synthetic only: no response claims production records or source truth.
const base="https://fishing-hub-fixture.invalid";
export const fixtureEnv=Object.freeze({
  SUPABASE_URL:base,SUPABASE_PUBLISHABLE_KEY:"sb_publishable_fixture",SUPABASE_SERVICE_ROLE_KEY:"sb_secret_fixture",
  VITE_SUPABASE_URL:base,VITE_SUPABASE_PUBLISHABLE_KEY:"sb_publishable_fixture",
  VITE_TEXASDEFINED_SUPABASE_URL:base,VITE_TEXASDEFINED_SUPABASE_ANON_KEY:"sb_publishable_fixture",
  VITE_TEXASDEFINED_REMOTE_EXPLORE_ENABLED:"true",
});
const graphSelect=["*","explore_entity_types(key,name)","explore_locations(city,county,latitude,longitude)","explore_entity_sources(source_url,retrieved_at,verified_at)","explore_entity_activities(explore_activities(key,name))","explore_entity_amenities(explore_amenities(key,name))"].join(",");
const catalogSelect=["*","explore_entity_types(key,name)","explore_locations(address_line_1,city,county,state_code,postal_code,latitude,longitude,directions)","explore_park_profiles(park_type,acreage,managing_authority,entrance_fee_cents,fee_notes,reservations_required,reservations_url,pets_allowed,camping_available,visitor_center_available,playground_available,restrooms_available,accessibility_notes)","explore_lake_profiles(surface_area_acres,shoreline_miles,max_depth_feet,water_type,reservoir,managing_authority,swimming_allowed,fishing_allowed,boating_allowed,wake_restrictions)","explore_entity_activities(suitability,best_months,notes,explore_activities(key,name))","explore_entity_amenities(availability,notes,explore_amenities(key,name))","explore_entity_media(role,sort_order,is_primary,explore_media(storage_bucket,storage_path,external_url,title,alt_text,caption,credit_text,photographer,license_name,license_url,width,height))","explore_entity_sources(source_url,retrieved_at,verified_at,confidence)"].join(",");
const articleSelect="id,slug,title,dek,category,region,hero_url,hero_alt,hero_credit,author_id,published_at,tags,body_json,related_collections,related_destinations,source_name,source_url,updated_at";
const graphRow={slug:"fixture-harbor-unmatched",name:"Fixture Harbor Unmatched",status:"published",explore_entity_types:{key:"museum"},aliases:[],summary:"Synthetic nonmatching fixture row"};
const seatHtml='<table><tr><td>Galveston County</td><td>Galveston</td></tr><tr><td>Harris County</td><td>Houston</td></tr></table>';
// Deliberately invented numeric values, exercised only within this local test.
const censusJson={features:[{attributes:{COUNTY:"167",POP100:101,AREALAND:100000,AREAWATER:1000,INTPTLAT:29.4,INTPTLON:-94.9}},{attributes:{COUNTY:"201",POP100:202,AREALAND:200000,AREAWATER:2000,INTPTLAT:29.8,INTPTLON:-95.3}}]};
const json=(value,kind)=>({kind,status:200,type:"application/json",body:JSON.stringify(value)});
function exact(u,expected){const entries=[...u.searchParams.entries()]; return entries.length===Object.keys(expected).length&&new Set(entries.map(([k])=>k)).size===entries.length&&entries.every(([k,v])=>expected[k]===v)}
function eqSlug(v){return typeof v==="string"&&/^eq\.[a-z0-9][a-z0-9-]{0,179}$/.test(v)}
function n(v,max){return typeof v==="string"&&/^(0|[1-9]\d*)$/.test(v)&&Number(v)<=max}
// Exact image paths observed in the isolated browser artifact (not live source checks).
// Preserve the original synthetic 599 response byte-for-byte; classification only.
const knownUnavailableImages=new Set(["USS_Texas_%28BB-35%29_underway_off_San_Pedro%2C_California_%28USA%29%2C_in_December_1944_%2880-G-288338%29.jpg","USS%20Texas%20(1895-1911).jpg","A%20US%20Navy%20destroyer%20bombards%20the%20coast%20near%20Pointe%20du%20Hoc%2C%20France%2C%206%20June%201944%20(80-G-352840).jpg","USS%20Texas%20(BB-35)%201914.jpg","USS%20Texas%20recognition%20photo.jpg","USS%20Texas%20(BB-35)-%20Booklet%20of%20General%20Plans%20-%20Half%20%26%20Berth%20Decks%20-%20Third%20Deck%20-%20First%20Platform%20-%20DPLA%20-%202d62172122677e32447c33e6597a7543.jpg","Texas%20%28unnumbered%29%2C%20renamed%20the%20San%20Marcos.%20Port%20bow%2C%20underway%2C%20ca.%201900%20-%20NARA%20-%20512957.jpg","US%20Battleship%20Texas.jpg","PostcardChesapeakeBayUSSTexasCloseupDamage1911.jpg","USSTexas(1892)Diagram.png","USS%20Texas%20in%20Cuba%20waters.jpg","USS%20Texas%20in%201898.jpg","United%20States%20Battleship%20Texas%20while%20coaling.jpg"].map(x=>"/wiki/Special:Redirect/file/"+x));
export function outboundFixture(raw,method){
 const u=new URL(raw);
 if(method!=="GET"||u.username||u.password||u.hash) return null;
 if(u.origin==="https://www.tsl.texas.gov"&&u.pathname==="/ref/abouttx/countyseats.html"&&!u.search) return {kind:"county-seats",status:200,type:"text/html",body:seatHtml};
 if(u.origin==="https://tigerweb.geo.census.gov"&&u.pathname==="/arcgis/rest/services/Census2020/State_County/MapServer/1/query"&&exact(u,{where:"STATE='48'",outFields:"COUNTY,POP100,AREALAND,AREAWATER,INTPTLAT,INTPTLON",returnGeometry:"false",f:"json"}))return json(censusJson,"county-census");
 if(u.origin==="https://commons.wikimedia.org"&&knownUnavailableImages.has(u.pathname)){
   const q=[...u.searchParams.entries()];
   // The actual broker bounds Wikimedia width to 1200 and can retry the original.
   if(q.length===0||(q.length===1&&q[0][0]==="width"&&/^[1-9]\d{0,3}$/.test(q[0][1])&&Number(q[0][1])<=1600))return {kind:"known-image-unavailable",status:599,type:"text/plain",body:"denied"};
   return null;
 }
 // This exact optional merchandise read was denied in both initial isolated cases.
 // Preserve the original unavailable response byte-for-byte; this is not a claim of an empty shop.
 if(u.origin==="https://keeptxred.com"&&u.pathname==="/api/public/store-products"&&exact(u,{site:"texasdefined",collection:"fishing-shirts",limit:"24"}))return {kind:"known-merch-unavailable",status:599,type:"text/plain",body:"denied"};
 if(u.origin!==base)return null;
 const p=Object.fromEntries(u.searchParams);
 const graph={select:graphSelect,visibility:"eq.public",status:"in.(published,verified)",order:"featured.desc,popularity_score.desc,name.asc",offset:"0",limit:"500"};
 if(u.pathname==="/rest/v1/explore_entities"&&exact(u,graph))return json([graphRow],"graph");
 if(u.pathname==="/rest/v1/explore_public_entities"&&eqSlug(p.slug)&&exact(u,{select:"*",order:"is_featured.desc,popularity_score.desc,name.asc",slug:p.slug,limit:"1"}))return json([],"core-detail");
 if(u.pathname==="/rest/v1/explore_entities"&&eqSlug(p.slug)&&exact(u,{select:catalogSelect,slug:p.slug,visibility:"eq.public",status:"in.(published,verified)",limit:"1"}))return json([],"catalog-detail");
 if(u.pathname==="/rest/v1/explore_public_entities"&&p.offset==="0"&&n(p.limit,500)&&Number(p.limit)>0&&exact(u,{select:"*",order:"is_featured.desc,popularity_score.desc,name.asc",offset:p.offset,limit:p.limit}))return json([],"core-list");
 if(u.pathname==="/rest/v1/explore_entities"&&p.offset==="0"&&n(p.limit,500)&&Number(p.limit)>0&&exact(u,{select:catalogSelect,visibility:"eq.public",status:"in.(published,verified)",order:"featured.desc,popularity_score.desc,name.asc",offset:p.offset,limit:p.limit}))return json([],"catalog-list");
 if(u.pathname==="/rest/v1/texasdefined_articles"&&eqSlug(p.slug)&&exact(u,{select:articleSelect,status:"eq.published",slug:p.slug,limit:"1",source_feed_id:"is.null"}))return json([],"evergreen-detail");
 return null;
}
