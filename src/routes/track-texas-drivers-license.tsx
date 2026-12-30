import { createFileRoute, notFound } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { loadPrioritySearchPage } from "@/data/priority-search-page";
import { buildPrioritySearchHead } from "@/lib/priority-search-seo";

const PrioritySearchPage = lazy(() =>
  import("@/components/editorial/PrioritySearchPage").then((module) => ({ default: module.PrioritySearchPage })),
);

const canonicalPath = "/track-texas-drivers-license";

export const Route = createFileRoute("/track-texas-drivers-license")({
  loader: async () => {
    const data = await loadPrioritySearchPage("track-texas-drivers-license");
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => loaderData ? buildPrioritySearchHead({
    canonicalPath,
    title: "How to Track Your Texas Driver License or ID Card",
    description: "Use the official Texas DPS mailing-status tool to check whether a newly issued, renewed or replaced driver license or ID card has been mailed.",
    data: loaderData,
    about: ["Texas driver license status", "Texas DPS", "driver license mailing status", "Texas identification card"],
  }) : {},
  component: Page,
});

function Page() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-5 py-12 text-sm text-muted-foreground" role="status">Loading driver-license guide…</div>}>
      <PrioritySearchPage data={Route.useLoaderData()} afterQuickAnswer={<section aria-label="Official DPS card tracking" className="border-b border-border bg-background px-5 py-5"><div className="mx-auto max-w-6xl"><a href="https://www.dps.texas.gov/section/driver-license/wheres-my-driver-license-or-id-card" className="inline-flex min-h-11 items-center rounded-sm border border-primary px-4 py-2 font-semibold text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" rel="noopener noreferrer" target="_blank">Open official Texas DPS card-status service ↗</a><p className="mt-2 text-sm text-muted-foreground">Enter your license number and date of birth only on the government website. TexasDefined never requests them.</p></div></section>} />
    </Suspense>
  );
}
