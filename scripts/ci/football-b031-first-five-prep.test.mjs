import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BATCH031_FIRST_FIVE} from '../../src/data/high-school-football/batch031-first-five-editorial.ts';
const entries = Object.entries(BATCH031_FIRST_FIVE);
test('031 first five exact identity, genuine original paragraphs, regional source and public travel answers', () => {
 assert.deepEqual(entries.map(([slug])=>slug),["lewisville-flower-mound","lewisville-hebron","lewisville-marcus","lewisville-the-colony","lexington"]);
 const all = entries.flatMap(([,s])=>s.body);
 assert.equal(all.length,20); assert.equal(new Set(all).size,20);
 for (const [slug,s] of entries) {
  assert.ok(s.address && s.county && s.milestones.length>=2 && s.faq.length>=3);
  for (const k of ['campus','visit','staff','history','uil']) assert.equal(new URL(s[k]).protocol,'https:');
  assert.match(readFileSync(new URL('../../docs/football-authority/batch031/'+slug+'.md',import.meta.url),'utf8'),/Preparation only/);
 }
 assert.match(BATCH031_FIRST_FIVE.lexington.body.join(' '),/255 First Street/);
 assert.match(BATCH031_FIRST_FIVE['lewisville-hebron'].milestones[0],/4A Division II/);
 assert.match(BATCH031_FIRST_FIVE['lewisville-marcus'].milestones[1],/5A Division II/);
});
