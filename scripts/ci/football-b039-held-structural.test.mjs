import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import { getB039HeldFootballStatus, getB039HeldFootballProfile, isB039PathwayRemovedSlug, getB039ListedActivityNote, getB039StatusCountyLink, B039_PATHWAY_REVISED_ALIGNMENT, B039_PAWNEE_REVISED_ALIGNMENT } from '../../src/data/high-school-football/b039-held-football-status.ts';
import { getHeldMesquitePtaaProfile } from '../../src/data/high-school-football/mesquite-ptaa-football-status.ts';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const d='src/data/high-school-football/';
const route='src/routes/texas-high-school-football-teams_.$slug';
test('exact held hydration profiles contain no active program, schedule, peers, venue or sponsor claims',()=>{
 for(const slug of ['pathway-academy','pawnee']){
  const status=getB039HeldFootballStatus(slug),profile=JSON.parse(JSON.stringify(getB039HeldFootballProfile(slug)));
  assert.equal(profile.slug,slug);assert.equal(profile.profileSummary,status.description);
  for(const k of ['program','identity','enrollmentLink','districtPath','privateAlignment','privateAdmissions','editorial'])assert.equal(profile[k],null);
  for(const k of ['districtPeers','venueLinks','quickFacts','faq'])assert.deepEqual(profile[k],[]);
  assert.ok(!('schedule' in profile)&&!('season' in profile)&&!('sponsorPlacement' in profile));
  assert.ok(status.description.length<=160&&status.sources.every(([,url])=>new URL(url).protocol==='https:'));
 }
 for(const slug of ['constructor','__proto__','Pathway-Academy','allen','lockney','runge','mesquite-ptaa','']){assert.equal(getB039HeldFootballProfile(slug),null);assert.equal(getB039HeldFootballStatus(slug),null)}
 assert.equal(getHeldMesquitePtaaProfile('mesquite-ptaa').program,null);
 const server=read(d+'football-program-profile.server.ts'),ptaa=server.indexOf('if (heldProfile) return heldProfile;'),hold=server.indexOf('if (b039Held) return b039Held;'),provider=server.indexOf('await searchFootballPrograms(');
 assert.ok(ptaa>=0&&hold>ptaa&&hold<provider);
});
test('Pathway removed from current active discovery, Pawnee remains listed and qualified',()=>{
 assert.equal(isB039PathwayRemovedSlug('pathway-academy'),true);
 for(const slug of ['pawnee','mesquite-ptaa','lockney','runge','__proto__'])assert.equal(isB039PathwayRemovedSlug(slug),false);
 assert.equal(B039_PATHWAY_REVISED_ALIGNMENT,'https://www.uiltexas.org/files/alignments/FB2AD2_Rvsd10-19.pdf');
 assert.equal(B039_PAWNEE_REVISED_ALIGNMENT,'https://www.uiltexas.org/files/alignments/1AD2FB_Rvsd6-15.pdf');
 const pathway=getB039HeldFootballStatus('pathway-academy'),pawnee=getB039HeldFootballStatus('pawnee');
 assert.match(pathway.sections[0][1],/October 19 revision omits Pathway Academy/);assert.match(pathway.sections[2][1],/September 4 varsity game was canceled/);
 assert.match(pawnee.sections[0][1],/still lists Pawnee/);assert.match(pawnee.sections[1][1],/October 30 at 7:30 p.m. Central/);assert.match(pawnee.sections[2][1],/disagree on which team won/);
 assert.equal(getB039ListedActivityNote('/texas-high-school-football-teams/pathway-academy'),null);
 assert.match(getB039ListedActivityNote('/texas-high-school-football-teams/pawnee'),/activity and record unverified/);
 assert.equal(getB039ListedActivityNote('/texas-high-school-football-teams/benavides'),null);
 for(const p of ['football-program-profile.server.ts','football-program-index.server.ts','football-directory.server.ts','football-districts.server.ts','football-isds.server.ts','football-sitemap.server.ts'])assert.match(read(d+p),/isB039PathwayRemovedSlug/);
 assert.match(read(d+'football-districts.server.ts'),/district.slug === '2a-division-ii-district-3'\) district.sourceUrl = B039_PATHWAY_REVISED_ALIGNMENT/);
 assert.equal((read(d+'football-sitemap.server.ts').match(/!isB039PathwayRemovedSlug/g)??[]).length,3);
 assert.equal((read(d+'football-sitemap.server.ts').match(/!== MESQUITE_PTAA_FOOTBALL_SLUG/g)??[]).length,3);
});
test('two exact discovery holds count without changing the 1268 raw UIL row invariant',()=>{
 const server=read(d+'football-isds.server.ts');
 assert.match(server,/if \(uilProgram\.profilePath\.split\('\/'\)\.at\(-1\) === MESQUITE_PTAA_FOOTBALL_SLUG\) \{\s*heldProgramCount \+= 1;\s*continue;/);
 assert.match(server,/if \(isB039PathwayRemovedSlug\(uilProgram\.profilePath\.split\('\/'\)\.at\(-1\)\)\) \{\s*heldProgramCount \+= 1;\s*continue;/);
 const guard=server.match(/if \((heldProgramCount[^\n]*)\) \{/);
 assert.equal(guard?.[1],'heldProgramCount !== 2 || matchedProgramCount + unmatchedProgramCount + heldProgramCount !== 1268');
 const rejects=Function('matchedProgramCount','unmatchedProgramCount','heldProgramCount','return ('+guard[1]+')');
 assert.equal(rejects(1200,66,2),false);assert.equal(rejects(1266,0,2),false);assert.equal(rejects(1200,67,1),true);assert.equal(rejects(1200,65,3),true);assert.equal(rejects(1200,65,2),true);assert.equal(rejects(1200,67,2),true);
});
test('exact page selection, WebPage only, Pathway global noindex, Pawnee existing Google policy and no sponsor lookup',()=>{
 const head=read(route+'.tsx'),lazy=read(route+'.lazy.tsx');
 assert.match(head,/profile.slug === MESQUITE_PTAA_FOOTBALL_SLUG \|\| getB039HeldFootballStatus\(profile.slug\) \|\| profile.editorial\?\.notice/);
 const status=head.slice(head.indexOf('const status = getB039HeldFootballStatus(slug)'),head.indexOf('if (slug === MESQUITE_PTAA_FOOTBALL_SLUG)'));
 assert.match(status,/WebPage/);assert.doesNotMatch(status,/SportsTeam|FAQPage/);assert.match(status,/isB039PathwayRemovedSlug\(slug\).*noindex, follow.*: statusMeta/);assert.match(status,/isFootballTeamGoogleIndexReady\(slug\)/);
 assert.match(lazy,/if \(status\) return <B039HeldStatus status=\{status\} \/>/);
 assert.match(lazy,/slug === MESQUITE_PTAA_FOOTBALL_SLUG \? <MesquitePtaaStatus \/> : <StandardFootballPage \/>/);
 const panel=lazy.slice(lazy.indexOf('function B039HeldStatus'),lazy.indexOf('function MesquitePtaaStatus'));
 assert.match(panel,/<h1[^>]*>\{status.heading\}<\/h1>/);assert.match(panel,/status.sources, \.\.\.status.internal/);assert.doesNotMatch(panel,/Sponsor|SportsTeam|FootballMonetizationSlot|Shop/);
});
test('county reciprocal context and five directory-card qualifiers are scoped only to Pawnee',()=>{
 for(const [county,slug] of [['bee','pawnee'],['howard','pathway-academy']]){const c=getB039StatusCountyLink(county);assert.equal(c.href,'/texas-high-school-football-teams/'+slug);assert.ok(getB039HeldFootballStatus(slug).internal.some(([,href])=>href==='/county/'+county));}
 assert.equal(getB039StatusCountyLink('dallas'),null);assert.equal(getB039StatusCountyLink('__proto__'),null);
 const county=read('src/routes/$kind.$slug.lazy.tsx');assert.match(county,/entity.kind === 'county' \? getB039StatusCountyLink\(entity.slug\)/);assert.match(county,/href=\{heldFootballLink.href\}/);
 for(const path of ['src/components/sports/UilFootballProgramDirectory.tsx','src/components/sports/HighSchoolFootballLookup.tsx','src/routes/texas-high-school-football-districts_.$slug.lazy.tsx','src/routes/texas-high-school-football-isds_.$slug.lazy.tsx',route+'.lazy.tsx'])assert.match(read(path),/getB039ListedActivityNote\((program|peer).profilePath\)/);
});
