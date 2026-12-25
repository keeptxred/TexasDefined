import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseExistingCountySnapshot,validateVerifiedCountyInventory} from '../data/county-property-snapshot-codec.mjs';

import {canonicalCountySlugs,validateCountyMap,MAP_PATH} from '../data/county-appraisal-directory.mjs';
const exactHistoricalCurated=["angelina","bee","bell","bexar","collingsworth","comal","denton","fisher","hays","hidalgo","leon","lubbock","sabine","smith","terrell","travis","washington"];
const exactHistoricalSupplement=["anderson","aransas","bandera","bastrop","baylor","bosque","brazoria","brewster","burnet","caldwell","cameron","camp","carson","cochran","coke","collin","comanche","coryell","culberson","dawson","deaf-smith","eastland","ellis","fayette","foard","fort-bend","franklin","garza","grayson","hardeman","hardin","harris","henderson","hill","hood","hopkins","hutchinson","jack","jim-hogg","johnson","kaufman","kimble","kleberg","lamb","lampasas","liberty","loving","lynn","matagorda","mcculloch","mcmullen","midland","milam","mills","mitchell","montgomery","moore","navarro","newton","nolan","nueces","ochiltree","oldham","panola","parker","polk","potter","rains","real","reeves","robertson","rockwall","rusk","san-augustine","san-patricio","schleicher","shackelford","stephens","stonewall","sutton","tarrant","taylor","throckmorton","tyler","uvalde","victoria","waller","wheeler","wise","young","zapata"];
const officialMap=validateCountyMap(JSON.parse(readFileSync(MAP_PATH,'utf8')),canonicalCountySlugs(readFileSync('src/data/texas-places.ts','utf8')));
const curated=readFileSync('src/data/property/county-property-enrichment.generated.ts','utf8');
const extras=readFileSync('src/data/property/county-property-supplement.server.ts','utf8');
const loader=readFileSync('src/data/property/county-property-complete.functions.ts','utf8');
const publicRoute=readFileSync('src/routes/property-tax.county.$county.tsx','utf8');
const directory=readFileSync('src/routes/property-tax.counties.tsx','utf8');
const curatedRecords=parseExistingCountySnapshot(curated);
const extraRecords=parseExistingCountySnapshot(extras,'COUNTY_PROPERTY_SUPPLEMENT');

test('port older verified county source facts without moving them to global client bundle',()=>{
  const curatedSlugs=Object.keys(curatedRecords),extraSlugs=Object.keys(extraRecords);
  assert.deepEqual(curatedSlugs.slice().sort(),exactHistoricalCurated.slice().sort(),'preserve original high-traffic county snapshot');
  const all=validateVerifiedCountyInventory(curatedRecords,extraRecords,officialMap,exactHistoricalCurated,exactHistoricalSupplement);
  assert.equal(Object.keys(all).length,curatedSlugs.length+extraSlugs.length,'no overlapping taxing-unit county contacts');
  for(const name of ['anderson','aransas','bandera','zapata'])assert.ok(extraSlugs.includes(name));
  for(const name of ['bell','bexar','travis'])assert.ok(curatedSlugs.includes(name));
  assert.match(extras,/import type \{ CountyPropertyEnrichment \}/);
  assert.match(loader,/import\('\.\/county-property-supplement\.server'\)/);
  assert.match(loader,/local\?\.appraisalDistrict/);
  assert.match(loader,/local\?\.taxOffice/);
  assert.match(loader,/local\?\.links/);
  assert.match(publicRoute,/getCompleteCountyPropertyRecords/);
  assert.match(directory,/getCompleteCountyPropertyRecords/);
  assert.doesNotMatch(curated,/anderson: \{/);
  assert.match(extras,/comptroller\.texas\.gov\/taxes\/property-tax\/county-directory\//);
});

test('retain specifically curated county property-search and payment links',()=>{
  assert.match(curated,/bell: \{[\s\S]*?propertySearchUrl: 'https:\/\/esearch\.bellcad\.org\//);
  assert.match(curated,/bell: \{[\s\S]*?paymentUrl: 'https:\/\/bellcad\.org\/pay-property-taxes\//);
  assert.match(curated,/bexar: \{[\s\S]*?name: 'Rogelio Sandoval'/);
});

test('weekly official county refresh commits both independently verified catalogs',()=>{
 const workflow=readFileSync('.github/workflows/sync-county-property-data.yml','utf8');
 for (const command of ['git diff --quiet --','git add']) assert.ok(workflow.includes(command+' src/data/property/county-property-enrichment.generated.ts src/data/property/county-property-supplement.server.ts'));
});

test('reject a same-count replacement of a historical county and mismatched new provenance',()=>{
 const missing={...extraRecords};delete missing.anderson;
 const free=Object.keys(officialMap).find(slug=>!Object.hasOwn(curatedRecords,slug)&&!Object.hasOwn(extraRecords,slug));
 assert.ok(free);
 const newRecord={...extraRecords.anderson,sourceUrls:[officialMap[free]]};
 assert.throws(()=>validateVerifiedCountyInventory(curatedRecords,{...missing,[free]:newRecord},officialMap,exactHistoricalCurated,exactHistoricalSupplement),/historical/);
 assert.throws(()=>validateVerifiedCountyInventory(curatedRecords,{...extraRecords,[free]:extraRecords.anderson},officialMap,exactHistoricalCurated,exactHistoricalSupplement),/provenance/);
 assert.equal(Object.keys(validateVerifiedCountyInventory(curatedRecords,{...extraRecords,[free]:newRecord},officialMap,exactHistoricalCurated,exactHistoricalSupplement)).length,Object.keys(curatedRecords).length+Object.keys(extraRecords).length+1);
});
