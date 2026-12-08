// Rights-cleared, exact-source photographs served as smaller local renditions.
// The source fixtures retain their original URL, author, and license.
import records from '../data/palestine-railroad-reviewed-images.json' with { type: 'json' };

export function reviewedPalestineRailroadImage(src: string, sizes = '100vw') {
  try {
    let url = new URL(src, 'https://texasdefined.com');
    if (url.origin === 'https://texasdefined.com' && url.pathname === '/media/remote') {
      if ([...url.searchParams.keys()].join(',') !== 'url' || url.hash) return undefined;
      url = new URL(url.searchParams.get('url') ?? '');
    }
    if (url.origin !== 'https://commons.wikimedia.org' || url.username || url.password || url.hash || !/^\?width=(?:1280|1600)$/.test(url.search)) return undefined;
    const pathname = decodeURIComponent(url.pathname);
    const prefix = '/wiki/Special:Redirect/file/';
    if (!pathname.startsWith(prefix)) return undefined;
    const file = pathname.slice(prefix.length).replaceAll(' ', '_');
    const record = records.find(r => r.file === file);
    if (!record) return undefined;
    const largest = record.derivatives[record.derivatives.length - 1];
    return { src: largest.path, width: largest.width, height: largest.height, srcSet: (record.deliveryDerivatives ?? record.derivatives).map(d => `${d.path} ${d.width}w`).join(', '), sizes, sourceUrl: record.sourceUrl, licenseUrl: record.licenseUrl, author: record.author };
  } catch { return undefined; }
}
