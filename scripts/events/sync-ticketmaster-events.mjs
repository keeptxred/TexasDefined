import { writeFile, rename, readFile } from 'node:fs/promises';
import { fetchTexasEvents, assertNoUnexplainedUpcomingOmissions } from './ticketmaster-discovery.mjs';

try {
  const catalog = await fetchTexasEvents({ apiKey: process.env.TICKETMASTER_API_KEY, trackingBase: process.env.TICKETMASTER_IMPACT_BASE_URL });
  const target = 'src/data/generated/ticketmaster-events.json';
  const previous = JSON.parse(await readFile(target, 'utf8'));
  assertNoUnexplainedUpcomingOmissions(previous, catalog);
  await writeFile(`${target}.tmp`, `${JSON.stringify(catalog)}\n`);
  await rename(`${target}.tmp`, target);
  console.log(`Refreshed ${catalog.events.length} Ticketmaster Texas events.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
