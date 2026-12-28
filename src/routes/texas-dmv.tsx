import { createFileRoute, notFound } from "@tanstack/react-router";
import { loadPrioritySearchPage } from "@/data/priority-search-page";
import { buildPrioritySearchHead } from "@/lib/priority-search-seo";

// PrioritySearchPage UI is intentionally delivered from texas-dmv.lazy.tsx.
const canonicalPath = "/texas-dmv";
const faq = [
  { question: "Should I visit a regional TxDMV service center or a county tax office?", answer: "Start with the county tax office for ordinary registration and title applications. TxDMV Regional Service Centers handle selected services including certified copies of titles and bonded-title eligibility." },
  { question: "Does the Texas DMV issue driver licenses?", answer: "No. Texas driver licenses and state IDs are issued by the Texas Department of Public Safety. TxDMV handles vehicle titles, registration, dealer licensing and motor-carrier services." },
  { question: "Who handles Texas vehicle registration?", answer: "TxDMV sets statewide vehicle-registration requirements and provides renewal guidance, while county tax assessor-collector offices handle many local registration transactions." },
  { question: "Where should I go for a Texas vehicle title?", answer: "Vehicle-title services are part of the TxDMV system. Use the official TxDMV resources and your county office when the transaction requires local processing." },
];

export const Route = createFileRoute("/texas-dmv")({
  loader: async () => {
    const sourceData = await loadPrioritySearchPage("texas-dmv");
    if (!sourceData) throw notFound();
    return { ...sourceData, faq };
  },
  head: ({ loaderData }) => loaderData ? buildPrioritySearchHead({
    canonicalPath,
    title: "Texas DMV: Registration, Titles & TxDMV Services",
    description: "Understand TxDMV services and how they differ from DPS. Find Texas registration, title, dealer and motor-carrier resources and the right office.",
    data: loaderData,
    about: ["Texas DMV", "TxDMV", "vehicle registration", "vehicle titles", "Texas motor vehicles"],
  }) : {},
});
