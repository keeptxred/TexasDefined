import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { getHeldMesquitePtaaProfile, MESQUITE_PTAA_FOOTBALL_SLUG as held, MESQUITE_PTAA_FOOTBALL_STATUS as status } from '../../src/data/high-school-football/mesquite-ptaa-football-status.ts';
const read = p => readFileSync(new URL('../../'+p, import.meta.url),'utf8');
test('held PTAA status replaces current team UI and SEO only for the exact canonical', () => {
  assert.equal(held,'mesquite-ptaa');
  assert.match(status.revisedAlignment,/^https:\/\/www\.uiltexas\.org\/files\/alignments\/3AD2FB_Rvsd3-31\.pdf$/);
  assert.match(status.description,/not a current assignment/);
  const page=read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
  assert.match(page,/slug === MESQUITE_PTAA_FOOTBALL_SLUG \? <MesquitePtaaStatus \/> : <StandardFootballPage \/>/);
  assert.match(page,/not part of Mesquite ISD/);
  const head=read('src/routes/texas-high-school-football-teams_.$slug.tsx');
  const branch=head.slice(head.indexOf('if (slug === MESQUITE_PTAA_FOOTBALL_SLUG)'),head.indexOf('const classification = program'));
  assert.match(branch,/noindex, follow/);
  assert.match(branch,/'WebPage'/);
  assert.doesNotMatch(branch,/SportsTeam|FAQPage/);
});
test('current district roster, peer cards and discovery feeds exclude the held school without changing the raw inventory', () => {
  const d='src/data/high-school-football/';
  assert.match(read(d+'football-districts.server.ts'),/endsWith\('\/' \+ MESQUITE_PTAA_FOOTBALL_SLUG\)\) continue/);
  assert.match(read(d+'football-program-profile.server.ts'),/footballProgramSlug\(candidate.schoolName\) !== MESQUITE_PTAA_FOOTBALL_SLUG/);
  assert.equal((read(d+'football-sitemap.server.ts').match(/!== MESQUITE_PTAA_FOOTBALL_SLUG/g)??[]).length,3);
});

test('PTAA hydration payload cannot expose active placement, opponents, schedule or venue', () => {
  const p = getHeldMesquitePtaaProfile(held);
  assert.equal(p.slug,held);
  const body=JSON.parse(JSON.stringify(p));
  for (const key of ['program','identity','enrollmentLink','districtPath','privateAlignment','privateAdmissions','editorial']) assert.equal(body[key],null);
  for (const key of ['districtPeers','venueLinks','quickFacts','faq']) assert.deepEqual(body[key],[]);
  assert.equal(body.profileSummary,status.description);
  for (const other of ['mesquite','mesquite-horn','mesquite-poteet','scurry-rosser','__proto__','']) assert.equal(getHeldMesquitePtaaProfile(other),null);
  const resolver=read('src/data/high-school-football/football-program-profile.server.ts');
  const hold=resolver.indexOf('if (heldProfile) return heldProfile;');
  assert.ok(hold >= 0 && hold < resolver.indexOf('await searchFootballPrograms('));
});
