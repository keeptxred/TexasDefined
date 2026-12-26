import { lazy, Suspense } from "react";
import { createLazyFileRoute, Link } from "@tanstack/react-router";

import { AnswerSummary } from "@/components/content/AnswerSummary";
import { TexasPlaceDirectory } from "@/components/directories/TexasPlaceDirectory";
import { TEXAS_CITIES } from "@/data/texas-places";
import { stagedDfwRelocationLinks } from "@/data/staged-dfw-relocation-links";

const StatewideMunicipalityExplorer = lazy(() => import("@/components/directories/StatewideMunicipalityExplorer").then((module) => ({ default: module.StatewideMunicipalityExplorer })));
const CityRelocationComparison = lazy(() => import("@/components/relocation/CityRelocationComparison").then((module) => ({ default: module.CityRelocationComparison })));

export const Route = createLazyFileRoute("/browse/cities")({ component: CitiesDirectoryPage });

function CitiesDirectoryPage() {
  return <>
    <AnswerSummary
      eyebrow="Texas cities"
      title="How to use the Texas city directory"
      items={[
        { question: "What is this directory?", answer: `A statewide legal-municipality search and comparison, plus ${TEXAS_CITIES.length.toLocaleString("en-US")} curated directory entries with deeper relocation context where available. Distinct official Census place IDs prevent confusing places that share a name.` },
        { question: "How can I find what county a Texas city is in?", answer: "The statewide tool distinguishes official Census identity from county components when verified. The smaller curated directory identifies its editorial county and region. Use the county directory and exact-address tools for local tax, school, utility, flood and insurance context; city detail records are checked against independent public sources." },
        { question: "Can I use this to compare places to live?", answer: "Yes, as a starting point. The relocation comparison uses clearly labeled geography, setting, commute and planning information; it does not publish a hidden best-city score or treat editorial guidance as live home-price data." },
        { question: "Why does the exact address matter?", answer: "Texas mailing cities can cross county, school, utility, tax and insurance boundaries. Verify an exact address with the responsible public sources before relying on a citywide assumption." },
        { question: "Is this an official government directory?", answer: "No. Texas Defined is an independent reference and editorial guide; verify official boundaries, services and records with the relevant public agency." },
      ]}
    />
    <Suspense fallback={<p className="mx-auto max-w-6xl px-5 py-8" role="status">Loading statewide municipal data…</p>}><StatewideMunicipalityExplorer /></Suspense>
    <section aria-labelledby="dfw-address-research" className="mx-auto max-w-6xl px-5 py-8">
      <p className="eyebrow text-primary">Local relocation research examples</p>
      <h2 id="dfw-address-research" className="mt-2 font-display text-3xl">Compare an address, not just a city name</h2>
      <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">Two source-review guides in the Dallas–Fort Worth area illustrate why legal city and county boundaries matter. Use the statewide tool for comparable Census data, then follow official address-specific records.</p>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2">
        {stagedDfwRelocationLinks("directory", "cities").map(item => <li key={item.slug} className="border-t border-border pt-4"><Link to="/$kind/$slug" params={{kind:"city",slug:item.slug}} className="font-semibold text-primary underline underline-offset-4">{item.name} address-level relocation guide</Link><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p></li>)}
      </ul>
    </section>
    <Suspense fallback={null}><CityRelocationComparison /></Suspense>
    <TexasPlaceDirectory mode="cities" />
  </>;
}