import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const allowed = Object.freeze({
 'uil:mesquite-ptaa':{slug:'mesquite-ptaa',batch:34,disposition:'VERIFIED_REVISED_ALIGNMENT_REMOVAL',fullSeasonParticipation:'UNKNOWN',roles:{'original-alignment':'https://realignment.uiltexas.org/alignments/2026/3AD2FB2026.pdf','revision-date':'https://www.uiltexas.org/football/alignments/archives','revised-alignment':'https://www.uiltexas.org/files/alignments/3AD2FB_Rvsd3-31.pdf','campus':'https://texas.ptaa.org/mesquite/','federal-campus':'https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=480145113251&Search=1','corroborating-report-not-full-season':'https://sports.yahoo.com/articles/big-spring-pathway-cancels-football-205240857.html'}},
 'featured:san-antonio-legacy':{slug:'san-antonio-legacy',batch:45,disposition:'VERIFIED_ARCHIVED_DUPLICATE_ALIAS',fullSeasonParticipation:'NOT_A_SEPARATE_TEAM',roles:{'campus':'https://swlhs.swisd.net/apps/news/article/1560216?categoryId=18910','federal-campus':'https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=484095012867&Search=1','current-uil':'https://www.uiltexas.org/files/alignments/6abb.pdf','district-athletics':'https://www.swisd.net/apps/pages/index.jsp?pREC_ID=2318366&type=d&uREC_ID=2624505','distinct-legacy-christian-campus':'https://lcasa.org/contact_us'}},
 'uil:pathway-academy':{"slug":"pathway-academy","batch":39,"disposition":"VERIFIED_SCHOOL_ANNOUNCED_SEASON_CONCLUSION","fullSeasonParticipation":"CONCLUDED_EFFECTIVE_2026-10-10_COMPLETE_RECORD_UNKNOWN","roles":{"school-announcement":"https://www.instagram.com/p/DeddIAPRHti/","school-team-varsity-archive":"https://fan.hudl.com/usa/tx/big-spring/organization/194043/pathway-academy/team/948245/boys-varsity-football","revised-uil":"https://www.uiltexas.org/files/alignments/FB2AD2_Rvsd10-19.pdf","official-school-athletics":"https://www.pathwayhc.org/athletics","corroborating-announcement-report":"https://www.firstalert7.com/2026/10/14/pathway-academy-suspends-2026-football-season/"}}
});
export function validateInitialHeldDispositionCandidates(reg, overlay){
 assert.equal(overlay.schemaVersion,1);
 assert.equal(overlay.baseRegistryGitBlob,'ea1322df4c5055b0bb62c40317b668050db9a65d');
 assert.equal(reg.batch.number,53);assert.equal(reg.batch.state,'VERIFIED_BATCH_053_COMPLETE');
 assert.deepEqual(reg.counts,{uil:1268,other:24,total:1292,VERIFIED:1284,IMPLEMENTED:0,NOT_REVIEWED:8});
 assert.equal(reg.completedBatches.length,53);assert.equal(reg.schoolRecords.length,1292);
 assert.equal(reg.schoolRecords.filter(r=>r.status==='VERIFIED').length,1284);
 const held=reg.schoolRecords.filter(r=>r.status==='NOT_REVIEWED');
 assert.equal(held.length,8);assert.equal(held.filter(r=>r.batch===null).length,0);
 assert.equal(new Set(reg.schoolRecords.map(r=>r.id)).size,1292);
 assert.equal(overlay.cases.length,3);assert.deepEqual(overlay.cases.map(c=>c.id),Object.keys(allowed));
 for(const c of overlay.cases){
  const v=allowed[c.id];assert.ok(v);
  const row=held.find(r=>r.id===c.id);assert.ok(row);
  assert.equal(row.slug,v.slug);assert.equal(row.batch,v.batch);assert.equal(c.slug,v.slug);assert.equal(c.originalBatch,v.batch);assert.equal(c.registryStatus,'NOT_REVIEWED');
  assert.equal(c.disposition,v.disposition);assert.equal(c.fullSeasonParticipation,v.fullSeasonParticipation);assert.equal(c.resolutionScope,c.id==='uil:mesquite-ptaa'?'PARTIAL_ALIGNMENT_ONLY_PARTICIPATION_UNRESOLVED':'TERMINAL_HISTORICAL_STATUS_ONLY');
  assert.equal(c.countsAsOrdinaryVerified,false);assert.equal(c.addsOrdinaryTeamCertificate,false);assert.equal(c.varsityGames,null);
  assert.equal(c.status,'SOURCE_VERIFIED_PENDING_PRODUCTION');assert.equal(c.sourceCheckedAt,'2026-12-25');assert.ok(!Object.hasOwn(c,'productionAcceptance'));
  assert.equal(c.sources.length,Object.keys(v.roles).length);assert.equal(new Set(c.sources.map(x=>x.role)).size,c.sources.length);
  assert.deepEqual(Object.fromEntries(c.sources.map(x=>[x.role,x.url])),v.roles);
  if(c.id==='uil:mesquite-ptaa'){
   assert.deepEqual(c.school,{nces:'480145113251',address:'3200 Oates Dr, Mesquite, TX 75150',county:'dallas'});
   assert.deepEqual(c.remainingDistrict,['Dallas Gateway Charter Academy','Dallas Madison','Inspired Vision Academy Dallas','Maypearl','Scurry-Rosser','Trinity Leadership Cedar Hill']);
  }else if(c.id==='featured:san-antonio-legacy'){
   assert.equal(c.starterSourcePosition,227);assert.equal(c.canonical.id,'uil:southwest-legacy');assert.equal(c.canonical.slug,'southwest-legacy');assert.equal(c.canonical.nces,'484095012867');
   const actual=reg.schoolRecords.filter(r=>r.id===c.canonical.id);assert.equal(actual.length,1);assert.equal(actual[0].status,'VERIFIED');assert.equal(actual[0].batch,47);assert.equal(actual[0].acceptanceEvidenceArtifact,c.canonical.acceptanceEvidenceArtifact);
  }else{
   assert.equal(c.id,'uil:pathway-academy');assert.equal(c.schoolAccount,'pathwayacademytx');assert.equal(c.announcementDate,'2026-10-13');assert.equal(c.effectiveDate,'2026-10-10');assert.ok(!Object.hasOwn(c,'verifiedSeasonRecord'));assert.ok(!Object.hasOwn(c,'scores'));
  }
 }
 // Initial source disposition is not yet a signed reader-facing acceptance.
 return Object.freeze({ordinaryVerified:reg.counts.VERIFIED,historicalHeld:held.length,sourceDispositionCandidates:overlay.cases.length,terminalSourceResolvableCandidates:overlay.cases.filter(x=>x.resolutionScope==='TERMINAL_HISTORICAL_STATUS_ONLY').length,partialSourceStatusCandidates:overlay.cases.filter(x=>x.resolutionScope==='PARTIAL_ALIGNMENT_ONLY_PARTICIPATION_UNRESOLVED').length,signedTerminalStatusDispositions:0,signedPartialStatusDispositions:0,signedStatusDispositions:0,participationUnknownAmongDispositionCandidates:overlay.cases.filter(x=>x.fullSeasonParticipation==='UNKNOWN').length,completeSeasonRecordCertifiedAmongDispositionCandidates:0,remainingWithoutSourceDisposition:held.length-overlay.cases.length,unresolvedTechnicalStatus:held.length,unassigned:0});
}

// Independent reader observation is separate from ordinary team certification.
// The raw-body SHA-256 fields are observations, not promises of byte-stable dynamic HTML.
export function validateSignedHeldDispositionReceipt(reg, overlay, receipt) {
 const initial=validateInitialHeldDispositionCandidates(reg,overlay);
 assert.equal(receipt.schemaVersion,1);assert.equal(receipt.registryGitBlob,overlay.baseRegistryGitBlob);
 assert.equal(receipt.sourceCommit,'bb7bf7d8e91352bb7935577f0ad4b3b935a91fde');
 assert.equal(receipt.sourceRelease.runId,51807704834);assert.equal(receipt.sourceRelease.attempt,1);
 assert.deepEqual(receipt.sourceRelease.jobIds,[160165273441,160173890995]);
 assert.equal(receipt.sourceRelease.ledgerId,8846111739);assert.equal(receipt.sourceRelease.statusId,25823005073);
 assert.equal(receipt.sourceRelease.worker,'8eefd815-7e4d-48de-bd23-50e4a5947c28');
 assert.equal(receipt.sourceRelease.status,'success');assert.equal(receipt.sourceRelease.bothJobsPassed,true);
 assert.equal(receipt.observationMethod,'INDEPENDENT_NO_CACHE_HTTP_SSR');
 assert.equal(receipt.readers.length,16);
 const hosts=['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'];
 const held=reg.schoolRecords.filter(x=>x.status==='NOT_REVIEWED').map(x=>x.slug);
 const noindex=['mesquite-ptaa','pathway-academy','priddy','san-antonio-legacy','san-perlita'];
 assert.deepEqual(new Set(receipt.readers.map(x=>x.slug)),new Set(held));
 const seen=new Set();
 for(const x of receipt.readers){
  assert.ok(hosts.includes(x.host));const key=x.host+'/'+x.slug;assert.ok(!seen.has(key));seen.add(key);
  assert.equal(x.status,200);assert.equal(x.worker,receipt.sourceRelease.worker);assert.deepEqual(x.errors,[]);
  assert.equal(x.h1.length,1);assert.deepEqual(x.canonical,['https://texasdefined.com/texas-high-school-football-teams/'+x.slug]);
  assert.equal((x.robots.robots||'').includes('noindex'),noindex.includes(x.slug));
  assert.equal((x.robots.googlebot||'').includes('noindex'),x.slug!=='wilson');
  assert.match(x.sha256,/^[a-f0-9]{64}$/);assert.ok(x.sourceLinks>=2);assert.ok(x.visibleWords>=300);
 }
 assert.equal(receipt.canonicalControls.length,2);
 assert.deepEqual(new Set(receipt.canonicalControls.map(x=>x.host)),new Set(hosts));
 for(const x of receipt.canonicalControls){
  assert.equal(x.canonicalControl,'southwest-legacy');assert.equal(x.status,200);assert.equal(x.worker,receipt.sourceRelease.worker);
  assert.equal(x.h1.length,1);assert.deepEqual(x.canonical,['https://texasdefined.com/texas-high-school-football-teams/southwest-legacy']);assert.equal(x.sportsTeam,true);assert.match(x.sha256,/^[a-f0-9]{64}$/);
 }
 assert.deepEqual(receipt.dispositions,overlay.cases.map(c=>({id:c.id,disposition:c.disposition,resolutionScope:c.resolutionScope,countsAsOrdinaryVerified:false,varsityGames:null})));
 return Object.freeze({...initial,signedTerminalStatusDispositions:2,signedPartialStatusDispositions:1,signedStatusDispositions:3,unresolvedTechnicalStatus:6});
}

// The completed B053 source rotation later enrolled three exact held-status
// monitoring endpoints. Keep every historical cohort projection at its original
// count; accept this later extension only on the completed registry.
export function validatePostFinalHeldWatchEnrollment(watch,registry){
 assert.equal(registry.batch.number,53);assert.equal(registry.batch.state,'VERIFIED_BATCH_053_COMPLETE');
 assert.equal(registry.counts.VERIFIED,1284);assert.equal(registry.counts.NOT_REVIEWED,8);
 assert.equal(watch.sources.length,751);assert.equal(watch.safety.perRunSourceCap,25);
 assert.equal(new Set(watch.sources.map(r=>r.slug)).size,751);assert.ok(Number.isInteger(watch.nextSourceIndex)&&watch.nextSourceIndex>=0&&watch.nextSourceIndex<751);
 const exact=[['mesquite-ptaa','https://texas.ptaa.org/mesquite/'],['pawnee','https://pawneeisd.net/athletics'],['pathway-academy','https://www.pathwayhc.org/athletics']];
 assert.equal(createHash('sha1').update(JSON.stringify(watch.sources.slice(0,748).map(r=>[r.slug,r.url]))).digest('hex'),'633e1ba8ea533ac256824b4df9ec1a58c71fd77d','Original 748 ordered slug/URL identities unchanged');
 assert.deepEqual(watch.sources.slice(748).map(r=>[r.slug,r.url]),exact);
 for(const [slug,url] of exact){assert.ok(watch.safety.approvedDomains.includes(new URL(url).hostname));assert.equal(registry.schoolRecords.filter(r=>r.slug===slug&&r.status==='NOT_REVIEWED').length,1);}
 return 751;
}
