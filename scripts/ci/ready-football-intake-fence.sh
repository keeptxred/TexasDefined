#!/usr/bin/env bash
# Read exact main's registry and all ready exact next intake candidates;
# read-only coordination, not a cross-workflow lock.
set -euo pipefail
repo="${1:?repository required}"
main_sha="${2:?current main SHA required}"
[[ "$repo" == keeptxred/TexasDefined && "$main_sha" =~ ^[0-9a-f]{40}$ ]]
work="$(mktemp -d "${RUNNER_TEMP:-/tmp}/ready-football-intake.XXXXXXXX")"
trap 'rm -rf -- "$work"' EXIT
git show "$main_sha:docs/football-authority/REGISTRY.json" > "$work/main.json"
git show "$main_sha:scripts/ci/editorial-football-release-fence.mjs" > "$work/fence.mjs"
gh api --paginate "repos/$repo/pulls?state=open&base=main&per_page=100" | jq -cse 'if length>0 and all(.[];type=="array") then add | map({number,state,draft,baseRef:.base.ref,baseSha:.base.sha,headRef:.head.ref,headSha:.head.sha,headRepo:.head.repo.full_name}) else error("Invalid PR page readback") end' > "$work/pulls.json"
WORK="$work" SHA="$main_sha" REPO="$repo" node --input-type=module -e 'import {readFileSync} from "node:fs";import {pathToFileURL} from "node:url";const w=process.env.WORK;const read=p=>JSON.parse(readFileSync(w+"/"+p,"utf8"));const {readyFootballIntakeCandidates}=await import(pathToFileURL(w+"/fence.mjs"));for(const p of readyFootballIntakeCandidates({registry:read("main.json"),sha:process.env.SHA,repo:process.env.REPO,pulls:read("pulls.json")}))console.log(JSON.stringify(p));' > "$work/candidates.jsonl"
while IFS= read -r pull; do
  candidate="$(jq -er .headSha <<<"$pull")"
  [[ "$candidate" =~ ^[0-9a-f]{40}$ ]]
  gh api -H 'Accept: application/vnd.github.raw+json' "repos/$repo/contents/docs/football-authority/REGISTRY.json?ref=$candidate" > "$work/candidate.json"
  decision="$(PULL="$pull" WORK="$work" SHA="$main_sha" REPO="$repo" node --input-type=module -e 'import {readFileSync} from "node:fs";import {pathToFileURL} from "node:url";const w=process.env.WORK;const read=p=>JSON.parse(readFileSync(w+"/"+p,"utf8"));const {readyFootballIntakeFence}=await import(pathToFileURL(w+"/fence.mjs"));console.log(readyFootballIntakeFence({registry:read("main.json"),sha:process.env.SHA,repo:process.env.REPO,pull:JSON.parse(process.env.PULL),candidate:read("candidate.json")}));')"
  case "$decision" in
    defer:*) printf '%s\n' "$decision"; exit 0 ;;
    allow:*) ;;
    *) echo 'Invalid exact ready intake fence result' >&2; exit 1 ;;
  esac
done < "$work/candidates.jsonl"
echo "allow: no ready exact next football intake"
