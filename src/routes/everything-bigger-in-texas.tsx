import { createFileRoute, notFound } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { loadPrioritySearchPage } from "@/data/priority-search-page";
import { buildPrioritySearchHead } from "@/lib/priority-search-seo";

const PrioritySearchPage = lazy(() =>
  import("@/components/editorial/PrioritySearchPage").then((module) => ({ default: module.PrioritySearchPage })),
);

const canonicalPath = "/everything-bigger-in-texas";

export const Route = createFileRoute("/everything-bigger-in-texas")({
  loader: async () => {
    const data = await loadPrioritySearchPage("everything-bigger-in-texas");
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => loaderData ? buildPrioritySearchHead({
    canonicalPath,
    title: "Is Everything Really Bigger in Texas? Famous Claims Fact-Checked",
    description: "Fact-check Texas size claims about King Ranch, bat colonies, the Capitol and the state's vast territory using measurable definitions and sources.",
    data: loaderData,
    about: ["everything is bigger in Texas", "Texas facts", "King Ranch", "Bracken Cave", "Texas superlatives"],
  }) : {},
  component: Page,
});

function Page() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-5 py-12 text-sm text-muted-foreground" role="status">Loading Texas culture guide…</div>}>
      <PrioritySearchPage data={Route.useLoaderData()} officialSourcesIntro="Each numerical claim above names the public agency or historical institution that supplies the underlying measurement. Check the linked source for its definition and date; comparisons and conversions are TexasDefined editorial calculations." />
    </Suspense>
  );
}
