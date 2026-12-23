import assert from 'node:assert/strict';
export const LEGACY_NEGATIVE_ARCHIVE_SENTENCE="This archived listing is not a varsity schedule, current season record, or certification of a second team.";
const activeClaim=/\b(?:Shop team gear|Sponsor this team|Current season record)\b/i;
export function assertHeldNoActiveClaims(data,slug){
 assert.equal(data.activeSeason,0,'No active season panel');
 assert.ok(Array.isArray(data["activeLabels"]),'Require actual heading/link/button labels');
 for(const label of data.activeLabels)assert.doesNotMatch(label,activeClaim,'No active record heading or sponsor/shop CTA');
 let text=data.main;
 if(slug==='san-antonio-legacy'){
  assert.equal(text.split(LEGACY_NEGATIVE_ARCHIVE_SENTENCE).length,2,'Require exactly one governed negative archive qualification');
  text=text.replace(LEGACY_NEGATIVE_ARCHIVE_SENTENCE,'');
 }
 assert.doesNotMatch(text,activeClaim,'No active claim outside exact governed archive qualification');
}
