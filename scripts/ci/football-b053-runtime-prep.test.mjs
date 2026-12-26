import test from 'node:test';
import assert from 'node:assert/strict';
import { BATCH053_RUNTIME, BATCH053_COUNTY_EDGES } from '../../src/data/high-school-football/batch053-county-edges.ts';
import { getBatch053FootballEditorial } from '../../src/data/high-school-football/program-editorial-b053.ts';

const expected = [
 ['wolfe-city','hunt','484635005280'], ['wolfforth-frenship','lubbock','481983001945'],
 ['woodsboro','refugio','484638005282'], ['woodson','throckmorton','484641005285'],
 ['woodville','tyler','484644005286'], ['wortham','freestone','484647005290'],
 ['wylie','collin','484653005295'], ['wylie-east','collin','484653011511'],
 ['yoakum','dewitt','484662005299'], ['yorktown','dewitt','484665005303'],
 ['zapata','zapata','484671005351'], ['zephyr','brown','484677005356'],
];
test('B053 isolated preparation has the exact twelve sourced campus projections and school guides', () => {
 assert.deepEqual(BATCH053_RUNTIME.map(({slug,county,nces})=>[slug,county,nces]),expected);
 assert.deepEqual(BATCH053_COUNTY_EDGES.map(({slug,county})=>[slug,county]),expected.map(([slug,county])=>[slug,county]));
 assert.equal(new Set(BATCH053_RUNTIME.map(x=>x.schedule)).size,12);
 for (const row of BATCH053_RUNTIME) {
  const profile=getBatch053FootballEditorial(row.slug);
  assert.ok(decodeURIComponent(row.countySource).includes(row.nces), row.slug);
  assert.deepEqual([profile.overview.length,profile.faq.length,profile.milestones.length],[5,6,3],row.slug);
  assert.deepEqual([profile.schedule.sourceUrl,profile.schedule.verifiedAt],[row.schedule,row.slug==='wylie'?'2026-12-24':'2026-12-18']);
  if(row.slug==='wylie'){assert.equal(profile.schedule.sourceUrl,'https://athletics.wylieisd.net/schools/whs/mens-football/whs-football-calendar');assert.match(profile.schedule.label,/WHS football calendar/);assert.ok(profile.overview.some(t=>t.includes('empty offseason month')));}
  assert.ok(profile.seo.title.length<=70&&profile.seo.description.length<=160,row.slug);
  assert.ok(!profile.season&&!profile.venue&&!profile.programStatus,row.slug);
 }
});
test('B053 isolated preparation neither aliases another program nor replaces earlier identity evidence', () => {
 for(const slug of ['mesquite-ptaa','winters','mount-pleasant','abilene-wylie','constructor','__proto__']) assert.equal(getBatch053FootballEditorial(slug),undefined);
 const prior=BATCH053_RUNTIME.filter(x=>x.verifiedAt!=='2026-12-18');
 assert.deepEqual(prior.map(({slug,mascot,sourceUrl,verifiedAt})=>[slug,mascot,sourceUrl,verifiedAt]),[
  ['wolfforth-frenship','Tigers','https://www.frenship.net/apps/pages/index.jsp?uREC_ID=837036&type=d&pREC_ID=1166210','2026-09-19'],
  ['wylie','Pirates','https://www.wylieisd.net/our-community/bonds/bond-2019/floor-plan-maps','2026-09-20'],
  ['wylie-east','Raiders','https://wehs.wylieisd.net/our-school/about-us/school-songs','2026-09-20'],
 ]);
});
