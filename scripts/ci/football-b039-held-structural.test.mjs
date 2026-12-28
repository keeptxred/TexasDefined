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
 assert.match(pawnee.sections[0][1],/still lists Pawnee/);assert.match(pawnee.sections[1][1],/October 30 at 7:30 p.m. Central/);assert.match(pawnee.sections[2][1],/Associated Press September 18 roundup reported Pawnee as the forfeit winner over Benavides/);assert.match(pawnee.sections[2][1],/other game listings and later standings disagree/);assert.match(pawnee.sections[2][1],/attributed report, not a confirmed outcome/);assert.match(pawnee.sections[1][1],/Missing listings or agenda items are not proof of nonparticipation/);
 assert.equal(getB039ListedActivityNote('/texas-high-school-football-teams/pathway-academy'),null);
 assert.match(getB039ListedActivityNote('/texas-high-school-football-teams/pawnee'),/activity and record unverified/);
 assert.equal(getB039ListedActivityNote('/texas-high-school-football-teams/benavides'),null);
 assert.match(getB039ListedActivityNote('/texas-high-school-football-teams/wilson'),/conflicting 2026 varsity participation and results remain unverified/);
 assert.equal(getB039ListedActivityNote('/texas-high-school-football-teams/priddy'),null);
 for(const p of ['football-program-profile.server.ts','football-program-index.server.ts','football-directory.server.ts','football-districts.server.ts','football-isds.server.ts','football-sitemap.server.ts'])assert.match(read(d+p),/isB039PathwayRemovedSlug/);
 assert.match(read(d+'football-districts.server.ts'),/district.slug === '2a-division-ii-district-3'\) district.sourceUrl = B039_PATHWAY_REVISED_ALIGNMENT/);
 assert.equal((read(d+'football-sitemap.server.ts').match(/!isB039PathwayRemovedSlug/g)??[]).length,3);
 assert.equal((read(d+'football-sitemap.server.ts').match(/!== MESQUITE_PTAA_FOOTBALL_SLUG/g)??[]).length,3);
});
function assertPathwayPrimarySourceLimits(status){
 const sourceUrls=status.sources.map(([,url])=>url);
 for(const url of ['https://www.pathwayhc.org/_files/ugd/bf9188_86c19a9e869c48d89602c4a06a345443.pdf','https://www.pathwayhc.org/board-meetings','https://docs.google.com/document/d/1fPv12g1-_2h0ioROaPLQh-7Uqpq4-B5VDvHOgS1FC7M/edit?usp=sharing','https://www.instagram.com/p/DeddIAPRHti/','https://fan.hudl.com/usa/tx/big-spring/organization/194043/pathway-academy/team/948245/boys-varsity-football']){
  assert.equal(sourceUrls.filter(candidate=>candidate===url).length,1,'Missing or duplicated verified primary source '+url);
 }
 assert.match(status.sections[1][1],/document labeled Junior High Schedule, not a varsity schedule/);
 assert.match(status.sections[1][1],/cannot establish the varsity team’s later games or results/);
 assert.match(status.sections[1][1],/game recap for the August 28 matchup against Munday, posted September 1/);
 assert.match(status.sections[2][1],/September 21 and October 26 approved board minutes reviewed December 21, 2026 UTC did not independently document that suspension/);
 assert.match(status.sections[2][1],/that absence is not evidence against the school’s subsequently retrieved original announcement/);
 assert.match(status.sections[2][1],/October 13, 2026 public announcement/);
 assert.match(status.sections[2][1],/concluded effective October 10/);
 assert.match(status.sections[2][1],/announcement establishes the season's conclusion, not individual remaining-game outcomes/);
 assert.match(status.sections[2][1],/we do not publish unverified cancellation or forfeit labels, a certified season record or a guaranteed 2027 schedule/);
}
test('Pathway junior-high PDF and bounded board review do not establish varsity outcomes',()=>{
 const status=getB039HeldFootballStatus('pathway-academy');
 assertPathwayPrimarySourceLimits(status);
 for(const [section,before,after] of [
  [1,'Junior High Schedule, not a varsity schedule','Varsity Schedule'],
  [1,'cannot establish the varsity team’s later games or results','establishes the varsity team’s later games and results'],
  [1,'game recap for the August 28 matchup against Munday, posted September 1','game recap against another school'],
  [2,'did not independently document that suspension','confirmed the suspension'],
  [2,'that absence is not evidence against the school’s subsequently retrieved original announcement','that absence disproves the school'],
  [2,'October 13, 2026 public announcement','October 14, 2026 public announcement'],
  [2,'concluded effective October 10','concluded effective October 11'],
  [2,"announcement establishes the season's conclusion, not individual remaining-game outcomes","announcement proves every remaining game's outcome"],
  [2,'we do not publish unverified cancellation or forfeit labels, a certified season record or a guaranteed 2027 schedule','We confirm a 2027 restart']
 ]){
  const bad=JSON.parse(JSON.stringify(status));
  assert.ok(bad.sections[section][1].includes(before));
  bad.sections[section][1]=bad.sections[section][1].replace(before,after);
  assert.throws(()=>assertPathwayPrimarySourceLimits(bad));
 }
 for(const mode of ['remove','duplicate'])for(const sourceToken of ['bf9188_86c19a9e869c48d89602c4a06a345443.pdf','DeddIAPRHti','948245/boys-varsity-football']){
  const bad=JSON.parse(JSON.stringify(status)),i=bad.sources.findIndex(([,url])=>url.includes(sourceToken));
  assert.ok(i>=0);
  if(mode==='remove')bad.sources.splice(i,1);else bad.sources.push(bad.sources[i]);
  assert.throws(()=>assertPathwayPrimarySourceLimits(bad));
 }
 assert.equal(getB039HeldFootballProfile('pathway-academy').program,null);
 assert.equal(getB039HeldFootballProfile('pawnee').program,null);
});
test('five exact current UIL exclusions count without changing the 1268 raw UIL row invariant',()=>{
 const server=read(d+'football-isds.server.ts');
 assert.match(server,/if \(uilProgram\.profilePath\.split\('\/'\)\.at\(-1\) === MESQUITE_PTAA_FOOTBALL_SLUG\) \{\s*heldProgramCount \+= 1;\s*heldProgramSlugs\.add\([^\n]+\);\s*continue;/);
 assert.ok(server.includes("if (isB039PathwayRemovedSlug(uilProgram.profilePath.split('/').at(-1)) || isB050NotCurrentUil(uilProgram.profilePath.split('/').at(-1))) {"));
 const guard=server.match(/if \((heldProgramCount[^\n]*)\) \{/);assert.ok(guard);
 const expected=['mesquite-ptaa','pathway-academy','priddy','san-perlita','uplift-hampton-prep'];
 const rejects=Function('matchedProgramCount','unmatchedProgramCount','heldProgramCount','heldProgramSlugs','expectedHeldProgramSlugs','return ('+guard[1]+')');
 assert.equal(rejects(1200,63,5,new Set(expected),expected),false);assert.equal(rejects(1263,0,5,new Set(expected),expected),false);assert.equal(rejects(1200,64,4,new Set(expected),expected),true);assert.equal(rejects(1200,63,5,new Set([...expected.slice(0,4),'allen']),expected),true);assert.equal(rejects(1200,63,5,new Set(expected.slice(0,4)),expected),true);assert.equal(rejects(1200,62,5,new Set(expected),expected),true);assert.equal(rejects(1200,64,5,new Set(expected),expected),true);
});
test('exact page selection, WebPage only, Pathway global noindex, Pawnee existing Google policy and no sponsor lookup',()=>{
 const head=read(route+'.tsx'),lazy=read(route+'.lazy.tsx');
 assert.match(head,/profile.slug === MESQUITE_PTAA_FOOTBALL_SLUG \|\| getB039HeldFootballStatus\(profile.slug\) \|\| getB050ProgramStatus\(profile.slug\) \|\| getB052ProgramStatus\(profile.slug\) \|\| profile.editorial\?\.notice/);
 const status=head.slice(head.indexOf('const status = getB039HeldFootballStatus(slug)'),head.indexOf('if (slug === MESQUITE_PTAA_FOOTBALL_SLUG)'));
 assert.match(status,/WebPage/);assert.doesNotMatch(status,/SportsTeam|FAQPage/);assert.match(status,/isB039PathwayRemovedSlug\(slug\).*noindex, follow.*: statusMeta/);assert.match(status,/isFootballTeamGoogleIndexReady\(slug\)/);
 assert.match(lazy,/if \(status\) return <B039HeldStatus status=\{status\} \/>/);
 assert.match(lazy,/slug === MESQUITE_PTAA_FOOTBALL_SLUG \? <MesquitePtaaStatus \/> : <StandardFootballPage \/>/);
 const panel=lazy.slice(lazy.indexOf('function B039HeldStatus'),lazy.indexOf('function MesquitePtaaStatus'));
 assert.match(panel,/<h1[^>]*>\{status.heading\}<\/h1>/);assert.match(panel,/status.sources, \.\.\.status.internal/);assert.doesNotMatch(panel,/Sponsor|SportsTeam|FootballMonetizationSlot|Shop/);
});
test('county reciprocal context and directory-card qualifiers are scoped only to Pawnee and Wilson',()=>{
 for(const [county,slug] of [['bee','pawnee'],['howard','pathway-academy']]){const c=getB039StatusCountyLink(county);assert.equal(c.href,'/texas-high-school-football-teams/'+slug);assert.ok(getB039HeldFootballStatus(slug).internal.some(([,href])=>href==='/county/'+county));}
 assert.equal(getB039StatusCountyLink('dallas'),null);assert.equal(getB039StatusCountyLink('__proto__'),null);
 const county=read('src/routes/$kind.$slug.lazy.tsx');assert.match(county,/entity.kind === 'county' \? \(getB039StatusCountyLink\(entity.slug\) \?\? getB050StatusCountyLink\(entity.slug\) \?\? getB052StatusCountyLink\(entity.slug\)\)/);assert.match(county,/href=\{heldFootballLink.href\}/);
 for(const path of ['src/components/sports/UilFootballProgramDirectory.tsx','src/components/sports/HighSchoolFootballLookup.tsx','src/routes/texas-high-school-football-districts_.$slug.lazy.tsx','src/routes/texas-high-school-football-isds_.$slug.lazy.tsx',route+'.lazy.tsx'])assert.match(read(path),/getB039ListedActivityNote\((program|peer).profilePath\)/);
});

test('archived San Antonio Legacy points to the one certified Southwest Legacy campus',()=>{
 const slug='san-antonio-legacy', canonical='southwest-legacy', status=getB039HeldFootballStatus(slug), profile=getB039HeldFootballProfile(slug);
 const path='/texas-high-school-football-teams/'+canonical;
 assert.equal(status.internal.filter(([,href])=>href===path).length,1);
 assert.match(status.identity,/Legacy Christian Academy, at 2255 Horal, is a separate school/);
 assert.match(status.sections[1][1],/verified Southwest Legacy Titans team guide/);
 assert.equal(status.sources.filter(([,url])=>url==='https://lcasa.org/contact_us').length,1);
 assert.equal(isB039PathwayRemovedSlug(slug),true);assert.equal(isB039PathwayRemovedSlug(canonical),false);
 assert.equal(profile.program,null);assert.equal(profile.identity,null);assert.deepEqual(profile.districtPeers,[]);
 const rows=JSON.parse(read('docs/football-authority/REGISTRY.json')).schoolRecords;
 const alias=rows.filter(r=>r.slug===slug),actual=rows.filter(r=>r.slug===canonical);
 assert.equal(alias.length,1);assert.equal(actual.length,1);
 assert.equal(alias[0].status,'NOT_REVIEWED');assert.equal(actual[0].status,'VERIFIED');
});

test('Pawnee and San Perlita primary evidence does not certify varsity participation or results',()=>{
 const pawnee=getB039HeldFootballStatus('pawnee'),sp=getB039HeldFootballStatus('san-perlita');
 for(const url of ['https://meetings.boardbook.org/Public/Organization/1961','https://www.benavidesisd.net/departments/athletics'])assert.equal(pawnee.sources.filter(([,x])=>x===url).length,1);
 assert.match(sp.sections[1][1],/Flag football material is not evidence of a varsity tackle team/);assert.match(sp.sections[1][1],/June 29 board minutes include an athletics report heading but record no decision/);assert.match(sp.sections[1][1],/not proof of a game cancellation, forfeit or season cancellation/);
 assert.equal(sp.sources.filter(([,x])=>x==='https://meetings.boardbook.org/Documents/DownloadPDF/12707164?org=2203').length,1);assert.equal(getB039HeldFootballProfile('san-perlita').program,null);
});

test('Dallas county retains Hampton and separately links the distinct Mesquite campus status',()=>{
 const c=read('src/routes/$kind.$slug.lazy.tsx');assert.match(c,/showMesquitePtaaCountyStatus = entity.kind === 'county' && entity.slug === 'dallas'/);assert.match(c,/href=\{heldFootballLink.href\}/);assert.equal((c.match(/href="\/texas-high-school-football-teams\/mesquite-ptaa"/g)??[]).length,1);assert.match(c,/Mesquite PTAA Oates campus football status/);assert.match(c,/current varsity participation remains unverified/);
});

test('targeted four-school reader evidence keeps attributed reports, travel guidance and unknown records distinct',()=>{
 const p=getB039HeldFootballStatus('pathway-academy'),w=getB039HeldFootballStatus('pawnee'),r=getB039HeldFootballStatus('priddy');
 assert.match(p.identity,/grades 7–11 for 2026–27/);
 assert.match(p.sections[1][1],/first varsity season after junior varsity competition in 2025/);
 assert.match(p.sections[1][1],/Both local reports give Lockney a 60–0 win in the Friday contest/);
 assert.match(p.sections[1][1],/photo captions use that date; its game account refers to Friday/);
 assert.match(p.sections[1][1],/scheduled October 9 contest, not an official district certification/);
 assert.match(p.sections[2][1],/four matchups it had played, with four remaining fixtures not to be played/);
 assert.match(p.sections[2][1],/not an official final season table or assignment of administrative forfeits/);
 assert.match(p.sections[3][1],/No 2027 fixture or venue is verified here/);
 assert.equal(p.sources.filter(([,u])=>u==='https://www.pathwayhc.org/enrollment').length,1);
 assert.equal(p.sources.filter(([,u])=>u==='https://www.kcbd.com/2026/08/13/pigskin-preview-pathway-academy-warriors/').length,1);
 assert.match(w.sections[2][1],/Associated Press September 18 roundup reported Pawnee as the forfeit winner/);
 assert.match(w.sections[2][1],/MaxPreps recap instead reports a 2–0 Benavides win/);
 assert.match(w.sections[2][1],/not independent eyewitness reporting/);
 assert.match(w.sections[3][1],/separate Stinger listing also cannot be used as a varsity result/);
 assert.equal(w.sources.filter(([,u])=>u==='https://www.maxpreps.com/news/cQEQk-h2XkaajajAutvfGA/football-recap-pawnee-falls-in-a-tight-one-to-benavides.htm').length,1);
 assert.match(r.identity,/1375 SH 16/);assert.match(r.sections[2][1],/athletic handbook but does not publish a 2026 varsity football schedule/);
 assert.match(r.sections[2][1],/withhold game listings, results, and future restart claims/);
 assert.match(r.sections[3][1],/campus address is not a verified stadium entrance/);
 for(const url of ['https://www.priddyisd.net/athletics','https://www.priddyisd.net/','https://zephyrisd.net/wp-content/uploads/2026/08/Copy-of-Zephyr-Football-Schedules-2026.pdf'])assert.equal(r.sources.filter(([,u])=>u===url).length,1);
 for(const slug of ['pathway-academy','pawnee','priddy']){
  const status=getB039HeldFootballStatus(slug),profile=getB039HeldFootballProfile(slug);
  assert.ok(status.description.length<=160&&status.description.endsWith('.'));assert.equal(new Set(status.sources.map(([,u])=>u)).size,status.sources.length);
  assert.equal(profile.program,null);assert.equal(profile.editorial,null);assert.deepEqual(profile.quickFacts,[]);assert.deepEqual(profile.faq,[]);assert.deepEqual(profile.venueLinks,[]);
 }
 const heldPage=read(route+'.lazy.tsx');const mes=heldPage.slice(heldPage.indexOf('function MesquitePtaaStatus'),heldPage.indexOf('function StandardFootballPage'));
 assert.match(mes,/Are the October 2 or October 30 dates verified/);
 assert.match(mes,/No school-issued varsity game record confirms either date/);
 assert.match(mes,/separate from its Mesquite Elementary location/);
 assert.match(mes,/campus address is not a confirmed football stadium/);
 assert.match(mes,/href=\{campusContact\}/);
 assert.match(mes,/Targeted visitor and source review: December 27, 2026 UTC/);
 assert.equal(getHeldMesquitePtaaProfile('mesquite-ptaa').program,null);
});

test('new targeted status assertions reject fabricated results or missing source distinctions',()=>{
 const validate=(slug,x)=>{
   const has=(url)=>x.sources.filter(([,u])=>u===url).length===1;
   if(slug==='pathway-academy'){
    assert.ok(has('https://www.pathwayhc.org/enrollment')&&has('https://www.kcbd.com/2026/08/13/pigskin-preview-pathway-academy-warriors/'));
    assert.match(x.sections[1][1],/60–0 win in the Friday contest/);assert.match(x.sections[1][1],/not an official district certification/);
    assert.match(x.sections[2][1],/not an official final season table/);assert.match(x.sections[3][1],/No 2027 fixture or venue is verified/);
   }else if(slug==='pawnee'){
    assert.ok(has('https://www.maxpreps.com/news/cQEQk-h2XkaajajAutvfGA/football-recap-pawnee-falls-in-a-tight-one-to-benavides.htm'));
    assert.match(x.sections[2][1],/not independent eyewitness reporting/);assert.match(x.sections[2][1],/do not publish a winner, score, forfeit/);
   }else if(slug==='priddy'){
    assert.ok(has('https://www.priddyisd.net/athletics')&&has('https://zephyrisd.net/wp-content/uploads/2026/08/Copy-of-Zephyr-Football-Schedules-2026.pdf'));
    assert.match(x.sections[2][1],/does not publish a 2026 varsity football schedule/);assert.match(x.sections[3][1],/not a verified stadium entrance/);
   }else assert.fail('unexpected held slug');
 };
 for(const [slug,mutations] of [
  ['pathway-academy',[x=>x.sources.splice(x.sources.findIndex(([,u])=>u.includes('/enrollment')),1),x=>x.sections[1][1]=x.sections[1][1].replace('60–0','59–0'),x=>x.sections[1][1]=x.sections[1][1].replace('not an official district certification','an official district certification'),x=>x.sections[2][1]=x.sections[2][1].replace('not an official final season table','official final season table'),x=>x.sections[3][1]='2027 confirmed']],
  ['pawnee',[x=>x.sources.pop(),x=>x.sections[2][1]=x.sections[2][1].replace('not independent eyewitness reporting','independent eyewitness reporting'),x=>x.sections[2][1]='Pawnee won']],
  ['priddy',[x=>x.sources.splice(x.sources.findIndex(([,u])=>u.includes('/athletics')),1),x=>x.sources.splice(x.sources.findIndex(([,u])=>u.includes('zephyrisd')),1),x=>x.sections[2][1]='A 2026 varsity schedule confirmed',x=>x.sections[3][1]='Confirmed stadium entrance']]
 ]){
   const good=structuredClone(getB039HeldFootballStatus(slug));validate(slug,good);
   for(const mutate of mutations){const bad=structuredClone(good);mutate(bad);assert.throws(()=>validate(slug,bad));}
 }
});
