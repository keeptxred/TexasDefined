/** Group TPWD calendar presentation by recurring official program and location.
 * Records remain ungrouped in the source inventory and per-day calendar counts,
 * so date filters and trip-date matching stay exact.
 */
export interface CalendarGroupingItem {
  id: string;
  title: string;
  startDate: string;
  venueId?: string;
  sourceName?: string;
  officialEventUrl: string;
}

export function groupTpwdRecurringCalendarRecords<T extends CalendarGroupingItem>(records: readonly T[]) {
  const groups = new Map<string, { record: T; dates: string[] }>();
  for (const [index, record] of records.entries()) {
    const isTpwd = record.sourceName === "Texas Parks and Wildlife Department";
    const key = isTpwd
      ? ["tpwd", record.officialEventUrl, record.venueId ?? "", record.title.trim().toLocaleLowerCase("en-US")].join(":")
      : "event:" + index;
    const group = groups.get(key);
    if (group) {
      if (!group.dates.includes(record.startDate)) group.dates.push(record.startDate);
      if (record.startDate < group.record.startDate) group.record = record;
    } else {
      groups.set(key, { record, dates: [record.startDate] });
    }
  }
  return [...groups.values()]
    .map(group => ({ ...group, dates: group.dates.sort() }))
    .sort((a, b) => a.record.startDate.localeCompare(b.record.startDate) || a.record.title.localeCompare(b.record.title));
}
