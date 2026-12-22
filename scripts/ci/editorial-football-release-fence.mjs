// Evaluates exact GitHub readbacks before the scheduled editorial finisher may
// merge unrelated copy. This is a registry-owned coordination fence, not an atomic
// cross-workflow lock or a substitute for protected production evidence.
const active = new Set(['queued', 'pending', 'requested', 'waiting', 'in_progress']);
const minutes = n => n * 60_000;
const id = value => Number.isSafeInteger(value) && value > 0;
const fullSha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const timestamp = value => typeof value === 'string' ? Date.parse(value) : NaN;
const bad = reason => { throw Error('Invalid release reservation readback: ' + reason); };

export function pendingFootballBatch(batch) {
  if (!batch || !id(batch.number) || typeof batch.state !== 'string' || !batch.state.length) bad('registry batch');
  if (batch.number < 39) return null; // pre-fence historical workflow states
  const label = String(batch.number).padStart(3, '0');
  if (batch.state === 'ASSIGNED_BATCH_' + label) return batch.number;
  if (new RegExp('^VERIFIED_BATCH_' + label + '_COMPLETE(?:_[A-Z0-9]+)*$').test(batch.state)) return null;
  bad('unknown or mismatched current registry batch state');
}

function exactRuns(rows, sha, now, events) {
  if (!Array.isArray(rows)) bad('workflow list');
  for (const r of rows) {
    if (!r || !fullSha(r.head_sha) || typeof r.head_branch !== 'string' || typeof r.event !== 'string' ||
        !id(r.id) || !id(r.run_attempt) || (!active.has(r.status) && r.status !== 'completed') ||
        (r.status === 'completed' && (typeof r.conclusion !== 'string' || !r.conclusion.length))) bad('workflow metadata');
    const created = timestamp(r.created_at), updated = timestamp(r.updated_at);
    const started = r.run_started_at == null ? created : timestamp(r.run_started_at);
    if (!(created <= now && created <= started && started <= now && created <= updated && updated <= now)) bad('workflow timestamps');
  }
  // GitHub can retain the original creation time for a legitimate rerun.
  // Use the attempt start; for an active later attempt not yet started, its
  // updated timestamp is the latest observable lifecycle transition.
  return rows.filter(r => r.head_sha === sha && r.head_branch === 'main' && events.has(r.event))
    .map(r => {
      let since = Math.max(timestamp(r.created_at), timestamp(r.run_started_at ?? r.created_at));
      if (r.run_attempt > 1 && active.has(r.status)) since = Math.max(since, timestamp(r.updated_at));
      return {...r, updated: timestamp(r.updated_at), since};
    }).filter(r => now - r.since <= minutes(165));
}
export function editorialRotationFence({batch,sha,mainCommittedAt,deployRuns,chromeRuns,graduationPulls,now}) {
  const pending = pendingFootballBatch(batch);
  if (pending === null) return 'allow: no supported pending football intake';
  if (!fullSha(sha) || !Number.isFinite(now) || !Array.isArray(graduationPulls)) bad('main or graduation metadata');
  const committed = timestamp(mainCommittedAt);
  if (!(committed <= now)) bad('main commit timestamp');
  const deploy = exactRuns(deployRuns, sha, now, new Set(['push', 'workflow_dispatch']));
  const chrome = exactRuns(chromeRuns, sha, now, new Set(['workflow_run', 'workflow_dispatch']));
  if (deploy.some(r => active.has(r.status))) return 'defer: exact current football source deployment is active';
  if (chrome.some(r => active.has(r.status))) return 'defer: exact current football Chrome is active';
  const successful = chrome.filter(r => r.status === 'completed' && r.conclusion === 'success');
  for (const p of graduationPulls) {
    if (!p || typeof p.state !== 'string' || typeof p.baseRef !== 'string' || !fullSha(p.baseSha) ||
        !Number.isFinite(timestamp(p.createdAt)) || timestamp(p.createdAt) > now ||
        !id(p.batch) || typeof p.stateName !== 'string') bad('graduation PR metadata');
    // Ordinary open intake/prep PRs have no certificate. A purported exact
    // completed registry must identify an actual successful Chrome attempt.
    if (p.stateName.startsWith('VERIFIED_BATCH_') &&
        (!fullSha(p.sourceSha) || !id(p.chromeRun) || !id(p.chromeAttempt) ||
         typeof p.artifactSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(p.artifactSha256))) bad('graduation certificate metadata');
  }
  const exactGraduation = graduationPulls.some(p => p.state === 'open' && p.baseRef === 'main' && p.baseSha === sha &&
    p.batch === pending && p.sourceSha === sha && pendingFootballBatch({number:p.batch,state:p.stateName}) === null &&
    now - timestamp(p.createdAt) <= minutes(165) &&
    successful.some(r => r.id === p.chromeRun && r.run_attempt === p.chromeAttempt));
  if (exactGraduation) return 'defer: exact current football graduation PR awaits acceptance';
  if (successful.some(r => now - r.updated <= minutes(10))) return 'defer: fresh exact Chrome awaits independent ZIP audit';
  if (deploy.some(r => r.status === 'completed' && r.conclusion === 'success' && now - r.updated <= minutes(8))) return 'defer: awaiting automatic Chrome trigger';
  if (successful.length) return 'defer: exact Chrome finished but football intake remains assigned';
  // The push-triggered production run can be briefly absent from the list.
  // Bound this visibility grace to the exact main commit, never to wall-clock polling.
  if (now - committed <= minutes(8)) return 'defer: new exact pending main awaits source deployment visibility';
  return 'defer: football intake remains assigned without protected transition';
}
