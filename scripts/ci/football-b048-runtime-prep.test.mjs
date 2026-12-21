import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BATCH048_RUNTIME,BATCH048_COUNTY_EDGES,BATCH048_NEW_IDENTITIES,BATCH048_RETAINED_IDENTITY_PINS,BATCH048_ST_JOSEPH_ALIGNMENT_EVIDENCE} from '../../src/data/high-school-football/batch048-county-edges.ts';
import {getBatch048FootballEditorial} from '../../src/data/high-school-football/program-editorial-b048.ts';
import {BATCH048_SOURCE_ROSTER,BATCH048_CAMPUS_COUNTY_EVIDENCE} from '../../src/data/high-school-football/batch048-prepared-evidence.ts';
import {BATCH048_CAMPUS_IDENTITY_CANDIDATES} from '../../src/data/high-school-football/batch048-campus-identity-candidates.ts';
import {VERIFIED_FOOTBALL_SCHOOL_IDENTITIES} from '../../src/data/high-school-football/school-identities.ts';
import {BATCH048_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch048-authority-first-five.ts';
import {BATCH048_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch048-authority-second-five.ts';
import {BATCH048_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch048-authority-third-five.ts';
import {BATCH048_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch048-authority-fourth-five.ts';
import {BATCH048_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch048-authority-fifth-five.ts';
const groups=[
  {
    "name": "first",
    "slugs": [
      "st-joseph-victoria",
      "stafford",
      "stamford",
      "stanton",
      "stephenville"
    ]
  },
  {
    "name": "second",
    "slugs": [
      "sterling-city",
      "stinnett-west-texas",
      "stockdale",
      "stratford",
      "strawn"
    ]
  },
  {
    "name": "third",
    "slugs": [
      "sudan",
      "sulphur-springs",
      "sundown",
      "sunnyvale",
      "sunray"
    ]
  },
  {
    "name": "fourth",
    "slugs": [
      "sweeny",
      "sweetwater",
      "taft",
      "tahoka",
      "tatum"
    ]
  },
  {
    "name": "fifth",
    "slugs": [
      "taylor",
      "teague",
      "temple",
      "tenaha",
      "terrell"
    ]
  }
];
const originals=[BATCH048_AUTHORITY_FIRST_FIVE, BATCH048_AUTHORITY_SECOND_FIVE, BATCH048_AUTHORITY_THIRD_FIVE, BATCH048_AUTHORITY_FOURTH_FIVE, BATCH048_AUTHORITY_FIFTH_FIVE];
const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const registry=JSON.parse(read('docs/football-authority/REGISTRY.json')).schoolRecords;
const https=u=>new URL(u).protocol==='https:';
test('exact 25 disjoint isolates; 23 new identities, two existing immutable',()=>{
 const expected=groups.flatMap(g=>g.slugs);
 for(const all of [BATCH048_RUNTIME,BATCH048_COUNTY_EDGES,BATCH048_SOURCE_ROSTER,BATCH048_CAMPUS_COUNTY_EVIDENCE,BATCH048_CAMPUS_IDENTITY_CANDIDATES])assert.deepEqual(all.map(x=>x.slug),expected);
 assert.equal(new Set(expected).size,25);
 assert.equal(new Set(BATCH048_RUNTIME.map(x=>x.nces)).size,25);
 assert.equal(BATCH048_NEW_IDENTITIES.length,23);
 assert.deepEqual(Object.keys(BATCH048_RETAINED_IDENTITY_PINS),['sunnyvale','temple']);
 assert.deepEqual(new Set([...BATCH048_NEW_IDENTITIES.map(x=>x.slug),...Object.keys(BATCH048_RETAINED_IDENTITY_PINS)]),new Set(expected));
 for(const [slug,pin] of Object.entries(BATCH048_RETAINED_IDENTITY_PINS))assert.deepEqual(VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(x=>x.slug===slug),[pin],slug);
 for(const id of BATCH048_NEW_IDENTITIES){const existing=VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(x=>x.slug===id.slug);assert.ok(existing.length<=1,id.slug);if(existing.length)assert.deepEqual(existing[0],id,id.slug);}
 for(const alias of ['st-joseph','brownsville-st-joseph','northside-taft','katy-taylor','alief-taylor','mesquite-ptaa','constructor','__proto__'])assert.equal(getBatch048FootballEditorial(alias),undefined,alias);
});
groups.forEach(({name,slugs},i)=>test(`Batch048 ${name} five exact runtime/county and source proof`,()=>{
 assert.deepEqual(Object.keys(originals[i]),slugs);
 const evidence=JSON.parse(read(`docs/football-authority/preparation/BATCH048-${name.toUpperCase()}-FIVE-IDENTITY-EVIDENCE.json`)).records;
 assert.deepEqual(evidence.map(x=>x.slug),slugs);
 for(const slug of slugs){
 const row=BATCH048_RUNTIME.find(x=>x.slug===slug),edge=BATCH048_COUNTY_EDGES.find(x=>x.slug===slug),official=BATCH048_CAMPUS_IDENTITY_CANDIDATES.find(x=>x.slug===slug),campus=BATCH048_CAMPUS_COUNTY_EVIDENCE.find(x=>x.slug===slug),roster=BATCH048_SOURCE_ROSTER.find(x=>x.slug===slug),record=registry.filter(x=>x.slug===slug),identity=evidence.find(x=>x.slug===slug),guide=originals[i][slug],profile=getBatch048FootballEditorial(slug);
 assert.equal(record.length,1,slug);assert.equal(row.canonicalProgramName,record[0].name,slug);
 for(const key of ['association','classification','division','district','format'])assert.equal(roster[key],record[0][key],slug+' '+key);
 assert.equal(row.nces,campus.nces,slug);assert.equal(row.nces,official.campusId,slug);assert.equal(row.county,campus.county,slug);assert.equal(row.countySource,campus.source,slug);assert.equal(edge.county,row.county,slug);assert.equal(edge.name,row.name,slug);
 assert.equal(row.mascot,official.mascot,slug);assert.equal(row.mascot,identity.mascot,slug);assert.equal(row.researchIdentitySource,official.identitySource,slug);assert.equal(row.researchIdentitySource,identity.identitySource,slug);
 const pin=BATCH048_RETAINED_IDENTITY_PINS[slug]??BATCH048_NEW_IDENTITIES.find(x=>x.slug===slug);
 for(const k of ['sourceUrl','sourceLabel','verifiedAt'])assert.equal(row[k],pin[k],slug+' '+k);
 assert.equal(row.name,guide.name,slug);assert.ok(row.name.endsWith(' '+row.mascot),slug);assert.equal(row.schedule,identity.watch,slug);assert.equal(row.schedule,guide.watch,slug);assert.equal(row.schedule,guide.schedule.sourceUrl,slug);assert.equal(row.scheduleVerifiedAt,guide.schedule.verifiedAt,slug);
 assert.ok([row.sourceUrl,row.researchIdentitySource,row.countySource,row.schedule].every(https),slug);
 assert.deepEqual(profile,{slug,intro:guide.overview[0],seo:guide.seo,schedule:guide.schedule,overview:guide.overview,faq:guide.faq,milestones:guide.milestones},slug);
 assert.deepEqual([profile.overview.length,profile.faq.length,profile.milestones.length],[5,6,3],slug);
 assert.ok(profile.seo.title.length<=68&&profile.seo.description.length<=160,slug);
 assert.ok(guide.sources.includes(row.schedule)&&profile.milestones.every(x=>https(x.sourceUrl)&&guide.sources.includes(x.sourceUrl)),slug);
 assert.equal(profile.season,undefined,slug);assert.equal(profile.venue,undefined,slug);
 }
}));
test('St Joseph observed sport-specific TAPPS row, not an inferred format or promoted registry assignment',()=>{
 const p=getBatch048FootballEditorial('st-joseph-victoria'),a=BATCH048_ST_JOSEPH_ALIGNMENT_EVIDENCE;
 assert.deepEqual(a,originals[0]['st-joseph-victoria'].verifiedFootballAssociation);
 assert.deepEqual([a.name,a.division,a.district,a.format,a.academicYear,a.activity,a.table,a.row,a.observedAt],['TAPPS',2,4,null,'2026/2027','Football','Football - Division II - District 4','St. Joseph High School-Victoria','2026-12-20']);
 assert.match(p.overview[1],/Division II District 4/);assert.match(p.faq[1].answer,/Football - 6 Man/);assert.ok(originals[0]['st-joseph-victoria'].sources.includes(a.source));
 const row=BATCH048_SOURCE_ROSTER[0];assert.deepEqual([row.association,row.classification,row.division,row.district,row.format],['NON_UIL_UNVERIFIED',null,null,null,null]);
 assert.match(p.overview.join(' '),/not wins or numeric district placement/);
});

test('Stephenville exact UIL primary source cannot be replaced with Stafford district or change prior identity pins',()=>{
  const official='https://www.uiltexas.org/football/state-team-mp/stephenville-2026-2027-football';
  const record=BATCH048_NEW_IDENTITIES.find(row=>row.slug==='stephenville');
  const assertPrimary=row=>{assert.equal(row.sourceUrl,official);assert.equal(row.mascot,'Yellow Jackets');};
  assertPrimary(record);
  assert.throws(()=>assertPrimary({...record,sourceUrl:'https://www.staffordmsd.org/activities-athletics'}));
  assert.equal(BATCH048_RUNTIME.length,25);
  assert.equal(BATCH048_NEW_IDENTITIES.length,23);
  assert.equal(Object.keys(BATCH048_RETAINED_IDENTITY_PINS).length,2);
  for(const path of [
    'docs/football-authority/preparation/BATCH048-FIRST-FIVE-IDENTITY-EVIDENCE.json',
    'src/data/high-school-football/batch048-authority-first-five.ts',
    'src/data/high-school-football/batch048-campus-identity-candidates.ts',
    'src/data/high-school-football/batch048-county-edges.ts',
    'src/data/high-school-football/school-identities.ts',
  ]){
    assert.ok(!read(path).includes('"https://www.staffordmsd.org/activities-athletics"'),path+' must not cite wrong district');
  }
});
