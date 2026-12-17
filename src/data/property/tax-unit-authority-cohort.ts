import source from './tax-unit-authority-cohort.json';
import type { TexasTaxRateRecord } from './texas-tax-rates.generated';

export type TaxAuthorityRow = {
  year: number;
  totalRate: number;
  operationsRate: number | null;
  debtRate: number | null;
  roadRate: number | null;
  source: number;
};
export type TaxAuthorityLink = { label: string; url: string };
export type TaxAuthorityDossier = {
  slug: string;
  county: string;
  type: string;
  identifier: string;
  rows: TaxAuthorityRow[];
  sources: TaxAuthorityLink[];
  parcel: TaxAuthorityLink;
  insight: string;
  verify: string;
  note?: string;
  reviewedOn: string;
  recheckBy: string;
};

/** Local, display-only source dossiers; never alters the statewide rate series or calculators. */
export function getTaxUnitAuthority(latest: TexasTaxRateRecord | undefined): TaxAuthorityDossier | null {
  if (!latest) return null;
  const entry = source.records.find(item => item.slug === latest.slug
    && item.type === latest.type && latest.countySlugs.includes(item.county));
  return entry ? { ...entry, reviewedOn: source.reviewedOn, recheckBy: source.recheckBy } : null;
}
