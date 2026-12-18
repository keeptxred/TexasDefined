import { BATCH030_GROUP_1_COUNTY_EDGES } from './batch030-group-1-county-edges.ts';
import { BATCH030_GROUP_2_COUNTY_EDGES } from './batch030-group-2-county-edges.ts';
import { BATCH030_GROUP_3_COUNTY_EDGES } from './batch030-group-3-county-edges.ts';
import { BATCH030_GROUP_4_COUNTY_EDGES } from './batch030-group-4-county-edges.ts';
import { BATCH030_GROUP_5_COUNTY_EDGES } from './batch030-group-5-county-edges.ts';

export const BATCH030_COUNTY_EDGES = [
  ...BATCH030_GROUP_1_COUNTY_EDGES,
  ...BATCH030_GROUP_2_COUNTY_EDGES,
  ...BATCH030_GROUP_3_COUNTY_EDGES,
  ...BATCH030_GROUP_4_COUNTY_EDGES,
  ...BATCH030_GROUP_5_COUNTY_EDGES,
] as const;
