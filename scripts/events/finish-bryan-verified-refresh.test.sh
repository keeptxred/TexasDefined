#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/finish-bryan-verified-refresh.sh"
export GITHUB_REPOSITORY=keeper/fixture RUNNER_TEMP=/tmp
pass=0
expect_fail() { if "$@"; then echo "Unexpected success: $*" >&2; exit 1; fi; pass=$((pass+1)); }
scope_ok $'src/data/bryan-city-authority-profile.ts\nsrc/data/events/bryan-first-friday-2027.server.ts'; pass=$((pass+1))
expect_fail scope_ok $'src/data/events/bryan-first-friday-2027.server.ts\n.github/workflows/deploy-production.yml'
expect_fail scope_ok 'src/data/bryan-city-authority-profile.ts.bak'
mode=clear
gh(){
  if [[ "$*" == *"/actions/runs?status="* ]]; then
    case "$mode" in
      clear) printf '[{"workflow_runs":[]}]';;
      football) printf '[{"workflow_runs":[{"head_branch":"main","path":".github/workflows/verify-football-b039-production.yml"}]}]';;
      deploy) printf '[{"workflow_runs":[{"head_branch":"main","path":".github/workflows/deploy-production.yml@refs/heads/main"}]}]';;
      preview) printf '[{"workflow_runs":[{"head_branch":"preview/football-b050","path":".github/workflows/verify-football-b039-production.yml"}]}]';;
      error) return 7;;
      malformed) printf '{"unexpected":true}';;
    esac
    return
  fi
  if [[ "$1 $2" == "run list" ]]; then
    printf '[{"databaseId":321,"headSha":"abc","status":"completed","conclusion":"success","createdAt":"2026-12-21T00:00:00Z"}]'
    return
  fi
  if [[ "$*" == *"/actions/runs/321/jobs"* ]]; then
    printf '[{"jobs":[{"name":"Required merge gate","conclusion":"success"},{"name":"Required Merge Gate","conclusion":"success"}]}]'
    return
  fi
  if [[ "$*" == *"/actions/runs/321"* ]]; then
    case "$mode" in
      exact) printf '{"head_sha":"abc","head_branch":"automation/bryan-verified-1","head_repository":{"full_name":"keeper/fixture"},"event":"workflow_dispatch","status":"completed","conclusion":"success","path":".github/workflows/merge-gate.yml"}';;
      wrong) printf '{"head_sha":"different","head_branch":"automation/bryan-verified-1","head_repository":{"full_name":"keeper/fixture"},"event":"workflow_dispatch","status":"completed","conclusion":"success","path":".github/workflows/merge-gate.yml"}';;
      failed) printf '{"head_sha":"abc","head_branch":"automation/bryan-verified-1","head_repository":{"full_name":"keeper/fixture"},"event":"workflow_dispatch","status":"completed","conclusion":"failure","path":".github/workflows/merge-gate.yml"}';;
    esac
    return
  fi
  echo "Unexpected Github call $*" >&2; return 1
}
release_clear; pass=$((pass+1))
mode=football; expect_fail release_clear
mode=deploy; expect_fail release_clear
mode=preview; release_clear; pass=$((pass+1))
mode=error; expect_fail release_clear
mode=malformed; expect_fail release_clear
mode=exact; [[ "$(native_proof merge-gate.yml automation/bryan-verified-1 abc)" == 321 ]]; pass=$((pass+1))
mode=wrong; expect_fail native_proof merge-gate.yml automation/bryan-verified-1 abc
mode=failed; expect_fail native_proof merge-gate.yml automation/bryan-verified-1 abc
echo "$pass lifecycle controls passed"
