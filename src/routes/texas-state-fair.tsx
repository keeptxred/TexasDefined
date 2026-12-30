import { createFileRoute } from "@tanstack/react-router";
import { buildPrioritySearchHead } from "@/lib/priority-search-seo";
import { jsonLd } from "@/lib/seo";

// PrioritySearchPage UI is intentionally delivered from texas-state-fair.lazy.tsx.
const canonicalPath = "/texas-state-fair";
const fairConcluded = () => Date.now() >= Date.parse("2027-10-18T00:00:00-05:00");
const seoDescription = "The State Fair ticketing portal lists Sept. 24–Oct. 17, 2027 at Fair Park in Dallas. Find planning links and clearly labeled historical 2026 prices and hours.";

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
      title: "State Fair of Texas 2027: Dates & Visitor Guide",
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
          name: "2027 State Fair of Texas",
          startDate: "2027-09-24",
          endDate: "2027-10-17",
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
          description: "The organizer’s official ticket portal lists September 24–October 17, 2027. Check the organizer for admission, hours and program details.",
          organizer: { "@type": "Organization", name: "State Fair of Texas", url: "https://bigtex.com/" },
        }),
      ],
    };
  },
});
