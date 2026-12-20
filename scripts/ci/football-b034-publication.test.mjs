import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BATCH034_PUBLICATION as data} from '../../src/data/high-school-football/batch034-publication.ts';
import {BATCH034_EVIDENCE_HOLD as hold} from '../../src/data/high-school-football/batch034-evidence-hold.ts';
test('Batch 034 exact reservation: 24 prepared profiles plus one evidence-only record',()=>{
 const active=['mcallen-memorial','mcallen-rowe','mccamey','mcgregor','mckinney','mckinney-boyd','mckinney-north','mclean','meadow','medina','medina-valley-creek-view','melissa','memphis','menard','mercedes','meridian','merkel','mertzon-irion-county','mesquite','mesquite-horn','mesquite-poteet','mexia','miami','midland'];
 assert.deepEqual(Object.keys(data),active);
 assert.deepEqual(Object.keys(hold),['mesquite-ptaa']);
 assert.equal(hold['mesquite-ptaa'].status,'evidence-only');
 assert.match(hold['mesquite-ptaa'].cautions[0],/April 1, 2026.*omit/);
 assert.ok(!('mesquite-ptaa' in data));
 const paragraphs=Object.values(data).flatMap(x=>x.body);
 assert.equal(paragraphs.length,120);
 assert.equal(new Set(paragraphs).size,120);
 for(const [id,row] of Object.entries(data)){
   assert.ok(row.body.join(' ').split(/\s+/).length>=180,id);
   assert.equal(row.faq.length,6,id);
   assert.equal(row.milestones.length,3,id);
   assert.ok(new Set(row.sources).size>=3,id);
   assert.ok([...row.sources,row.watch,row.countySource,...row.milestones.map(m=>m[2])].every(url=>new URL(url).protocol==='https:'),id);
 }
 assert.match(data['medina-valley-creek-view'].body.join(' '),/Medina County/);
 assert.match(data.mercedes.body.join(' '),/District 15/);
 assert.match(data.memphis.body.join(' '),/1991 UIL Class 1A eleven-man/);
 assert.match(data.midland.body.join(' '),/5514 Champions Drive/);
});
