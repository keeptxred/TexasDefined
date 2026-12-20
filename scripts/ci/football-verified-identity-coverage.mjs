// This helper deliberately accepts authoritative runtime rows, not source text.
const statuses = new Set(['VERIFIED', 'DEPLOYED', 'MERGED', 'IMPLEMENTED']);
export function validateVerifiedIdentityCoverage(identities, schoolRecords) {
  const seen = new Set(), duplicates = new Set(), verified = new Set();
  for (const row of identities) {
    if (!row?.slug) continue;
    if (seen.has(row.slug)) duplicates.add(row.slug);
    seen.add(row.slug);
    if (typeof row.mascot === 'string' && row.mascot.trim() && typeof row.sourceUrl === 'string' && row.sourceUrl.trim()) {
      verified.add(row.slug);
    }
  }
  const missing = schoolRecords
    .filter(row => statuses.has(row.status) && !verified.has(row.slug))
    .map(row => row.slug)
    .sort();
  return { duplicates: [...duplicates].sort(), missing };
}
