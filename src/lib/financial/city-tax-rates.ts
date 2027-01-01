export type CityRow = [id: string, name: string, counties: string[], total: number | null, nnr: number | null, voter: number | null, mo: number | null, debt: number | null, flags: string[], unitSlug: string];
export type CityYear = { year: number; sourceUrl: string; sourceSha256: string; sourceBytes: number; summaryCount: number; detailCount: number; versionDates: string[]; rows: CityRow[] };
export const rateSource = 'https://comptroller.texas.gov/taxes/property-tax/rates/';
export const citySourceAvailability = (year:number) => year===2021 ? 'historical-retained-source-unavailable' : 'official-source-reference';
export const citySourceLink = (snapshot:CityYear) => citySourceAvailability(snapshot.year)==='historical-retained-source-unavailable' ? rateSource+'index.php' : snapshot.sourceUrl;
export const truthSource = 'https://comptroller.texas.gov/taxes/property-tax/truth-in-taxation/';
export const slugCounty = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const safeRate = (row?: CityRow) => row && !row[8].some(x => ['not-fully-reported','summary-detail-difference','zero-or-missing-adopted'].includes(x)) ? row[3] : null;
export const delta = (a: number | null | undefined, b: number | null | undefined) => a == null || b == null ? null : a - b;
export const nnrDelta = (row: CityRow) => row[4] && row[4] > 0 ? delta(safeRate(row), row[4]) : null;
export const estimate = (row: CityRow, taxable: number) => safeRate(row) == null || !Number.isFinite(taxable) || taxable < 0 ? null : taxable * safeRate(row)! / 100;
export const fmtRate = (n: number | null | undefined) => n == null ? 'Not reported' : n.toFixed(6);
export const fmtDelta = (n: number | null | undefined) => n == null ? '—' : (n > 0 ? '+' : '') + n.toFixed(6);
export const flagLabel = (flag: string) => ({
  'not-fully-reported': 'Starred source record: not fully reported',
  'summary-detail-difference': 'Summary/Detail rate disagreement',
  'zero-or-missing-adopted': 'Zero or missing adopted total; verify locally',
  'zero-or-missing-nnr': 'Zero or missing no-new-revenue benchmark; verify locally',
  'zero-or-missing-voter': 'Zero or missing voter-approval benchmark; verify locally',
  'components-differ': 'Components do not reconcile to total',
}[flag] || flag);
export type SortKey = 'name' | 'county' | 'total' | 'prior' | 'change' | 'nnr' | 'nnrDiff' | 'voter' | 'mo' | 'debt';
export function findRows(rows: CityRow[], prior: Map<string, CityRow>, query: string, county: string, key: SortKey, ascending: boolean, comparableOnly = false) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const value = (r:CityRow): string | number | null => {
    if (key==='name') return r[1];
    if (key==='county') return r[2].join(', ');
    if (key==='prior') return safeRate(prior.get(r[0]));
    if (key==='change') return delta(safeRate(r),safeRate(prior.get(r[0])));
    if (key==='nnrDiff') return nnrDelta(r);
    if (key==='total') return safeRate(r);
    return ({nnr:r[4],voter:r[5],mo:r[6],debt:r[7]})[key] ?? null;
  };
  return rows.filter(r => (!county || r[2].includes(county)) && (!comparableOnly || safeRate(r) != null) &&
    terms.every(t => [r[0],r[1],...r[2]].join(' ').toLowerCase().includes(t)))
    .sort((a,b) => {
      const av=value(a),bv=value(b);
      if (av == null && bv != null) return 1;
      if (bv == null && av != null) return -1;
      const result=typeof av==='string' && typeof bv==='string' ? av.localeCompare(bv,'en') : typeof av==='number' && typeof bv==='number' ? av-bv : 0;
      return (ascending?result:-result) || a[1].localeCompare(b[1],'en') || a[0].localeCompare(b[0]);
    });
}
const quote = (v: string | number | null | undefined) => {
  let s=String(v ?? '');
  if (typeof v==='string' && /^[=+@\-\t\r\n]/.test(s)) s="'"+s;
  return '"'+s.replace(/"/g,'""')+'"';
};
export function cityCsv(snapshot: CityYear, rows: CityRow[], prior?: CityYear) {
  const previous = new Map(prior?.rows.map(r => [r[0],r]) ?? []);
  const columns = ['tax_year','taxing_unit_id','municipality','counties_in_detail','reported_adopted_per_100','reported_nnr_per_100','reported_voter_approval_per_100','reported_mo_per_100','reported_debt_per_100','prior_year','prior_comparable_adopted_per_100','adopted_change_per_100','adopted_minus_nnr_per_100','source_flags','source_workbook','source_sha256','source_bytes','source_version_dates','source_availability'];
  return [columns,...rows.map(r => {
    const p=safeRate(previous.get(r[0])); const d=delta(safeRate(r),p); const nd=nnrDelta(r);
    return [snapshot.year,r[0],r[1],r[2].join('; '),r[3],r[4],r[5],r[6],r[7],prior?.year,p,d==null?null:Number(d.toFixed(8)),nd==null?null:Number(nd.toFixed(8)),r[8].map(flagLabel).join('; '),snapshot.sourceUrl,snapshot.sourceSha256,snapshot.sourceBytes,snapshot.versionDates.join('; '),citySourceAvailability(snapshot.year)];
  })].map(r=>r.map(quote).join(',')).join('\r\n')+'\r\n';
}
