import assert from 'node:assert/strict';
export function assertBatch052ReportScope(report,assignment){
 assert.equal(assignment.number,52,'exact B052 assignment number');
 assert.equal(report.batch,52,'original report must identify B052');
 assert.deepEqual(report.assignedSlugs,assignment.slugs,'exact assigned roster');
 assert.deepEqual(report.heldSlugs,['wilson'],'single owner-authorized scope hold');
 assert.deepEqual(report.schoolSlugs,assignment.slugs.filter(s=>s!=='wilson'),'exact 24 ordinary qualifiers only');
 assert.equal(report.schoolSlugs.length,24);assert.equal(new Set(report.assignedSlugs).size,25);
}
