import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {getVerifiedFootballSchoolIdentity as identity} from '../../src/data/high-school-football/school-identities.ts';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_FIRST_FIVE as p_first} from '../../src/data/high-school-football/program-editorial-b033-first-five.ts';
import {BATCH033_FIRST_FIVE_COUNTY_EDGES as e_first} from '../../src/data/high-school-football/batch033-first-five-county-evidence.ts';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_SECOND_FIVE as p_second} from '../../src/data/high-school-football/program-editorial-b033-second-five.ts';
import {BATCH033_SECOND_FIVE_COUNTY_EDGES as e_second} from '../../src/data/high-school-football/batch033-second-five-county-evidence.ts';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_THIRD_FIVE as p_third} from '../../src/data/high-school-football/program-editorial-b033-third-five.ts';
import {BATCH033_THIRD_FIVE_COUNTY_EDGES as e_third} from '../../src/data/high-school-football/batch033-third-five-county-evidence.ts';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_FOURTH_FIVE as p_fourth} from '../../src/data/high-school-football/program-editorial-b033-fourth-five.ts';
import {BATCH033_FOURTH_FIVE_COUNTY_EDGES as e_fourth} from '../../src/data/high-school-football/batch033-fourth-five-county-evidence.ts';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_FIFTH_FIVE as p_fifth} from '../../src/data/high-school-football/program-editorial-b033-fifth-five.ts';
import {BATCH033_FIFTH_FIVE_COUNTY_EDGES as e_fifth} from '../../src/data/high-school-football/batch033-fifth-five-county-evidence.ts';
const read=p=>fs.readFileSync(p,'utf8'),parse=p=>JSON.parse(read(p)), reg=parse('docs/football-authority/REGISTRY.json'), sources=["first","second","third","fourth","fifth"];
const pages=Object.assign({},p_first,p_second,p_third,p_fourth,p_fifth),edges=[...e_first,...e_second,...e_third,...e_fourth,...e_fifth], ev=sources.flatMap(s=>parse('docs/football-authority/preparation/BATCH033-'+s.toUpperCase()+'-FIVE-RUNTIME-EVIDENCE.json').records);
test('B033 all 25 assigned profiles, physical counties, exact identities and distinct official watches',()=>{
 assert.equal(reg.batch.number,33);assert.equal(reg.batch.state,'ASSIGNED_BATCH_033');assert.equal(reg.batch.slugs.length,25);
 assert.deepEqual(Object.keys(pages),reg.batch.slugs);assert.deepEqual(edges.map(e=>e.slug),reg.batch.slugs);assert.deepEqual(ev.map(e=>e.slug),reg.batch.slugs);
 assert.equal(new Set(ev.map(x=>x.campusId)).size,25);assert.equal(new Set(ev.map(x=>x.watch)).size,25);assert.equal(new Set(Object.values(pages).flatMap(x=>x.faq.map(q=>q.question))).size,150);
 for(const x of ev){const g=pages[x.slug],e=edges.find(y=>y.slug===x.slug);assert.ok(identity(x.slug)?.sourceUrl===x.identitySource); assert.equal(g.schedule.sourceUrl,x.watch); assert.equal(e.county,x.county.replace(/ County$/,'').toLowerCase().replaceAll(' ','-'));}
 assert.deepEqual([reg.counts.VERIFIED,reg.counts.IMPLEMENTED,reg.counts.NOT_REVIEWED],[780,0,512]);
 const ready=parse('src/data/high-school-football/google-index-eligibility.generated.json').teamIndexableSlugs;
 assert.deepEqual(ev.map(x=>x.googleIndexable),reg.batch.slugs.map(s=>ready.includes(s)));assert.equal(ev.filter(x=>x.googleIndexable).length,18);
});
