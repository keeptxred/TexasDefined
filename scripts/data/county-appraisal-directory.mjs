// Pure exact official county contact-directory map. No individual property data.
export const DIRECTORY_URL = 'https://comptroller.texas.gov/taxes/property-tax/county-directory/';
export const MAP_PATH = 'src/data/property/county-appraisal-directory.generated.json';
const slugify = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function canonicalCountySlugs(source) {
  const literal = /const COUNTY_NAMES\s*=\s*`([^`]*)`/.exec(source)?.[1];
  if (!literal) throw new Error('Cannot read canonical county catalog');
  const slugs = literal.split('|').map(slugify).sort();
  if (slugs.length !== 254 || new Set(slugs).size !== 254) throw new Error('Canonical county catalog mismatch');
  return slugs;
}
function allowedCountyUrl(slug, value) {
  const url = new URL(value);
  const leaf = url.pathname.slice(new URL(DIRECTORY_URL).pathname.length);
  const names = new Set([slug+'.php',slug.replace(/-/g,'')+'.php']);
  if (slug === 'dimmit') names.add('dimmitt.php');
  return url.origin === new URL(DIRECTORY_URL).origin
    && url.pathname.startsWith(new URL(DIRECTORY_URL).pathname)
    && !url.search && !url.hash && !url.username && !url.password
    && names.has(leaf) && url.toString()===value;
}
export function validateCountyMap(map, slugs) {
  if (!map || Array.isArray(map) || typeof map !== 'object') throw new Error('Invalid contact directory map');
  const keys = Object.keys(map).sort();
  if (JSON.stringify(keys) !== JSON.stringify(slugs)) throw new Error('County directory identity mismatch');
  const urls = Object.values(map);
  if (new Set(urls).size !== 254 || keys.some(slug => typeof map[slug] !== 'string' || !allowedCountyUrl(slug,map[slug]))) throw new Error('Invalid or mismatched county directory URL');
  return map;
}
export function parseOfficialCountyMap(html, slugs) {
  const entries = new Map(), codes=new Set();
  const pattern=/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const m of html.matchAll(pattern)) {
    const label=m[2].replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/\s+/g,' ').trim();
    const indexed=/^(\d{3})\s+([A-Za-z .-]+)$/.exec(label);
    if(!indexed) continue;
    const code=Number(indexed[1]);
    const slug=indexed[1]==='064'&&slugify(indexed[2])==='dimmitt'?'dimmit':slugify(indexed[2]);
    if(!slugs.includes(slug)||code<1||code>254||entries.has(slug)||codes.has(code)) throw new Error('Duplicate or unknown county directory identity');
    const url=new URL(m[1],DIRECTORY_URL).toString();
    if(!allowedCountyUrl(slug,url)) throw new Error('Invalid official county directory href: '+slug);
    codes.add(code); entries.set(slug,url);
  }
  return validateCountyMap(Object.fromEntries([...entries].sort(([a],[b])=>a<b?-1:a>b?1:0)),slugs);
}
export function renderCountyMap(map) {
  return JSON.stringify(Object.fromEntries(Object.entries(map).sort(([a],[b])=>a<b?-1:a>b?1:0)),null,2)+'\n';
}
