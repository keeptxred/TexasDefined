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
  assert.equal(inv.rows.length,97);
  assert.equal(EXPECTED.length,97);
  const r=plan(initial(),date);
  assert.equal(r.rows.length,95);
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
  assert.equal(counts.size,95);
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
