#!/usr/bin/env bash
set -euo pipefail
export SUPABASE_URL=https://frontier-fixture.invalid
export SUPABASE_PUBLISHABLE_KEY=sb_publishable_fixture SUPABASE_SERVICE_ROLE_KEY=sb_secret_fixture
export VITE_SUPABASE_URL=https://frontier-fixture.invalid VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_fixture
export VITE_TEXASDEFINED_SUPABASE_URL=https://frontier-fixture.invalid VITE_TEXASDEFINED_SUPABASE_ANON_KEY=sb_publishable_fixture VITE_TEXASDEFINED_REMOTE_EXPLORE_ENABLED=true
CURRENT_NETNS="$(readlink /proc/self/ns/net)"
if [ -z "${FRONTIER_PARENT_NETNS:-}" ] || [ -z "${FRONTIER_ISOLATED_NETNS:-}" ] || [ "$CURRENT_NETNS" != "$FRONTIER_ISOLATED_NETNS" ] || [ "$CURRENT_NETNS" = "$FRONTIER_PARENT_NETNS" ]; then
  echo "Runner did not inherit the isolated network namespace" >&2
  exit 1
fi
ip -j link show | jq -e 'length == 1 and .[0].ifname == "lo" and .[0].link_type == "loopback" and (.[0].flags | index("LOOPBACK") != null and index("UP") != null)' >/dev/null || { echo "Runner namespace is not sole UP loopback" >&2; exit 1; }
ip -j -4 route show | jq -e 'length == 0' >/dev/null || { echo "Unexpected runner IPv4 route" >&2; exit 1; }
ip -j -6 route show default | jq -e 'length == 0' >/dev/null || { echo "Unexpected runner IPv6 default route" >&2; exit 1; }
echo "Unprivileged runner inherited isolated namespace"
test "$(git rev-parse HEAD)" = "$FRONTIER_SOURCE"
node --test scripts/ci/frontier-offline-fixtures.test.mjs
node scripts/data/validate-military-history-expansion.mjs
npm run build
node scripts/ci/verify-frontier-offline-browser.mjs
