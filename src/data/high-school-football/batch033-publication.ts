import { BATCH033_FIRST_FIVE_AUTHORITY_DEPTH } from './batch033-first-five-authority-depth.ts';
import { BATCH033_SECOND_FIVE_AUTHORITY_DEPTH } from './batch033-second-five-authority-depth.ts';
import { BATCH033_THIRD_FIVE_AUTHORITY_DEPTH } from './batch033-third-five-authority-depth.ts';
import { BATCH033_FOURTH_FIVE_AUTHORITY_DEPTH } from './batch033-fourth-five-authority-depth.ts';
import { BATCH033_FIFTH_FIVE_AUTHORITY_DEPTH } from './batch033-fifth-five-authority-depth.ts';
import { BATCH033_FIRST_FIVE_PUBLICATION } from './batch033-first-five-publication.ts';
import { BATCH033_SECOND_FIVE_PUBLICATION } from './batch033-second-five-publication.ts';
import { BATCH033_THIRD_FIVE_PUBLICATION } from './batch033-third-five-publication.ts';
import { BATCH033_FOURTH_FIVE_PUBLICATION } from './batch033-fourth-five-publication.ts';
import { BATCH033_FIFTH_FIVE_PUBLICATION } from './batch033-fifth-five-publication.ts';
type Batch033EditorialCopy = {
  readonly body: readonly string[];
  readonly faq: readonly (readonly [string, string])[];
  readonly sources: readonly string[];
};
// Editorial content only. No automated route, indexability, or certification behavior.
const initial: Readonly<Record<string, Batch033EditorialCopy>> = {
  ...BATCH033_FIRST_FIVE_PUBLICATION,
  ...BATCH033_SECOND_FIVE_PUBLICATION,
  ...BATCH033_THIRD_FIVE_PUBLICATION,
  ...BATCH033_FOURTH_FIVE_PUBLICATION,
  ...BATCH033_FIFTH_FIVE_PUBLICATION,
};

type Batch033AuthorityDepth = Batch033EditorialCopy & {
  readonly county: string;
  readonly countySource: string;
  readonly watch: string;
  readonly milestones: readonly (readonly [string, string, string])[];
};
const depth: Readonly<Record<string, Batch033AuthorityDepth>> = {
  ...BATCH033_FIRST_FIVE_AUTHORITY_DEPTH,
  ...BATCH033_SECOND_FIVE_AUTHORITY_DEPTH,
  ...BATCH033_THIRD_FIVE_AUTHORITY_DEPTH,
  ...BATCH033_FOURTH_FIVE_AUTHORITY_DEPTH,
  ...BATCH033_FIFTH_FIVE_AUTHORITY_DEPTH,
};
export type Batch033Publication = Batch033AuthorityDepth;
export const BATCH033_PUBLICATION: Readonly<Record<string, Batch033Publication>> =
  Object.fromEntries(Object.entries(initial).map(([slug, page]) => {
    const details = depth[slug];
    if (!details) throw new Error(`Missing Batch 033 source depth: ${slug}`);
    return [slug, {
      ...details,
      body: [...page.body, ...details.body],
      faq: [...page.faq, ...details.faq],
      sources: [...new Set([...page.sources, ...details.sources, details.countySource, details.watch, ...details.milestones.map(([, , source]) => source)])],
    }];
  }));
