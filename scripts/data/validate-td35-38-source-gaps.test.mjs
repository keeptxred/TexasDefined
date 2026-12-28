import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

// Evaluate the exact static fixture, replacing only the local bundled image
// import with its unchanged path. No network, database or reader probe.
function fixture(path){
  const original=readFileSync(path,'utf8');
  const asset=original.match(/^import (\w+) from "([^"]+)";\n/);
  const name=original.match(/export const (\w+): Article/);
  assert.ok(asset&&name);
  const source=original.replace(asset[0],'const '+asset[1]+'='+JSON.stringify(asset[2])+';\n').replace('export const '+name[1], 'const '+name[1]);
  return new Function(stripTypeScriptTypes(source,{mode:'strip'})+'\nreturn '+name[1])();
}
const cases=[{"path":"src/data/fixtures/texas-native-plants-yard.ts","slug":"best-native-plants-texas-yard","publishedAt":"2026-08-06","asset":"@/assets/bluebonnets.jpg","sources":[["TPWD Wildscapes — regional native planting guidance","https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscapes-plant-guidance-by-ecoregion/"],["TPWD — Blackland Prairies","https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscapes-plant-guidance-by-ecoregion/the-blackland-prairies/"],["TPWD — Edwards Plateau","https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscapes-plant-guidance-by-ecoregion/edwards-plateau/"],["TPWD — South Texas Brush Country","https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscapes-plant-guidance-by-ecoregion/south-texas-brush-country/"],["TPWD — Gulf Coast Prairies and Marshes","https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscapes-plant-guidance-by-ecoregion/gulf-coast-prairies-and-marshes/"],["TPWD — Trans-Pecos","https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscapes-plant-guidance-by-ecoregion/the-trans-pecos/"],["Native Plant Society of Texas — searchable plant database","https://www.npsot.org/resources/native-plants/native-plants-database/"],["TxDOT — planting bluebonnets","https://www.txdot.gov/about/campaigns-outreach/bluebonnets-wildflowers/planting-bluebonnets.html"],["Texas A&M AgriLife — expert seasonal wildflower advice","https://stories.tamu.edu/news/2024/09/04/when-to-plant-wildflower-seeds-for-stunning-spring-blooms/"],["TPWD Wildscapes — Firewise planting","https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscape-certification/"],["Poison Control — Texas mountain laurel seed toxicity","https://www.poison.org/articles/mescal-bean-toxicity-212"]],"markers":["Blackland Prairies:","Edwards Plateau:","South Texas Brush Country:","Gulf Coast Prairies and Marshes:","Trans-Pecos:","September 1 through December 15","1-800-222-1222","foundation"]},{"path":"src/data/fixtures/kolache-or-klobasnek.ts","slug":"kolache-or-klobasnek-texas-story","publishedAt":"2026-08-07","asset":"@/assets/kolache-klobasnek-hero-photo.jpg","sources":[["Lori Najvar, A Czech Way of Business, p. 51 — UNT Texas Folklore Society archive","https://texashistory.unt.edu/ark%3A/67531/metadc271468/m2/1/high_res_d/9781574414837.pdf#page=64"],["Southern Foodways Alliance — The Keepers of Kolaches oral histories, 2023","https://www.southernfoodways.org/oral-history/the-keepers-of-kolaches-the-evolutions-of-texas-czech-baking/"],["Southern Foodways Alliance — Teresa James interview, Hruska’s in Ellinger","https://www.southernfoodways.org/interview/teresa-james/"],["Southern Foodways Alliance — Lydia Faust interview, Caldwell festival","https://www.southernfoodways.org/interview/lydia-faust/"],["Texas Legislature — enrolled House Resolution 193, February 13, 2025","https://capitol.texas.gov/tlodocs/89R/billtext/html/HR00193F.htm"],["Czech Stop — West official bakery menu","https://www.czechstop.net/menu/"]],"markers":["Hallettsville courthouse in 1965","Chovanetz City Bakery","Snook Baking Company, opened in 1968","Festival in 1983","House Resolution 193","February 13, 2025","exit 353","not a guarantee","one definitive inventor"]}];
for(const c of cases)test('exact source depth: '+c.slug,()=>{
  const a=fixture(c.path);
  assert.equal(a.slug,c.slug);
  assert.equal(a.publishedAt,c.publishedAt);
  assert.equal('updatedAt' in a,false);
  assert.equal(a.hero.src,c.asset);
  assert.deepEqual(a.sources.map(r=>[r.label,r.url]),c.sources);
  assert.equal(a.sourceUrl,c.sources[0][1]);
  assert.equal(new Set(a.sources.map(r=>r.url)).size,c.sources.length);
  const body=a.body.flatMap(b=>b.items??[b.text]).join(' ').toLowerCase();
  for(const marker of c.markers)assert.ok(body.includes(marker.toLowerCase()),marker);
  if(c.slug==='best-native-plants-texas-yard')assert.equal(a.body.filter(b=>b.type==='heading'&&/^\d+\./.test(b.text)).length,15);
  else assert.ok(a.internalLinks.some(x=>x.href==='/article/texas-towns-german-czech-mexican-roots'));
});
