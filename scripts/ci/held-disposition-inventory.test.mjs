import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {validateInitialHeldDispositionCandidates,validateSignedHeldDispositionReceipt,validatePostFinalHeldWatchEnrollment} from './held-disposition-inventory.mjs';
import {MESQUITE_PTAA_FOOTBALL_STATUS,getHeldMesquitePtaaProfile} from '../../src/data/high-school-football/mesquite-ptaa-football-status.ts';
import {getB039HeldFootballStatus,getB039HeldFootballProfile} from '../../src/data/high-school-football/b039-held-football-status.ts';
const raw=readFileSync('docs/football-authority/REGISTRY.json'); const reg=JSON.parse(raw);const overlay=JSON.parse(readFileSync('docs/football-authority/preparation/HELD-DISPOSITION-CANDIDATES-2026-12-25.json','utf8'));
test('three exact source status dispositions do not mutate original held history or increase active-team certification',()=>{
 assert.equal(createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex'),overlay.baseRegistryGitBlob);
 assert.deepEqual(validateInitialHeldDispositionCandidates(reg,overlay),{ordinaryVerified:1284,historicalHeld:8,sourceDispositionCandidates:3,terminalSourceResolvableCandidates:2,partialSourceStatusCandidates:1,signedTerminalStatusDispositions:0,signedPartialStatusDispositions:0,signedStatusDispositions:0,participationUnknownAmongDispositionCandidates:1,completeSeasonRecordCertifiedAmongDispositionCandidates:0,remainingWithoutSourceDisposition:5,unresolvedTechnicalStatus:8,unassigned:0});
 for(const mutate of [x=>x.cases.pop(),x=>x.cases[0].countsAsOrdinaryVerified=true,x=>x.cases[0].fullSeasonParticipation='NO',x=>x.cases[0].varsityGames=[],x=>x.cases[0].sources[2].url=x.cases[0].sources[0].url,x=>x.cases[1].canonical.id='featured:san-antonio-legacy',x=>x.cases[1].status='SIGNED_RESOLVED',x=>x.cases[1].originalBatch=47,x=>x.cases[1].addsOrdinaryTeamCertificate=true,x=>x.cases[2].announcementDate='2026-10-14',x=>x.cases[2].effectiveDate='2026-10-11',x=>x.cases[2].verifiedSeasonRecord='1–1',x=>x.cases[2].sources.shift(),x=>x.cases[0].resolutionScope='TERMINAL_HISTORICAL_STATUS_ONLY']){const b=structuredClone(overlay);mutate(b);assert.throws(()=>validateInitialHeldDispositionCandidates(reg,b));}
});
test('both reader status pages remain status-only; canonical alias and official revised provenance are explicit',()=>{
 const m=getHeldMesquitePtaaProfile('mesquite-ptaa'),a=getB039HeldFootballProfile('san-antonio-legacy'),s=getB039HeldFootballStatus('san-antonio-legacy');assert.equal(m.program,null);assert.equal(m.identity,null);assert.equal(a.program,null);assert.equal(a.identity,null);assert.equal(s.internal.filter(([,href])=>href==='/texas-high-school-football-teams/southwest-legacy').length,1);
 assert.equal(MESQUITE_PTAA_FOOTBALL_STATUS.alignmentRevisionDate,'2026-04-01');assert.match(MESQUITE_PTAA_FOOTBALL_STATUS.schoolDirectory,/480145113251/);
 const route=readFileSync('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx','utf8');const held=route.slice(route.indexOf('function MesquitePtaaStatus()'),route.indexOf('function StandardFootballPage()'));
 assert.match(held,/September 1 Abilene Reporter-News report separately says Mesquite PTAA canceled varsity football games/);assert.match(held,/April 1 revision/);assert.match(held,/do not establish every 2026 game/);assert.ok(held.includes('href="/county/dallas"'));assert.ok(held.includes('href={schoolDirectory}'));assert.ok(held.includes('href={alignmentRevisionIndex}'));assert.doesNotMatch(held,/reported Mesquite PTAA’s removal from the football alignment/);
});

test('signed historical-status acceptance remains separate from ordinary certificates',()=>{
 const receipt=JSON.parse(readFileSync('docs/football-authority/preparation/HELD-DISPOSITION-SIGNED-ACCEPTANCE-2026-12-25.json','utf8'));
 const metrics=validateSignedHeldDispositionReceipt(reg,overlay,receipt);
 assert.equal(metrics.ordinaryVerified,1284);assert.equal(metrics.historicalHeld,8);assert.equal(metrics.signedTerminalStatusDispositions,2);assert.equal(metrics.signedPartialStatusDispositions,1);assert.equal(metrics.unresolvedTechnicalStatus,6);assert.equal(metrics.completeSeasonRecordCertifiedAmongDispositionCandidates,0);
 for(const mutate of [x=>x.sourceRelease.worker='fake',x=>x.sourceRelease.status='failure',x=>x.sourceCommit='fake',x=>x.readers.pop(),x=>x.readers[0].errors.push('wrong source'),x=>x.readers[0].worker='fake',x=>x.readers[0].robots.robots='index',x=>x.readers[0].sha256='not-a-digest',x=>x.readers[1]=x.readers[0],x=>x.canonicalControls.pop(),x=>x.canonicalControls[0].sportsTeam=false,x=>x.dispositions[0].resolutionScope='TERMINAL_HISTORICAL_STATUS_ONLY',x=>x.dispositions[1].countsAsOrdinaryVerified=true,x=>x.dispositions[2].varsityGames=[]]){
  const b=structuredClone(receipt);mutate(b);assert.throws(()=>validateSignedHeldDispositionReceipt(reg,overlay,b));
 }
});
test('held watcher retains exact official source enrollment and bounded action criteria',()=>{
 const l=JSON.parse(readFileSync('docs/football-authority/official-source-watch.json','utf8'));
 assert.equal(validatePostFinalHeldWatchEnrollment(l,reg),1314);
 for(const [slug,url] of [['mesquite-ptaa','https://texas.ptaa.org/mesquite/'],['pawnee','https://pawneeisd.net/athletics'],['pathway-academy','https://www.pathwayhc.org/athletics'],['priddy','https://www.priddyisd.net/athletics'],['san-perlita','https://www.spisd.org/65621_3'],['utopia','https://www.utopiaisd.net/page/athletics'],['uil-2026-alpha-alignment','https://www.realignment.uiltexas.org/alignments/2026/Alpha_26-28.pdf'],['wilson','https://www.wilson.esc17.net/page/wilsonathletics']]){
  assert.equal(l.sources.filter(s=>s.slug===slug&&s.url===url).length,1);assert.ok(l.safety.approvedDomains.includes(new URL(url).hostname));
 }
 const workflow=readFileSync('.github/workflows/check-football-authority-official-sources.yml','utf8');
 for(const slug of ['mesquite-ptaa','pawnee','priddy','san-perlita','utopia','wilson'])assert.match(workflow,new RegExp("'"+slug+"':"));
 assert.match(workflow,/No new external contact, no score feed, and no ordinary registry graduation/);
 const route=readFileSync('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx','utf8');
 assert.match(route,/Targeted school identity or 2026 varsity-status evidence reviewed: December 25, 2026 UTC/);
 assert.match(route,/Earlier source-review dates above are retained; this is not a new review of every source/);
 assert.match(route,/Targeted campus identity and UIL revised-alignment evidence reviewed: December 25, 2026 UTC/);
});

test('Mesquite volleyball source cannot prove football or broad UIL withdrawal',()=>{
 const m=MESQUITE_PTAA_FOOTBALL_STATUS;assert.equal(m.volleyballBracket,'https://www.uiltexas.org/volleyball/playoff-brackets/3AD2');assert.match(m.volleyballResults,/volleyball-26/);assert.equal(m.boardArchive,'https://texas.ptaa.org/about-us/board-of-trustees/');
 const route=readFileSync('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx','utf8');const held=route.slice(route.indexOf('function MesquitePtaaStatus()'),route.indexOf('function StandardFootballPage()'));
 assert.match(held,/April revision applies to football, not every sport/);assert.match(held,/separate volleyball record is not football participation/);assert.match(held,/absence of an item from published minutes is not proof of nonparticipation/);
 for(const k of ['volleyballBracket','volleyballResults','boardArchive'])assert.ok(held.includes('href={'+k+'}'));
});

test('full reviewed source coverage preserves exact post-final three held watches and historical cohort/participation gates',()=>{
 const w=JSON.parse(readFileSync('docs/football-authority/official-source-watch.json','utf8'));assert.equal(validatePostFinalHeldWatchEnrollment(w,reg),1314);
 const observed=w.sources.findIndex(r=>r.lastObservedAt!==null);
 assert.ok(observed>=0);
 for(const mutate of [
  x=>x.sources.pop(),x=>x.sources.push(structuredClone(x.sources.at(-1))),
  x=>x.sources[observed].url='https://texas.ptaa.org/',
  x=>{[x.sources[0],x.sources[1]]=[x.sources[1],x.sources[0]]},
  x=>x.sources[748].url='https://texas.ptaa.org/',x=>x.sources[749].slug='mesquite-ptaa',
  x=>x.safety.approvedDomains=x.safety.approvedDomains.filter(h=>h!=='pawneeisd.net'),
  x=>x.safety.perRunSourceCap=26,x=>x.safety.sourceCountCap=1501,x=>x.nextSourceIndex=1261,
  x=>x.sources[438].priorEvidenceUrl='https://zephyrisd.net/',
  x=>x.sources[685].url='https://www.utopiaisd.net/',
  x=>x.sources.find(r=>r.slug==='uil-2026-alpha-alignment').url='https://www.uiltexas.org/files/alignments/Alpha_26-28.pdf',
  x=>x.sources.find(r=>r.slug==='uil-2026-alpha-alignment').affectedSchoolSlugs=['priddy'],
  x=>x.sources[751].slug='not-a-registered-school',
  x=>x.sources[751].url=x.sources[752].url,
  x=>x.sources[751].url='https://www.abbottisd.org/other',
  x=>x.sources[observed].contentFingerprint=null,
  x=>x.sources[observed].lastObservedAt=null,
 ]){const b=structuredClone(w);mutate(b);assert.throws(()=>validatePostFinalHeldWatchEnrollment(b,reg));}
 for(const mutate of [r=>r.batch.number=52,r=>r.batch.state='ASSIGNED_BATCH_053',r=>r.counts.VERIFIED++,r=>r.schoolRecords.find(x=>x.slug==='pawnee').status='VERIFIED']){const b=structuredClone(reg);mutate(b);assert.throws(()=>validatePostFinalHeldWatchEnrollment(w,b));}
 // The normal bounded monitor may record legitimate new observations without
 // changing enrollment or pretending that historical source-review dates moved.
 const fresh=structuredClone(w);fresh.sources[observed].contentFingerprint='a'.repeat(64);fresh.sources[observed].lastObservedAt='2027-01-01';
 assert.equal(validatePostFinalHeldWatchEnrollment(fresh,reg),1314);
});
