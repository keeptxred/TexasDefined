import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BATCH051_AUTHORITY_FIRST_FIVE } from '../../src/data/high-school-football/batch051-authority-first-five.ts';
import { BATCH051_AUTHORITY_SECOND_FIVE } from '../../src/data/high-school-football/batch051-authority-second-five.ts';
import { BATCH051_AUTHORITY_THIRD_FIVE } from '../../src/data/high-school-football/batch051-authority-third-five.ts';
import { BATCH051_AUTHORITY_FOURTH_FIVE } from '../../src/data/high-school-football/batch051-authority-fourth-five.ts';
import { BATCH051_AUTHORITY_FIFTH_FIVE } from '../../src/data/high-school-football/batch051-authority-fifth-five.ts';
import {
 BATCH051_RUNTIME, BATCH051_COUNTY_EDGES, BATCH051_NEW_VERIFIED_IDENTITY_CANDIDATES, BATCH051_SOURCE_SUPPLEMENTS,
 getBatch051FootballEditorial,
} from '../../src/data/high-school-football/batch051-runtime-prep.ts';

const reservation = JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/preparation/BATCH051-SOURCE-RESERVATION.json',import.meta.url),'utf8'));
import {batch051PreAssignmentView} from './football-b051-intake.mjs';
const registry = batch051PreAssignmentView(JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8')));
const original = { ...BATCH051_AUTHORITY_FIRST_FIVE, ...BATCH051_AUTHORITY_SECOND_FIVE, ...BATCH051_AUTHORITY_THIRD_FIVE, ...BATCH051_AUTHORITY_FOURTH_FIVE, ...BATCH051_AUTHORITY_FIFTH_FIVE };
const evidence = ['first','second','third','fourth','fifth'].flatMap(group=>reservation[group+'FiveEvidence']);
const existing = [['waco-midway','Panthers','https://www.midwayisd.org/businesses-organizations'],['waxahachie','Indians','https://www.wisd.org/departments/public-relations'],['weatherford','Kangaroos','https://www.weatherfordisd.com/apps/pages/index.jsp?pREC_ID=923739&type=d&uREC_ID=423370'],['west-mesquite','Wranglers','https://westmesquitehighschool.mesquiteisd.org/who-we-are']];

test('B051 exact unassigned canonical roster and prior source evidence',()=>{
 const expected = reservation.roster.map(x=>x.slug);
 assert.equal(expected.length,25);
 assert.deepEqual(BATCH051_RUNTIME.map(x=>x.slug),expected);
 assert.deepEqual(evidence.map(x=>x.slug),expected);
 assert.equal(new Set(BATCH051_RUNTIME.map(x=>x.nces)).size,25);
 for(const row of BATCH051_RUNTIME){
  const r=reservation.roster.find(x=>x.slug===row.slug), e=evidence.find(x=>x.slug===row.slug);
  assert.deepEqual(registry.schoolRecords.filter(x=>x.slug===row.slug),[r]);
  assert.equal(r.status,'NOT_REVIEWED');assert.equal(r.batch,null);
  assert.ok(!registry.batch.slugs.includes(row.slug)&&!registry.completedBatches.some(b=>b.slugs.includes(row.slug)));
  assert.deepEqual([row.county,row.nces,row.countySource,row.campusAddress,row.identityEvidenceSource,row.mascot],[e.county,e.campusId,e.countySource,e.address,e.identitySource,e.mascot]);
  assert.equal(row.schedule,e.watch);
  assert.ok(row.countySource.includes(row.nces)&&new URL(row.countySource).protocol==='https:');
  for(const key of ['association','classification','division','district','format'])assert.equal(row[key],r[key],row.slug+':'+key);
 }
});
test('B051 25 distinct runtime editorials, county edges and bounded school source notices',()=>{
 assert.deepEqual(BATCH051_COUNTY_EDGES.map(x=>x.slug),BATCH051_RUNTIME.map(x=>x.slug));
 const all={descs:[],paras:[],qs:[],answers:[]};
 for(const row of BATCH051_RUNTIME){
  const g=getBatch051FootballEditorial(row.slug), raw=original[row.slug], edge=BATCH051_COUNTY_EDGES.find(e=>e.slug===row.slug);
  assert.equal(edge.county,row.county);
  assert.equal(edge.context,row.context);
  assert.equal(g.overview.length,5,row.slug);
  assert.ok(g.overview.join(' ').split(/\s+/).length>=225,row.slug);
  assert.equal(g.faq.length,6,row.slug);
  assert.equal(g.milestones.length,3,row.slug);
  assert.ok(raw.sources.includes(row.schedule));
  assert.deepEqual(g.milestones,raw.milestones);
  for(const m of g.milestones)assert.ok(raw.sources.includes(m.sourceUrl));
  assert.equal(g.schedule.sourceUrl,row.schedule);
  assert.equal(g.schedule.verifiedAt,['weslaco-east','waco-connally'].includes(row.slug)?'2026-12-24':'2026-12-17');
  assert.ok(g.schedule.sourceLabel.length>0);
  assert.equal(g.seo.description,row.description);
  assert.ok(g.seo.description.length>=75&&g.seo.description.length<=160&&g.seo.title.length<=65,row.slug);
  assert.ok(!['coach','season','venue','photo'].some(key=>key in g),row.slug);
  if(!(row.slug in BATCH051_SOURCE_SUPPLEMENTS)){
   assert.deepEqual(g.overview,raw.overview);
   assert.deepEqual(g.faq,raw.faq);
   assert.equal(g.notice,undefined);
  } else assert.equal(g.notice.verifiedAt,'2026-12-20');
  all.descs.push(g.seo.description);all.paras.push(...g.overview);all.qs.push(...g.faq.map(q=>q.question));all.answers.push(...g.faq.map(q=>q.answer));
 }
 for(const collection of Object.values(all))assert.equal(new Set(collection).size,collection.length);
 const c=getBatch051FootballEditorial('waco-connally'), d=getBatch051FootballEditorial('welch-dawson');
 assert.match(c.intro,/900 North Lacy Drive.*901/);
 assert.match(c.overview[3],/Mac Peoples Stadium at 900 North Lacy Drive.*distinct from the athletics-office address/);
 assert.equal(c.schedule.officialScheduleUrl,'https://www.cadetathletics.org/sport/football/boys/?tab=schedule');
 assert.equal(c.schedule.sourceUrl,'https://www.cadetathletics.org/sport/football/boys/?tab=schedule');
 assert.match(c.schedule.label,/varsity football schedule/);
 assert.equal(c.milestones.find(x=>x.date==='2026-10-23').sourceUrl,'https://www.connally.org/event_view?calIDref=connally.org_30l4rc62hh4erp6hmj8f26vug8%40group.calendar.google.com&eventDate=2026-10-23&event_id=3q0mft33el4il2lvm3otohvfkd&feed_type=google');
 assert.match(d.overview[3],/October 29 varsity game at Loop.*not a verified numeric result/);
 assert.equal(d.notice.sourceUrl,'https://get.nfhsnetwork.com/events/loop-high-school-loop-tx/gam18cc69de12');
 assert.match(d.notice.body,/broadcaster’s Eagles label does not supersede the district’s own Dragon Football identity/);
 for(const bad of ['constructor','__proto__','waco-lions','pflugerville-connally','west-orange'])assert.equal(getBatch051FootballEditorial(bad),undefined);
});
test('B051 four previous mascot source dates are immutable and only 21 new identities prepared',()=>{
 assert.deepEqual(BATCH051_RUNTIME.filter(x=>x.preserveExistingIdentity).map(x=>x.slug),existing.map(x=>x[0]));
 assert.equal(BATCH051_NEW_VERIFIED_IDENTITY_CANDIDATES.length,21);
 for(const [slug,mascot,sourceUrl] of existing){
  const row=BATCH051_RUNTIME.find(x=>x.slug===slug);
  assert.deepEqual([row.mascot,row.sourceUrl,row.verifiedAt],[mascot,sourceUrl,'2026-09-19']);
  assert.ok(!BATCH051_NEW_VERIFIED_IDENTITY_CANDIDATES.some(x=>x.slug===slug));
 }
 for(const x of BATCH051_NEW_VERIFIED_IDENTITY_CANDIDATES){
  const e=evidence.find(row=>row.slug===x.slug);
  assert.deepEqual([x.mascot,x.sourceUrl,x.verifiedAt],[e.mascot,e.identitySource,'2026-12-17']);
 }
});

