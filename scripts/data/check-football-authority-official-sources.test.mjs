import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeVisibleText, isDue, validateLedger, selectSourceCohort, sourceGroups, observeSourceCohort, probeSource, canonicalTappsAlignment } from './check-football-authority-official-sources.mjs';
import { EXTRA_FOOTBALL_ASSOCIATION_SOURCES, mergeFootballSourceActionQueue } from './football-authority-association-watch.mjs';
import { buildFootballAuthorityPageCoverage, staticFootballRouteInventory } from './football-authority-page-coverage.mjs';

test('source monitor ignores JavaScript/style UI churn and fingerprints visible source facts', () => {
  const one = '<html><head><title>A</title></head><body><script>nonce=123</script><style>.x{color:red}</style><main><h1>Football</h1><p>Coach Sample 2026</p></main></body></html>';
  const two = '<html><head><title>Different</title></head><body><script>nonce=999</script><style>.x{color:blue}</style><main> Football  Coach Sample 2026 </main></body></html>';
  assert.equal(normalizeVisibleText(one),normalizeVisibleText(two));
  assert.ok(normalizeVisibleText(one).includes('Coach Sample 2026'));
});

test('calendar review dates reject malformed dates and respect UTC day boundaries', () => {
  assert.equal(isDue('2026-10-31','2026-10-28'),false);
  assert.equal(isDue('2026-10-31','2026-10-31'),true);
  assert.equal(isDue('2026-10-31','2026-11-01'),true);
  assert.throws(()=>isDue('2026-02-30','2026-11-01'),/Invalid calendar/);
});

test('source watch permits only bounded explicit official URL hosts and valid registry slugs', () => {
  const data = {schemaVersion:1,nextSourceIndex:0,safety:{sourceCountCap:30,perRunSourceCap:25,perSourceTimeoutMs:12000,
    maxBodyBytes:1600000,approvedDomains:['example.edu','realignment.uiltexas.org','another-school.edu']},
    sources:Array.from({length:10},(_,i)=>({
      slug:'school-'+i,url:'https://example.edu/football/'+i,reviewAfter:'2026-11-07',
      contentFingerprint:null,lastObservedAt:null}))};
  const registry={schoolRecords:data.sources.map(s=>({slug:s.slug}))};
  assert.equal(validateLedger(data,registry,'2026-10-28'),10);
  const altered=structuredClone(data);
  altered.sources[0].url='https://example.edu.attacker.com/redirect';
  assert.throws(()=>validateLedger(altered,registry,'2026-10-28'),/authorized official host/i);
  const duplicate=structuredClone(data); duplicate.sources[1].slug=duplicate.sources[0].slug;
  assert.throws(()=>validateLedger(duplicate,registry,'2026-10-28'),/Unique source ID/);
});

test('cursor checks at most 25 sources and eventually reaches all 36 official URLs', () => {
  const ledger = { nextSourceIndex:0,safety:{perRunSourceCap:25},sources:
    Array.from({length:36},(_,i)=>({slug:'school-'+i,url:'https://example.edu/'+i})) };
  const first=selectSourceCohort(ledger);
  assert.equal(first.length,25);
  assert.equal(first[0].slug,'school-0');
  assert.equal(first[24].slug,'school-24');
  ledger.nextSourceIndex=(ledger.nextSourceIndex+first.length)%ledger.sources.length;
  const second=selectSourceCohort(ledger);
  assert.equal(second.length,25);
  assert.equal(second[0].slug,'school-25');
  assert.equal(second[11].slug,'school-0');
  assert.equal(new Set([...first,...second].map(x=>x.slug)).size,36);
  assert.equal(ledger.nextSourceIndex,25);
});

test('watch inventory fails closed for invalid cursor or a large per-run scan', () => {
  const data={schemaVersion:1,nextSourceIndex:0,
    safety:{sourceCountCap:36,perRunSourceCap:25,perSourceTimeoutMs:12000,
      maxBodyBytes:1600000,approvedDomains:['example.edu','district.edu','realignment.uiltexas.org']},
    sources:Array.from({length:36},(_,i)=>({
      slug:'school-'+i,url:'https://example.edu/'+i,
      reviewAfter:'2026-11-07',contentFingerprint:null,lastObservedAt:null}))};
  const registry={schoolRecords:data.sources.map(row=>({slug:row.slug}))};
  assert.equal(validateLedger(data,registry,'2026-10-28'),36);
  data.nextSourceIndex=36;
  assert.throws(()=>validateLedger(data,registry,'2026-10-28'),/cursor/);
  data.nextSourceIndex=0;data.safety.perRunSourceCap=26;
  assert.throws(()=>validateLedger(data,registry,'2026-10-28'),/more than 25/);
});

test('official source never fetches off-allowlist redirect destination', async () => {
  const savedFetch = globalThis.fetch;
  const seen = [];
  globalThis.fetch = async (url, options) => {
    seen.push(String(url));
    assert.equal(options.redirect, 'manual');
    return new Response(null, {status:302,headers:{location:'https://unapproved.example/secret'}});
  };
  try {
    await assert.rejects(
      probeSource({url:'https://example.edu/football'}, {allowed:new Set(['example.edu']),timeoutMs:2000,maxBytes:1600000}),
      /unauthorized official host/);
    assert.deepEqual(seen,['https://example.edu/football']);
  } finally { globalThis.fetch = savedFetch; }
});

test('official source permits bounded same-host redirects before hashing', async () => {
  const savedFetch = globalThis.fetch;
  const seen = [];
  globalThis.fetch = async (url, options) => {
    seen.push(String(url));
    assert.equal(options.redirect, 'manual');
    if (seen.length === 1) return new Response(null, {status:302,headers:{location:'/football/varsity'}});
    return new Response('<html><body><h1>Football</h1><p>'+'School-published varsity schedule '.repeat(8)+'</p></body></html>',
      {status:200,headers:{'content-type':'text/html'}});
  };
  try {
    const result=await probeSource({url:'https://example.edu/football'},{allowed:new Set(['example.edu']),timeoutMs:2000,maxBytes:1600000});
    assert.equal(seen.length,2);
    assert.equal(seen[1],'https://example.edu/football/varsity');
    assert.match(result.fingerprint,/^[a-f0-9]{64}$/);
  } finally { globalThis.fetch = savedFetch; }
});


test('Batch011 school-owned source watch covers all 25 without exceeding the bounded rotating scan', () => {
  const data=JSON.parse(readFileSync('docs/football-authority/official-source-watch.json','utf8'));
  const registry=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
  assert.ok(data.sources.length>=62,'Preserve all existing 62 source watches while future cohorts are added');
  assert.equal(data.safety.perRunSourceCap,25);
  assert.equal(validateLedger(data,registry,'2026-10-29'),data.sources.length);
  const current=registry.schoolRecords.filter(x=>x.batch===11).map(x=>x.slug);
  assert.equal(current.length,25);
  for(const slug of current){
    const item=data.sources.find(x=>x.slug===slug);
    assert.ok(item,'Missing original school URL from Batch011 monitor: '+slug);
    assert.ok(item.reviewAfter>='2027-01-29' || (slug==='comal-canyon-lake' && ['2026-11-21','2026-11-28'].includes(item.reviewAfter)),
      'Original quarterly review must not regress, except the documented Canyon Lake Nov 20/27 playoff next-day factual verification');
    assert.ok(item.url.startsWith('https://'));
    assert.ok(!/maxpreps|scorestream|sblive|espn/.test(item.url),'Unapproved score feed '+slug);
  }
  const clone={...data,nextSourceIndex:data.nextSourceIndex};
  const groups=sourceGroups(data),byUrl=new Map(groups.map(g=>[g.representative.url,g.rows]));
  const visited=new Set();
  for(let i=0;i<Math.ceil(groups.length/data.safety.perRunSourceCap);i++){
    const sample=selectSourceCohort(clone,groups);
    assert.equal(sample.length,25,'No whole-site scan');
    for(const row of sample)for(const alias of byUrl.get(row.url))visited.add(alias.slug);
    clone.nextSourceIndex=(clone.nextSourceIndex+sample.length)%groups.length;
  }
  assert.equal(visited.size,data.sources.length,'Bounded endpoint rotation covers every mapped source row even as inventory grows');
});

test('all Batch018 canonical schools have one first-party source in the bounded recurring watch', () => {
  const data=JSON.parse(readFileSync('docs/football-authority/official-source-watch.json','utf8'));
  const registry=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
  const slugs=['fabens','fairfield','falfurrias','falls-city','farmersville',
    'farwell','ferris','first-baptist-dallas','flatonia','florence',
    'floresville','floydada','follett','forestburg','forney',
    'forsan','fort-bend-austin','fort-bend-bush','fort-bend-christian',
    'fort-bend-clements','fort-bend-crawford','fort-bend-dulles',
    'fort-bend-elkins','fort-bend-hightower','fort-bend-kempner'];
  assert.equal(slugs.length,25);
  assert.equal(validateLedger(data,registry,'2026-11-14'),data.sources.length);
  assert.equal(data.safety.perRunSourceCap,25,'Never allow an unbounded source crawl');
  for (const slug of slugs) {
    const matches=data.sources.filter(s => s.slug===slug);
    assert.equal(matches.length,1,'Exactly one source watch for '+slug);
    const row=matches[0];
    assert.ok(registry.schoolRecords.some(s=>s.slug===slug),'Source must describe a canonical registered school');
    assert.ok(row.reviewAfter>='2027-01-29','Preserve protected quarterly review date for '+slug);
    assert.ok(data.safety.approvedDomains.includes(new URL(row.url).hostname),'Explicit first-party allowlist for '+slug);
    assert.ok(!/maxpreps|scorestream|sblive|espn|hudl\.com/.test(row.url),
      'Do not scrape protected score/film vendors in official-source monitor: '+slug);
    assert.equal(row.contentFingerprint===null,row.lastObservedAt===null,'Observed fingerprint and date must remain paired; no invented observation');
  }
});

test('one association-level TAPPS source, exact activity/year and no duplicate school endpoint', () => {
  const data=JSON.parse(readFileSync('docs/football-authority/official-source-watch.json','utf8'));
  const registry=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
  const marker= 'tapps-2026-27-football-alignment', url='https://tms.tapps.biz/embed-code/alignments/TVE9PQ==?academicYear=3';
  assert.equal(data.sources.filter(row=>row.slug===marker).length,1);
  assert.equal(data.sources.filter(row=>row.url===url).length,1);
  assert.equal(data.safety.approvedDomains.filter(host=>host==='tms.tapps.biz').length,1);
  assert.equal(validateLedger(data,registry,'2026-12-22'),data.sources.length);
  for (const alter of [
    row=>{row.url=url.replace('academicYear=3','academicYear=4');},
    row=>{row.url=url.replace('TVE9PQ==','TVU9PQ==');},
    row=>{row.url='https://tms.tapps.biz/';},
    row=>{row.url=url.replace('==','%3D%3D');},
    row=>{row.slug='synthetic-unwatched-school-control';}
  ]) {
    const clone=structuredClone(data);
    alter(clone.sources.find(row=>row.slug===marker));
    const testRegistry={schoolRecords:[...registry.schoolRecords,{slug:'synthetic-unwatched-school-control'}]};
    assert.throws(()=>validateLedger(clone,testRegistry,'2026-12-22'),/Exact unique TAPPS/);
  }
  const clone=structuredClone(data);
  clone.sources.push({...clone.sources.find(row=>row.slug===marker)});
  assert.throws(()=>validateLedger(clone,registry,'2026-12-22'),/Unique source ID/);
});
test('rendered TAPPS alignment verifies exact year/activity, unfiltered real rows and stable order', () => {
  const snapshot={url:'https://tms.tapps.biz/embed-code/alignments/TVE9PQ==?academicYear=3',year:{value:'3',label:'2026/2027'},
    activity:{value:'14',label:'Football'},filters:['',''],tables:[{heading:'Football - Division I - District 2',schools:['Antonian','Central Catholic *']},
      {heading:'Football - Division III - District 3',schools:['Holy Cross *','New Braunfels Christian Academy']}]};
  const exact=canonicalTappsAlignment(snapshot);
  const reversed=structuredClone(snapshot);reversed.tables.reverse();reversed.tables.forEach(t=>t.schools.reverse());
  assert.equal(canonicalTappsAlignment(reversed),exact);
  const corrected=structuredClone(snapshot);corrected.tables[0].schools.pop();assert.notEqual(canonicalTappsAlignment(corrected),exact);
  for(const mutate of [s=>s.year.value='4',s=>s.activity.value='15',s=>s.activity.label='Football - 6 Man',s=>s.filters[0]='1',
      s=>s.tables=[],s=>s.tables[0].schools=[],s=>s.tables[0].heading='Basketball - Division I - District 2',
      s=>s.tables[0].schools.push('Antonian'),s=>s.tables.push(s.tables[0]),s=>s.url=s.url+'#wrong'])
    {const clone=structuredClone(snapshot);mutate(clone);assert.throws(()=>canonicalTappsAlignment(clone));}
});
test('TAPPS source queue names existing affected guide work, not an invented school URL', () => {
  const source=readFileSync('.github/workflows/check-football-authority-official-sources.yml','utf8');
  assert.match(source,/item.slug==='tapps-2026-27-football-alignment'/);
  assert.match(source,/New Braunfels Christian/);
  assert.match(source,/protected test\/merge\/deploy, then verify public pages and regrade/);
  assert.match(source,/keep this action open until resolved/);
  const begin=source.indexOf("          import { readFileSync }");
  const end=source.indexOf("          NODE\n",begin);
  assert.ok(begin!==-1&&end>begin);
  const script=source.slice(begin,end).split('\n').map(line=>line.replace(/^          /,'')).join('\n');
  const row={slug:'tapps-2026-27-football-alignment',url:'https://tms.tapps.biz/embed-code/alignments/TVE9PQ==?academicYear=3',error:'failure',reviewAfter:'2026-12-22',message:'changed'};
  const report={checkedAt:'2026-12-22',sourceChanges:[row],reviewDue:[row],failures:[row]};
  const output=[];
  const body=script.replace("import { readFileSync } from 'node:fs';\n","").replace("const r = JSON.parse(readFileSync('artifacts/football-source-watch/report.json','utf8'));","const r=report;")
    .replace("const coverage = JSON.parse(readFileSync('artifacts/football-source-watch/page-coverage.json','utf8'));","const coverage={summary:{uniqueStaticUrls:1492,schoolSourceAcquisitionRequired:[]},pages:[]};");
  const evaluate=new Function('report','console',body);
  evaluate(report,{log:value=>output.push(value)});
  assert.equal(output.filter(line=>line.startsWith('- TAPPS 2026/27 Football activity 14')).length,1);
  assert.ok(!output.some(line=>line.includes('/texas-high-school-football-teams/tapps-2026-27')));
});

test('bounded official-source rotation fits rolling 90-day windows with 10 missed accepted cycles',()=>{
  const source=readFileSync('.github/workflows/check-football-authority-official-sources.yml','utf8');
  const cron=[...source.matchAll(/cron: '([0-9]+) ([0-9]+) \* \* ([0-6])'/g)].map(x=>Number(x[3])).sort((a,b)=>a-b);
  assert.deepEqual(cron,[1,2,3,4,6]);
  const extraSchedules="(github.event.schedule == '53 12 * * 4' || github.event.schedule == '43 11 * * 1' || github.event.schedule == '13 12 * * 3')";
  assert.ok(source.includes("if: github.event_name == 'schedule' && "+extraSchedules),'all extra public probes require retained logs');
  assert.ok(source.includes("if: always() && github.event_name == 'schedule' && "+extraSchedules),'all extra probes preserve log-only evidence');
  assert.ok(source.includes("!(github.event_name == 'schedule' && "+extraSchedules+")"),'no additional artifact storage on extra probe days');
  assert.ok(source.includes("GITHUB_RETENTION_DAYS >= 30"),'minimum retained public log horizon');assert.match(source,/github\.event_name != 'schedule' \|\| github\.event\.repository\.private == false/);
  assert.match(source,/group: football-official-source-review-\$\{\{ github\.ref \}\}/);assert.match(source,/cancel-in-progress: false/);
  const opportunities=Array.from({length:7},(_,start)=>Array.from({length:90},(_,i)=>(start+i)%7).filter(d=>cron.includes(d)).length);
  const min=Math.min(...opportunities);assert.equal(min,64);
  const ledger=JSON.parse(readFileSync('docs/football-authority/official-source-watch.json','utf8'));
  const groups=sourceGroups(ledger),byUrl=new Map(groups.map(g=>[g.representative.url,g.rows]));
  assert.equal(ledger.safety.perRunSourceCap,25);assert.ok(groups.length<=((min-10)*25),'Keep at least ten missed accepted-cycle opportunities in each 90-day window');
  const total=groups.length,required=Math.ceil(total/25);
  assert.ok(required<=min-10);
  // Only published cursor advances count. Missed/failed runs do not advance it.
  for(let start=0;start<total;start++){
    const copy={...ledger,nextSourceIndex:start},seen=new Set();
    for(let k=0;k<required;k++){const selected=selectSourceCohort(copy,groups);assert.equal(selected.length,25);assert.equal(new Set(selected.map(r=>r.url)).size,25);for(const r of selected)for(const alias of byUrl.get(r.url))seen.add(alias.slug);copy.nextSourceIndex=(copy.nextSourceIndex+selected.length)%total;}
    assert.equal(seen.size,ledger.sources.length,'Any starting endpoint cursor covers every affected source row');
  }
});


test('duplicate official endpoints are fetched once, every mapped source row receives its own evidence and failure', async()=>{
  const url='https://district.edu/football', other='https://district.edu/other';
  const ledger={nextSourceIndex:0,safety:{perRunSourceCap:1,approvedDomains:['district.edu'],perSourceTimeoutMs:12000,maxBodyBytes:1600000},
    sources:[{slug:'one',url,reviewAfter:'2026-12-20',contentFingerprint:null,lastObservedAt:null},
      {slug:'two',url,reviewAfter:'2026-12-20',contentFingerprint:'a'.repeat(64),lastObservedAt:'2026-12-20'},
      {slug:'three',other,reviewAfter:'2027-01-01',contentFingerprint:null,lastObservedAt:null,url:other}]};
  const seen=[];
  const first=await observeSourceCohort(ledger,'2026-12-27',async row=>{seen.push(row.url);return {fingerprint:'b'.repeat(64)};});
  assert.deepEqual(seen,[url]);
  assert.equal(first.summary.checkedSourceCount,1);assert.equal(first.summary.checkedSourceRowCount,2);
  assert.deepEqual(first.summary.baselineInitialized.map(r=>r.slug),['one']);
  assert.deepEqual(first.summary.sourceChanges.map(r=>r.slug),['two']);
  assert.deepEqual(ledger.sources.slice(0,2).map(r=>r.lastObservedAt),['2026-12-27','2026-12-27']);
  assert.equal(ledger.nextSourceIndex,1);
  const second=await observeSourceCohort(ledger,'2026-12-28',async row=>{seen.push(row.url);throw Error('synthetic transport refusal');});
  assert.deepEqual(seen,[url,other]);assert.deepEqual(second.summary.failures.map(r=>r.slug),['three']);
  assert.equal(ledger.sources[2].contentFingerprint,null);assert.equal(ledger.sources[2].lastObservedAt,null);
  assert.equal(ledger.nextSourceIndex,0);
  const unchanged=await observeSourceCohort(ledger,'2026-12-29',async()=>({fingerprint:'b'.repeat(64)}));
  assert.deepEqual(unchanged.summary.unchanged,['one','two']);
  assert.deepEqual(ledger.sources.slice(0,2).map(r=>r.lastObservedAt),['2026-12-29','2026-12-29']);
  const combinedFail=await observeSourceCohort({...ledger,nextSourceIndex:0},'2026-12-30',async()=>{throw Error('unavailable');});
  assert.deepEqual(combinedFail.summary.failures.map(r=>r.slug),['one','two']);
  assert.deepEqual(ledger.sources.slice(0,2).map(r=>r.lastObservedAt),['2026-12-29','2026-12-29']);
});
test('permanent football static URL and source ownership includes every registered school disposition, district, hub and matchup',()=>{
  const ledger=JSON.parse(readFileSync('docs/football-authority/official-source-watch.json','utf8'));
  const registry=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
  const matchups=JSON.parse(readFileSync('src/data/high-school-football/football-matchups.snapshot.json','utf8'));
  const routeInventory=staticFootballRouteInventory();
  const report=buildFootballAuthorityPageCoverage({registry,ledger,routeInventory,matchups});
  assert.equal(report.summary.uniqueStaticUrls,1292+192+6+matchups.games.length);
  assert.equal(report.summary.heldDispositions,registry.schoolRecords.filter(r=>r.status!=='VERIFIED').length);
  assert.equal(report.summary.dynamicIsdFamily.exactRuntimeUrlCount,null);
  assert.equal(new Set(report.pages.map(p=>p.url)).size,report.pages.length);
  for(const slug of ['mesquite-ptaa','pathway-academy','pawnee','priddy','san-antonio-legacy','san-perlita','utopia','wilson']){
    assert.ok(report.pages.some(p=>p.url.endsWith('/'+slug)&&p.held&&p.sourceIds.includes(slug)));
  }
  const row=slug=>ledger.sources.find(r=>r.slug===slug);
  assert.equal(row('southwest-legacy').url,row('san-antonio-legacy').url);
  assert.equal(row('priddy').url,'https://www.priddyisd.net/athletics');
  assert.equal(row('utopia').url,'https://www.utopiaisd.net/page/athletics');
  assert.equal(row('uil-2026-alpha-alignment').url,'https://www.realignment.uiltexas.org/alignments/2026/Alpha_26-28.pdf');
  for(const [slug,marker] of Object.entries(EXTRA_FOOTBALL_ASSOCIATION_SOURCES)){
    assert.equal(row(slug).url,marker.url);
    assert.ok(report.pages.some(page=>page.sourceIds.includes(slug)));
  }
  for(const r of ledger.sources.filter(r=>r.evidence)){
    assert.ok(readFileSync(r.evidence.path,'utf8').includes(r.evidence.sourceUrl),'Exact existing evidence '+r.slug);
    assert.equal(r.url,r.evidence.sourceUrl.split('#')[0]);
  }
  const missing={...ledger,sources:ledger.sources.filter(r=>r.slug!=='priddy')};
  assert.throws(()=>buildFootballAuthorityPageCoverage({registry,ledger:missing,routeInventory,matchups}),/Missing refresh source/);
  assert.throws(()=>buildFootballAuthorityPageCoverage({registry,ledger,routeInventory:{...routeInventory,uil:routeInventory.uil.slice(1)},matchups}),/UIL route universe/);
  const mismatch={...routeInventory,districts:routeInventory.districts.map((d,i)=>i?d:{...d,sourceUrl:'https://example.edu/incorrect'})};
  assert.throws(()=>buildFootballAuthorityPageCoverage({registry,ledger,routeInventory:mismatch,matchups}),/Missing exact alignment source/);
});
test('source queue preserves old unresolved work and deduplicates overflow comments without dropping rows',()=>{
  const old='Existing unresolved evidence\n- old action\n';
  const first=mergeFootballSourceActionQueue(old,'','- old action\n- exact new action\n- exact new action\n');
  assert.ok(first.body.includes(old.trim()));assert.equal(first.body.split('- exact new action').length,2);assert.equal(first.comment,'');
  const large='x'.repeat(49950)+'\n- old action\n';
  const overflow=mergeFootballSourceActionQueue(large,'','- exact additional action\n');
  assert.ok(overflow.body.includes(large.trim()));assert.ok(overflow.comment.includes('- exact additional action'));
  const next=mergeFootballSourceActionQueue(overflow.body,overflow.comment,'- exact additional action\n');
  assert.equal(next.body,overflow.body);assert.equal(next.comment,'');
});
