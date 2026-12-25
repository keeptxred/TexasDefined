import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {canonicalCountySlugs,parseOfficialCountyMap,validateCountyMap,renderCountyMap,MAP_PATH} from './county-appraisal-directory.mjs';
const slugs=canonicalCountySlugs(readFileSync('src/data/texas-places.ts','utf8'));
const raw=readFileSync(MAP_PATH,'utf8'), map=JSON.parse(raw);
const fixture=slugs.map((slug,i)=>'<a href="'+map[slug]+'">'+String(i+1).padStart(3,'0')+' '+slug.replace(/-/g,' ')+'</a>').join('\n');
test('exact 254 county-specific contact URLs, stable serialization, distinct identities',()=>{
  assert.equal(slugs.length,254);
  assert.equal(renderCountyMap(validateCountyMap(map,slugs)),raw);
  assert.equal(map.dimmit,'https://comptroller.texas.gov/taxes/property-tax/county-directory/dimmitt.php');
  assert.equal(map['fort-bend'],'https://comptroller.texas.gov/taxes/property-tax/county-directory/fortbend.php');
  assert.notEqual(map.potter,map.randall);
  assert.deepEqual(parseOfficialCountyMap(fixture,slugs),map);
});
test('reject missing, duplicate, foreign origin, wrong county, path traversal, query, fragment, unknown slug, wrong 064 alias',()=>{
 for(const bad of [fixture.replace(/<a[^\n]+\n/,''),fixture+'\n'+fixture.split('\n')[0],fixture.replace('https://comptroller.texas.gov/','https://other.example/'),fixture.replace('anderson.php','andrews.php'),fixture.replace('anderson.php','../anderson.php'),fixture.replace('anderson.php','anderson.php?x=1'),fixture.replace('anderson.php','anderson.php#x'),fixture.replace('001 anderson','001 unknown'),fixture.replace('001 anderson','001 dimmitt')]) assert.throws(()=>parseOfficialCountyMap(bad,slugs));
});
test('source alias exact and no fabricated property search',()=>{
 const withoutDimmit=fixture.split('\n').filter(s=>!s.includes(' dimmit</a>'));
 // Re-label source fixtures with actual 064 identity without creating a duplicate code.
 const actual=withoutDimmit.map((line,i)=>line.replace(/>\d{3} /,'>'+String(i+1===64?254:i+1).padStart(3,'0')+' ')).join('\n')+'\n<a href="dimmitt.php">064 Dimmitt</a>';
 assert.deepEqual(parseOfficialCountyMap(actual,slugs),map);
 assert.equal(Object.values(map).some(u=>/search/i.test(u)),false);
});
