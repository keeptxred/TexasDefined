import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BATCH031_RESERVED as reserved} from '../../src/data/high-school-football/batch031-preparation-sources.ts';
import {BATCH031_FIRST_FIVE} from '../../src/data/high-school-football/batch031-first-five-editorial.ts';
import {BATCH031_SECOND_FIVE} from '../../src/data/high-school-football/batch031-second-five-editorial.ts';
import {BATCH031_THIRD_FIVE} from '../../src/data/high-school-football/batch031-third-five-editorial.ts';
import {BATCH031_FOURTH_FIVE} from '../../src/data/high-school-football/batch031-fourth-five-editorial.ts';
import {BATCH031_FIFTH_FIVE} from '../../src/data/high-school-football/batch031-fifth-five-editorial.ts';
test('all five preparation slices match reserved canonical IDs exactly and keep Liberty Christian non-UIL',()=>{
 const groups=[BATCH031_FIRST_FIVE,BATCH031_SECOND_FIVE,BATCH031_THIRD_FIVE,BATCH031_FOURTH_FIVE,BATCH031_FIFTH_FIVE];
 for (const g of groups) assert.equal(Object.keys(g).length,5);
 const slugs=groups.flatMap(g=>Object.keys(g));
 assert.equal(new Set(slugs).size,25);
 assert.deepEqual(slugs,[...reserved]);
 assert.match(BATCH031_SECOND_FIVE['liberty-christian-argyle'].alignment,/^TAPPS /);
});
