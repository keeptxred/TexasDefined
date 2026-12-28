import {isBatch027Assigned,batch027SourceView,batch027AssignmentView,batch027PreAssignmentView} from './football-b027-source-state.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {B026_SLUGS,B026_ORIGINAL_GOOGLE_ELIGIBLE,B026_ORIGINAL_GOOGLE_STAGED,isBatch026SourceImplemented,certifiedBatch026,batch026SourceView,isBatch026Assigned,batch026AssignmentView,batch026PreAssignmentView} from './football-b026-source-state.mjs';
import {certifiedBatch025} from './football-b025-source-state.mjs';
import {validateLedger} from '../data/check-football-authority-official-sources.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const currentReg=batch027SourceView(JSON.parse(read('docs/football-authority/REGISTRY.json')));
if(currentReg.batch.number===27){assert.ok(isBatch027Assigned(batch027AssignmentView(currentReg)));for(const mutate of [r=>{r.batch.slugs[0]=r.batch.slugs[1]},r=>{r.schoolRecords.find(x=>x.batch===27).status='VERIFIED'},r=>{r.schoolRecords.find(x=>x.batch===27).actualProductionVerified=true},r=>{r.counts.VERIFIED=631},r=>{r.completedBatches.find(x=>x.number===26).technicalAcceptance.artifactSha256='0'.repeat(64)}]){const bad=structuredClone(currentReg);mutate(bad);assert.ok(!isBatch027Assigned(batch027AssignmentView(bad))||!certifiedBatch026(batch027PreAssignmentView(bad)));}}
const rawReg=batch027PreAssignmentView(currentReg);
assert.ok(isBatch026SourceImplemented(rawReg)||certifiedBatch026(rawReg),'Exact source-only state or independently verified signed certificate');
if(certifiedBatch026(rawReg)){
  for(const mutate of [r=>{r.schoolRecords.find(x=>x.batch===26).status='IMPLEMENTED'},r=>{r.schoolRecords.find(x=>x.batch===26).actualProductionVerified=false},r=>{r.schoolRecords.find(x=>x.batch===26).technicalBrowserRun=1},r=>{r.batch.slugs[0]=r.batch.slugs[1]},r=>{r.counts.VERIFIED=629},r=>{r.schoolRecords.find(x=>x.batch===26).schoolPhotoReuseRightsAccepted=true},r=>{r.batch.technicalAcceptance.independentZipSha256Matches=false},r=>{r.batch.technicalAcceptance.artifactSha256='0'.repeat(64)},r=>{r.batch.technicalAcceptance.googleSitemapEligible=18},r=>{r.batch.technicalAcceptance.editorialSourceAuditPassed=false},r=>{r.completedBatches.find(x=>x.number===26).technicalAcceptance.independentPngDecodes=74}]){
    const bad=structuredClone(rawReg);mutate(bad);assert.equal(certifiedBatch026(bad),false);assert.equal(batch026PreAssignmentView(bad),bad);
  }
}
const reg=batch026SourceView(rawReg);
assert.ok(isBatch026SourceImplemented(reg),'Exact 25 source-only records');
assert.ok(isBatch026Assigned(batch026AssignmentView(reg)),'Exact original assigned roster preserved');
assert.ok(certifiedBatch025(batch026PreAssignmentView(reg)),'Preserve all 605 historical certificates');
for(const mutate of [r=>{r.batch.slugs[0]=r.batch.slugs[1]},r=>{r.schoolRecords.find(x=>x.batch===26).actualProductionVerified=true},r=>{r.schoolRecords.find(x=>x.batch===26).technicalBrowserRun=1},r=>{r.schoolRecords.find(x=>x.batch===26).schoolPhotoReuseRightsAccepted=true},r=>{r.counts.IMPLEMENTED=24},r=>{r.schoolRecords.find(x=>x.batch===26).status='VERIFIED'},r=>{r.completedBatches.find(x=>x.number===25).technicalAcceptance.artifactSha256='0'.repeat(64)}]){
 const bad=structuredClone(reg);mutate(bad);assert.ok(!isBatch026SourceImplemented(bad)||!certifiedBatch025(batch026PreAssignmentView(bad)),'Reject false source state or corrupted historical evidence');
}
const groups=['first','second','third','fourth','fifth'];
const slugs=[],paragraphs=[],questions=[],titles=[],sourceEdges=[];
const identities=read('src/data/high-school-football/school-identities.ts');
const identitySlugs=[...identities.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(m=>m[1]);
assert.equal(new Set(identitySlugs).size,identitySlugs.length,'No duplicate school identities');
for(const group of groups){
  const module=read('src/data/high-school-football/program-editorial-b026-'+group+'-five.ts');
  const profiles=JSON.parse(module.slice(module.indexOf('= {')+2,module.indexOf('\n};')+2));
  const edge=read('src/data/high-school-football/batch026-'+group+'-five-county-edges.ts');
  const edges=JSON.parse(edge.slice(edge.indexOf('= [')+2,edge.indexOf(' as const;')));
  assert.equal(Object.keys(profiles).length,5);
  assert.equal(edges.length,5);
  for(const p of Object.values(profiles)){
    slugs.push(p.slug);
    paragraphs.push(...p.overview);
    questions.push(...p.faq.map(x=>x.question+' '+x.answer));
    titles.push(p.seo.title);
    assert.ok(p.intro&&p.theme?.accentHex&&p.seo.description&&p.schedule.sourceUrl.startsWith('https://'));
    assert.equal(p.overview.length,5);
    assert.ok(JSON.stringify(p).replace(/https?:\/\/[^\"]+/g,'').match(/[A-Za-zÀ-ÿ0-9’-]+/g).length>=460,'Thin editorial '+p.slug);
    assert.ok(p.milestones.every(m=>m.sourceUrl.startsWith('https://')));
    assert.equal(p.faq.length,6);
    assert.ok(p.milestones.length>=3);
    assert.ok(!p.photo&&!p.season,'No unsupported current scores or photo claims');
    assert.equal(edges.filter(e=>e.slug===p.slug).length,1);
    assert.ok(identitySlugs.includes(p.slug));
    assert.ok(read('docs/football-authority/schools/'+p.slug+'.md').includes('NOT production certified'));
  }
  sourceEdges.push(...edges);
}
assert.deepEqual(slugs,B026_SLUGS);
assert.deepEqual(sourceEdges.map(x=>x.slug),B026_SLUGS);
assert.deepEqual(sourceEdges.map(x=>x.county),["liberty","harris","harris","harris","harris","harris","angelina","walker","tarrant","williamson","lubbock","pecos","san-patricio","kerr","dallas","grimes","wichita","scurry","pecos","bosque","dallas","dallas","dallas","ellis","hill"]);
assert.equal(new Set(paragraphs).size,125,'All 125 overview paragraphs must be distinct');
assert.equal(new Set(questions).size,150,'All 150 FAQ pairs must be distinct');
assert.equal(new Set(titles).size,25,'All SEO titles must be distinct');
const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
validateLedger(watch,reg,'2026-12-14');
assert.equal(watch.safety.perRunSourceCap,25);
for(const slug of B026_SLUGS){
 const rows=watch.sources.filter(r=>r.slug===slug);
 assert.equal(rows.length,1,'Missing or duplicated source refresh '+slug);
 assert.ok(rows[0].reviewAfter<='2027-03-14','Review must be no later than quarter boundary '+slug);
}
const monitor=read('.github/workflows/check-football-authority-official-sources.yml');
assert.deepEqual([...monitor.matchAll(/^    - cron: '([^']+)'$/gm)].map(match=>match[1]),["43 11 * * 1","43 12 * * 2","13 12 * * 3","53 12 * * 4","23 12 * * 6"],'Preserve exact year-round Tuesday/Saturday refresh, bounded Monday/Wednesday/Thursday extensions; no duplicates');
const server=read('src/data/high-school-football/football-program-profile.server.ts');
const schoolRoute=read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
const countyRoute=read('src/routes/$kind.$slug.lazy.tsx');
for(const group of groups){const method='getBatch026'+group[0].toUpperCase()+group.slice(1)+'FiveEditorial';const edgeName='BATCH026_'+group.toUpperCase()+'_FIVE_COUNTY_EDGES';assert.ok(server.includes(method+'(canonicalSlug)')&&server.includes(method+'(legacy.featured.slug)'));assert.ok(schoolRoute.includes(edgeName+'.map')&&countyRoute.includes(edgeName+'.filter'));}

const google=JSON.parse(read('src/data/high-school-football/google-index-eligibility.generated.json'));
assert.deepEqual(B026_SLUGS.filter(s=>google.teamIndexableSlugs.includes(s)),B026_ORIGINAL_GOOGLE_ELIGIBLE);
assert.deepEqual(B026_SLUGS.filter(s=>!google.teamIndexableSlugs.includes(s)),B026_ORIGINAL_GOOGLE_STAGED);
const browser=read('scripts/ci/verify-football-b026-production.mjs');
assert.match(browser,/const report=\{batch:26,sourceCommit:/);
assert.match(browser,/assert\.equal\(report\.batch,26,/);
// Original championship-year source corrections must not contradict shared history.
const {allTimeFootballHistoryFromLoaded}=await import('../../src/data/high-school-football/uil-football-all-time-history.server.ts');
for(const [schoolName,key,stateTitles,appearanceYears,expectedTitles,expectedYears,finals=2] of [
 ['Hull-Daisetta','hull daisetta',1,'3A:1961,79*',1,'1A:1961,79*'],
 ['Iowa Park','iowa park',2,'4A:1969*,70*',2,'2A:1969*,70*'],
 ['Iraan','iraan',0,'3A:1996; 2AD2:2016',1,'2A:1996*; 2AD2:2016'],
 ['Huntsville','huntsville',2,'4A:1953*; 5A:1980*',2,'2A:1953*; 4A:1980*'],
 ['Hurst Bell','hurst bell',0,'6A:1982',0,'5A:1982',1],
 ['Hutto','hutto',0,'4AD2:2005',0,'3AD2:2005',1],
 ['Idalou','idalou',1,'3AD2:2010*',1,'2AD2:2010*',1]
]){
 const row={schoolName,stateTitles,stateFinalAppearances:finals,appearanceYears};
 const fixture={loadedAt:0,publishedThroughYear:2025,rows:[row],bySchool:new Map([[key,row]])};
 const corrected=allTimeFootballHistoryFromLoaded(fixture,null,schoolName);
 assert.equal(corrected.stateTitles,expectedTitles);
 assert.equal(corrected.appearanceYears,expectedYears);
 assert.equal(corrected.stateFinalAppearances,finals);
 assert.ok(corrected.documentedCorrection);
 row.stateTitles=expectedTitles;row.appearanceYears=expectedYears;
 assert.equal(allTimeFootballHistoryFromLoaded(fixture,null,schoolName).documentedCorrection,undefined);
 row.schoolName='Unrelated school';row.stateTitles=stateTitles;row.appearanceYears=appearanceYears;
 assert.equal(allTimeFootballHistoryFromLoaded(fixture,null,schoolName).appearanceYears,appearanceYears);
}
const profileBySlug=Object.assign({},...groups.map(group=>{
 const raw=read('src/data/high-school-football/program-editorial-b026-'+group+'-five.ts');
 return JSON.parse(raw.slice(raw.indexOf('= {')+2,raw.indexOf('\n};')+2));
}));
for(const slug of ['humble','humble-atascocita','humble-kingwood','humble-kingwood-park','humble-summer-creek']){
 const venue=profileBySlug[slug].venue;
 assert.equal(venue.name,'Turner Stadium');
 assert.match(venue.address,/1700 Wilson Road/);
 assert.match(venue.sourceUrl,/humbleisd\.net\/o\/kphs\/article\/2368869/);
 assert.ok(venue.policyUrl);
}
assert.ok(profileBySlug['hull-daisetta'].milestones.some(m=>m.date==='1961'&&m.body.includes('18–12')));
assert.ok(profileBySlug.iraan.milestones.some(m=>m.date==='2016'&&m.body.includes('49–28')));
for(const [slug,name] of Object.entries({'hull-daisetta':'Bobcat Field','idalou':'Taylor/Reddell Field','ingleside':'Mustang Stadium','iowa-park':'Hawk Stadium','ira':'Ira Bulldogs Field','iraan':'Brave Stadium','italy':'Gladiator Stadium','itasca':'Patton Field'})){
 const v=profileBySlug[slug].venue;
 assert.equal(v.name,name);
 assert.ok(v.sourceUrl.startsWith('https://')&&v.policyUrl.startsWith('https://'));
 if(slug!=='ingleside')assert.ok(!v.address,'No invented venue entrance '+slug);
}
assert.equal(profileBySlug['imperial-buena-vista'].venue.name,'Longhorn Stadium');
assert.equal(profileBySlug['inspired-vision-academy-dallas'].venue.name,'Founders Stadium');
assert.match(profileBySlug['inspired-vision-academy-dallas'].venue.policyUrl,/ivsec\.apluscharterschools\.org/);
assert.equal(Object.values(profileBySlug).filter(p=>p.venue).length,25);
console.log('PASS 25 individually authored Batch026 guides, 125 distinct overview paragraphs, 150 FAQs, 25 county edges and source watches; 605 historical certificates preserved; no graduation.');
