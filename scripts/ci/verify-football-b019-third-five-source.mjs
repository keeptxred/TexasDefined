import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { certifiedBatch018 } from './verified-football-b018-certificate.mjs';
const read = p => readFileSync(new URL('../../'+p, import.meta.url),'utf8');
const reg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
const slugs=['fort-worth-chisholm-trail','fort-worth-diamond-hill-jarvis','fort-worth-dunbar','fort-worth-eastern-hills','fort-worth-north-side'];
const mod='export const BATCH019_THIRD_FIVE_EDITORIAL: Record<string, FootballProgramEditorial> = ';
const c=read('src/data/high-school-football/program-editorial-b019-third-five.ts');
const e=JSON.parse(c.slice(c.indexOf(mod)+mod.length,-2));
assert.deepEqual(Object.keys(e),slugs,'five separate 2026 Fort Worth team guides in registry order');
assert.ok(read('src/data/high-school-football/program-editorial.ts').includes('...BATCH019_THIRD_FIVE_EDITORIAL'),'source guide must serve canonical SSR');
assert.ok(certifiedBatch018(reg),'retain 430 immutable live-browser certified earlier pages');
assert.equal(reg.batch.number,19);assert.equal(reg.schoolRecords.filter(x=>x.status==='VERIFIED').length,430);
for(const s of ['VERIFIED','IMPLEMENTED','NOT_REVIEWED'])assert.equal(reg.counts[s],reg.schoolRecords.filter(x=>x.status===s).length,'current counts '+s);
const edgesC=read('src/data/high-school-football/batch019-third-five-county-edges.ts');
const edges=JSON.parse(edgesC.slice(edgesC.indexOf('= ')+2,edgesC.lastIndexOf(' as const;')));
assert.deepEqual(edges.map(x=>x.slug),slugs,'physical five campus identities required');
assert.ok(edges.every(x=>x.county==='tarrant'),'five are Tarrant physical campuses');
const school=read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
const county=read('src/routes/$kind.$slug.lazy.tsx');
assert.ok(school.includes('BATCH019_THIRD_FIVE_COUNTY_EDGES.map')&&
 county.includes('BATCH019_THIRD_FIVE_COUNTY_EDGES.filter'),'each campus has reciprocal county route');
const ids=read('src/data/high-school-football/school-identities.ts');
for(const slug of slugs){
 const o=e[slug];const r=reg.schoolRecords.find(x=>x.slug===slug);
 assert.equal(r?.batch,19);assert.equal(r?.status,'IMPLEMENTED','source-only');
 assert.equal(r?.actualProductionVerified,false,'no pre-merge production claims');
 assert.ok(o.intro?.length>220&&o.seo?.title?.includes('Football')&&o.seo.description.length>95,
  'unique football SEO and school history '+slug);
 assert.ok(o.overview?.length>=5&&new Set(o.overview).size===o.overview.length&&
 o.overview.every(p=>p.length>=180),'substantive nonduplicated school paragraphs '+slug);
 assert.ok(o.faq?.length>=5&&o.milestones?.length>=5&&
 o.milestones.every(m=>m.sourceUrl.startsWith('https://')&&m.body.length>60),
 'separately sourced football history and questions '+slug);
 assert.ok(o.campus?.sourceUrl?.startsWith('https://')&&o.coach?.sourceUrl?.startsWith('https://'));
 assert.ok(ids.includes("slug: '"+slug+"'"),'named official Eagles/Wildcats/Steers/Rangers/Highlanders identity '+slug);
 assert.ok(school.includes("'"+slug+"', // Batch019"),'dated original source-derived result figure '+slug);
 assert.ok(!o.photo&&!o.schoolLogo&&!o.imageUrl,'rights unsafe media '+slug);
 const doc=read('docs/football-authority/schools/'+slug+'.md');
 assert.ok(doc.length>=3500&&doc.includes('NOT merged/deployed/production VERIFIED'),'individual audit and status '+slug);
}
assert.ok(e['fort-worth-chisholm-trail'].intro.includes('2024')&&
 e['fort-worth-chisholm-trail'].intro.includes('Marvin Nash'),'Rangers first 2024 playoff and actual 2026 coach');
assert.ok(e['fort-worth-diamond-hill-jarvis'].overview.join(' ').includes('14–21')&&
 e['fort-worth-diamond-hill-jarvis'].overview.join(' ').includes('14–35'),'DHJ score conflict cannot be hidden');
assert.ok(e['fort-worth-dunbar'].overview.join(' ').includes('21–14')&&
 e['fort-worth-dunbar'].overview.join(' ').includes('35–14'),'opponent Dunbar differing score');
assert.ok(e['fort-worth-eastern-hills'].faq.some(x=>x.answer.includes('Kennedale')&&x.answer.includes('No.')),
 'Eastern Hills must NOT claim Kennedale 2026 district title');
assert.ok(e['fort-worth-north-side'].faq.some(x=>x.answer.includes('headline')&&x.answer.includes('10–2')),
 'North Side first-party numeric vs announcement contradiction retained');
console.log('PASS Batch019 third five individual source guides, score conflicts, correct campus counties and 430 signed previous pages; 0 new production VERIFIED');
