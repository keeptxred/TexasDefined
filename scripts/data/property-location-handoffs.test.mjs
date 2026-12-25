import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sourceReviewEligible } from '../editorial/sitewide-rewrite-target.mjs';
import { SOURCE_ROWS, QUEUE_TITLE, inspect, probe, queueLines, mergeQueue } from './property-location-handoffs.mjs';
const baseline=SOURCE_ROWS.map(row=>inspect(row,{status:200,type:'text/html',html:'<main>'+row.markers.join(' ')+'</main>'}));
const run='https://github.com/keeptxred/TexasDefined/actions/runs/123';
test('six exact handoffs: clean signals and shell distinction',()=>{
  assert.equal(new Set(SOURCE_ROWS.map(s=>s.url)).size,6);
  assert.deepEqual(baseline.map(o=>o.state),['unchanged','unchanged','unchanged','unchanged','shell-only','unchanged']);
  assert.deepEqual(queueLines(baseline),[]);
  assert.equal(mergeQueue(null,[],run),null);
  assert.equal(sourceReviewEligible({state:'open',title:QUEUE_TITLE,body:'/property https://tea.texas.gov/'}),false);
  assert.doesNotMatch(QUEUE_TITLE,/source|freshness|visitor.fact|editorial|authority|review|fact drift|update needed/i);
});
test('changed semantic marker, redirect and HTML impostor fail closed',()=>{
  const row=SOURCE_ROWS[0];
  for(const [doc,expected] of [
    [{status:200,type:'text/html',html:'<main>school attendance zones</main>'},'verify'],
    [{status:301,type:'text/html'},'unreachable'],
    [{status:200,type:'application/json',html:'{}'},'unreachable'],
    [{status:200,type:'text/html',html:'<script>'+row.markers.join(' ')+'</script>'},'verify'],
    [{status:200,type:'text/html',html:'Access denied'},'unreachable'],
  ])assert.equal(inspect(row,doc).state,expected);
});
test('no redirects followed, bounded failures are categorized',async()=>{
  let seen;
  const result=await probe(SOURCE_ROWS[0],async(url,options)=>{seen=options.redirect;return new Response(null,{status:302,headers:{Location:'https://example.com/'}})});
  assert.equal(seen,'manual');assert.equal(result.state,'unreachable');
  assert.equal((await probe(SOURCE_ROWS[0],async()=>{throw Error('private') })).detail,'transport-error');
  assert.equal((await probe(SOURCE_ROWS[0],async()=>new Response('x',{headers:{'content-length':'2000001','content-type':'text/html'}}))).detail,'document-size-or-body');
});
test('durable dedup, precise identities, no restamp or auto-close',()=>{
  const fail=[...baseline];fail[0]=inspect(SOURCE_ROWS[0],{status:404,type:'text/html'});
  const lines=queueLines(fail);assert.equal(lines.length,1);assert.match(lines[0],/\/property \| tea-boundaries \| https:\/\/tea\.texas\.gov\//);
  const body=mergeQueue(null,lines,run);assert.ok(body.includes(lines[0]));assert.equal(mergeQueue(body,lines,run),null);assert.equal(mergeQueue(body,[],run),null);
  const more=[...fail];more[1]=inspect(SOURCE_ROWS[1],{status:503,type:'text/html'});
  const next=mergeQueue(body,queueLines(more),run);assert.ok(next.includes(lines[0]));assert.ok(next.includes('HTTP 503'));
  assert.throws(()=>queueLines([...fail.slice(0,-1),fail[0]]));
  assert.throws(()=>mergeQueue(null,lines,'https://evil.example/123'));
});
