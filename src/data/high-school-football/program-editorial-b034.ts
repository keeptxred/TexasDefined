import { BATCH034_CAMPUS_EVIDENCE } from './batch034-county-edges.ts';
import { BATCH034_PUBLICATION } from './batch034-publication.ts';
import type { FootballProgramEditorial } from './program-editorial.ts';

const batch034Editorial = new Map<string, FootballProgramEditorial>();
for (const { slug, name, mascot, countyName } of BATCH034_CAMPUS_EVIDENCE) {
  const article = BATCH034_PUBLICATION[slug];
  if (!article) throw new Error(`Missing sourced Batch034 football profile: ${slug}`);
  batch034Editorial.set(slug, {
    slug,
    intro: article.body[0],
    seo: {
      title: `${name} ${mascot} Football`,
      description: `${name} ${mascot} varsity football in ${countyName} County: find the official schedule, confirm the campus and check the venue before traveling.`,
    },
    schedule: {
      label: `Check ${name} varsity football schedule and updates`,
      sourceUrl: article.watch,
      sourceLabel: 'Official school, district, or athletics source',
      verifiedAt: '2026-12-17',
    },
    overview: [...article.body],
    faq: article.faq.map(([question, answer]) => ({ question, answer })),
    milestones: article.milestones.map(([date, title, sourceUrl]) => ({
      date, title, body: title, sourceUrl, sourceLabel: 'School, district, or UIL evidence',
    })),
  });
}
export function getBatch034FootballEditorial(slug: string) {
  return batch034Editorial.get(slug);
}
