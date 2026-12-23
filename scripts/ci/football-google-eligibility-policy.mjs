import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
// Historical certificates pin delivery policy at the signed release. Current eligibility can only expand after actual production certification.
export function assertHistoricalEligibility(reg,slugs,originalStaged,currentEligible){
 const eligible=new Set(currentEligible),staged=new Set(originalStaged);
 assert.equal(new Set(slugs).size,slugs.length,'Duplicate school in source roster');
 assert.equal(staged.size,originalStaged.length,'Duplicate staged school');
 for(const slug of staged)assert.ok(slugs.includes(slug),'Unknown original staged school '+slug);
 for(const slug of slugs){
   if(!staged.has(slug))assert.ok(eligible.has(slug),'Previously eligible school was deindexed: '+slug);
   else if(eligible.has(slug)){
     const row=reg.schoolRecords.find(r=>r.slug===slug);
     assert.ok(row?.status==='VERIFIED'&&row.actualProductionVerified===true,'Staged school promoted before production certification: '+slug);
   }
 }
}
export function currentStagedSchoolSlug(){
 const read=p=>JSON.parse(readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
 const manifest=read('src/data/high-school-football/google-index-eligibility.generated.json');
 const reg=read('docs/football-authority/REGISTRY.json');
 const {teams}=expectedBingFootballLocations(reg,manifest);
 const slug=reg.schoolRecords.find(row=>teams.includes(row.slug))?.slug;
 assert.ok(slug,'Expected at least one Bing-visible staged football school for scoped acceptance');
 return slug;
}

const FOOTBALL_TEAMS = 'https://texasdefined.com/texas-high-school-football-teams/';
const FOOTBALL_DISTRICTS = 'https://texasdefined.com/texas-high-school-football-districts/';
// Independently enforce both explicitly sourced status exclusions. Do not
// infer a removal from a NOT_REVIEWED row or change eligibility/graduation.
const REMOVED_FOOTBALL_STATUS_SLUGS = ['mesquite-ptaa','pathway-academy','priddy','san-antonio-legacy','san-perlita'];
export function expectedBingFootballLocations(registry, manifest) {
 const rows=registry.schoolRecords;
 assert.equal(rows.length,1292,'Exact football source registry count');
 const allTeams=new Set(rows.map(row=>row.slug));
 assert.equal(allTeams.size,1292,'Duplicate football school slug');
 assert.ok([...allTeams].every(slug=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)),'Invalid team canonical slug');
 const allDistricts=new Set(rows.filter(row=>row.association==='UIL').map(row=>
   [row.classification.toLowerCase(),row.division===1?'division-i':row.division===2?'division-ii':null,'district',String(row.district)].filter(Boolean).join('-')));
 assert.equal(allDistricts.size,192,'Exact football source district count');
 assert.ok([...allDistricts].every(slug=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)),'Invalid district canonical slug');
 const eligibleTeams=new Set(manifest.teamIndexableSlugs),eligibleDistricts=new Set(manifest.districtIndexableSlugs);
 assert.equal(eligibleTeams.size,manifest.teamIndexableSlugs.length,'Duplicate eligible team slug');
 assert.equal(eligibleDistricts.size,manifest.districtIndexableSlugs.length,'Duplicate eligible district slug');
 assert.ok([...eligibleTeams].every(slug=>allTeams.has(slug)),'Unknown eligible team slug');
 assert.ok([...eligibleDistricts].every(slug=>allDistricts.has(slug)),'Unknown eligible district slug');
 for (const slug of REMOVED_FOOTBALL_STATUS_SLUGS) {
   const row=rows.find(row=>row.slug===slug);
   assert.ok(row?.status==='NOT_REVIEWED'&&row.actualProductionVerified!==true&&!eligibleTeams.has(slug),
      'Removed status hold missing, graduated or incorrectly index eligible: '+slug);
 }
 const teams=[...allTeams].filter(slug=>!eligibleTeams.has(slug)&&!REMOVED_FOOTBALL_STATUS_SLUGS.includes(slug)).sort();
 const districts=[...allDistricts].filter(slug=>!eligibleDistricts.has(slug)).sort();
 assert.equal(teams.length,1292-eligibleTeams.size-REMOVED_FOOTBALL_STATUS_SLUGS.length);
 assert.equal(districts.length,192-eligibleDistricts.size);
 return {teams,districts,locations:[...teams.map(slug=>FOOTBALL_TEAMS+slug),...districts.map(slug=>FOOTBALL_DISTRICTS+slug)].sort()};
}
export function assertBingFootballLocations(xml, expected) {
 const entries=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>match[1]);
 assert.equal(entries.length,expected.locations.length,'Bing football sitemap count mismatch');
 assert.equal(new Set(entries).size,entries.length,'Duplicate Bing football sitemap URL');
 assert.ok(entries.every(url=>/^https:\/\/texasdefined\.com\/texas-high-school-football-(?:teams|districts)\/[a-z0-9-]+$/.test(url)),'Noncanonical or non-football URL');
 assert.deepEqual([...entries].sort(),expected.locations,'Bing supplemental XML differs from exact staged eligibility cohort');
 return entries;
}
