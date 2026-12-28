import { createFileRoute, notFound } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { loadPrioritySearchPage } from "@/data/priority-search-page";
import { buildPrioritySearchHead } from "@/lib/priority-search-seo";

const PrioritySearchPage = lazy(() =>
  import("@/components/editorial/PrioritySearchPage").then((module) => ({ default: module.PrioritySearchPage })),
);

const canonicalPath = "/replace-texas-registration-receipt";

export const Route = createFileRoute("/replace-texas-registration-receipt")({
  loader: async () => {
    const data = await loadPrioritySearchPage("replace-texas-registration-receipt");
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => loaderData ? buildPrioritySearchHead({
    canonicalPath,
    title: "How to Replace a Lost Texas Vehicle Registration Receipt",
    description: "Lost your Texas vehicle registration receipt? Learn the TxDMV duplicate-receipt process, Form VTR-275, identification and where to confirm the fee.",
    data: loaderData,
    about: ["Texas registration receipt", "Form VTR-275", "TxDMV", "vehicle registration"],
  }) : {},
  component: Page,
});

function Page() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-5 py-12 text-sm text-muted-foreground" role="status">Loading registration guide…</div>}>
      <PrioritySearchPage data={Route.useLoaderData()} />
    </Suspense>
  );
}
