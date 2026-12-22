import {batch039PreAssignmentView} from './football-b039-intake.mjs';
import {batch038PreAssignmentView} from './football-b038-intake.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BATCH038_SOURCE_ROSTER, BATCH038_CAMPUS_COUNTY_EVIDENCE } from '../../src/data/high-school-football/batch038-prepared-evidence.ts';
import { BATCH038_CAMPUS_IDENTITY_CANDIDATES } from '../../src/data/high-school-football/batch038-campus-identity-candidates.ts';
import { BATCH038_AUTHORITY_FIRST_FIVE } from '../../src/data/high-school-football/batch038-authority-first-five.ts';
import { BATCH038_AUTHORITY_SECOND_FIVE } from '../../src/data/high-school-football/batch038-authority-second-five.ts';
import { BATCH038_AUTHORITY_THIRD_FIVE } from '../../src/data/high-school-football/batch038-authority-third-five.ts';
import { BATCH038_AUTHORITY_FOURTH_FIVE } from '../../src/data/high-school-football/batch038-authority-fourth-five.ts';
import { BATCH038_AUTHORITY_FIFTH_FIVE } from '../../src/data/high-school-football/batch038-authority-fifth-five.ts';
import { BATCH038_RUNTIME, BATCH038_COUNTY_EDGES, BATCH038_NEW_VERIFIED_IDENTITY_CANDIDATES, BATCH038_PRESERVED_IDENTITIES, getBatch038FootballEditorial } from '../../src/data/high-school-football/batch038-runtime-prep.ts';
const source = { ...BATCH038_AUTHORITY_FIRST_FIVE, ...BATCH038_AUTHORITY_SECOND_FIVE, ...BATCH038_AUTHORITY_THIRD_FIVE, ...BATCH038_AUTHORITY_FOURTH_FIVE, ...BATCH038_AUTHORITY_FIFTH_FIVE };
const registry = batch038PreAssignmentView(batch039PreAssignmentView(JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json', import.meta.url), 'utf8'))));
const identityCode = readFileSync(new URL('../../src/data/high-school-football/school-identities.ts', import.meta.url), 'utf8');
const slugs = BATCH038_SOURCE_ROSTER.map(r=>r.slug);
test('exact 25 unique source roster and unreviewed registry membership', () => {
  assert.equal(slugs.length, 25); assert.equal(new Set(slugs).size, 25);
  assert.deepEqual(BATCH038_RUNTIME.map(r=>r.slug), slugs); assert.deepEqual(Object.keys(source), slugs);
  for (const row of BATCH038_RUNTIME) {
    const roster=BATCH038_SOURCE_ROSTER.find(x=>x.slug===row.slug), rec=registry.schoolRecords.filter(x=>x.slug===row.slug);
    assert.equal(rec.length,1);assert.deepEqual([rec[0].id,rec[0].status,rec[0].batch],[row.id,'NOT_REVIEWED',null]);
    assert.ok(!registry.batch.slugs.includes(row.slug) && !registry.completedBatches.some(b=>b.slugs.includes(row.slug)));
    for (const field of ['association','classification','division','district','format']) assert.deepEqual([rec[0][field],row[field]],[roster[field],roster[field]]);
  }
});
test('25 exact campus and mascot evidence rows', () => {
  assert.equal(new Set(BATCH038_RUNTIME.map(x=>x.campusId)).size,25);
  for(const row of BATCH038_RUNTIME){const c=BATCH038_CAMPUS_COUNTY_EVIDENCE.find(x=>x.slug===row.slug),i=BATCH038_CAMPUS_IDENTITY_CANDIDATES.find(x=>x.slug===row.slug);assert.deepEqual([row.county,row.campusAddress,row.nces,row.countySource],[c.county,c.address,c.nces,c.source]);assert.deepEqual([row.campusId,row.schoolName,row.mascot,row.identitySource],[i.campusId,i.schoolName,i.mascot,i.identitySource]);assert.equal(new URL(row.countySource).protocol,'https:');assert.equal(new URL(row.identitySource).protocol,'https:');}
});
test('3 historical identities preserved byte-equivalent and 22 exact integrated adds', () => {
  const expected=['northwest-nelson','odessa','odessa-permian'];assert.deepEqual(BATCH038_PRESERVED_IDENTITIES.map(x=>x.slug),expected);
  for(const row of BATCH038_PRESERVED_IDENTITIES){const matched=identityCode.match(new RegExp("\\{\\s*slug: '"+row.slug+"'[\\s\\S]*?\\n  \\}"));assert.ok(matched);assert.deepEqual(Function('return ('+matched[0]+')')(),row);assert.equal(row.verifiedAt,'2026-09-19');}
  assert.deepEqual(BATCH038_NEW_VERIFIED_IDENTITY_CANDIDATES.map(x=>x.slug),slugs.filter(x=>!expected.includes(x)));
  for(const row of BATCH038_NEW_VERIFIED_IDENTITY_CANDIDATES){
    const matches=identityCode.split('\n').map(line=>line.trim()).filter(line=>line.startsWith('{"slug":'+JSON.stringify(row.slug)+','));
    assert.equal(matches.length,1,row.slug);
    assert.deepEqual(JSON.parse(matches[0].replace(/,$/,'')),row);
    assert.equal(row.verifiedAt,'2026-12-17');
  }
});
test('25 complete source-backed runtime payloads, exactly seven descriptions changed',()=>{
  const changed=[]; const paragraphs=[], questions=[], answers=[];
  for(const row of BATCH038_RUNTIME){const src=source[row.slug],out=getBatch038FootballEditorial(row.slug);assert.equal(out.intro,src.overview[0]);assert.deepEqual(out.overview,src.overview);assert.deepEqual(out.faq,src.faq);assert.deepEqual(out.milestones,src.milestones);assert.equal(out.overview.length,5);assert.ok(out.overview.join(' ').split(/\s+/).length>=225);assert.equal(out.faq.length,6);assert.equal(out.milestones.length,3);for(const x of out.milestones)assert.ok(src.sources.includes(x.sourceUrl));assert.equal(out.schedule.sourceUrl,src.watch);assert.equal(out.schedule.verifiedAt,src.schedule.verifiedAt);assert.ok(out.seo.title.length<=65 && out.seo.description.length>=75 && out.seo.description.length<=160);if(out.seo.description!==src.seo.description){assert.ok(src.seo.description.length>160);changed.push(row.slug);}paragraphs.push(...out.overview);questions.push(...out.faq.map(x=>x.question));answers.push(...out.faq.map(x=>x.answer));}
  assert.deepEqual(changed,['orange-grove','orange-little-cypress-mauriceville','orangefield','paint-rock','palacios','palestine','palestine-westwood']);for(const xs of [paragraphs,questions,answers])assert.equal(new Set(xs).size,xs.length);
});
test('25 exact independent county edges and distinct context',()=>{assert.deepEqual(BATCH038_COUNTY_EDGES.map(r=>r.slug),slugs);assert.equal(new Set(BATCH038_COUNTY_EDGES.map(r=>r.context)).size,25);for(const e of BATCH038_COUNTY_EDGES){const x=BATCH038_RUNTIME.find(r=>r.slug===e.slug);assert.deepEqual([e.county,e.name,e.context],[x.county,x.name,x.context]);}});
test('Olfen historical label explicit; event notice does not assert final; Oakridge not UIL',()=>{const a=getBatch038FootballEditorial('olfen');assert.match(a.schedule.label,/historical 2024 varsity schedule archive/);assert.equal(a.schedule.sourceUrl,source.olfen.watch);assert.equal(source.olfen.verifiedVarsityActivity.result,null);assert.match(a.overview.join(' '),/not an official submitted score/);const o=BATCH038_RUNTIME.find(x=>x.slug==='oakridge-arlington');assert.equal(o.association,'NON_UIL_UNVERIFIED');assert.equal(o.district,null);assert.match(getBatch038FootballEditorial(o.slug).seo.description,/Southwest Preparatory Conference/);});
test('strict lookup does not supply unrelated or prototype names',()=>{for(const s of ['constructor','__proto__','allen','pampa','northwest-nelson-alias','NORTHWEST-NELSON'])assert.equal(getBatch038FootballEditorial(s),undefined);});
