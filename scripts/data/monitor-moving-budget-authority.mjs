import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { localBudgetScenarios, movingDecisionPanels, movingBudgetSourcesReviewed } from '../../src/data/moving-budget-authority.ts';
import { runBoundedSourceChecks } from '../ci/run-bounded-source-checks.mjs';

const allSources = [...Object.values(localBudgetScenarios).map(({ source }) => source), ...Object.values(movingDecisionPanels).flatMap(({ sources }) => sources)];
const sources = [...new Map(allSources.map(source => [source.url, source])).values()];
const normalize = html => html
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&amp;|&#38;|&#x26;/gi, '&')
  .replace(/&nbsp;|&#160;|&#xa0;/gi, ' ')
  .replace(/\s+/g, ' ').trim().toLowerCase();
const includesWitness = (html, witness) => normalize(html).includes(normalize(witness));

assert.equal(Object.keys(localBudgetScenarios).length, 7);
assert.equal(Object.keys(movingDecisionPanels).length, 8);
assert.ok(sources.length >= 15);
for (const { url, witness, name, use } of sources) {
  assert.equal(new URL(url).protocol, 'https:');
  assert.ok(witness && name && use);
}

if (process.argv.includes('--self-test')) {
  assert.ok(includesWitness('<h1>Park &amp;\n Ride</h1>', 'Park & Ride'));
  assert.ok(!includesWitness('<script>Park &amp; Ride</script><p>Denied</p>', 'Park & Ride'));
  assert.ok(!includesWitness('<h1>Access denied</h1>', 'Park & Ride'));
  console.log('Moving-budget source contract and witness checks pass; no external requests made.');
  process.exit(0);
}

const results = [];
await runBoundedSourceChecks(sources.map(source => async () => {
  try {
    const response = await fetch(source.url, { signal: AbortSignal.timeout(20000), redirect: 'follow' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const html = await response.text();
    if (!includesWitness(html, source.witness)) throw new Error('Expected source marker missing: ' + source.witness);
    results.push({ url: source.url, resolvedUrl: response.url, status: 'marker-present' });
  } catch (error) {
    results.push({ url: source.url, status: 'needs-review', detail: String(error?.message || error) });
  }
}), 4);

const issues = results.filter(({ status }) => status === 'needs-review');
const reviewed = new Date(movingBudgetSourcesReviewed);
const now = new Date();
if (!Number.isFinite(reviewed.getTime())) throw new Error('Invalid manual review date');
const elapsedDays = (now - reviewed) / 86400000;
const reminders = [];
if (elapsedDays > 90) reminders.push('Manual editorial review is overdue. Marker presence does not verify continued accuracy.');
if (now.getUTCFullYear() > 2026) reminders.push('The salary model is explicitly tax year 2026. Assess the new IRS/SSA tax year and decide whether to build and validate a separate updated model. Do not silently replace historical tax-year assumptions.');
const report = { timestamp: now.toISOString(), manualReviewDate: movingBudgetSourcesReviewed, note: 'HTTP and marker checks are not a substitute for reviewing source facts. No public dates or facts modified.', results: results.sort((a, b) => a.url.localeCompare(b.url)), reminders };
const reportPath = process.argv.find(arg => arg.startsWith('--out='))?.slice(6) || 'artifacts/moving-budget-source-review.json';
await mkdir(dirname(reportPath), { recursive: true });
await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (issues.length || reminders.length) process.exitCode = 1;
