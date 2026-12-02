import assert from "node:assert/strict";
import test from "node:test";
import { groupTpwdRecurringCalendarRecords } from "../../src/data/events/tpwd-recurring-groups.ts";

const tpwd = (title, startDate, park = "brazos-bend", url = "https://tpwd.texas.gov/calendar/brazos-bend/birding-hike") => ({
  id: "tpwd:" + park + ":" + title + ":" + startDate,
  title, startDate, venueId: "destination:" + park,
  sourceName: "Texas Parks and Wildlife Department", officialEventUrl: url,
});

test("recurring TPWD programs appear once with distinct scheduled dates", () => {
  const rows = [
    tpwd("Birding Hike", "2026-12-04"),
    tpwd("Birding Hike", "2026-12-11"),
    tpwd("Birding Hike", "2026-12-18"),
    tpwd("Birding Hike", "2026-12-18"),
  ];
  const groups = groupTpwdRecurringCalendarRecords(rows);
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].dates, ["2026-12-04", "2026-12-11", "2026-12-18"]);
  assert.equal(rows.length, 4, "source inventory must stay untouched");
});

test("never group same-named activities at distinct locations or programs", () => {
  const data = [
    tpwd("Star Party", "2026-12-04", "brazos-bend", "https://tpwd.texas.gov/calendar/brazos-bend/star-party"),
    tpwd("Star Party", "2026-12-04", "davis-mountains", "https://tpwd.texas.gov/calendar/davis-mountains/star-party"),
    tpwd("Star Party", "2026-12-05", "brazos-bend", "https://tpwd.texas.gov/calendar/brazos-bend/other-star-party"),
  ];
  assert.equal(groupTpwdRecurringCalendarRecords(data).length, 3);
});

test("never group non-TPWD records even with matching names and official links", () => {
  const item = {...tpwd("Festival", "2026-12-05"), sourceName: "Some other organizer"};
  assert.equal(groupTpwdRecurringCalendarRecords([item, {...item,id:"another",startDate:"2026-12-06"}]).length, 2);
  assert.equal(groupTpwdRecurringCalendarRecords([item, {...item, startDate:"2026-12-06"}]).length, 2, "same legacy ID must not merge different non-TPWD events");
});

test("a selected day only groups source occurrences in that day's scope", () => {
  const records = [tpwd("Birding Hike", "2026-12-04"), tpwd("Birding Hike", "2026-12-11")];
  const filtered = records.filter(x => x.startDate === "2026-12-11");
  assert.deepEqual(groupTpwdRecurringCalendarRecords(filtered)[0].dates, ["2026-12-11"]);
});

test("groups use earliest occurrence and keep all later dates accessible", () => {
  const rows = [
    tpwd("Morning Hike", "2026-12-20", "brazos-bend", "https://tpwd.texas.gov/calendar/brazos-bend/morning-hike"),
    tpwd("Birding Hike", "2026-12-05"),
    tpwd("Morning Hike", "2026-12-07", "brazos-bend", "https://tpwd.texas.gov/calendar/brazos-bend/morning-hike"),
  ];
  const groups = groupTpwdRecurringCalendarRecords(rows);
  assert.deepEqual(groups.map(g => g.record.title), ["Birding Hike", "Morning Hike"]);
  assert.deepEqual(groups[1].dates, ["2026-12-07", "2026-12-20"]);
  assert.equal(groups[1].record.startDate, "2026-12-07");
  assert.equal(rows[0].startDate, "2026-12-20", "source input remains unchanged");
});
