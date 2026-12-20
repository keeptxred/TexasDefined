import assert from 'node:assert/strict';
import {test} from 'node:test';
import {BATCH031_PUBLICATION} from '../../src/data/high-school-football/batch031-publication.ts';
import {BATCH031_RESERVED} from '../../src/data/high-school-football/batch031-preparation-sources.ts';
import {BATCH031_CAMPUS_COUNTY_EVIDENCE} from '../../src/data/high-school-football/batch031-campus-county-evidence.ts';

const depthReady = BATCH031_RESERVED;

test('completed isolated slices meet Batch031 individualized depth, milestones and watch expectations',()=>{
  const allParagraphs = [], allQuestions = [], allAnswers = [], watches = [];
  for(const id of depthReady) {
    const r=BATCH031_PUBLICATION[id];
    assert.equal(r.body.length,5,id+' five substantive paragraphs');
    assert.ok(r.body.join(' ').trim().split(/\s+/).length >= 225,id+' meaningful guide length');
    assert.equal(r.faq.length,6,id+' six useful answers');
    assert.equal(r.milestones.length,3,id+' three specifically dated milestones');
    assert.equal(new Set(r.milestones.map(m=>m[0])).size,3,id+' distinct milestones');
    assert.ok(r.milestones.every(([date,title,detail,url]) => /^\d{4}/.test(date) && title && detail && r.sources.includes(url)),id+' directly sourced milestones');
    assert.equal(new URL(r.watch).protocol,'https:',id+' school/district watch candidate');
    assert.ok(r.sources.includes(r.watch),id+' documented watch');
    watches.push(r.watch);
    assert.ok(BATCH031_CAMPUS_COUNTY_EVIDENCE.some(p=>p.slug===id&&p.county),id+' exact county proof');
    allParagraphs.push(...r.body);allQuestions.push(...r.faq.map(f=>f[0]));allAnswers.push(...r.faq.map(f=>f[1]));
  }
  for(const content of [allParagraphs,allQuestions,allAnswers,watches]) assert.equal(new Set(content).size,content.length);
});
