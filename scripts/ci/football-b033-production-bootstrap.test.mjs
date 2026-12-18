import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const runner='scripts/ci/verify-football-b033-production.mjs';
test('actual production browser entrypoint boots with exact pinned source data, no browser or credentials needed',()=>{
 const r=spawnSync(process.execPath,['--experimental-strip-types',runner,'--check-bootstrap'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/25 assigned identities.*no live evidence/);
 const unknown=spawnSync(process.execPath,['--experimental-strip-types',runner,'--skip-checks'],{encoding:'utf8'});
 assert.notEqual(unknown.status,0);assert.match(unknown.stderr,/Unrecognized runner arguments/);
});
test('workflow is release-triggered and original proof cannot be uploaded on a failed real run',()=>{
 const yaml=readFileSync('.github/workflows/verify-football-b033-production.yml','utf8');
 assert.match(yaml,/workflow_run:[\s\S]*?Deploy TexasDefined production[\s\S]*?types: \[completed\][\s\S]*?branches: \[main\]/);
 assert.doesNotMatch(yaml,/workflow_dispatch|continue-on-error|always\(\)/);
 assert.match(yaml,/ref: \$\{\{ github.event.workflow_run.head_sha \}\}/);
 assert.match(yaml,/resolved_sha.*TRIGGER_DEPLOY_SHA/);
 assert.ok(yaml.includes(runner+' --check-bootstrap')&&yaml.includes('node --experimental-strip-types '+runner+'\n'));
 assert.match(yaml,/id: original_evidence\n        if: success\(\)/);
 assert.match(yaml,/football-b033-25-school-live-chrome-evidence/);
});
