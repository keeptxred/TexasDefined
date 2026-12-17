import { pathToFileURL } from 'node:url';

const command = process.argv[2];
const explicitVersion = process.argv[3]?.trim();
const token = process.env.GITHUB_TOKEN?.trim();
const repository = process.env.GITHUB_REPOSITORY?.trim();
const outputPath = process.env.GITHUB_OUTPUT;
const environment = 'texasdefined-verified-worker';
const directOrigin = 'https://texasdefined-site.freddy-coppola.workers.dev';
const versionPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;


const apiBase = `https://api.github.com/repos/${repository}`;
const headers = {
  Accept: 'application/vnd.github+json',
  Authorization: `Bearer ${token}`,
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'TexasDefined-Verified-Worker-Ledger/1.0',
};

async function github(path, init = {}) {
  let response;
  let text;
  try {
    response = await fetch(apiBase + path, {
    signal: AbortSignal.timeout(15_000),
    ...init,
    headers: {
      ...headers,
      ...(init.headers ?? {}),
    },
    });
    text = await response.text();
  } catch (cause) {
    throw Object.assign(new Error('GitHub transport failed for ' + path, { cause }), { ambiguousWrite: true });
  }
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }
  if (!response.ok) {
    throw Object.assign(new Error(`GitHub API ${response.status} ${path}: ${typeof payload === 'string' ? payload : JSON.stringify(payload)}`), { ambiguousWrite: response.status >= 500 });
  }
  return payload;
}

async function writeActionOutput(name, value) {
  if (!outputPath) return;
  const { appendFileSync } = await import('node:fs');
  appendFileSync(outputPath, `${name}=${value}\n`);
}

function validVersion(value) {
  return typeof value === 'string' && versionPattern.test(value.trim());
}

async function resolveVerified() {
  const deployments = await github(`/deployments?environment=${encodeURIComponent(environment)}&per_page=30`);
  if (!Array.isArray(deployments)) throw new Error('GitHub deployments response was not an array.');

  for (const deployment of deployments) {
    const statuses = await github(`/deployments/${deployment.id}/statuses?per_page=1`);
    const latest = Array.isArray(statuses) ? statuses[0] : null;
    if (latest?.state !== 'success') continue;

    const payload = deployment.payload && typeof deployment.payload === 'object'
      ? deployment.payload
      : typeof deployment.payload === 'string'
        ? (() => { try { return JSON.parse(deployment.payload); } catch { return {}; } })()
        : {};
    const version = String(payload.worker_version ?? '').trim();
    if (!validVersion(version)) continue;

    await writeActionOutput('version_id', version);
    await writeActionOutput('deployment_id', String(deployment.id));
    console.log(`Resolved verified Worker recovery target ${version} from GitHub deployment ${deployment.id}.`);
    return { version, deploymentId: deployment.id };
  }

  throw new Error('No successful verified Worker recovery target exists in the GitHub deployment ledger.');
}

function deploymentPayload(row) {
  if (row?.payload && typeof row.payload === 'object') return row.payload;
  if (typeof row?.payload === 'string') {
    try { return JSON.parse(row.payload); } catch { return null; }
  }
  return null;
}

async function boundedReadback(read, delay) {
  for (const ms of [0, 250, 500]) {
    if (ms) await delay(ms);
    const found = await read();
    if (found) return found;
  }
  return null;
}

export async function recordVerified(version, {
  sha, runId, runAttempt, request = github,
  delay = ms => new Promise(resolve => setTimeout(resolve, ms)),
} = {}) {
  if (!validVersion(version)) throw new Error(`Invalid Cloudflare Worker version ID: ${version || '<empty>'}`);
  if (!/^[0-9a-f]{40}$/i.test(sha ?? '') || !/^\d+$/.test(runId ?? '') || !/^\d+$/.test(runAttempt ?? '')) {
    throw new Error('An exact source SHA, run ID and run attempt are required to record a verified Worker.');
  }
  const task = 'verified-worker-ledger';
  const exact = row => {
    const payload = deploymentPayload(row);
    return Number.isSafeInteger(row?.id) && row.id > 0 && row.sha === sha && row.ref === sha
      && row.task === task && row.environment === environment && payload
      && payload.commit_sha === sha && payload.worker_version === version
      && payload.source_run_id === runId && payload.source_run_attempt === runAttempt
      && typeof payload.verified_at === 'string' && Number.isFinite(Date.parse(payload.verified_at));
  };
  const readDeployment = async () => {
    const query = new URLSearchParams({ sha, task, environment, per_page: '100' });
    const rows = await request('/deployments?' + query);
    if (!Array.isArray(rows) || rows.length >= 100) throw new Error('Unable to verify unique Worker deployment identity.');
    const matchingAttempt = rows.filter(row => {
      const p = deploymentPayload(row);
      if (!p) throw new Error('Malformed deployment payload in exact Worker ledger scope.');
      return String(p.source_run_id) === runId && String(p.source_run_attempt) === runAttempt;
    });
    if (matchingAttempt.length > 1 || (matchingAttempt.length && !exact(matchingAttempt[0]))) {
      throw new Error('Worker ledger has duplicate or mismatched deployment identity.');
    }
    return matchingAttempt[0] ?? null;
  };

  let deployment = await readDeployment();
  if (!deployment) {
    let ambiguous;
    try {
      deployment = await request('/deployments', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ref: sha,
          task: 'verified-worker-ledger',
          auto_merge: false,
          required_contexts: [],
          environment,
          description: `TexasDefined Worker ${version} passed the complete production verification contract`,
          production_environment: false,
          payload: {
            worker_version: version,
            commit_sha: sha,
            source_run_id: runId,
            source_run_attempt: runAttempt,
            verified_at: new Date().toISOString(),
          },
        }),
      });
      if (!exact(deployment)) throw new Error('GitHub returned a mismatched Worker deployment identity.');
    } catch (error) {
      if (!error?.ambiguousWrite) throw error;
      ambiguous = error;
      deployment = await boundedReadback(readDeployment, delay);
      if (!deployment) throw new Error('Ambiguous Worker deployment was not visible; refusing to repeat POST.', { cause: ambiguous });
    }
  }

  const deploymentId = deployment.id;
  const statusPath = `/deployments/${deploymentId}/statuses`;
  const description = 'Complete TexasDefined production verification passed';
  const readStatus = async () => {
    const statuses = await request(statusPath + '?per_page=1');
    if (!Array.isArray(statuses)) throw new Error('GitHub deployment statuses response was not an array.');
    if (!statuses.length) return null;
    const latest = statuses[0];
    if (latest.state !== 'success' || latest.environment !== environment
      || latest.environment_url !== directOrigin || latest.description !== description) {
      throw new Error('Refusing to overwrite an unexpected Worker deployment status.');
    }
    return latest;
  };
  if (!await readStatus()) {
    let ambiguous;
    try {
      await request(statusPath, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ state: 'success', description, environment, environment_url: directOrigin, auto_inactive: false }),
      });
    } catch (error) {
      if (!error?.ambiguousWrite) throw error;
      ambiguous = error;
    }
    if (!await boundedReadback(readStatus, delay)) {
      throw new Error('Verified Worker status was not visible; refusing to repeat POST.', { cause: ambiguous });
    }
  }
  return { version, deploymentId };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if (!token) throw new Error('GITHUB_TOKEN is required for the verified Worker ledger.');
  if (!repository || !repository.includes('/')) throw new Error('GITHUB_REPOSITORY is required for the verified Worker ledger.');
  if (command === 'resolve') {
    await resolveVerified();
  } else if (command === 'record') {
    const { version, deploymentId } = await recordVerified(explicitVersion || process.env.VERIFIED_WORKER_VERSION?.trim(), {
      sha: process.env.GITHUB_SHA?.trim(), runId: process.env.GITHUB_RUN_ID?.trim(), runAttempt: process.env.GITHUB_RUN_ATTEMPT?.trim(),
    });
    await writeActionOutput('version_id', version);
    await writeActionOutput('deployment_id', String(deploymentId));
    console.log(`Recorded verified Worker recovery target ${version} as GitHub deployment ${deploymentId}.`);
  } else {
    throw new Error('Usage: node scripts/ci/verified-worker-ledger.mjs <resolve|record> [worker-version-id]');
  }
}
