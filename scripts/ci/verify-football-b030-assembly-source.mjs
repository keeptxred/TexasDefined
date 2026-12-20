import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {certifiedBatch030,batch030AssignedHistoryView,assertExactBatch030Graduation} from './football-b030-intake.mjs';
import {checkB030Registry,B030_SLUGS} from './football-b030-source-state.mjs';

import {assertBatch030Identities} from './football-b030-identity-contract.mjs';
import {VERIFIED_FOOTBALL_SCHOOL_IDENTITIES,getVerifiedFootballSchoolIdentity} from '../../src/data/high-school-football/school-identities.ts';
import {validateLedger} from '../data/check-football-authority-official-sources.mjs';
import {BATCH030_COUNTY_EDGES} from '../../src/data/high-school-football/batch030-county-edges.ts';
import {BATCH030_COUNTY_EVIDENCE} from '../../src/data/high-school-football/batch030-prepared-county-evidence.ts';
import {BATCH030_SOURCE_WATCH_CANDIDATES} from '../../src/data/high-school-football/batch030-prepared-source-watch.ts';
import {getBatch030Editorial} from '../../src/data/high-school-football/program-editorial-b030-loader.ts';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const reg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
const mode=checkB030Registry(reg,{requireAssigned:process.argv.includes('--require-assigned')});
const identitySource=read('src/data/high-school-football/school-identities.ts');
const identityEvidence=JSON.parse(read('docs/football-authority/preparation/BATCH030-CAMPUS-IDENTITIES.json'));
const identityArgs={loadRequired:mode!=='unassigned-preview',batch:batch030AssignedHistoryView(reg).batch,literal:identitySource,evidence:identityEvidence,rows:VERIFIED_FOOTBALL_SCHOOL_IDENTITIES,lookup:getVerifiedFootballSchoolIdentity};
assertBatch030Identities(identityArgs);
// This is only an assignment-shaped negative fixture. It does not synthesize a
// protected registry certificate or enter the real-release workflow.
const assigned={number:30,state:'ASSIGNED_BATCH_030',slugs:B030_SLUGS};
const slugFixture='lenorah-grady';
const cleared=identitySource.replace(/^.*slug: 'lenorah-grady'.*\n/m,'');
assert.notEqual(cleared,identitySource,'literal remains directly testable');
const missing=identityArgs.rows.filter(row=>row?.slug!==slugFixture);
const removedIdentity={...identityArgs,batch:assigned,loadRequired:true,literal:cleared,rows:missing,lookup:slug=>missing.find(row=>row?.slug===slug)};
assert.throws(()=>assertBatch030Identities(removedIdentity),/lenorah-grady exact literal mascot row/,'pre-certification assignment must fail on removed literal');
assert.throws(()=>assertBatch030Identities({...removedIdentity,literal:identitySource}),/lenorah-grady exact runtime mascot row/,'literal decoration alone never passes');
assert.throws(()=>assertBatch030Identities({...identityArgs,batch:assigned,loadRequired:true,literal:identitySource+"\n{ slug: 'lenorah-grady' }"}),/lenorah-grady exact literal mascot row/,'pre-certification assignment must fail on duplicate literal');
assert.throws(()=>assertBatch030Identities({...identityArgs,batch:assigned,loadRequired:true,lookup:slug=>slug===slugFixture?{...getVerifiedFootballSchoolIdentity(slug),mascot:'Mustangs'}:getVerifiedFootballSchoolIdentity(slug)}),/lenorah-grady mascot differs/,'pre-certification assignment must fail on wrong mascot lookup');
const ledger=JSON.parse(read('docs/football-authority/official-source-watch.json'));
validateLedger(ledger,reg,'2026-12-17');
assert.deepEqual(BATCH030_COUNTY_EDGES.map(x=>x.slug),B030_SLUGS);
assert.deepEqual(BATCH030_COUNTY_EVIDENCE.map(x=>x.slug),B030_SLUGS);
assert.deepEqual(BATCH030_SOURCE_WATCH_CANDIDATES.map(x=>x.slug),B030_SLUGS);
assert.equal(getBatch030Editorial('la-joya'),undefined,'Batch029 control is excluded');
assert.equal(getBatch030Editorial('not-a-program'),undefined);
const allow=new Set(ledger.safety.approvedDomains);
const pAll=[], qAll=[], aAll=[], mAll=[];
for(let i=0;i<5;i++){
 const shard=JSON.parse(read('docs/football-authority/preparation/BATCH030-'+["01-LAMESA-LANGHAM","02-LAREDO-ALEXANDER-NIXON","03-UNITED-CLEAR-FALLS","04-CLEAR-SPRINGS-ROUSE","05-LEFORS-LEWISVILLE"][i]+'.json'));
 assert.deepEqual(shard.programs.map(p=>p.slug),B030_SLUGS.slice(i*5,i*5+5));
 assert.equal(shard.productionVerified,false);
 for(const p of shard.programs){
  const e=getBatch030Editorial(p.slug);
  assert.equal(e.slug,p.slug);
  assert.deepEqual(e.overview,p.overview);
  assert.deepEqual(e.faq,p.faqDrafts);
  assert.equal(e.overview.length,5);
  assert.ok(e.overview.join(' ').split(/\s+/).length>=225,p.slug+' inadequate depth');
  assert.equal(e.faq.length,6);
  assert.ok(e.milestones.length>=3,p.slug+' three or more distinct source records');
  assert.equal(e.seo.title.includes('Texas Defined'),false,'adapter uses single global brand suffix only');
  assert.ok(e.seo.title.length+' | Texas Defined'.length<=68,p.slug+' title budget');
  assert.ok(e.milestones.every(m=>m.date&&m.title&&m.body&&m.sourceUrl.startsWith('https://')));
  assert.ok(!e.season&&!e.coach&&!e.photo&&!e.venue?.address,p.slug+' unverified statement');
  pAll.push(...e.overview); qAll.push(...e.faq.map(f=>f.question)); aAll.push(...e.faq.map(f=>f.answer)); mAll.push(...e.milestones);
  const reco=ledger.sources.filter(x=>x.slug===p.slug);
  const watch=BATCH030_SOURCE_WATCH_CANDIDATES.find(x=>x.slug===p.slug);
  assert.equal(reco.length,1);
  assert.equal(reco[0].url,e.schedule.sourceUrl);
  assert.equal(watch.url,reco[0].url);
  assert.ok(allow.has(new URL(reco[0].url).hostname));
  const edge=BATCH030_COUNTY_EDGES.find(x=>x.slug===p.slug);
  const pin=BATCH030_COUNTY_EVIDENCE.find(x=>x.slug===p.slug);
  assert.equal(edge.county,pin.county);
  assert.ok(edge.name?.length>5 && !edge.name.includes('undefined') && edge.context?.includes('District'),p.slug+' reciprocal display name');
  assert.match(pin.source,/^https:\/\//);
  const dossier=read('docs/football-authority/schools/'+p.slug+'.md');
  assert.ok(dossier.startsWith('# '+edge.name+'\n') && dossier.includes('NOT production certified'));
  assert.ok(dossier.includes(pin.source) && dossier.includes(e.schedule.sourceUrl),p.slug+' dossier source boundary');
 }
}
assert.equal(new Set(pAll).size,125);
assert.equal(new Set(qAll).size,150);
assert.equal(new Set(aAll).size,150);
assert.equal(mAll.length,76);
assert.equal(getBatch030Editorial('lampasas').venue.name,'Badger Stadium');
assert.doesNotMatch(JSON.stringify(getBatch030Editorial('lampasas')),/Art Briles|Mike Copeland/i);
assert.equal(getBatch030Editorial('lenorah-grady').schedule.sourceUrl,'https://www.gradyisd.org/athletics');
const srv=read('src/data/high-school-football/football-program-profile.server.ts');
for(const key of ['canonicalSlug','legacy.featured.slug']) assert.ok(srv.includes('getBatch030Editorial('+key+')'));
assert.ok(read('src/routes/$kind.$slug.lazy.tsx').includes('BATCH030_COUNTY_EDGES.filter'));
assert.ok(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx').includes('BATCH030_COUNTY_EDGES.map'));
console.log(JSON.stringify({sourceOnly:true,mode,guides:25,verifiedSchoolIdentities:25,countyEdges:25,sourceWatches:25,overviewParagraphs:125,questions:150,datedMilestones:76,liveEvidenceProduced:false}));

if(reg.batch.state==='VERIFIED_BATCH_030_COMPLETE'){
 const prior=batch030AssignedHistoryView(reg);
 assertExactBatch030Graduation(prior,reg);
 assert.equal(prior.completedBatches.length,29);
 assert.equal(reg.schoolRecords.filter((row,i)=>JSON.stringify(row)===JSON.stringify(prior.schoolRecords[i])).length,1267);
 for(const adulterate of [
   r=>{r.batch.technicalAcceptance.independentArtifactAuditArtifactId++;},
   r=>{r.completedBatches[0].state+='-modified';},
   r=>{r.schoolRecords.find(x=>x.slug==='lamesa').actualProductionVerified=false;},
   r=>{r.schoolRecords.find(x=>x.batch!==30).name+=' altered';}
 ]) {
   const forged=structuredClone(reg); adulterate(forged);
   assert.equal(certifiedBatch030(forged),false);
 }
}
