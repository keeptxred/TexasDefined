import fs from 'node:fs';

const failures = [];

function read(path) {
  if (!fs.existsSync(path)) {
    failures.push(`Missing protected automation file: ${path}`);
    return '';
  }
  return fs.readFileSync(path, 'utf8');
}

function requireText(path, source, text) {
  if (!source.includes(text)) failures.push(`${path} must retain: ${text}`);
}

function forbidPattern(path, source, pattern, description) {
  if (pattern.test(source)) failures.push(`${path} must not ${description}`);
}

const dispatcherPath = 'scripts/ci/dispatch-validate-branch.sh';
const dispatcher = read(dispatcherPath);
for (const contract of [
  'gh workflow run "$workflow" --ref "$branch"',
  '--event workflow_dispatch',
  'select(.headSha ==',
  'gh api "repos/{owner}/{repo}/actions/runs/$run_id"',
  'jq -e --arg sha "$sha" --arg branch "$branch"',
  '.head_sha == $sha and .head_branch == $branch and .event == "workflow_dispatch"',
  '[[ "$conclusion" != success ]]',
  'poll_failures >= 8',
]) {
  requireText(dispatcherPath, dispatcher, contract);
}

const eventSyncScriptPath = 'scripts/events/sync-texas-events-safe.mjs';
const eventSyncScript = read(eventSyncScriptPath);
for (const contract of [
  'readFile(OUTPUT_PATH, "utf8")',
  'stableEventEquals(previous, row)',
  'sourceCheckedAt: previous.sourceCheckedAt',
  'unchanged records retained their prior sourceCheckedAt timestamp',
]) {
  requireText(eventSyncScriptPath, eventSyncScript, contract);
}

requireText(eventSyncScriptPath, eventSyncScript, 'retainVerifiedOfficialEvents(freshRows, existingRows, EVENTS');

const eventsPath = '.github/workflows/sync-texas-events.yml';
const events = read(eventsPath);
for (const contract of [
  'pull-requests: write',
  'actions: write',
  'automation/texas-events-sync-${GITHUB_RUN_ID}',
  'gh pr create',
  'git add -N -- ops/editorial/ticketmaster-authority-candidates.json',
  'Prevalidate generated refresh branch',
  'timeout-minutes: 60',
  'bash scripts/ci/dispatch-validate-branch.sh "$BRANCH" validate.yml',
  'bash scripts/ci/dispatch-validate-branch.sh "$BRANCH" merge-gate.yml',
  'owner-side event-refresh finisher',
  'git merge-base --is-ancestor origin/main HEAD',
]) {
  requireText(eventsPath, events, contract);
}
forbidPattern(eventsPath, events, /git\s+push\s+origin\s+HEAD:main/, 'push generated event data directly to main');
forbidPattern(eventsPath, events, /git\s+push\s+origin\s+main(?:\s|$)/m, 'push generated event data directly to main');
forbidPattern(eventsPath, events, /gh\s+pr\s+merge/, 'self-merge a GITHUB_TOKEN-created event refresh PR; protected completion belongs to the owner-side finisher');

const eventFinisherPath = '.github/workflows/finish-texas-events-refresh.yml';
const eventFinisher = read(eventFinisherPath);
for (const contract of [
  'workflow_run:',
  '- Sync Texas Events',
  "github.event.workflow_run.conclusion == 'success'",
  'gh api "repos/$REPOSITORY/actions/runs/$sync_run_id"',
  '.name == "Sync Texas Events" and .path == ".github/workflows/sync-texas-events.yml" and .status == "completed" and .conclusion == "success" and .head_branch == "main"',
  'automation/texas-events-sync-${sync_run_id}',
  'Refresh authoritative Texas events catalog',
  'github-actions[bot]',
  'src/data/generated/texas-events.ts|src/data/generated/ticketmaster-events.json|src/data/generated/tpwd-events.json',
  'ops/editorial/event-ticketing-verification-ledger.json',
  'validate_managed_probe_ledger "$base" "$head"',
  'del(.updatedAt, .statewide.ticketLinkProbes, .statewide.ticketLinkProbeCursor, .statewide.ticketLinkProbeLatestRun)',
  'git merge --no-edit origin/main',
  'node scripts/events/reconcile-ticketing-refresh-conflicts.mjs',
  'git push origin "HEAD:$BRANCH"',
  'bash scripts/ci/dispatch-validate-branch.sh "$BRANCH" validate.yml',
  'bash scripts/ci/dispatch-validate-branch.sh "$BRANCH" merge-gate.yml',
  'statuses: write',
  'publish_required_status "$validated_sha"',
  "-f context='Required merge gate'",
  "-f state='success'",
  'check_football_release_reservation()',
  'defer_if_football_reserved',
  'git show "$current_main:docs/football-authority/REGISTRY.json" | node scripts/ci/event-refresh-football-fence.mjs',
  ".auto_merge != null",
  '--disable-auto',
  '--match-head-commit "$validated_sha"',
  'Protected event merge not complete',
  'git merge-base --is-ancestor "$validated_sha" origin/main',
  'gh workflow run deploy-production.yml --ref main --repo "$REPOSITORY"',
]) {
  requireText(eventFinisherPath, eventFinisher, contract);
}
// A bot PR must remain open rather than automatically merge during football
// proof ownership. Require an actual final fresh-main read after status publication.
forbidPattern(eventFinisherPath, eventFinisher, /^\s*--auto(?:\s|$)/m, 'enable deferred auto-merge');
const finalGuard = eventFinisher.lastIndexOf('defer_if_football_reserved');
const mergeRequest = eventFinisher.indexOf('if ! gh pr merge "$PR_URL"');
if (!(eventFinisher.indexOf('publish_required_status "$validated_sha"') < finalGuard && finalGuard < mergeRequest)) {
  failures.push('Event merge must check current football reservation after the exact status and before the protected merge');
}
const eventFencePath = 'scripts/ci/event-refresh-football-fence.mjs';
const eventFence = read(eventFencePath);
requireText(eventFencePath, eventFence, 'pendingFootballBatch(registry.batch)');
requireText(eventFencePath, eventFence, 'JSON.parse(readFileSync(0');
// Unrelated content releases must not repeatedly invalidate the exact-SHA
// generated data gate. Only governed catalog drift calls for a new validation.
requireText(eventFinisherPath, eventFinisher, 'shared_base="$(git merge-base origin/main "origin/$BRANCH")"');
requireText(eventFinisherPath, eventFinisher, 'if allowed_path "$path"; then');
requireText(eventFinisherPath, eventFinisher, 'if [[ "$governed_drift" == "true" ]]; then');

// A GITHUB_TOKEN-authored merge cannot fire the push deploy workflow. Only
// after the exact-SHA merge check may the finisher dispatch the established
// serialized release; never dispatch before source validation or auto-merge.
const deployedAfterMerge = eventFinisher.indexOf('gh workflow run deploy-production.yml --ref main --repo "$REPOSITORY"');
const mergeVerifiedAt = eventFinisher.indexOf('git merge-base --is-ancestor "$validated_sha" origin/main');
if (mergeVerifiedAt < 0 || deployedAfterMerge <= mergeVerifiedAt) {
  failures.push(`${eventFinisherPath} must dispatch production only after the validated merge is present on main`);
}
requireText(eventFinisherPath, eventFinisher, 'actions: write');
const prodPath = '.github/workflows/deploy-production.yml';
const prod = read(prodPath);
for (const required of ['workflow_dispatch:', 'group: texasdefined-production', 'Verify Christmas 2026 source-calendar production']) {
  requireText(prodPath, prod, required);
}
forbidPattern(eventsPath, events, /gh\\s+workflow\\s+run\\s+deploy-production\\.yml/, 'dispatch production before the finisher verifies the protected merge');

const refreshConflictGuard = read('scripts/events/reconcile-ticketing-refresh-conflicts.mjs');
for (const marker of [
  'validateConflicts(conflicts)', 'chooseByTimestamp(oursTicketmaster, mainTicketmaster',
  'mergeTicketProbeLedger', 'const merged = structuredClone(theirs)',
  "git('diff', '--name-only', '--diff-filter=U')",
]) requireText('scripts/events/reconcile-ticketing-refresh-conflicts.mjs', refreshConflictGuard, marker);
requireText('scripts/ci/run-premerge-validation.mjs',
  read('scripts/ci/run-premerge-validation.mjs'),
  'reconcile-ticketing-refresh-conflicts.test.mjs');

forbidPattern(eventFinisherPath, eventFinisher, /git\s+push\s+origin\s+HEAD:main/, 'push reconciled event data directly to main');
forbidPattern(eventFinisherPath, eventFinisher, /git\s+push\s+origin\s+main(?:\s|$)/m, 'push reconciled event data directly to main');
forbidPattern(eventFinisherPath, eventFinisher, /git\s+push\s+.*--force/, 'force-push the generated event refresh branch');

const imageWorkflows = [
  '.github/workflows/explore-hero-assets.yml',
  '.github/workflows/state-park-hero-assets.yml',
  '.github/workflows/repair-explore-hero-gaps.yml',
  '.github/workflows/populate-missing-site-images.yml',
];

for (const path of imageWorkflows) {
  const source = read(path);
  for (const contract of [
    'pull-requests: write',
    'actions: write',
    'gh pr create',
    'item-level image rights',
    'bash scripts/ci/dispatch-validate-branch.sh "$BRANCH"',
  ]) {
    requireText(path, source, contract);
  }
  forbidPattern(path, source, /git\s+push\s+origin\s+HEAD:main/, 'push generated images directly to main');
  forbidPattern(path, source, /git\s+push\s+origin\s+main(?:\s|$)/m, 'push generated images directly to main');
  forbidPattern(path, source, /^\s*git\s+push\s*$/m, 'use an unscoped git push from a main checkout');
  forbidPattern(path, source, /gh\s+pr\s+merge/, 'auto-merge generated image changes; item-level rights review must remain explicit');
}

const aiDemandPath = '.github/workflows/texas-defined-ai-demand.yml';
const aiDemand = read(aiDemandPath);
for (const contract of [
  'pull-requests: write',
  'node scripts/ai/build-ai-demand-report.mjs',
  'node scripts/ai/validate-ai-demand-report.mjs',
  'automation/texas-defined-ai-demand',
  'gh pr create',
  'Raw or sanitized user questions are intentionally excluded',
  'This is a review queue, not a publication action',
]) {
  requireText(aiDemandPath, aiDemand, contract);
}
forbidPattern(aiDemandPath, aiDemand, /git\s+push\s+origin\s+HEAD:main/, 'push AI-derived demand changes directly to main');
forbidPattern(aiDemandPath, aiDemand, /git\s+push\s+origin\s+main(?:\s|$)/m, 'push AI-derived demand changes directly to main');
forbidPattern(aiDemandPath, aiDemand, /gh\s+pr\s+merge/, 'auto-merge AI-derived demand or content changes');

const mergeGatePath = '.github/workflows/merge-gate.yml';
const mergeGate = read(mergeGatePath);
requireText(mergeGatePath, mergeGate, 'VALIDATED_SHA: ${{ github.event.pull_request.head.sha }}');
requireText(mergeGatePath, mergeGate, 'node scripts/ci/run-premerge-validation.mjs');
forbidPattern(mergeGatePath, mergeGate, /statuses\/(?!\$VALIDATED_SHA)[^"\s]+/, 'publish supplemental statuses on synthetic merge refs; keep them beside the native Actions check on the validated PR head');

if (failures.length) {
  console.error('Automation main-write policy validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Automation main-write policy passed: daily event refreshes are idempotent when only verification timestamps change, use exact-branch prevalidation, remain PR-only, and hand protected completion to a workflow_run finisher that accepts only governed event-catalog diffs, reconciles current main without force-push, reruns canonical validation plus the protected Merge Gate, publishes that exact validated result into the required GitHub Actions status context for GITHUB_TOKEN-created PRs, and requests protected synchronous merge only for the exact validated PR head after confirming no pending football reservation before verifying that head reached main and dispatching the existing protected production workflow; generated image changes remain reviewable PRs with explicit item-level rights review and official validation; Texas Defined AI demand intelligence remains privacy-safe and review-only with no direct-main or auto-merge path.');
