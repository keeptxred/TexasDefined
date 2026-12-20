import { BATCH031_CAMPUS_COUNTY_EVIDENCE } from './batch031-campus-county-evidence.ts';
import { BATCH031_PROGRAM_LABELS } from './program-editorial-b031-loader.ts';
export const BATCH031_COUNTY_EDGES = BATCH031_CAMPUS_COUNTY_EVIDENCE.map(({ slug, county }) => {
  const name = BATCH031_PROGRAM_LABELS.get(slug);
  if (!name) throw new Error(`Missing Batch031 campus link label: ${slug}`);
  return { slug, county, name, context: `${name} football guide for the campus in this county. Check the varsity fixture for the venue.` };
});
