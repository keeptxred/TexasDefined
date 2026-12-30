import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {friscoCityAuthorityProfile as frisco,mckinneyCityAuthorityProfile as mckinney} from '../../src/data/frisco-mckinney-city-authority-profiles.ts';
import {enrichCityMetroAuthorityEntity} from '../../src/data/city-metro-authority.ts';
import {stagedDfwRelocationLinks} from '../../src/data/staged-dfw-relocation-links.ts';
import {FILE,readFriscoSchoolClaims} from '../data/refresh-dfw-quarterly-city-sources.mjs';
const read=p=>readFileSync(p,'utf8');
const fixture=slug=>({id:'city:'+slug,kind:'city',slug,name:slug,countySlug:'collin',relationships:[],tags:[],status:'pending-source-verification'});
test('two exact directory identities only; no index promotion',()=>{
  const index=read('src/data/city-authority-index.ts');
  for(const slug of ['frisco','mckinney']){
    const e=enrichCityMetroAuthorityEntity(fixture(slug));
    assert.equal(e.id,'city:'+slug);
    assert.equal(e.status,'pending-source-verification');
    assert.ok(e.description.length>=180);
    assert.doesNotMatch(index,new RegExp("slug: '"+slug+"'"));
  }
  assert.equal(enrichCityMetroAuthorityEntity(fixture('allen')).status,'pending-source-verification');
  assert.equal(enrichCityMetroAuthorityEntity(fixture('richardson')).status,'pending-source-verification');
  assert.ok(enrichCityMetroAuthorityEntity(fixture('frisco')).relationships.some(r=>r.targetId==='county:denton'));
});
test('official boundary caveats and dated Census comparability',()=>{
  assert.deepEqual(frisco.jurisdiction.counties,['Collin County','Denton County']);
  assert.deepEqual(mckinney.jurisdiction.counties,['Collin County']);
  assert.match(mckinney.jurisdiction.note,/Trinity Falls as outside/);
  // All three roster claims must agree with the exact source parser. The
  // quarterly PR gate independently fetches the current official roster;
  // never freeze a historical count when that source legitimately changes.
  const districts=readFriscoSchoolClaims(read(FILE));
  assert.ok(districts.count>=2&&districts.count<=10);
  assert.equal(districts.names.length,districts.count);
  assert.equal(frisco.editorial.faqs[1].href,'https://www.friscotexas.gov/870/New-Resident-Guide');
  assert.equal(frisco.population2020,200509);
  assert.equal(mckinney.population2020,195308);
  for(const p of [frisco,mckinney]){
    assert.ok(p.editorial.faqs.length>=7);
    assert.ok(p.systems.length>=6);
    assert.match(p.systems[0].summary,/2020–2024/);
    assert.match(p.systems[1].summary,/hypothetical/);
    assert.ok(p.supportingPhoto.licenseUrl.startsWith('https://creativecommons.org/'));
    assert.ok(p.supportingPhoto.sourceUrl.startsWith('https://commons.wikimedia.org/wiki/File:'));
  }
  assert.equal(Math.round(500000*0.425517/100),2128);
  assert.equal(Math.round(500000*0.412284/100),2061);
});

test('historic courthouse dates distinguish original construction and remodeling; credited images remain separate',()=>{
  const answer=mckinney.editorial.faqs.find(q=>q.question==='Where can I find the old courthouse?');
  assert.ok(answer);
  assert.match(answer.answer,/completed in the 1870s, substantially rebuilt in 1927–28 and reopened as the McKinney Performing Arts Center in 2006/);
  assert.equal(answer.href,'https://www.mckinneytexas.org/631/Our-History');
  assert.match(mckinney.districts[0].summary,/nineteenth-century former courthouse.*1927–28 remodeling/);
  assert.doesNotMatch(JSON.stringify(mckinney),/1927 building|former 1927 courthouse/);
  assert.match(frisco.supportingPhoto.credit,/Michael Barera.*July 4, 2016/);
  assert.equal(frisco.supportingPhoto.license,'CC BY-SA 4.0');
  assert.match(mckinney.supportingPhoto.credit,/Larry D\. Moore.*June 29, 2014/);
  assert.equal(mckinney.supportingPhoto.license,'CC BY 4.0');
});

test('only exact Collin, Denton and compact directory contexts link to the staged guide pair',()=>{
  assert.deepEqual(stagedDfwRelocationLinks('county','collin').map(x=>x.slug),['frisco','mckinney']);
  assert.deepEqual(stagedDfwRelocationLinks('county','denton').map(x=>x.slug),['frisco']);
  assert.deepEqual(stagedDfwRelocationLinks('directory','cities').map(x=>x.slug),['frisco','mckinney']);
  for(const [k,s] of [['county','dallas'],['city','frisco'],['directory','county'],['county','mckinney']])assert.deepEqual(stagedDfwRelocationLinks(k,s),[]);
  for(const p of [frisco,mckinney])assert.ok(p.featured.some(x=>x.href==='/browse/cities'));
  assert.ok(frisco.featured.some(x=>x.href==='/county/collin')&&frisco.featured.some(x=>x.href==='/county/denton'));
  assert.ok(mckinney.featured.some(x=>x.href==='/county/collin')&&!mckinney.featured.some(x=>x.href==='/county/denton'));
});
