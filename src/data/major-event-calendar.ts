import { createServerFn } from "@tanstack/react-start";

import { projectLandingCalendarResult, projectLandingGuide } from "./events/landing-payload";
import type { GlobalEventCalendarSearch } from "./events/texas-event-calendar.server";

export const getMajorEventLandingDirectory = createServerFn({ method: "POST" })
  .inputValidator((data: GlobalEventCalendarSearch) => data)
  .handler(async ({ data }) => {
    const [
      { loadMajorEventLandingDirectoryServer },
      { loadUpcomingTexasCalendarRecordsServer },
      { buildGlobalEventCalendarServer, buildTexasEventCarouselItemsServer },
    ] = await Promise.all([
      import("./major-event-directory.server"),
      import("./events/texas-event-records.server"),
      import("./events/texas-event-calendar.server"),
    ]);
    const records = loadUpcomingTexasCalendarRecordsServer();
    const directory = loadMajorEventLandingDirectoryServer();
    const calendarView = buildGlobalEventCalendarServer(records, data);
    return {
      ...directory,
      majorEventGuides: directory.majorEventGuides.map(projectLandingGuide),
      upcomingEventRecords: buildTexasEventCarouselItemsServer(records.slice(0, 12)),
      calendarView: { ...calendarView, results: calendarView.results.map(projectLandingCalendarResult) },
    };
  });
