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
 const eligible=new Set(manifest.teamIndexableSlugs);
 const row=reg.schoolRecords.find(r=>!eligible.has(r.slug));
 assert.ok(row,'Expected at least one staged football school for scoped acceptance');
 return row.slug;
}
