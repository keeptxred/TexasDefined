import { BATCH031_AUTHORITY_FIFTH_FIVE } from './batch031-authority-fifth-five.ts';
import { BATCH031_AUTHORITY_FOURTH_FIVE } from './batch031-authority-fourth-five.ts';
import { BATCH031_AUTHORITY_THIRD_FIVE } from './batch031-authority-third-five.ts';
import { BATCH031_AUTHORITY_SECOND_FIVE } from './batch031-authority-second-five.ts';
import { BATCH031_AUTHORITY_FIRST_FIVE } from './batch031-authority-first-five.ts';
import { BATCH031_FIRST_FIVE } from './batch031-first-five-editorial.ts';
import { BATCH031_SECOND_FIVE_PUBLICATION } from './batch031-second-five-publication.ts';
import { BATCH031_THIRD_FIVE_PUBLICATION } from './batch031-third-five-publication.ts';
import { BATCH031_FOURTH_FIVE_PUBLICATION } from './batch031-fourth-five-publication.ts';
import { BATCH031_FIFTH_FIVE_PUBLICATION } from './batch031-fifth-five-publication.ts';

export type Batch031Publication = {
  readonly body: readonly string[];
  readonly faq: readonly (readonly [string, string])[];
  readonly sources: readonly string[];
  readonly milestones?: readonly (readonly [date: string, title: string, detail: string, sourceUrl: string])[];
  readonly watch?: string;
};

// Only editorial public copy. Identity certification, indexing, and live routing are independent.
const firstFive = Object.fromEntries(Object.entries(BATCH031_FIRST_FIVE).map(([id, entry]) => [id, {
  body: entry.body,
  faq: entry.faq,
  sources: [...new Set([entry.campus, entry.visit, entry.staff, entry.history, entry.uil])],
}]));

export const BATCH031_PUBLICATION: Readonly<Record<string, Batch031Publication>> = {
  ...firstFive,
  ...BATCH031_SECOND_FIVE_PUBLICATION,
  ...BATCH031_THIRD_FIVE_PUBLICATION,
  ...BATCH031_FOURTH_FIVE_PUBLICATION,
  ...BATCH031_FIFTH_FIVE_PUBLICATION,
  ...BATCH031_AUTHORITY_FIRST_FIVE,
  ...BATCH031_AUTHORITY_SECOND_FIVE,
  ...BATCH031_AUTHORITY_THIRD_FIVE,
  ...BATCH031_AUTHORITY_FOURTH_FIVE,
  ...BATCH031_AUTHORITY_FIFTH_FIVE,
};
