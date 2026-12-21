#!/usr/bin/env bash
# Trusted, main-only deterministic Bryan source-backed publisher.
# Never run this script in a pull_request or against a fork.
set -euo pipefail
title='Bryan verified source refresh'
allowed=(
  src/data/events/bryan-first-friday-2027.server.ts
  src/data/bryan-city-authority-profile.ts
  src/data/fixtures/brazos-county-bryan-college-station-aggieland-rivers.ts
  src/data/thc-historic-landmarks-authority-batch01.ts
)
scope_ok() {
  local path candidate
  while IFS= read -r path; do
    [[ -z "$path" ]] && continue
    candidate=false
    for allow in "${allowed[@]}"; do [[ "$path" == "$allow" ]] && candidate=true; done
    [[ "$candidate" == true ]] || { echo "::error::Out-of-scope Bryan candidate: $path" >&2; return 1; }
  done <<< "$1"
}
# Never interrupt a signed Worker release or batch-specific football evidence run.
# Query each active state rather than relying on a truncated "recent runs" list.
release_clear() {
  local state json
  for state in queued in_progress waiting requested pending; do
    json="$(gh api --paginate --slurp "repos/$GITHUB_REPOSITORY/actions/runs?status=$state&per_page=100")" || return 2
    jq -e 'type=="array" and all(.[]; .workflow_runs|type=="array")' <<< "$json" >/dev/null || return 2
    if jq -e 'any(.[].workflow_runs[]; .head_branch=="main" and ((.path // "")|test("^\\.github/workflows/(deploy-production|verify-football-b[0-9]+-production|audit-football-b[0-9]+-(artifact|original-zip)|verify-football-b[0-9]+-graduation|certify-football-b[0-9]+-from-chrome)\\.yml(?:@.*)?$")))' <<< "$json" >/dev/null; then
      echo "::notice::Active protected production/football evidence run; preserve Bryan candidate for next scheduled recovery."
      return 1
    fi
  done
}
# Use only exact native workflow runs, never accept successful checks on any other commit.
native_proof() {
  local workflow="$1" branch="$2" sha="$3" listing run state conclusion data log names
  listing="$(gh run list --workflow "$workflow" --branch "$branch" --event workflow_dispatch --limit 100 --json databaseId,headSha,status,conclusion,createdAt)"
  run="$(jq -r --arg sha "$sha" '[.[]|select(.headSha==$sha)]|sort_by(.createdAt)|last|.databaseId // empty' <<< "$listing")"
  if [[ -z "$run" ]]; then
    log="$RUNNER_TEMP/bryan-$workflow-$sha.log"
    bash scripts/ci/dispatch-validate-branch.sh "$branch" "$workflow" >"$log" 2>&1 || { tail -30 "$log" >&2; return 1; }
    tail -5 "$log" >&2
    run="$(sed -nE 's/^Validation run ([0-9]+) passed for .*$/\1/p' "$log")"
  fi
  [[ "$run" =~ ^[0-9]+$ ]] || { echo "::error::Ambiguous native validation" >&2; return 1; }
  data="$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$run")"
  jq -e --arg sha "$sha" --arg branch "$branch" --arg repo "$GITHUB_REPOSITORY" --arg path ".github/workflows/$workflow" '
    .head_sha==$sha and .head_branch==$branch and .head_repository.full_name==$repo and
    .event=="workflow_dispatch" and .status=="completed" and .conclusion=="success" and
    ((.path|split("@")[0])==$path)' <<< "$data" >/dev/null || {
    echo "::error::Exact canonical workflow $workflow/$run is not a completed success; preserve PR, investigate actual failure." >&2; return 1; }
  names="$(gh api --paginate --slurp "repos/$GITHUB_REPOSITORY/actions/runs/$run/jobs?per_page=100")"
  if [[ "$workflow" == merge-gate.yml ]]; then
    jq -e '[.[].jobs[]] | length==2 and all(.[];.conclusion=="success") and (map(.name)|sort)==["Required Merge Gate","Required merge gate"]' <<< "$names" >/dev/null || return 1
  else
    jq -e '[.[].jobs[]] | length==1 and all(.[];.conclusion=="success")' <<< "$names" >/dev/null || return 1
  fi
  printf '%s\n' "$run"
}
deploy_merged() {
  local pr="$1" data merge_sha head_sha current runs existing
  data="$(gh api "repos/$GITHUB_REPOSITORY/pulls/$pr")"
  jq -e ' .merged==true and .user.login=="github-actions[bot]" and .base.ref=="main" ' <<< "$data" >/dev/null
  merge_sha="$(jq -r .merge_commit_sha <<< "$data")"
  head_sha="$(jq -r .head.sha <<< "$data")"
  [[ "$merge_sha" =~ ^[0-9a-f]{40}$ && "$head_sha" =~ ^[0-9a-f]{40}$ ]]
  git fetch --no-tags origin main
  current="$(git rev-parse origin/main)"
  git merge-base --is-ancestor "$merge_sha" "$current"
  git merge-base --is-ancestor "$head_sha" "$merge_sha"
  # Another protected main release may already carry this merge. Never publish stale source.
  runs="$(gh run list --workflow deploy-production.yml --branch main --limit 100 --json databaseId,headSha,status,conclusion,createdAt)"
  existing="$(jq -r --arg sha "$current" '[.[]|select(.headSha==$sha)]|sort_by(.createdAt)|last|.databaseId // empty' <<< "$runs")"
  if [[ -n "$existing" ]]; then
    data="$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$existing")"
    jq -e --arg current "$current" '.head_sha==$current and .head_branch=="main"' <<< "$data" >/dev/null || return 1
    if [[ "$(jq -r .status <<< "$data")" == completed && "$(jq -r .conclusion <<< "$data")" != success ]]; then
      echo "::error::Existing canonical deployment failed; inspect actual failed gate, no blind redispatch."; return 1
    fi
    echo "Current main has existing canonical deployment $existing; retain it for actual signed production/Bryan acceptance."
    return 0
  fi
  [[ "$current" == "$merge_sha" ]] || {
    echo "::error::Newer main has no visible deployment; do not dispatch a potentially concurrent unrelated change." >&2; return 1; }
  release_clear || { local rc=$?; if [[ "$rc" == 1 ]]; then [[ -z "${GITHUB_OUTPUT:-}" ]] || echo "deferred=true" >> "$GITHUB_OUTPUT"; return 0; fi; return "$rc"; }
  # Bot-token merges lack push-triggered deployment; existing publisher is serialized.
  gh workflow run deploy-production.yml --ref main
  echo "Dispatched existing protected production for merge $merge_sha; Bryan acceptance remains required."
}
main() {
  [[ "$GITHUB_REF" == refs/heads/main && "$GITHUB_EVENT_NAME" =~ ^(schedule|workflow_dispatch|push)$ ]] || { echo "::error::Untrusted Bryan trigger"; return 1; }
  [[ "$(git rev-parse HEAD)" == "$GITHUB_SHA" ]]
  git fetch --no-tags origin main
  [[ "$(git rev-parse origin/main)" == "$GITHUB_SHA" ]] || { echo "::error::Main advanced since research; preserve source evidence and restart from current main."; return 1; }
  local paths patch pending count pr branch head base gate_run data recent
  paths="$(git diff --name-only HEAD)"
  scope_ok "$paths"
  patch="$RUNNER_TEMP/bryan-verified-$GITHUB_RUN_ID.patch"
  git diff --binary HEAD -- "${allowed[@]}" > "$patch"
  pending="$(gh pr list --base main --state open --limit 100 --json number,title,headRefName,headRefOid --jq '[.[]|select(.title=="Bryan verified source refresh" or (.headRefName|startswith("automation/bryan-verified-")))]')"
  count="$(jq length <<< "$pending")"
  [[ "$count" -le 1 ]] || { echo "::error::Ambiguous pending Bryan PR; refuse duplicate."; return 1; }
  if [[ ! -s "$patch" && "$count" == 0 ]]; then
    # Recover a previous bot merge interrupted just before publisher dispatch.
    recent="$(gh pr list --base main --state merged --limit 100 --json number,title,headRefName,mergedAt --jq '[.[]|select(.title=="Bryan verified source refresh" and (.headRefName|test("^automation/bryan-verified-[0-9]+$")))]|sort_by(.mergedAt)|last|.number // empty')"
    [[ -z "$recent" ]] || deploy_merged "$recent"
    return
  fi
  [[ -s "$patch" ]] || { echo "::error::Pending Bryan PR no longer matches today's proven changes; preserve for review."; return 1; }
  # Source scan and deterministic tests precede any write. No paid writer, no direct production write.
  node --test scripts/data/validate-bryan-authority.test.mjs scripts/events/refresh-bryan-operator-records.test.mjs scripts/events/refresh-bryan-evergreen.node-test.mjs
  git config user.name 'github-actions[bot]'
  git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
  if [[ "$count" == 0 ]]; then
    branch="automation/bryan-verified-$GITHUB_RUN_ID"
    git switch -c "$branch"
    git add -- "${allowed[@]}"
    git commit -m "data: apply verified Bryan source changes"
    git push origin "$branch"
    gh pr create --base main --head "$branch" --title "$title" --body "Only deterministic changes supported by exact first-party evidence. Scope, native protection and signed production acceptance required. Research: $GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID"
    pr="$(gh pr view "$branch" --json number --jq .number)"
  else
    pr="$(jq -r '.[0].number' <<< "$pending")"
    branch="$(jq -r '.[0].headRefName' <<< "$pending")"
    head="$(jq -r '.[0].headRefOid' <<< "$pending")"
    [[ "$branch" =~ ^automation/bryan-verified-[0-9]+$ && "$head" =~ ^[0-9a-f]{40}$ ]]
    data="$(gh api "repos/$GITHUB_REPOSITORY/pulls/$pr")"
    jq -e --arg sha "$head" --arg repo "$GITHUB_REPOSITORY" --arg branch "$branch" --arg title "$title" '.head.sha==$sha and .head.ref==$branch and .head.repo.full_name==$repo and .base.ref=="main" and .title==$title and .user.login=="github-actions[bot]" and .state=="open"' <<< "$data" >/dev/null
    # Restore only local generated files; actual research patch remains in runner temp.
    git restore -- "${allowed[@]}"
    git fetch --no-tags origin "$branch"
    [[ "$(git rev-parse "origin/$branch")" == "$head" ]]
    git switch -C "$branch" "origin/$branch"
    base="$(git merge-base HEAD origin/main)"
    scope_ok "$(git diff --name-only "$base" HEAD)"
    # Current research must independently regenerate every byte changed by this pending PR.
    git diff --binary "$base" HEAD -- "${allowed[@]}" | cmp - "$patch" || { echo "::error::Pending PR differs from current source proof; do not merge."; return 1; }
    if ! git merge-base --is-ancestor origin/main HEAD; then
      git merge --no-edit origin/main || { git merge --abort || true; return 1; }
      git diff --binary origin/main HEAD -- "${allowed[@]}" | cmp - "$patch"
      git push origin "HEAD:$branch"
    fi
  fi
  head="$(git rev-parse HEAD)"
  git fetch --no-tags origin main "$branch"
  [[ "$(git rev-parse "origin/$branch")" == "$head" ]]
  git merge-base --is-ancestor origin/main HEAD
  scope_ok "$(git diff --name-only origin/main HEAD)"
  git diff --binary origin/main HEAD -- "${allowed[@]}" | cmp - "$patch"
  release_clear || { local rc=$?; if [[ "$rc" == 1 ]]; then [[ -z "${GITHUB_OUTPUT:-}" ]] || echo "deferred=true" >> "$GITHUB_OUTPUT"; return 0; fi; return "$rc"; }
  # Both native workflows are independently required. Existing failure is not rerun.
  native_proof validate.yml "$branch" "$head" >"$RUNNER_TEMP/bryan-validate-id" &
  local vp=$!
  native_proof merge-gate.yml "$branch" "$head" >"$RUNNER_TEMP/bryan-gate-id" &
  local gp=$!
  local ok=true
  wait "$vp" || ok=false
  wait "$gp" || ok=false
  [[ "$ok" == true ]]
  gate_run="$(cat "$RUNNER_TEMP/bryan-gate-id")"
  [[ "$gate_run" =~ ^[0-9]+$ ]]
  git fetch --no-tags origin main "$branch"
  [[ "$(git rev-parse "origin/$branch")" == "$head" ]]
  git merge-base --is-ancestor origin/main HEAD || { echo "::error::Main advanced during exact native checks; recover with fresh source proof."; return 1; }
  release_clear || { local rc=$?; if [[ "$rc" == 1 ]]; then [[ -z "${GITHUB_OUTPUT:-}" ]] || echo "deferred=true" >> "$GITHUB_OUTPUT"; return 0; fi; return "$rc"; }
  # Same genuine native protected status propagation as existing editorial finisher:
  # dispatch event itself does not publish the PR-only supplemental status.
  gh api --method POST "repos/$GITHUB_REPOSITORY/statuses/$head" -f state=success -f context='Required merge gate' -f description='Canonical exact-head Required merge gate passed' -f target_url="$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$gate_run" >/dev/null
  gh pr merge "$pr" --merge --auto --match-head-commit "$head"
  for i in $(seq 1 24); do
    data="$(gh api "repos/$GITHUB_REPOSITORY/pulls/$pr")"
    [[ "$(jq -r .head.sha <<< "$data")" == "$head" ]]
    if [[ "$(jq -r .merged <<< "$data")" == true ]]; then deploy_merged "$pr"; return; fi
    sleep 5
  done
  echo "::error::Protected auto-merge not complete; leave original PR for scheduled recovery."
  return 1
}
if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then main "$@"; fi
