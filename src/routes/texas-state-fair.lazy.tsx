import { createLazyFileRoute } from "@tanstack/react-router";
import { PrioritySearchPage } from "@/components/editorial/PrioritySearchPage";
import { StateFairCurrentHighlights } from "@/components/editorial/StateFairCurrentHighlights";
import { StateFair2026Results } from "@/components/editorial/StateFair2026Results";
import { StateFairHistoricalGallery, StateFairPlanningStrip } from "@/components/editorial/StateFairGuideEnhancements";

export const Route = createLazyFileRoute("/texas-state-fair")({
  component: TexasStateFairPage,
});

function TexasStateFairPage() {
  const data = Route.useLoaderData();
  const datesPassed = Date.now() >= Date.parse("2027-10-18T00:00:00-05:00");
  return (
    <PrioritySearchPage
      data={datesPassed
        ? { ...data, quickAnswer: "The published September 24–October 17, 2027 dates have passed. The 2026 State Fair concluded October 18 at Fair Park; confirm any later edition with the organizer." }
        : data}
      showSectionNumbers={false}
      titleOverride={datesPassed ? "State Fair of Texas: Visitor Guide & Archive" : "State Fair of Texas 2027: Sept. 24–Oct. 17"}
      introOverride={datesPassed
        ? "The published 2027 dates have passed. Consult the organizer for the next announced dates; the 2026 archive preserves historical costs, food and visitor planning."
        : "The official ticketing portal lists September 24–October 17, 2027, at Dallas Fair Park. The organizer’s main website still displays the 2026 dates; do not treat its old hours and prices as confirmed 2027 details. Use the ticket portal for updates and our completed 2026 season archive to plan."}
      updatedOverride="December 30, 2026"
      excludeSectionHeadings={["What is new for 2026"]}
      collapsibleOfficialSources
      officialSourcesHeading="Official State Fair sources"
      officialSourcesIntro="The organizer’s ticket portal supplies the published 2027 dates. The other sources describe the completed 2026 guide unless expressly updated; confirm future hours, prices and visitor rules with the organizer."
      afterQuickAnswer={
        <>
          <StateFairPlanningStrip />
          <StateFair2026Results />
          <StateFairCurrentHighlights />
        </>
      }
      beforeRelated={<StateFairHistoricalGallery />}
    />
  );
}
