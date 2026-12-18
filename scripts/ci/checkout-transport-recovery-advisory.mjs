/* Caller must obtain complete, attempt-scoped step/job metadata and only the checkout
 * group’s runner error annotations, never scan workflow stdout for embedded commands.
 * Advisory only. Re-read current state before any operator-approved retry. GitHub’s
 * default single-pending concurrency can replace a newer queued deploy; rerun POST
 * has no atomic expected-main/attempt fence. Do not wire to actions:write. */
// Offline proposal only. No workflow hook, credentials, network, or action write.
export function eligibleForOperatorReview(input) {
  const {run, currentSha, activeReleases, attemptJobs, steps, checkoutErrors, complete} = input ?? {};
  if (complete !== true || !/^[a-f0-9]{40}$/.test(currentSha ?? "") ||
      run?.path !== ".github/workflows/deploy-production.yml" ||
      run.head_branch !== "main" || run.head_sha !== currentSha ||
      run.status !== "completed" || run.conclusion !== "failure" || run.run_attempt !== 1 ||
      !Array.isArray(activeReleases) || activeReleases.length ||
      !Array.isArray(attemptJobs) || attemptJobs.filter(j=>j?.name==="deploy" && j.conclusion==="failure").length !== 1 ||
      attemptJobs.some(j=>!(j?.name==="deploy" && j.conclusion==="failure") && j?.conclusion!=="skipped") ||
      steps?.[0]?.name !== "Set up job" || steps[0]?.conclusion !== "success" ||
      steps[1]?.name !== "Check out repository" || steps[1]?.conclusion !== "failure") return false;
  const postCheckout = new Set(["Publish validation result", "Publish build result",
    "Publish bundle budget result", "Publish built Worker SSR smoke result", "Publish current production health result",
    "Publish Cloudflare deploy result", "Upload statewide financial discovery diagnostics",
    "Publish live verification result", "Publish IndexNow advisory result", "Summarize production pipeline",
    "Publish final production status", "Post Check out repository", "Complete job"]);
  if (steps.length < 4 || steps.at(-1)?.name !== "Complete job" ||
      !steps.slice(2).every(s => s?.conclusion === "skipped" || postCheckout.has(s?.name))) return false;
  if (!Array.isArray(checkoutErrors) || checkoutErrors.length < 2 ||
      checkoutErrors.at(-1) !== "The process '/usr/bin/git' failed with exit code 128") return false;
  const transient = /^(?:error: RPC failed; curl 56 (?:GnuTLS recv error \(-9\): Error decoding the received TLS packet\.|Recv failure: Connection reset by peer)|error: \d+ bytes of body are still expected|fatal: early EOF|fatal: fetch-pack: invalid index-pack output|fatal: unable to access 'https:\/\/github\.com\/keeptxred\/TexasDefined\/': Failed to connect to github\.com port 443 after \d+ ms: Could not connect to server)$/;
  return checkoutErrors.slice(0,-1).every(error => typeof error === "string" && transient.test(error)) &&
    checkoutErrors.some(error => /^(?:error: RPC failed; curl 56|fatal: unable to access )/.test(error));
}
