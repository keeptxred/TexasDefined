import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildQueue, readStaticIcons, parseCursor, title, MAX_ENDPOINTS, MAX_PER_BATCH } from './build-texas-icons-maintenance.mjs';
import { sourceReviewEligible } from '../editorial/sitewide-rewrite-target.mjs';

const asOf='2026-12-28';
const fixture=(slug,url,checked='2026-08-25')=>({path:'/texas-icons/'+slug,sources:[{url,checked,role:'narrative'}]});

test('all 220 canonical readers reconcile exact current static roster, corrected aliases, and 36 final Talent overlays',async()=>{
  const {records,excluded}=await readStaticIcons();
  assert.equal(records.length,220);
  assert.equal(excluded.length,24);
  assert.equal(records.filter(r=>r.kind==='research').length,183);
  assert.equal(records.filter(r=>r.kind==='talent').length,36);
  assert.equal(records.filter(r=>r.kind==='corrected').length,1);
  assert.equal(records.find(r=>r.path==='/texas-icons/beyonce-knowles').profileSlug,'beyonce');
  assert.equal(records.find(r=>r.path==='/texas-icons/selena-quintanilla').profileSlug,'selena');
  assert.equal(records.find(r=>r.path==='/texas-icons/matt-stone').profileSlug,'matt-stone');
  assert.equal(excluded.find(r=>r.slug==='the-cotton-bowl').path,'/sports-venue/cotton-bowl-stadium');
  assert.equal(records.filter(r=>r.sources.some(s=>s.role==='authority-context')).length,25);
  const q=buildQueue(records,new Date().toISOString().slice(0,10));
  assert.ok(q.endpoints.length>=700&&q.endpoints.length<=MAX_ENDPOINTS);
  assert.equal(new Set(q.endpoints.map(g=>g.url)).size,q.endpoints.length);
  assert.ok(q.missedRunSlack>=2);
  assert.ok(q.batch.length<=MAX_PER_BATCH);
  assert.equal(q.sourceRequests,0);
  assert.ok(q.scope.every(r=>r.sources.some(s=>s.role==='narrative')));
  assert.ok(records.filter(r=>r.kind==='talent').every(r=>r.baseReviewedAt&&r.finalReviewedAt&&r.finalUrls.length&&r.sources.some(s=>s.role==='talent-readiness')));
});

test('persistent exact cursor resumes the next bounded due endpoints after a missed run, wraps, and groups shared URLs once',()=>{
  const urls=['a','b','c','d'].map(n=>'https://example.org/'+n);
  const rows=urls.map((url,i)=>fixture('icon-'+i,url));
  rows.push(fixture('another',urls[0]));
  const first=buildQueue(rows,asOf,null,5,2);
  assert.deepEqual(first.batch.map(g=>g.url),urls.slice(0,2));
  assert.equal(first.endpoints.length,4);
  assert.equal(first.endpoints[0].pages.length,2);
  assert.equal(parseCursor(first.body),urls[1]);
  const next=buildQueue(rows,asOf,parseCursor(first.body),5,2);
  assert.deepEqual(next.batch.map(g=>g.url),urls.slice(2));
  const wrap=buildQueue(rows,asOf,parseCursor(next.body),5,2);
  assert.deepEqual(wrap.batch.map(g=>g.url),urls.slice(0,2));
  // A missed schedule did not update the durable issue cursor.
  assert.deepEqual(buildQueue(rows,asOf,parseCursor(first.body),5,2).batch,next.batch);
  assert.equal(next.body.split(urls[2]).length,2);
});

test('source dates stay independent: old narrative remains due despite fresh authority; unknown evidence stays due',()=>{
  const row=fixture('proof','https://example.org/old','2026-08-25');
  row.sources.push({url:'https://example.org/new',checked:'2026-12-27',role:'authority-context'});
  row.sources.push({url:'https://example.org/unknown',checked:null,role:'talent-readiness'});
  const q=buildQueue([row],asOf,null,1,10);
  assert.equal(q.scope[0].sources[0].checked,'2026-08-25');
  assert.equal(q.scope[0].sources[1].checked,'2026-12-27');
  assert.equal(q.scope[0].sources[2].checked,null);
  assert.equal(q.scope[0].due,true);
  assert.ok(q.endpoints.find(g=>g.url.endsWith('/old')).due);
  assert.equal(q.endpoints.find(g=>g.url.endsWith('/new')).due,false);
  assert.ok(q.endpoints.find(g=>g.url.endsWith('/unknown')).due);
});
test('duplicate/missing scope, malformed dates/protocol/cursor and insufficient cadence fail closed',()=>{
  const row=fixture('proof','https://example.org/a');
  assert.throws(()=>buildQueue([row,row],asOf,null,2),/duplicate/);
  assert.throws(()=>buildQueue([row],asOf,null,2),/coverage/);
  assert.throws(()=>buildQueue([fixture('bad','http://example.org')],asOf,null,1),/Unsafe/);
  assert.throws(()=>buildQueue([fixture('bad','https://example.org','2026-02-30')],asOf,null,1),/Invalid source record date/);
  assert.throws(()=>buildQueue([fixture('bad','https://example.org','2026-12-29')],asOf,null,1),/Future/);
  assert.throws(()=>buildQueue([row],asOf,'javascript:alert(1)',1),/Unsafe/);
  assert.throws(()=>parseCursor('missing'),/cursor/);
  assert.throws(()=>parseCursor('<!-- td-icons-maintenance-cursor: none -->\n<!-- td-icons-maintenance-cursor: none -->'),/cursor/);
  const many=Array.from({length:11},(_,i)=>fixture('path-'+i,'https://example.org/'+i));
  assert.throws(()=>buildQueue(many,asOf,null,11,1),/capacity/);
});
test('exact queue title is excluded from existing paid writer; ordinary source reviews still select',()=>{
  const body='https://texasdefined.com/texas-icons/barbara-jordan — https://history.house.gov/People/Detail/16031 — independently verify';
  const issue={state:'open',title,body};
  assert.equal(sourceReviewEligible(issue),false);
  assert.equal(sourceReviewEligible({...issue,title:'Texas Icons source review needed'}),true);
});
