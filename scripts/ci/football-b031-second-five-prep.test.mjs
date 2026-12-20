import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BATCH031_SECOND_FIVE as rows} from '../../src/data/high-school-football/batch031-second-five-editorial.ts';
test('exact next five retain distinct affiliation and campus identity',()=>{
 assert.deepEqual(Object.keys(rows),["lh-legacy-ranch","liberty","liberty-christian-argyle","liberty-hill","lindale"]);
 assert.equal(new Set(Object.values(rows).map(s=>s.copy)).size,5);
 assert.match(rows['liberty-christian-argyle'].alignment,/^TAPPS Division I/);
 assert.match(rows['liberty-christian-argyle'].association,/tapps\.biz/);
 assert.match(rows['lh-legacy-ranch'].copy,/1277 Legacy Ranch Drive/);
 assert.match(rows.liberty.copy,/1024 Bowie Street/);
});
