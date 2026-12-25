import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const geometry=JSON.parse(readFileSync('src/data/statewide-municipality-county-geometry.json','utf8'));
const pins={rows:"9394c05d49daeb44c4138bbc8077ae8031ce4afa4952dd9b3f2f4e6b4743eaeb",geoids:"5890a5c97d2b57527023438401a8df4b150879d2797a0820f9a140cc386f524e",place:"d6bbad505fd9b6b2e2c35512d05bf30858dfdfdf3dabf037537e28f0fbbc5269",county:"b527c9ba7aeb8f17ef118f026eae5e5a938aa1d00b873bc32342d0dce59321c0"};
const sha=s=>createHash('sha256').update(s).digest('hex');
const texasCountyIds=new Set(Array.from({length:254},(_,i)=>'48'+String(2*i+1).padStart(3,'0')));
function verify(d) {
 assert.equal(d.source,'https://www2.census.gov/geo/tiger/TIGER2026/PLACE/tl_2026_48_place.zip');
 assert.equal(d.countySource,'https://www2.census.gov/geo/tiger/TIGER2026/COUNTY/tl_2026_us_county.zip');
 assert.equal(d.placeSha256,pins.place);
 assert.equal(d.countySha256,pins.county);
 assert.match(d.sourceVintage,/Jan 1 2026/);
 assert.match(d.limitation,/not a parcel determination/i);
 assert.match(d.limitation,/No ETJ\/CDP/);
 assert.equal(d.geoidExactRosterMatch,true);
 assert.equal(d.rows.length,1230);
 assert.equal(new Set(d.rows.map(r=>r.geoid)).size,1230);
 assert.equal(sha(d.rows.map(r=>r.geoid).join('\n')),pins.geoids);
 let parts=0,multi=0;
 const by=new Map();
 for(const {geoid,countyGeoids} of d.rows) {
  assert.match(geoid,/^48\d{5}$/);
  assert.ok(Array.isArray(countyGeoids)&&countyGeoids.length>0);
  assert.equal(new Set(countyGeoids).size,countyGeoids.length);
  assert.deepEqual(countyGeoids,[...countyGeoids].sort());
  for(const county of countyGeoids) assert.ok(texasCountyIds.has(county));
  parts+=countyGeoids.length;multi+=Number(countyGeoids.length>1);
  by.set(geoid,countyGeoids);
 }
 assert.equal(parts,1417);
 assert.equal(multi,152);
 assert.equal(d.counts.inactive,3);
 assert.equal(sha(JSON.stringify(d.rows)),pins.rows);
 assert.deepEqual(by.get('4813024'),['48085','48113','48121']);
 assert.deepEqual(by.get('4829000'),['48085','48113']); // distinct local caveat below
 assert.ok(by.get('4842352').includes('48231')); // Leonard's new Hunt intersection, not PEP data
 for(const missing of ['4808800','4832684','4850184','4850724','4860644','4870070'])assert.ok(by.has(missing));
 assert.deepEqual(d.tinyAssociations,[{geoid:'4873316',countyGeoid:'48339',areaM2:23.485},{geoid:'4845048',countyGeoid:'48417',areaM2:3430.885}]);
 assert.ok(d.localCaveats.some(c=>c.geoid==='4829000'&&c.countyGeoid==='48397'&&c.source.includes('Ordinance-No-7693')));
 assert.equal(d.countyRegistry.exactOfficialFipsNameParity254,true);
 return by;
}
test('all exact dated TIGER positive-area county associations, identities and source pins',()=>assert.equal(verify(geometry).size,1230));
test('reject missing municipality, duplicate identity, invalid county, fabricated Rockwall geometry, altered source or suppressed ambiguity',()=>{
 for(const mutation of [
  d=>d.rows.pop(),
  d=>d.rows[0].geoid=d.rows[1].geoid,
  d=>d.rows[0].countyGeoids.push('48002'),
  d=>d.rows[0].countyGeoids.push(d.rows[0].countyGeoids[0]),
  d=>d.rows.find(r=>r.geoid==='4829000').countyGeoids.push('48397'),
  d=>d.countySha256='0'.repeat(64),
  d=>d.localCaveats=[],
  d=>d.tinyAssociations=[],
  d=>d.limitation='Current legal limits without caveat',
 ]) {
  const changed=structuredClone(geometry);
  mutation(changed);
  assert.throws(()=>verify(changed));
 }
});
