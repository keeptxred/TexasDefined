export function exactFootballProfileRouteAlias(slug: string): string | undefined {
  return slug === 'san-antonio-legacy' ? 'southwest-legacy' : undefined;
}
