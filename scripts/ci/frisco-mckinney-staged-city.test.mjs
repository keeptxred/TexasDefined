import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {friscoCityAuthorityProfile as frisco,mckinneyCityAuthorityProfile as mckinney} from '../../src/data/frisco-mckinney-city-authority-profiles.ts';
import {enrichCityMetroAuthorityEntity} from '../../src/data/city-metro-authority.ts';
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
  assert.match(frisco.editorial.faqs[1].answer,/Frisco, Prosper, Little Elm and Lewisville/);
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
