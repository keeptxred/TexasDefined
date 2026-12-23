/** Editorial review dates are civil calendar dates, not viewer-local instants.
 * Use UTC for parsing/display parity between SSR and every visitor timezone. */
const formatters = new Map<boolean, Intl.DateTimeFormat>();

export function formatEditorialReviewDate(value?: string, includeDay = true): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  // Exactly two UTC display variants; reuse ICU setup on repeated renders.
  let formatter = formatters.get(includeDay);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: includeDay ? "long" : "short",
      ...(includeDay ? { day: "numeric" } : {}),
    });
    formatters.set(includeDay, formatter);
  }
  return formatter.format(date);
}
