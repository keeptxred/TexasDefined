import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateInventory, plan, formatIssue, TITLE, MARKER, EXPECTED } from './build-article-maintenance-td35-38.mjs';
import { sourceReviewEligible } from '../editorial/sitewide-rewrite-target.mjs';

const inv=JSON.parse(readFileSync('ops/editorial/article-maintenance-td35-38.json','utf8'));
const read=p=>readFileSync(p,'utf8');
const copy=()=>JSON.parse(JSON.stringify(inv));
const initial=()=>{const x=copy();for(const r of x.rows)r.lastIndependentExactClaimReview=null;return x;};
const find=(i,path)=>i.rows.find(r=>r.path===path);
const date='2026-12-28';
test('exact actual inventory, no date or paid writer claims',()=>{
  validateInventory(inv,read);
  assert.equal(inv.rows.length,100);
  assert.equal(EXPECTED.length,100);
  const r=plan(initial(),date);
  assert.equal(r.rows.length,98);
  assert.deepEqual(r.retained.map(x=>x.path).sort(),['/article/history-of-the-texas-flag','/article/texas-flag-etiquette-display-guide']);
  assert.equal(r.rows.every(x=>x.due&&x.checked===null),true);
  assert.equal(r.sourceRequests+r.paidRequests+r.dbRequests,0);
  const body=formatIssue(r,'https://github.com/keeptxred/TexasDefined/actions/runs/1');
  assert.equal(body.startsWith(MARKER),true);
  for(const row of r.rows)assert.equal(body.includes(row.path),true);
  assert.equal(sourceReviewEligible({state:'open',title:TITLE,body}),false);
  for(const row of inv.rows.filter(r=>!r.references.some(x=>x.kind!=='context-or-secondary-not-automatic-authority')))assert.equal(row.action,'source-depth-or-editorial-claim-audit');
});
test('six successive weekly selections cover every assignment and monthly twice',()=>{
  const counts=new Map();
  for(let i=0;i<6;i++){
    const asOf=new Date(Date.parse(date)+i*7*86400000).toISOString().slice(0,10);
    const r=plan(initial(),asOf);
    assert.ok(r.selected.length<=25);
    for(const path of r.selected)counts.set(path,(counts.get(path)??0)+1);
  }
  assert.equal(counts.size,98);
  for(const row of inv.rows.filter(x=>!x.existingOwner))assert.equal(counts.get(row.path),row.reviewCadenceDays===30?2:1);
});
test('reject malformed, missing, duplicate, unpinned, changed existing-owner and fake receipt',()=>{
  let x=copy();x.rows.pop();assert.throws(()=>validateInventory(x,read),/coverage mismatch/);
  x=copy();x.rows[0]=x.rows[1];assert.throws(()=>validateInventory(x,read),/coverage mismatch/);
  x=copy();x.rows[0].sourceFiles[0].explicitSourceUrls.push('https://example.com/not-pinned');assert.throws(()=>validateInventory(x,read),/Missing pinned source/);
  x=copy();x.rows[0].references.pop();assert.throws(()=>validateInventory(x,read),/coverage mismatch/);
  x=copy();find(x,'/article/history-of-the-texas-flag').reviewCadenceDays=30;assert.throws(()=>validateInventory(x,read),/Existing owner altered/);
  x=copy();find(x,'/article/texas-flag-etiquette-display-guide').reviewCadenceDays=30;assert.throws(()=>validateInventory(x,read),/Existing owner altered/);
  x=copy();const missing=find(x,'/article/will-hogg-texas-legacy');if(!missing.references.some(x=>x.kind!=='context-or-secondary-not-automatic-authority')){missing.lastIndependentExactClaimReview={checkedAt:date,receiptPath:'ops/editorial/article-maintenance-evidence/texas-hill-country-what-makes-it.json'};assert.throws(()=>validateInventory(x,read),/Source-depth gap/);}
  x=copy();find(x,'/article/battleship-texas-bb-35-history-restoration').lastIndependentExactClaimReview={checkedAt:date,receiptPath:'wrong.json'};assert.throws(()=>validateInventory(x,read),/Missing exact factual receipt/);
  x=copy();find(x,'/article/battleship-texas-bb-35-history-restoration').lastIndependentExactClaimReview={checkedAt:'2026-12-29'};assert.throws(()=>plan(x,date),/Future factual/);
});
test('synthetic full primary receipt defers; partial receipt does not',()=>{
  const x=initial(),r=find(x,'/article/battleship-texas-bb-35-history-restoration');
  const receiptPath='ops/editorial/article-maintenance-evidence/battleship-texas-bb-35-history-restoration.json';
  r.lastIndependentExactClaimReview={checkedAt:date,receiptPath};
  const receipt={path:r.path,checkedAt:date,kind:'primary-claim-comparison',claims:r.references.filter(x=>x.kind!=='context-or-secondary-not-automatic-authority').map(x=>({claim:'synthetic fixture only',sourceUrl:x.url,disposition:'verified-current'}))};
  validateInventory(x,p=>p===receiptPath?JSON.stringify(receipt):read(p));
  assert.equal(plan(x,date).rows.find(x=>x.path===r.path).due,false);
  receipt.claims.pop();
  assert.throws(()=>validateInventory(x,p=>p===receiptPath?JSON.stringify(receipt):read(p)),/complete primary-source receipt coverage/);
});

test('five existing AdSense reader-depth assignments retain exact source review ownership',()=>{
  const expected=[{"path":"/article/beginners-guide-ordering-texas-barbecue","fixture":"src/data/fixtures/ordering-texas-barbecue.ts","reviewCadenceDays":90,"references":["https://franklinbbq.com/menu","https://www.kreuzmarket.com/menu"]},{"path":"/article/rodeo-101-guide-events-rules-traditions","fixture":"src/data/fixtures/rodeo-101.ts","reviewCadenceDays":90,"references":["https://www.rodeohouston.com/rodeohouston/rodeo-101/","https://texasprorodeocircuit.com/"]},{"path":"/article/texas-towns-german-czech-mexican-roots","fixture":"src/data/fixtures/texas-town-cultural-roots.ts","reviewCadenceDays":90,"references":["https://thc.texas.gov/blog/finding-fayette-county","https://www.tsl.texas.gov/lobbyexhibits/struggles-tejano"]},{"path":"/article/prepare-texas-house-freeze","fixture":"src/data/fixtures/prepare-texas-house-freeze.ts","reviewCadenceDays":30,"references":["https://www.tdi.texas.gov/tips/winter-safety.html","https://www.cpsc.gov/safety-education/safety-guides/carbon-monoxide/carbon-monoxide-fact-sheet","https://www.weather.gov/safety/cold-during","https://tdem.texas.gov/prepare","https://www.weather.gov/safety/cold","https://www.cdc.gov/carbon-monoxide/about/"]},{"path":"/article/texas-farm-to-market-roads-explained","fixture":"src/data/fixtures/texas-farm-to-market-roads-explained.ts","reviewCadenceDays":90,"references":["https://www.txdot.gov/projects/planning/highway-designations.html","https://www.txdot.gov/about/newsroom/stories/2025/fm-vs-rm-and-other-uniquely-texan-highways.html","https://drivetexas.org/","https://www.txdot.gov/about/newsroom/stories/be-your-own-traffic-reporter.html","https://ftp.txdot.gov/pub/txdot-info/tpp/2050/meeting-materials/round-02/rural-transportation.pdf","https://www.txdot.gov/projects/planning/highway-designations/glossary.html","https://www.txdot.gov/data-maps/roadway-inventory.html"]}];
  for(const entry of expected){
    const r=find(inv,entry.path);
    assert.ok(r);
    assert.equal(r.existingOwner,null);
    assert.equal(r.reviewCadenceDays,entry.reviewCadenceDays);
    assert.equal(r.action,'verify-exact-claims-and-source-depth');
    assert.ok(r.sourceFiles.some(f=>f.path===entry.fixture));
    for(const url of entry.references)assert.ok(r.references.some(ref=>ref.url===url));
  }
});

test('two additional AdSense historical visitor guides retain exact source review ownership',()=>{
  const expected=[{"path":"/article/texas-courthouses-town-square","fixture":"src/data/fixtures/texas-courthouses-town-square.ts","reviewCadenceDays":90,"references":["https://thc.texas.gov/preserve/preservation-programs/courthouse-preservation","https://thc.texas.gov/preserve/grants-tax-credits-and-funding/courthouse-grant-program","https://thc.texas.gov/preserve/grants-tax-credits-and-funding/courthouse-grant-program/current-courthouse-grant-projects","https://thc.texas.gov/review/state-project-review/courthouse-review-and-compliance","https://thc.texas.gov/preserve/preservation-programs/courthouse-preservation/restored-historic-courthouses","https://thc.texas.gov/preserve/preservation-programs/courthouse-preservation/restored-historic-courthouses/fayette-county","https://thc.texas.gov/preserve/preservation-programs/courthouse-preservation/restored-historic-courthouses/wharton-county"]},{"path":"/article/texas-national-cemeteries-guide","fixture":"src/data/fixtures/texas-national-cemeteries-guide.ts","reviewCadenceDays":30,"references":["https://www.cem.va.gov/find-cemetery/state.asp?STATE=TX","https://cem.va.gov/nationwide-gravesite-locator/","https://www.cem.va.gov/cems/nchp/dallasftworth.asp","https://www.cem.va.gov/CEM/cems/nchp/houston.asp","https://www.cem.va.gov/cems/nchp/FtSamHouston.asp"]}];
  for(const entry of expected){
    const r=find(inv,entry.path);
    assert.ok(r);
    assert.equal(r.existingOwner,null);
    assert.equal(r.reviewCadenceDays,entry.reviewCadenceDays);
    assert.equal(r.action,'verify-exact-claims-and-source-depth');
    assert.ok(r.sourceFiles.some(f=>f.path===entry.fixture));
    assert.deepEqual(r.references.map(ref=>ref.url),entry.references);
  }
});

test('additional frontier and Washington visitor guides retain exact source review ownership',()=>{
  const expected=[{"path":"/article/texas-frontier-forts-road-trip","fixture":"src/data/fixtures/texas-frontier-forts-road-trip.ts","reviewCadenceDays":30,"references":["https://thc.texas.gov/historic-sites","https://thc.texas.gov/state-historic-sites/fort-martin-scott/plan-your-visit-fort-martin-scott","https://thc.texas.gov/historic-sites/fort-martin-scott","https://thc.texas.gov/state-historic-sites/fort-lancaster/plan-your-visit-fort-lancaster"]},{"path":"/article/washington-on-the-brazos-weekend-guide","fixture":"src/data/fixtures/washington-on-the-brazos-weekend-guide.ts","reviewCadenceDays":30,"references":["https://thc.texas.gov/historic-sites/washington-brazos","https://thc.texas.gov/washington-brazos-complex/explore-washington-brazos-complex","https://thc.texas.gov/historic-sites/star-republic-museum"]}];
  for(const entry of expected){
    const r=find(inv,entry.path);
    assert.ok(r);
    assert.equal(r.existingOwner,null);
    assert.equal(r.reviewCadenceDays,entry.reviewCadenceDays);
    assert.equal(r.action,'verify-exact-claims-and-source-depth');
    assert.ok(r.sourceFiles.some(f=>f.path===entry.fixture));
    assert.deepEqual(r.references.map(ref=>ref.url),entry.references);
  }
});

test('Fredericksburg and Goliad retain exact visitor source review ownership',()=>{
  const expected=[{"path":"/article/fredericksburg-history-weekend-guide","fixture":"src/data/fixtures/fredericksburg-history-weekend-guide.ts","reviewCadenceDays":30,"references":["https://www.pacificwarmuseum.org/visit","https://www.pacificwarmuseum.org/visit/ticket-prices","https://www.pacificwarmuseum.org/accessibility","https://thc.texas.gov/historic-sites/fort-martin-scott","https://thc.texas.gov/state-historic-sites/fort-martin-scott/plan-your-visit-fort-martin-scott"]},{"path":"/article/goliad-history-weekend-guide","fixture":"src/data/fixtures/goliad-history-weekend-guide.ts","reviewCadenceDays":30,"references":["https://thc.texas.gov/historic-sites/presidio-la-bahia","https://thc.texas.gov/state-historic-sites/fannin-battleground/plan-your-visit-fannin-battleground","https://thc.texas.gov/state-historic-sites/presidio-la-bahia/plan-your-visit-presidio-la-bahia","https://tpwd.texas.gov/state-parks/goliad"]}];
  for(const entry of expected){
    const r=find(inv,entry.path);
    assert.ok(r);
    assert.equal(r.existingOwner,null);
    assert.equal(r.reviewCadenceDays,entry.reviewCadenceDays);
    assert.equal(r.action,'verify-exact-claims-and-source-depth');
    assert.ok(r.sourceFiles.some(f=>f.path===entry.fixture));
    assert.deepEqual(r.references.map(ref=>ref.url),entry.references);
  }
});
