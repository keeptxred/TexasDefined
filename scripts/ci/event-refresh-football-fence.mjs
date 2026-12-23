// Read actual main's registry, and reuse the established batch-state contract.
import {readFileSync} from 'node:fs';
import {pendingFootballBatch} from './editorial-football-release-fence.mjs';
const registry = JSON.parse(readFileSync(0, 'utf8'));
const pending = pendingFootballBatch(registry.batch);
console.log(pending === null ? 'allow' : `defer: Batch ${String(pending).padStart(3,'0')} remains assigned`);
