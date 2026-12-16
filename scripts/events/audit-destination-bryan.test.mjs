import test from 'node:test';
import assert from 'node:assert/strict';
import { audit, summarize, paths } from './audit-destination-bryan.mjs';

const html = '<main><h1>Events</h1><a href="/media/press-releases/new-release/?utm_source=test">New release</a><a href="https://example.org/events/secret">External</a><a href="/events/annual/festival/">Festival</a><script type="application/ld+json">{"@type":"Event","name":"Festival","url":"/events/annual/festival/","startDate":"2027-04-03"}</script></main>';
const response = (body,status=200,headers={'content-type':'text/html'}) => new Response(body,{status,headers});
const run = (body,previous,robots='User-agent: *\nAllow: /') => audit({previous,pause:async()=>{},fetchImpl:async url=>url.endsWith('/robots.txt')?response(robots):response(body)});
test('retain first-party pointers and event evidence only, never publish',()=>{
  const s=summarize(html,'https://www.destinationbryan.com/events/');
  assert.equal(s.links.length,2);
  assert.ok(s.links.every(l=>!l.sourceUrl.includes('?')&&!l.sourceUrl.includes('example.org')));
  assert.ok(s.leads.some(l=>l.dateShownByDiscoverySource==='2027-04-03'&&!l.publishable&&!l.organizerVerified));
  assert.equal(s.fingerprint.length,64);
  assert.notEqual(s.fingerprint,summarize(html.replace('2027-04-03','2027-04-04'),'https://www.destinationbryan.com/events/').fingerprint);
});
test('baseline, identical content, then date and link changes',async()=>{
  const initial=await run(html);
  assert.equal(initial.unavailable,0);
  assert.equal(initial.changes.length,paths.length);
  const same=await run(html,initial);
  assert.equal(same.changes.length,0);
  const updated=await run(html.replace('2027-04-03','2027-04-04').replace('new-release','another-release'),same);
  assert.equal(updated.changes.length,paths.length);
  assert.ok(updated.changes[0].links.some(l=>l.sourceUrl.includes('another-release')));
  assert.ok(updated.changes[0].noLongerListed.some(l=>l.includes('new-release')));
});
test('robots exclusions retain prior successful evidence; no deletion inference',async()=>{
  const initial=await run(html);
  const calls=[];
  const blocked=await audit({previous:initial,pause:async()=>{},fetchImpl:async url=>{
    calls.push(url);return response('User-agent: *\nDisallow: /');
  }});
  assert.equal(calls.length,1);
  assert.equal(blocked.unavailable,paths.length);
  assert.equal(blocked.changes.length,0);
  assert.equal(blocked.pages[0].fingerprint,initial.pages[0].fingerprint);
});
test('unapproved redirects are not followed',async()=>{
  const calls=[];
  const report=await audit({pause:async()=>{},fetchImpl:async url=>{
    calls.push(url);
    return url.endsWith('/robots.txt')?response('User-agent: *\nAllow: /'):response('',302,{location:'https://example.org/'});
  }});
  assert.equal(report.unavailable,paths.length);
  assert.ok(calls.every(u=>u.startsWith('https://www.destinationbryan.com/')));
});
test('failed HTTP and robots checks do not erase last good snapshots',async()=>{
  const initial=await run(html);
  const failed=await audit({previous:initial,pause:async()=>{},fetchImpl:async()=>response('',503)});
  assert.equal(failed.unavailable,paths.length);
  assert.equal(failed.changes.length,0);
  assert.equal(failed.pages[0].fingerprint,initial.pages[0].fingerprint);
});
