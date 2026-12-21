import assert from 'node:assert/strict';
import {test} from 'node:test';
import {EXACT_PAIR, gitBlob,waveDigest,reserveWave,rollbackPending,graduateWave,rollbackGraduation} from './grouped-football-wave-b042-b043-prototype.mts';
const fixture=()=>{
  // Test-only history, receipt IDs, and current index policy. The two roster/preview pairs are real;
  // the first successful protected B041 baseline, manifest, deployment and artifacts are not yet known.
  const all=EXACT_PAIR.flatMap(l=>l.slugs);
  const history=Array.from({length:41},(_,i)=>({number:i+1,state:'VERIFIED_BATCH_'+String(i+1).padStart(3,'0')+'_COMPLETE',technicalAcceptance:{marker:'synthetic history '+i}}));
  const records=Array.from({length:1292},(_,i)=>i<1000?{slug:'fixture-prior-'+i,status:'VERIFIED',batch:Math.floor(i/25)+1}:i<1050?{slug:all[i-1000],status:'NOT_REVIEWED',batch:null}:{slug:'fixture-other-'+i,status:'NOT_REVIEWED',batch:i===1050?34:null});
  records[1050].slug='mesquite-ptaa';
  const baseline={counts:{VERIFIED:1000,IMPLEMENTED:0,NOT_REVIEWED:292},schoolRecords:records,completedBatches:history,batch:history.at(-1)};
  const protectedBaselineGitBlob=gitBlob(baseline);
  const indexManifest={teamIndexableSlugs:all.filter((_,i)=>i%2===0)};
  const wave={schemaVersion:1,baselineGitBlob:protectedBaselineGitBlob,indexManifestGitBlob:gitBlob(indexManifest),lanes:EXACT_PAIR.map(p=>({...p,slugs:[...p.slugs],googleEligible:p.slugs.filter(s=>indexManifest.teamIndexableSlugs.includes(s)),holds:[]}))};
  const pending=reserveWave(baseline,wave,protectedBaselineGitBlob,indexManifest);
  const release={sourceCommit:'a'.repeat(40),workerVersion:'00000000-0000-0000-0000-000000000001',deployRun:900,deployAttempt:1,ledgerId:901,waveDigest:waveDigest(wave)};
  const trustedNativePins=wave.lanes.map((l,i)=>({batch:l.batch,chromeRun:920+i,chromeAttempt:1,chromeJob:930+i,artifactId:940+i,artifactSha256:String(i+1).repeat(64),artifactBytes:123,reportSha256:String(i+3).repeat(64)}));
  const origins=['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'].map(origin=>({origin,workerVersion:release.workerVersion,status:200}));
  const receipts=wave.lanes.map((l,i)=>({...trustedNativePins[i],...release,slugs:[...l.slugs],googleEligible:[...l.googleEligible],googleStaged:l.slugs.filter(s=>!l.googleEligible.includes(s)),indexManifestGitBlob:wave.indexManifestGitBlob,decodedScreenshots:75,countyReciprocals:25,criticalFailures:0,technicalOnly:true,opening:structuredClone(origins),closing:structuredClone(origins)}));
  return {baseline,protectedBaselineGitBlob,indexManifest,wave,pending,release,trustedNativePins,receipts};
};
test('50 disjoint real prospective slots; only two proved lanes can change counts; exact reversible history',()=>{
 const p=fixture(),out=graduateWave(p);
 assert.equal(new Set(EXACT_PAIR.flatMap(x=>x.slugs)).size,50);
 assert.deepEqual(p.pending.counts,p.baseline.counts);
 assert.equal(gitBlob(rollbackPending(p.pending,p.wave)),p.protectedBaselineGitBlob);
 assert.equal(out.counts.VERIFIED,1050); assert.equal(out.counts.NOT_REVIEWED,242);
 assert.equal(out.completedBatches.length,43); assert.deepEqual(out.completedBatches.slice(0,41),p.baseline.completedBatches);
 assert.deepEqual(out.schoolRecords.find(x=>x.slug==='mesquite-ptaa'),p.baseline.schoolRecords.find(x=>x.slug==='mesquite-ptaa'));
 assert.equal(gitBlob(rollbackGraduation(out,p.wave,p.baseline)),p.protectedBaselineGitBlob);
});
for(const [name,mutate] of [
 ['duplicate school across lanes',p=>p.wave.lanes[1].slugs[0]=p.wave.lanes[0].slugs[0]],
 ['wrong order',p=>p.wave.lanes.reverse()],
 ['substituted school',p=>p.wave.lanes[0].slugs[0]='mesquite-ptaa'],
 ['implicit hold',p=>p.wave.lanes[0].holds.push(p.wave.lanes[0].slugs[0])],
 ['altered old history',p=>p.pending.completedBatches[0]={...p.pending.completedBatches[0],state:'wrong'}],
 ['altered baseline',p=>p.baseline.counts.VERIFIED--],
 ['wrong Google index policy',p=>p.receipts[0].googleEligible.pop()],
 ['wrong Google manifest',p=>p.receipts[0].indexManifestGitBlob='f'.repeat(40)],
 ['wrong source',p=>p.receipts[0].sourceCommit='f'.repeat(40)],
 ['wrong Worker',p=>p.receipts[0].workerVersion='00000000-0000-0000-0000-000000000002'],
 ['wrong deploy run',p=>p.receipts[1].deployRun++],
 ['wrong deploy attempt',p=>p.receipts[0].deployAttempt++],
 ['wrong Chrome run',p=>p.receipts[1].chromeRun++],
 ['wrong Chrome attempt',p=>p.receipts[1].chromeAttempt++],
 ['wrong ledger',p=>p.receipts[1].ledgerId++],
 ['written report digest mismatch',p=>p.receipts[1].reportSha256='0'.repeat(64)],
 ['original archive digest mismatch',p=>p.receipts[1].artifactSha256='0'.repeat(64)],
 ['same Chrome receipt across lanes',p=>p.trustedNativePins[1].chromeRun=p.trustedNativePins[0].chromeRun],
 ['overridden native pin',p=>p.trustedNativePins[1].artifactBytes=0],
 ['wrong opening version',p=>p.receipts[0].opening[0].workerVersion='wrong'],
 ['wrong closing version',p=>p.receipts[1].closing[0].workerVersion='wrong'],
 ['receipt order',p=>p.receipts.reverse()],
 ['missing lane proof',p=>p.receipts.pop()],
 ['lane incomplete',p=>p.receipts[1].decodedScreenshots--],
 ['lane failure present',p=>p.receipts[1].criticalFailures++],
])test(name+' is rejected without updating any counts',()=>{const p=fixture();mutate(p);const a=JSON.stringify(p.pending),b=JSON.stringify(p.baseline);assert.throws(()=>graduateWave(p));assert.equal(JSON.stringify(p.pending),a);assert.equal(JSON.stringify(p.baseline),b);});
