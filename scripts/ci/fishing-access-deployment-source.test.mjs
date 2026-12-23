import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import { compareIncludesSource, protectedProductionState } from "./fishing-access-deployment-source.mjs";

test("only same or ahead commits qualify as source descendants", () => {
  assert.equal(compareIncludesSource({ status: "ahead", ahead_by: 1 }), true);
  assert.equal(compareIncludesSource({ status: "identical" }), true);
  for (const status of ["behind", "diverged", "unknown", "", null]) {
    assert.equal(compareIncludesSource({ status }), false);
  }
});
test("never mistake unrelated or incomplete checks for protected production", () => {
  assert.equal(protectedProductionState({state:"success",statuses:[]}), "missing");
  assert.equal(protectedProductionState({statuses:[{context:"test",state:"success"}]}), "missing");
  assert.equal(protectedProductionState({statuses:[{context:"texasdefined-production",state:"pending"}]}), "pending");
  assert.equal(protectedProductionState({statuses:[{context:"texasdefined-production",state:"failure"}]}), "failure");
  assert.equal(protectedProductionState({statuses:[{context:"texasdefined-production",state:"success"}]}), "success");
});

const script = readFileSync(new URL("./wait-for-fishing-access-protected-production.mjs", import.meta.url), "utf8")
  .replace(/^import { compareIncludesSource, protectedProductionState }[^\n]+$/m, "");
const source = "1".repeat(40);
const next = "2".repeat(40);
const succeeding = { statuses: [{ context: "texasdefined-production", state: "success" }] };
const protectedFailure = { statuses: [{ context: "texasdefined-production", state: "failure" }] };
const branch = sha => [200, { commit: { sha } }];
const status = (result = succeeding) => [200, result];

async function run(replies, env = {}) {
  const requests = [];
  const delays = [];
  const exit = Symbol("process exit");
  let code;
  let blocked;
  const timeouts = [];
  await runInNewContext("(async () => {" + script + "\n})()", {
    compareIncludesSource,
    protectedProductionState,
    process: {
      env: { PRODUCTION_COMMIT_SHA: source, GITHUB_SHA: next, GITHUB_REPOSITORY: "owner/repo", GH_TOKEN: "selected", GITHUB_TOKEN: "fallback", ...env },
      exit(value) { code = value; throw exit; },
    },
    console: { log() {}, error() {}, warn() {} },
    AbortSignal: { timeout(ms) { timeouts.push(ms); return { throwIfAborted() {} }; } },
    setTimeout(resolve, ms) { delays.push(ms); resolve(); },
    async fetch(url, options) {
      requests.push({ url, options });
      assert.ok(replies.length, "no extra request allowed");
      const [http, body] = replies.shift();
      return { status: http, ok: http === 200, body: { async cancel() {} }, async text() { return "synthetic"; }, async json() { return body; } };
    },
  }).catch(error => { if (error !== exit) blocked = error; });
  return { requests, delays, timeouts, code, blocked, replies };
}

test("retries transient read errors with the same timeout signal; rechecks exact main", async () => {
  const x = await run([[503], [502], branch(source), status(), branch(source)]);
  assert.equal(x.code, 0);
  assert.equal(x.blocked, undefined);
  assert.deepEqual(x.delays, [1000, 2000]);
  assert.deepEqual(x.timeouts, [25000, 25000, 25000]);
  assert.ok(x.requests.slice(0, 3).every(r => r.options.signal === x.requests[0].options.signal));
  assert.deepEqual(x.requests.map(r => r.url.split("/repos/owner/repo")[1]),
    ["/branches/main", "/branches/main", "/branches/main", "/commits/" + source + "/status", "/branches/main"]);
  for (const { options } of x.requests) {
    assert.equal(options.method ?? "GET", "GET");
    assert.equal(options.headers.Authorization, "Bearer selected");
    assert.equal(options.headers.Accept, "application/vnd.github+json");
    assert.equal(options.headers["X-GitHub-Api-Version"], "2022-11-28");
  }
});

test("refuses auth, rate limit, missing and exhausted gateway responses", async () => {
  for (const http of [401, 403, 404, 429, 500]) {
    const x = await run([[http], branch(source)]);
    assert.match(x.blocked.message, new RegExp("HTTP " + http));
    assert.equal(x.requests.length, 1);
    assert.deepEqual(x.delays, []);
  }
  const x = await run([[504], [503], [502], branch(source)]);
  assert.equal(x.code, undefined);
  assert.match(x.blocked.message, /HTTP 502/);
  assert.equal(x.requests.length, 3);
});

test("moving main cannot inherit prior SHA success; diverged and failed protected states refuse", async () => {
  const x = await run([branch(source), status(), branch(next), branch(next), [200, { status: "diverged" }]]);
  assert.equal(x.code, 1);
  assert.match(x.requests.at(-1).url, /\/compare\//);
  assert.equal(x.blocked, undefined);
  const failed = await run([branch(source), status(protectedFailure), branch(source)]);
  assert.equal(failed.code, 1);
  assert.equal(failed.requests.length, 2);
  assert.deepEqual(failed.delays, []);
});

test("fallback runner SHA and token still work; missing token fails before network", async () => {
  const x = await run([branch(next), status(), branch(next)], { PRODUCTION_COMMIT_SHA: "", GH_TOKEN: "" });
  assert.equal(x.code, 0);
  assert.equal(x.requests[0].options.headers.Authorization, "Bearer fallback");
  assert.match(x.requests[1].url, new RegExp(next));
  const missing = await run([], { GH_TOKEN: "", GITHUB_TOKEN: "" });
  assert.equal(missing.code, 2);
  assert.equal(missing.requests.length, 0);
});
