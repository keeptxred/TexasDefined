#!/usr/bin/env bash
set -euo pipefail
export SUPABASE_URL=https://bb35-fixture.invalid
export SUPABASE_PUBLISHABLE_KEY=sb_publishable_fixture SUPABASE_SERVICE_ROLE_KEY=sb_secret_fixture
export VITE_SUPABASE_URL=https://bb35-fixture.invalid VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_fixture
export VITE_TEXASDEFINED_SUPABASE_URL=https://bb35-fixture.invalid VITE_TEXASDEFINED_SUPABASE_ANON_KEY=sb_publishable_fixture VITE_TEXASDEFINED_REMOTE_EXPLORE_ENABLED=true
CURRENT_NETNS="$(readlink /proc/self/ns/net)"
if [ -z "${BB35_PARENT_NETNS:-}" ] || [ -z "${BB35_ISOLATED_NETNS:-}" ] || [ "$CURRENT_NETNS" != "$BB35_ISOLATED_NETNS" ] || [ "$CURRENT_NETNS" = "$BB35_PARENT_NETNS" ]; then
  echo "Runner did not inherit the isolated network namespace" >&2
  exit 1
fi
ip -j link show | jq -e 'length == 1 and .[0].ifname == "lo" and .[0].link_type == "loopback" and (.[0].flags | index("LOOPBACK") != null and index("UP") != null)' >/dev/null || { echo "Runner namespace is not sole UP loopback" >&2; exit 1; }
ip -j -4 route show | jq -e 'length == 0' >/dev/null || { echo "Unexpected runner IPv4 route" >&2; exit 1; }
ip -j -6 route show default | jq -e 'length == 0' >/dev/null || { echo "Unexpected runner IPv6 default route" >&2; exit 1; }
echo "Unprivileged runner inherited isolated namespace"
test "$(git rev-parse HEAD)" = "$BB35_SOURCE"
node --test scripts/ci/battleship-offline-fixtures.test.mjs
npm run build
code=0
node scripts/ci/verify-battleship-offline-browser.mjs || code=$?
if [ "$code" -eq 42 ]; then
  node --input-type=module -e 'import {readFileSync} from "node:fs";const r=JSON.parse(readFileSync("artifacts/bb35-offline/production.json","utf8"));if(r.cases.length!==2||r.cases[1].state!=="passed"||r.cases[0].state!=="hydration-failure"||!r.cases[0].errors.some(x=>x.message.includes("React error #418")))process.exit(1)'
  NODE_ENV=development npm run build:dev
  devcode=0
  node scripts/ci/verify-battleship-offline-browser.mjs --dev || devcode=$?
  echo "Development diagnostic exit $devcode; original production-shaped local failure remains."
fi
exit "$code"
