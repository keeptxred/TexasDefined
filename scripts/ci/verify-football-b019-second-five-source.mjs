import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { certifiedBatch018 } from './verified-football-b018-certificate.mjs';
const read = p => readFileSync(new URL('../../'+p, import.meta.url),'utf8');
const reg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
const expected=['fort-stockton','fort-worth-arlington-heights','fort-worth-benbrook','fort-worth-boswell','fort-worth-carter-riverside'];
assert.equal(reg.batch.number,19,'Batch 019 active');
assert.ok(certifiedBatch018(reg),'previous 430 signed release certificates intact');
assert.equal(reg.schoolRecords.filter(x=>x.status==='VERIFIED').length,430,'no premature Batch019 VERIFIED');
for(const st of ['VERIFIED','IMPLEMENTED','NOT_REVIEWED'])
  assert.equal(reg.counts[st],reg.schoolRecords.filter(x=>x.status===st).length,'registry count drift '+st);
const path='src/data/high-school-football/program-editorial-b019-second-five.ts';
const file=read(path);
const marker='export const BATCH019_SECOND_FIVE_EDITORIAL: Record<string, FootballProgramEditorial> = ';
assert.ok(file.includes(marker) && file.endsWith(';\n'),'typed individual source module must be present');
const entries=JSON.parse(file.slice(file.indexOf(marker)+marker.length,-2));
assert.deepEqual(Object.keys(entries),expected,'second 5 records remain independent ordered schools');
const root=read('src/data/high-school-football/program-editorial.ts');
assert.ok(root.includes('...BATCH019_SECOND_FIVE_EDITORIAL'),'canonical school loader must actually serve authored content');
const edgesText=read('src/data/high-school-football/batch019-second-five-county-edges.ts');
const edges=JSON.parse(edgesText.slice(edgesText.indexOf('= ')+2,edgesText.lastIndexOf(' as const;')));
assert.deepEqual(edges.map(x=>x.slug),expected,'5 exact campus counties');
assert.deepEqual(edges.map(x=>x.county),['pecos','tarrant','tarrant','tarrant','tarrant']);
const school=read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
const county=read('src/routes/$kind.$slug.lazy.tsx');
assert.ok(school.includes('BATCH019_SECOND_FIVE_COUNTY_EDGES.map') &&
  county.includes('BATCH019_SECOND_FIVE_COUNTY_EDGES.filter'),'real campus-to-county and county-to-school reciprocal links');
const ids=read('src/data/high-school-football/school-identities.ts');
const firstFive=read('src/data/high-school-football/program-editorial-b019-first-five.ts');
const firstMarker='export const BATCH019_FIRST_FIVE_EDITORIAL: Record<string, FootballProgramEditorial> = ';
assert.equal(Object.keys(JSON.parse(firstFive.slice(firstFive.indexOf(firstMarker)+firstMarker.length,-2))).length,5,
  'do not overwrite previous five researched profiles');
for(const slug of expected){
  const row=reg.schoolRecords.find(x=>x.slug===slug);
  assert.equal(row?.batch,19);assert.equal(row?.status,'IMPLEMENTED','source-only');
  assert.equal(row?.actualProductionVerified,false,'not a production verified page');
  const v=entries[slug];
  assert.ok(v?.intro?.length>200 && v.seo?.title?.includes('Football') &&
    v.seo?.description?.length>90,'missing original SEO and school history: '+slug);
  assert.ok(v.overview.length>=5 && new Set(v.overview).size===v.overview.length &&
    v.overview.every(p=>p.length>180),'fewer than five meaningful distinct sourced paragraphs: '+slug);
  assert.ok(v.faq.length>=5&&v.milestones.length>=5&&
    v.milestones.every(m=>m.sourceUrl.startsWith('https://')&&m.body.length>60),
    'missing sourced school-specific milestones and FAQs: '+slug);
  assert.ok(!v.photo&&!v.imageUrl&&!v.schoolLogo,'unlicensed school photo/mark '+slug);
  assert.ok(school.includes("'"+slug+"', // Batch019"), 'source-derived original reported score graphic '+slug);
  assert.ok(ids.includes("slug: '"+slug+"'"),'first party researched program identity '+slug);
  const doc=read('docs/football-authority/schools/'+slug+'.md');
  assert.ok(doc.length>3500&&doc.includes('NOT merged, deployed or VERIFIED'),'missing individual audit or false QA claim '+slug);
}
assert.ok(entries['fort-worth-boswell'].overview.join(' ').includes('Eagle Mountain–Saginaw ISD'),
  'Boswell belongs to EMS ISD not FWISD');
assert.ok((entries['fort-worth-carter-riverside'].intro + entries['fort-worth-carter-riverside'].overview.join(' ')).includes('0–0'),
  'disclose school-hosted 0–0 score placeholder vs 6–4 third-party reporting');
assert.ok(entries['fort-worth-benbrook'].overview.join(' ').includes('7–4'),
  'Benbrook must include Kimball postseason defeat after 7–3 regular-season finish');
console.log('PASS Batch019 second five source-backed original histories, correct counties, score attribution, reciprocal links; no production VERIFIED');
