import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

test("editorial calendar dates have identical SSR and Texas browser labels", () => {
  const program = 'import {formatEditorialReviewDate as f} from "./src/lib/editorial-review-date.ts"; console.log(JSON.stringify([f("2026-11-29"),f("2026-12-01",false),f("2024-02-29"),f("invalid"),f(undefined)]));';
  for (const TZ of ["UTC","America/Chicago","America/Denver","Pacific/Honolulu","Pacific/Auckland"]) {
    const text = execFileSync(process.execPath, ["--experimental-strip-types","--input-type=module","-e",program], {env:{...process.env,TZ},encoding:"utf8"});
    assert.deepEqual(JSON.parse(text), ["November 29, 2026","Dec 2026","February 29, 2024",null,null], TZ);
  }
});
test("destination review dates use the shared formatter and live Austin QA runs in Central Time", () => {
  for (const file of ["src/routes/destination.$slug.tsx","src/components/editorial/DestinationAuthorityGuide.tsx","src/components/editorial/DestinationCard.tsx"]) {
    assert.match(readFileSync(file,"utf8"),/formatEditorialReviewDate\(value\b/,file);
  }
  for (const file of ["scripts/ci/verify-mount-bonnell-browser.mjs","scripts/ci/verify-austin-authority-browser.mjs"]) {
    assert.match(readFileSync(file,"utf8"),/newContext\(\{timezoneId:"America\/Chicago"/,file);
  }
});
