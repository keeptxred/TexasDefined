/** Editorial review dates are civil calendar dates, not viewer-local instants.
 * Use UTC for parsing/display parity between SSR and every visitor timezone. */
export function formatEditorialReviewDate(value?: string, includeDay = true): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: includeDay ? "long" : "short",
    ...(includeDay ? { day: "numeric" } : {}),
  });
}
