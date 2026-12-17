import type { FootballProgramEditorial } from './program-editorial';
import { BATCH031_PUBLICATION } from './batch031-publication.ts';
import { BATCH031_RESERVED } from './batch031-preparation-sources.ts';

export const BATCH031_PROGRAM_NAMES = ["Flower Mound Jaguars","Hebron Hawks","Marcus Marauders","The Colony Cougars","Lexington Eagles","Legacy Ranch Wranglers","Liberty Panthers","Liberty Christian Warriors","Liberty Hill Panthers","Lindale Eagles","Linden-Kildare Tigers","Lindsay Knights","Lingleville Cardinals","Little Elm Lobos","Little River Academy Bumblebees","Littlefield Wildcats","Livingston Lions","Llano Yellow Jackets","Lockhart Lions","Lockney Longhorns","Lohn Eagles","Lometa Hornets","Lone Oak Buffaloes","Longview Lobos","Pine Tree Pirates"] as const;
export const BATCH031_PROGRAM_LABELS = new Map<string, string>(BATCH031_RESERVED.map((slug, index) => [slug, BATCH031_PROGRAM_NAMES[index]]));
export function getBatch031Editorial(slug: string): FootballProgramEditorial | undefined {
  const name = BATCH031_PROGRAM_LABELS.get(slug);
  const row = BATCH031_PUBLICATION[slug];
  if (!name || !row?.watch || !row.milestones) return undefined;
  return {
    slug,
    intro: row.body[0],
    seo: { title: `${name} Football`, description: `${name} high school football guide: official visitor information, campus identity, and documented program history.` },
    schedule: { label: `${name} official athletics and event information`, sourceUrl: row.watch, sourceLabel: 'School or district athletics', verifiedAt: '2026-12-17' },
    overview: [...row.body],
    faq: row.faq.map(([question, answer]) => ({ question, answer })),
    milestones: row.milestones.map(([date, title, body, sourceUrl]) => ({ date, title, body, sourceUrl, sourceLabel: 'Official source' })),
  };
}
