import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getBatch052FootballEditorial as get } from '../../src/data/high-school-football/program-editorial-b052.ts';
import { BATCH052_RUNTIME, BATCH052_COUNTY_EDGES } from '../../src/data/high-school-football/batch052-county-edges.ts';
const {roster:BATCH052_SOURCE_ROSTER}=JSON.parse(fs.readFileSync('docs/football-authority/preparation/BATCH052-SOURCE-RESERVATION.json','utf8'));
import { getVerifiedFootballSchoolIdentity, VERIFIED_FOOTBALL_SCHOOL_IDENTITIES } from '../../src/data/high-school-football/school-identities.ts';
test('actual B052 loader retains all 24 sourced guides, snippets and reciprocal campus edges',()=>{
 assert.deepEqual(BATCH052_RUNTIME.map(r=>r.slug), BATCH052_SOURCE_ROSTER.filter(r=>r.slug!=='wilson').map(r=>r.slug));
 assert.equal(new Set(BATCH052_RUNTIME.map(r=>r.nces)).size,24);
 const title=new Set(),description=new Set();
 for(const r of BATCH052_RUNTIME){
  const g=get(r.slug);assert.equal(g.slug,r.slug);
  assert.equal(g.schedule.sourceUrl,r.schedule);assert.equal(g.schedule.verifiedAt,['winters','wheeler','wichita-falls-city-view'].includes(r.slug)?'2026-12-24':'2026-12-18');
  if(r.slug==='winters'){assert.equal(g.schedule.sourceUrl,'https://www.wintersisd.org/athletics');assert.match(g.schedule.label,/select sport and season/);assert.ok(g.milestones.some(m=>m.sourceUrl==='https://www.wintersisd.org/article/3022279'));assert.ok(g.overview.some(t=>t.includes('does not guarantee a current football fixture or final')));}
  assert.equal(g.overview.length,5);assert.equal(g.faq.length,6);assert.equal(g.milestones.length,3);
  assert.ok(g.seo.title.length<=68&&!g.seo.title.includes(' | Texas Defined'));
  assert.ok(g.seo.description.length<=160&&g.seo.description.endsWith('.'));
  title.add(g.seo.title);description.add(g.seo.description);
  assert.deepEqual(BATCH052_COUNTY_EDGES.filter(e=>e.slug===r.slug).map(e=>e.county),[r.county]);
  assert.equal(VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(e=>e.slug===r.slug).length,1);
  assert.equal(getVerifiedFootballSchoolIdentity(r.slug).mascot,r.mascot);
 }
 assert.equal(title.size,24);assert.equal(description.size,24);
 for(const slug of ['mesquite-ptaa','wilson','allen','midland-lee','mount-pleasant','weatherford',''])assert.equal(get(slug),undefined);
});
test('wire both route directions and preserve existing Brewer and Willis evidence dates',()=>{
 const text=path=>fs.readFileSync(path,'utf8');
 assert.match(text('src/routes/$kind.$slug.lazy.tsx'),/BATCH052_COUNTY_EDGES\.filter\(\(edge\) => edge\.county === entity\.slug\)/);
 assert.match(text('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH052_COUNTY_EDGES\.map\(\(\{ slug, county \}\) => \[slug, county\]\)/);
 assert.match(text('src/data/high-school-football/football-program-profile.server.ts'),/getBatch052FootballEditorial\(canonicalSlug\)/);
 for(const slug of ['white-settlement-brewer','willis'])assert.notEqual(getVerifiedFootballSchoolIdentity(slug).verifiedAt,'2026-12-18');
});
test('Wilson remains unassigned and excluded without a duplicate or unsupported result',()=>{
 assert.equal(BATCH052_SOURCE_ROSTER.length,25);
 const w=BATCH052_SOURCE_ROSTER.find(x=>x.slug==='wilson');
 assert.equal(w.status,'NOT_REVIEWED');assert.equal(w.batch,null);
 assert.equal(get('wilson'),undefined);assert.ok(!BATCH052_COUNTY_EDGES.some(x=>x.slug==='wilson'));
 assert.equal(getVerifiedFootballSchoolIdentity('wilson'),undefined);
 const g=get('windthorst'); assert.ok(g.overview.some(x=>x.includes('Bremond, 40–24')));
 assert.equal(g.season,undefined);
});

test('reconciled direct 2026 fixture sources, no result inference',()=>{ const w=get('wheeler'), c=get('wichita-falls-city-view'); assert.equal(w.schedule.sourceUrl,'https://www.wheelerschools.net/athletics'); assert.equal(w.schedule.officialScheduleUrl,'https://drive.google.com/file/d/1ACQQCrBRuGVBMuMwfr3bEZ_7F-KwpioZ/view'); assert.equal(c.schedule.sourceUrl,'https://cvjshs.cityview-isd.net/football'); assert.equal(c.schedule.officialScheduleUrl,'https://files.smartsites.parentsquare.com/12646/_variants/contain-2048w/2026%20FB_1789412282.png'); assert.equal(c.schedule.ticketUrl,'https://www.cityview-isd.net/athletic-tickets'); for(const g of [w,c]){assert.equal(g.schedule.verifiedAt,'2026-12-24');assert.equal(g.season,undefined);} assert.ok(c.overview.some(t=>t.includes('2016'))); assert.ok(c.overview.some(t=>t.includes('403'))); });
