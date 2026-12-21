// Evaluates GitHub API readbacks before a bot may merge unrelated editorial copy.
const active = new Set(['queued','pending','requested','waiting','in_progress']);
export function editorialRotationFence({batch,sha,deployRuns,chromeRuns,graduationPulls,now}) {
  if (!Number.isInteger(batch?.number) || batch.number < 39 || batch.state !== 'ASSIGNED_BATCH_'+String(batch.number).padStart(3,'0')) return 'allow: no supported pending football intake';
  if (!/^[a-f0-9]{40}$/.test(sha) || !Number.isFinite(now) || !Array.isArray(deployRuns) || !Array.isArray(chromeRuns) || !Array.isArray(graduationPulls)) throw Error('Invalid release reservation readback');
  const matching=(r,minutes)=>r.head_sha===sha&&r.head_branch==='main'&&
    Number.isFinite(Date.parse(r.created_at))&&Date.parse(r.created_at)<=now&&now-Date.parse(r.created_at)<=minutes*60_000;
  if (chromeRuns.some(r=>matching(r,165)&&active.has(r.status))) return 'defer: exact current football Chrome is active';
  const successful=chromeRuns.filter(r=>matching(r,165)&&r.status==='completed'&&r.conclusion==='success'&&
    ['workflow_run','workflow_dispatch'].includes(r.event)&&Date.parse(r.updated_at)<=now);
  const exactGraduation=graduationPulls.some(p=>p.state==='open'&&p.baseRef==='main'&&p.baseSha===sha&&
    p.batch===batch.number&&p.sourceSha===sha&&
    typeof p.stateName==='string'&&p.stateName.startsWith('VERIFIED_BATCH_'+String(batch.number).padStart(3,'0')+'_COMPLETE')&&
    /^[a-f0-9]{64}$/.test(p.artifactSha256??'')&&
    Number.isFinite(Date.parse(p.createdAt))&&Date.parse(p.createdAt)<=now&&now-Date.parse(p.createdAt)<=165*60_000&&
    successful.some(r=>String(r.id)===String(p.chromeRun)&&String(r.run_attempt)===String(p.chromeAttempt)));
  if (exactGraduation) return 'defer: exact current football graduation PR awaits acceptance';
  if (successful.some(r=>now-Date.parse(r.updated_at)<=10*60_000)) return 'defer: fresh exact Chrome awaits independent ZIP audit';
  if (successful.length) return 'allow: exact Chrome finished and graduation grace expired';
  if (deployRuns.some(r=>matching(r,165)&&active.has(r.status))) return 'defer: exact current football source deployment is active';
  if (deployRuns.some(r=>matching(r,165)&&r.status==='completed'&&r.conclusion==='success'&&Date.parse(r.updated_at)<=now&&now-Date.parse(r.updated_at)<=8*60_000)) return 'defer: awaiting automatic Chrome trigger';
  return 'allow: no exact active window';
}
