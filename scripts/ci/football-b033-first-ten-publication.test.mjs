import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BATCH033_FIRST_FIVE_PUBLICATION} from '../../src/data/high-school-football/batch033-first-five-publication.ts';
import {BATCH033_SECOND_FIVE_PUBLICATION} from '../../src/data/high-school-football/batch033-second-five-publication.ts';
test('033 first ten match exact reservation and publish distinct evidence', () => {
 const data={...BATCH033_FIRST_FIVE_PUBLICATION,...BATCH033_SECOND_FIVE_PUBLICATION};
 assert.deepEqual(Object.keys(data),['magnolia','magnolia-west','malakoff','malakoff-cross-roads','manor','manor-new-tech','mansfield','mansfield-lake-ridge','mansfield-legacy','mansfield-summit']);
 const paragraphs=Object.values(data).flatMap(row=>row.body);
 assert.equal(paragraphs.length,30); assert.equal(new Set(paragraphs).size,30);
 for(const row of Object.values(data)){
  assert.equal(row.faq.length,2);
  assert.ok(new Set(row.sources).size>=3);
  assert.ok(row.sources.every(url=>new URL(url).protocol==='https:'));
 }
 assert.match(data['malakoff-cross-roads'].body.join(' '),/2A Division II District 11/);
 assert.match(data['manor-new-tech'].body.join(' '),/4A Division II District 14/);
 assert.match(data['mansfield-summit'].body.join(' '),/Turner Warnell Road/);
 assert.match(data.mansfield.body.join(' '),/3001 East Broad Street.*3700 East Broad/s);
});
