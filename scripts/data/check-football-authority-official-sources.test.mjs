import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeVisibleText, isDue, validateLedger, selectSourceCohort, probeSource, canonicalTappsAlignment } from './check-football-authority-official-sources.mjs';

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
    Array.from({length:36},(_,i)=>({slug:'school-'+i})) };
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
  const visited=new Set();
  for(let i=0;i<Math.ceil(data.sources.length/data.safety.perRunSourceCap);i++){ 
    const sample=selectSourceCohort(clone);
    assert.equal(sample.length,25,'No whole-site scan');
    for(const row of sample)visited.add(row.slug);
    clone.nextSourceIndex=(clone.nextSourceIndex+sample.length)%clone.sources.length;
  }
  assert.equal(visited.size,data.sources.length,'Bounded rotating runs cover every source even as inventory grows');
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
    assert.equal(row.contentFingerprint,null,'New school source must begin with no fabricated fingerprint');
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
    row=>{row.slug=registry.schoolRecords.find(s=>!data.sources.some(r=>r.slug===s.slug)).slug;}
  ]) {
    const clone=structuredClone(data);
    alter(clone.sources.find(row=>row.slug===marker));
    assert.throws(()=>validateLedger(clone,registry,'2026-12-22'),/Exact unique TAPPS/);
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
  const body=script.replace("import { readFileSync } from 'node:fs';\n","").replace("const r = JSON.parse(readFileSync('artifacts/football-source-watch/report.json','utf8'));","const r=report;");
  const evaluate=new Function('report','console',body);
  evaluate(report,{log:value=>output.push(value)});
  assert.equal(output.filter(line=>line.startsWith('- TAPPS 2026/27 Football activity 14')).length,1);
  assert.ok(!output.some(line=>line.includes('/texas-high-school-football-teams/tapps-2026-27')));
});

test('bounded official-source rotation fits rolling 90-day windows with 10 missed accepted cycles',()=>{
  const source=readFileSync('.github/workflows/check-football-authority-official-sources.yml','utf8');
  const cron=[...source.matchAll(/cron: '([0-9]+) ([0-9]+) \* \* ([0-6])'/g)].map(x=>Number(x[3])).sort((a,b)=>a-b);
  assert.deepEqual(cron,[1,2,4,6]);
  const extraSchedules="(github.event.schedule == '53 12 * * 4' || github.event.schedule == '43 11 * * 1')";
  assert.ok(source.includes("if: github.event_name == 'schedule' && "+extraSchedules),'both extra public probes require retained logs');
  assert.ok(source.includes("if: always() && github.event_name == 'schedule' && "+extraSchedules),'both extra probes preserve log-only evidence');
  assert.ok(source.includes("!(github.event_name == 'schedule' && "+extraSchedules+")"),'no additional artifact storage on extra probe days');
  assert.ok(source.includes("GITHUB_RETENTION_DAYS >= 30"),'minimum retained public log horizon');assert.match(source,/github\.event_name != 'schedule' \|\| github\.event\.repository\.private == false/);
  assert.match(source,/group: football-official-source-review-\$\{\{ github\.ref \}\}/);assert.match(source,/cancel-in-progress: false/);
  const opportunities=Array.from({length:7},(_,start)=>Array.from({length:90},(_,i)=>(start+i)%7).filter(d=>cron.includes(d)).length);
  const min=Math.min(...opportunities);assert.equal(min,51);
  const ledger=JSON.parse(readFileSync('docs/football-authority/official-source-watch.json','utf8'));
  assert.equal(ledger.safety.perRunSourceCap,25);assert.ok(ledger.sources.length<=((min-10)*25),'Expand bounded cadence before accepting more than 1025 watched endpoints');
  const total=ledger.sources.length,required=Math.ceil(total/25);
  assert.ok(required<=min-10);
  // Only published cursor advances count. Missed/failed runs do not advance it.
  for(let start=0;start<total;start++){
    const copy={...ledger,nextSourceIndex:start},seen=new Set();
    for(let k=0;k<required;k++){const selected=selectSourceCohort(copy);assert.equal(selected.length,25);for(const r of selected)seen.add(r.slug);copy.nextSourceIndex=(copy.nextSourceIndex+selected.length)%total;}
    assert.equal(seen.size,total,'Any starting cursor covers exact current ledger');
  }
});
