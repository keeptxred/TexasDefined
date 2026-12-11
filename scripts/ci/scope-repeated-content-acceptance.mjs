import { readFileSync, appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// These unrelated paths belong solely to the high-school football authority
// program. Shared runtime/route/build/assets or any unknown path MUST retain
// all existing live acceptance. Never use just HEAD^ as the deployed baseline.
const footballOnly = /^(?:docs\/football-authority\/|src\/data\/high-school-football\/|scripts\/ci\/verify-football-|\.github\/workflows\/verify-football-)/;
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/i.test(value);

export function shouldRunRepeatedContentAcceptance(plan, deployedSha, eventName) {
  if (eventName !== 'workflow_run') return true;
  if (!plan || !sha(deployedSha) || plan.head !== deployedSha || !sha(plan.baseline)
      || plan.shared !== false || !Array.isArray(plan.changedFiles) || !plan.changedFiles.length) return true;
  return !plan.changedFiles.every(path => typeof path === 'string' && footballOnly.test(path));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let plan;
  try { plan = JSON.parse(readFileSync(process.argv[2], 'utf8')); }
  catch { /* Missing or malformed release evidence cannot authorize a skip. */ }
  const run = shouldRunRepeatedContentAcceptance(plan, process.env.DEPLOYED_SHA, process.env.GITHUB_EVENT_NAME);
  appendFileSync(process.env.GITHUB_OUTPUT, 'run=' + run + '\n');
  console.log(run ? 'Live acceptance retained.' : 'Exact protected change plan contains only unrelated football authority files; scheduled/manual coverage retained.');
}
