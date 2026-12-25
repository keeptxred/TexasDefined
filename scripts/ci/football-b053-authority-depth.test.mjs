import {batch053PreAssignmentView} from './football-b053-intake.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const prep = 'docs/football-authority/preparation/BATCH053-SOURCE-RESERVATION.json';
const sourcePrefix = 'src/data/high-school-football/batch053-authority-';
const groups = ['first-five', 'second-five', 'final-two'];
const fixedSlugs = ['wolfe-city','wolfforth-frenship','woodsboro','woodson','woodville','wortham','wylie','wylie-east','yoakum','yorktown','zapata','zephyr'];
const expectedCampuses = ['484635005280','481983001945','484638005282','484641005285','484644005286','484647005290','484653005295','484653011511','484662005299','484665005303','484671005351','484677005356'];
const expectedCounties = ['hunt','lubbock','refugio','throckmorton','tyler','freestone','collin','collin','dewitt','dewitt','zapata','brown'];
const root = new URL('../../', import.meta.url);
const pinned = process.env.TD_B053_COMMIT;
async function read(path) {
  if (pinned) {
    assert.match(pinned, /^[a-f0-9]{40}$/);
    const {execFileSync}=await import('node:child_process');
    return execFileSync('curl',['--fail','--silent','--show-error','--max-time','15','https://raw.githubusercontent.com/keeptxred/TexasDefined/'+pinned+'/'+path],{encoding:'utf8',maxBuffer:8*1024*1024});
  }
  return fs.readFile(new URL(path,root), 'utf8');
}
const manifest = JSON.parse(await read(prep));
const registry = batch053PreAssignmentView(JSON.parse(await read('docs/football-authority/REGISTRY.json')));
const {roster} = manifest;
const profiles = [];
const visitedWatch = new Set(), allQuestions = new Set(), allAnswers = new Set(), allParagraphs = new Set();
test('B053 inherits only the exact twelve unassigned registry tail rows', () => {
  assert.equal(manifest.reservationComment, 7837136166);
  assert.equal(manifest.sourceBase, 'a80b40374c0dba359a856184ebbf0cef4e2f8efe');
  assert.deepEqual(roster.map(x=>x.slug), fixedSlugs);
  assert.deepEqual(registry.schoolRecords.slice(-12), roster);
  assert.equal(registry.schoolRecords.at(-13)?.slug, 'winters');
  for (const x of roster) {
    assert.equal(x.status,'NOT_REVIEWED');
    assert.equal(x.batch,null);
    assert.equal(x.association,'UIL');
    assert.deepEqual(registry.schoolRecords.filter(r=>r.id===x.id || r.slug===x.slug),[x]);
    assert.ok(!registry.batch.slugs.includes(x.slug));
    assert.ok(!registry.completedBatches.some(b=>b.slugs.includes(x.slug)));
  }
});
for (let i=0;i<manifest.groups.length;i++) {
  const group=manifest.groups[i];
  const start=i*5, end=Math.min(12,start+5);
  const src=await read(sourcePrefix+groups[i]+'.ts');
  const module=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
  const data=module['BATCH053_AUTHORITY_'+groups[i].toUpperCase().replaceAll('-','_')];
  profiles.push(...Object.values(data));
  test('exact '+groups[i]+' identity, evidence and alignment',()=>{
    assert.equal(group.group,groups[i]);
    assert.deepEqual(Object.keys(data),fixedSlugs.slice(start,end));
    assert.deepEqual(group.evidence.map(e=>e.slug),fixedSlugs.slice(start,end));
    assert.deepEqual(group.evidence.map(e=>e.campusId),expectedCampuses.slice(start,end));
    assert.deepEqual(group.evidence.map(e=>e.county),expectedCounties.slice(start,end));
    for(const item of group.evidence){
      const profile=data[item.slug], row=roster.find(r=>r.slug===item.slug);
      assert.match(item.campusId,/^48\d{10}$/);
      assert.equal(item.verifiedDate, '2026-12-18');
      assert.equal(item.scheduleVerifiedDate,item.slug==='wylie'?'2026-12-24':undefined);
      assert.equal(profile.schedule.verifiedAt,item.scheduleVerifiedDate??item.verifiedDate);
      assert.equal(profile.watch,item.watch);
      assert.equal(profile.schedule.sourceUrl,item.watch);
      assert.equal(profile.slug,item.slug);
      assert.ok(profile.sources.includes(item.identitySource) && profile.sources.includes(item.alignmentSource) && profile.sources.includes(item.currentAlignmentSource));
      assert.ok(profile.sources.includes(item.countySource) && decodeURIComponent(item.countySource).includes(item.campusId));
      assert.ok(item.varsityEvidence.length>=2 && item.varsityEvidence.every(url=>profile.sources.includes(url)));
      for(const k of ['association','classification','division','district','format']) assert.equal(profile[k],row[k],item.slug);
    }
  });
}
test('content has unique practical depth, explicit sources and no universal venue guess',()=>{
  const readied=manifest.groups.flatMap(g=>g.evidence);
  assert.ok([5,10,12].includes(profiles.length));
  assert.equal(profiles.length,readied.length);
  assert.equal(new Set(readied.map(e=>e.campusId)).size,profiles.length);
  assert.equal(new Set(readied.map(e=>e.address)).size,profiles.length);
  for(const p of profiles){
    assert.equal(p.overview.length,5);
    assert.ok(p.overview.join(' ').split(/\s+/).length>=225,p.slug);
    assert.equal(p.faq.length,6);
    assert.equal(p.milestones.length,3);
    assert.equal(new Set(p.milestones.map(x=>x.date)).size,3);
    assert.ok(p.milestones.every(x=>p.sources.includes(x.sourceUrl)));
    assert.ok(p.sources.every(url=>url.startsWith('https://')));
    assert.ok(p.seo.title.length<=65 && p.seo.description.length<=160);
    assert.ok(!('venue' in p) && !('scores' in p) && !('image' in p));
    for(const [bag,items] of [[visitedWatch,[p.watch]],[allQuestions,p.faq.map(x=>x.question)],[allAnswers,p.faq.map(x=>x.answer)],[allParagraphs,p.overview]]) {
      for(const x of items){assert.ok(!bag.has(x),x);bag.add(x);}
    }
  }
});

test('source-only handoff contains all exact 12 and keeps same-name schools apart',()=>{
  assert.deepEqual(manifest.groups.map(g=>g.evidence.length),[5,5,2]);
  assert.deepEqual(profiles.map(p=>p.slug),fixedSlugs);
  assert.equal(manifest.status,'WORKING_EVIDENCE_ONLY');
  const bySlug=s=>profiles.find(p=>p.slug===s);
  assert.equal(bySlug('woodson').format,'6-Man');
  assert.equal(bySlug('zephyr').format,'6-Man');
  assert.equal(bySlug('zapata').district,16);
  assert.equal(bySlug('zephyr').district,12);
  assert.match(bySlug('zapata').overview.join(' '),/separate junior-varsity/);
  assert.match(bySlug('zephyr').overview.join(' '),/junior varsity and junior-high/);
  assert.match(bySlug('wylie').name,/Pirates$/);
  assert.match(bySlug('wylie-east').name,/Raiders$/);
  assert.notEqual(bySlug('wylie').watch,bySlug('wylie-east').watch);
});
