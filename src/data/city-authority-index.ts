export const CITY_AUTHORITY_INDEX = [
  { name: 'Bryan', slug: 'bryan' },
  { name: 'Alvin', slug: 'alvin' },
  { name: 'Van', slug: 'van' },
  { name: 'Vernon', slug: 'vernon' },
  { name: 'Houston', slug: 'houston' },
  { name: 'Dallas', slug: 'dallas' },
  { name: 'Del Rio', slug: 'del-rio' },
  { name: 'Fort Worth', slug: 'fort-worth' },
  { name: 'Austin', slug: 'austin' },
  { name: 'San Antonio', slug: 'san-antonio' },
  { name: 'El Paso', slug: 'el-paso' },
  { name: 'Arlington', slug: 'arlington' },
  { name: 'Hurst', slug: 'hurst' },
  { name: 'Corpus Christi', slug: 'corpus-christi' },
  { name: 'Plano', slug: 'plano' },
  { name: 'Lubbock', slug: 'lubbock' },
] as const;

export const CITY_AUTHORITY_SLUGS: ReadonlySet<string> = new Set(CITY_AUTHORITY_INDEX.map((city) => city.slug));

export function cityAuthorityPath(slug: string) {
  return `/city/${slug}`;
}
