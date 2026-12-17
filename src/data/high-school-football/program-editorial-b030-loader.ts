import { FOOTBALL_PROGRAM_EDITORIAL_B030_GROUP_1 } from './program-editorial-b030-group-1.ts';
import { FOOTBALL_PROGRAM_EDITORIAL_B030_GROUP_2 } from './program-editorial-b030-group-2.ts';
import { FOOTBALL_PROGRAM_EDITORIAL_B030_GROUP_3 } from './program-editorial-b030-group-3.ts';
import { FOOTBALL_PROGRAM_EDITORIAL_B030_GROUP_4 } from './program-editorial-b030-group-4.ts';
import { FOOTBALL_PROGRAM_EDITORIAL_B030_GROUP_5 } from './program-editorial-b030-group-5.ts';
import type { FootballProgramEditorial } from './program-editorial';

const batch030Editorial = {
  ...FOOTBALL_PROGRAM_EDITORIAL_B030_GROUP_1,
  ...FOOTBALL_PROGRAM_EDITORIAL_B030_GROUP_2,
  ...FOOTBALL_PROGRAM_EDITORIAL_B030_GROUP_3,
  ...FOOTBALL_PROGRAM_EDITORIAL_B030_GROUP_4,
  ...FOOTBALL_PROGRAM_EDITORIAL_B030_GROUP_5,
} satisfies Record<string, FootballProgramEditorial>;

export function getBatch030Editorial(slug: string): FootballProgramEditorial | undefined {
  const editorial = (batch030Editorial as Readonly<Partial<Record<string, FootballProgramEditorial>>>)[slug];
  if (!editorial?.seo) return editorial;
  // buildMeta applies brand suffix once. The standalone editorial source keeps its source title.
  return { ...editorial, seo: { ...editorial.seo, title: editorial.seo.title.replace(/ \| Texas Defined$/, '') } };
}
