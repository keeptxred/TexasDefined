/**
 * TPWD lists individual occurrences under /calendar/{park}/{program}/{date}.
 * Some dated URLs are not resolvable (404), especially for repeating programs.
 * The first-party program page without /{date} is the stable official detail URL.
 * Retain the dated occurrence URL only as an internal stable identity.
 */
export function tpwdProgramPageUrl(occurrenceUrl: string): string | undefined {
  const match = /^(https:\/\/tpwd\.texas\.gov\/calendar\/[a-z0-9-]+\/(?:[^/?#]+\/){0,5}[^/?#]+)\/(20\d{2}-\d{2}-\d{2})$/.exec(occurrenceUrl);
  if (!match) return undefined;
  const day = new Date(match[2] + "T12:00:00Z");
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== match[2]) return undefined;
  return match[1];
}
