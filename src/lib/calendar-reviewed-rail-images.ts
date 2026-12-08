// Exact two previously licensed event photographs. Keep original source and
// credit; only locally resize/re-encode the bytes for carousel card use.
import records from '../data/calendar-reviewed-rail-images.json' with { type: 'json' };

export function reviewedCalendarRailImage(src: string, sourceUrl: string, licenseUrl?: string) {
  const record = records.find(r =>
    src === 'https://commons.wikimedia.org/wiki/Special:FilePath/' + r.file + '?width=1600'
    && sourceUrl === r.sourceUrl && licenseUrl === r.licenseUrl);
  if (!record) return undefined;
  const largest = record.derivatives[1];
  return { src: largest.path, width: largest.width, height: largest.height,
    srcSet: record.deliveryDerivatives.map(d => `${d.path} ${d.width}w`).join(', '),
    sizes: '(min-width: 1024px) 400px, (min-width: 640px) calc(50vw - 24px), calc(84vw - 27px)' };
}
