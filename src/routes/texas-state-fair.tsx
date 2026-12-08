import { createFileRoute } from "@tanstack/react-router";
import { buildPrioritySearchHead } from "@/lib/priority-search-seo";
import { jsonLd } from "@/lib/seo";

// PrioritySearchPage UI is intentionally delivered from texas-state-fair.lazy.tsx.
const canonicalPath = "/texas-state-fair";
const fairConcluded = () => Date.now() >= Date.parse("2026-10-19T00:00:00-05:00");
const seoDescription = "The 2026 State Fair of Texas concluded October 18 at Fair Park in Dallas. Review historical dates, hours, ticket prices, food, DART and next-date sources.";

export const Route = createFileRoute("/texas-state-fair")({
  loader: async () => {
    const { stateFairData, faq } = await import("@/data/state-fair-guide-data");
    return {
      ...stateFairData,
      faq,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const base = buildPrioritySearchHead({
      canonicalPath,
      title: "State Fair of Texas 2026: Dates, Hours, Schedule & Tickets",
      description: seoDescription,
      data: loaderData,
      about: ["State Fair of Texas", "Fair Park", "Dallas events", "Big Tex", "Texas State Fair food"],
    });
    return {
      ...base,
      scripts: [
        ...base.scripts,
        jsonLd(fairConcluded()
          ? { "@context": "https://schema.org", "@type": "WebPage", about: { "@type": "Thing", name: "State Fair of Texas", sameAs: "https://bigtex.com/" } }
          : {
          "@context": "https://schema.org",
          "@type": "Event",
          name: "2026 State Fair of Texas",
          startDate: "2026-09-25",
          endDate: "2026-10-18",
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          location: {
            "@type": "Place",
            name: "Fair Park",
            address: {
              "@type": "PostalAddress",
              streetAddress: "3809 Grand Avenue",
              postalCode: "75210",
              addressLocality: "Dallas",
              addressRegion: "TX",
              addressCountry: "US",
            },
          },
          url: "https://texasdefined.com/texas-state-fair",
          sameAs: "https://bigtex.com/",
          description: loaderData.intro,
          organizer: { "@type": "Organization", name: "State Fair of Texas", url: "https://bigtex.com/" },
        }),
      ],
    };
  },
});
