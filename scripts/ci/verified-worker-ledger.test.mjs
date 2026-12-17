import assert from 'node:assert/strict';
import { recordVerified } from './verified-worker-ledger.mjs';

const version = '24b59ce1-3189-4fa4-bab4-72879642ccaf';
const sha = 'a'.repeat(40);
const runId = '123';
const runAttempt = '1';
const environment = 'texasdefined-verified-worker';
const expected = { id: 19, environment, sha, ref: sha, task: 'verified-worker-ledger', payload: {
  worker_version: version, commit_sha: sha, source_run_id: runId, source_run_attempt: runAttempt,
  verified_at: '2026-12-17T16:00:58.758Z',
} };
const success = { state: 'success', description: 'Complete TexasDefined production verification passed',
  environment, environment_url: 'https://texasdefined-site.freddy-coppola.workers.dev' };
const ambiguous = message => Object.assign(new Error(message), { ambiguousWrite: true });

function harness({ rows = [], statuses = [], createError, statusError, persistCreate = true, persistStatus = true } = {}) {
  const posts = [];
  const options = { sha, runId, runAttempt, delay: async () => {}, async request(path, init) {
    if (path.startsWith('/deployments?')) return rows;
    if (path === '/deployments/19/statuses?per_page=1') return statuses;
    assert.equal(init.method, 'POST');
    posts.push(path);
    if (path === '/deployments') {
      if (persistCreate) rows = [...rows, expected];
      if (createError) throw createError;
      return expected;
    }
    assert.equal(path, '/deployments/19/statuses');
    assert.equal(JSON.parse(init.body).auto_inactive, false);
    if (persistStatus) statuses = [success];
    if (statusError) throw statusError;
    return success;
  } };
  return { posts, record: () => recordVerified(version, options) };
}

for (const createError of [undefined, ambiguous('HTTP 500'), ambiguous('transport reset')]) {
  const trial = harness({ createError, statusError: ambiguous('status transport reset') });
  assert.deepEqual(await trial.record(), { version, deploymentId: 19 });
  assert.deepEqual(trial.posts, ['/deployments', '/deployments/19/statuses']);
  await trial.record();
  assert.equal(trial.posts.length, 2, 'repeat must not write either row or status');
}
const missing = harness({ createError: ambiguous('HTTP 500'), persistCreate: false });
await assert.rejects(missing.record(), /refusing to repeat POST/);
assert.deepEqual(missing.posts, ['/deployments']);
const statusMissing = harness({ rows: [expected], statusError: ambiguous('HTTP 500'), persistStatus: false });
await assert.rejects(statusMissing.record(), /refusing to repeat POST/);
assert.deepEqual(statusMissing.posts, ['/deployments/19/statuses']);
for (const rows of [[expected, expected], [{...expected, ref: 'b'.repeat(40)}]]) {
  const trial = harness({ rows });
  await assert.rejects(trial.record(), /duplicate or mismatched/);
  assert.deepEqual(trial.posts, []);
}
const rejected = harness({ createError: new Error('HTTP 403'), persistCreate: false });
await assert.rejects(rejected.record(), /HTTP 403/);
assert.deepEqual(rejected.posts, ['/deployments']);
const conflict = harness({ rows: [expected], statuses: [{...success, state: 'failure'}] });
await assert.rejects(conflict.record(), /Refusing to overwrite/);
assert.deepEqual(conflict.posts, []);
console.log('Verified Worker ledger exact reconciliation, ambiguous writes and idempotent status: PASS');
