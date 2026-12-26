import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { texasDefinedBrand } from "@/brand/texasdefined";
import { LakeConroeGuide } from "@/components/fishing/LakeConroeGuide";
import { LiveLakeLevelStrip } from "@/components/fishing/LiveLakeLevelStrip";
import { ShowcaseLakeGuide } from "@/components/fishing/ShowcaseLakeGuide";
import { Container } from "@/components/layout/Container";
import { getLakeConroeCampingPageData, getLakeConroePageData } from "@/data/fishing/lake-conroe-page-data.functions";
import { LAKE_CONROE_SLUG, isLakeConroeSection, lakeConroeCanonicalPath, type LakeConroeSection } from "@/data/fishing/lake-conroe-routing";
import { isShowcaseLakeSection, isShowcaseLakeSlug, showcaseLakeCanonicalPath, type ShowcaseLakeSection } from "@/data/fishing/showcase-lake-routing";
import { getShowcaseLakePageData } from "@/data/fishing/showcase-lakes-page-data.functions";
import { isShowcaseLakeSectionIndexReady } from "@/data/fishing/showcase-section-index-readiness";
import { isLiveLakeLevelSource } from "@/data/fishing/live-lake-level-source";
import { buildMeta, canonicalLink } from "@/lib/seo";
import type { FishingGuide, FishingPlacement, FishingReport } from "@/data/fishing/types";

type LakeConroeSources = Awaited<ReturnType<typeof getLakeConroePageData>>["sources"];
const siteUrl = `https://${texasDefinedBrand.identity.domain}`;

export const Route = createFileRoute("/fishing/lakes/$slug/$section")({
  loader: async ({ context, params }) => {
    // Canonical Lake Conroe editorial sections already have fully reviewed
    // server page data. They do not use the statewide fishing repository.
    // Importing fishingLakeQuery here would eagerly assemble every fishing lake,
    // fish profile, technique, access facility and prototype even on /camping.
    if (params.slug === LAKE_CONROE_SLUG) {
      if (!isLakeConroeSection(params.section)) throw notFound();
      // Avoid hydrating an unrelated live reservoir API and heavy parser when
      // this independently sourced campground section is requested.
      const pageData = params.section === "camping"
        ? await getLakeConroeCampingPageData()
        : await getLakeConroePageData();
      let reports: FishingReport[] = [];
      let guides: FishingGuide[] = [];
      if (params.section === "reports" || params.section === "guides") {
        const { fishingGuidesQuery, fishingLakeQuery, fishingReportsQuery } = await import("@/data/fishing/queries");
        const lake = await context.queryClient.ensureQueryData(fishingLakeQuery(params.slug));
        if (!lake) throw notFound();
        if (params.section === "reports") {
          reports = await context.queryClient.ensureQueryData(fishingReportsQuery({ lakeId: lake.id, limit: 20 }, lake));
        } else {
          guides = await context.queryClient.ensureQueryData(fishingGuidesQuery({ lakeId: lake.id, limit: 50 }));
        }
      }
      return { kind: "conroe" as const, reports, guides, pageData, section: params.section, liveLakeLevel: pageData.liveLakeLevel };
    }
    if (!isShowcaseLakeSlug(params.slug) || !isShowcaseLakeSection(params.section)) throw notFound();
    // The official TPWD report remains SSR data. Only this report route's
    // separately refreshed water-level reading is redundant on the critical path.
    const pageData = params.slug === "lake-weatherford" && params.section === "reports"
      ? await getShowcaseLakePageData({ data: { slug: params.slug, section: params.section } })
      : await getShowcaseLakePageData({ data: { slug: params.slug } });
    if (!pageData) throw notFound();
    // Editorial showcase sections are fully sourced by pageData. Loading
    // fishingLakeQuery on every visitor request imports the entire statewide
    // repository (lakes, species, facilities and placements), adding avoidable
    // cold-SSR memory pressure. Stamford /nearby has shown an HTTP 500 in production.
    // Fetch the catalog only for report and guide inventory sections.
    let reports: FishingReport[] = [];
    let guides: FishingGuide[] = [];
    let placements: FishingPlacement[] = [];
    if (params.section === "reports" || params.section === "guides") {
      const { fishingGuidesQuery, fishingLakeQuery, fishingPlacementsQuery, fishingReportsQuery } = await import("@/data/fishing/queries");
      const lake = await context.queryClient.ensureQueryData(fishingLakeQuery(params.slug));
      if (!lake) throw notFound();
      [reports, guides, placements] = await Promise.all([
        params.section === "reports" ? context.queryClient.ensureQueryData(fishingReportsQuery({ lakeId: lake.id, limit: 20 }, lake)) : Promise.resolve([]),
        params.section === "guides" ? context.queryClient.ensureQueryData(fishingGuidesQuery({ lakeId: lake.id, limit: 50 })) : Promise.resolve([]),
        params.section === "guides" ? context.queryClient.ensureQueryData(fishingPlacementsQuery({ lakeId: lake.id, limit: 20 })) : Promise.resolve([]),
      ]);
    }
    return { kind: "showcase" as const, reports, guides, businesses: [], placements, pageData, section: params.section, liveLakeLevel: pageData.liveLakeLevel };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Fishing guide unavailable" }, { name: "robots", content: "noindex, nofollow" }] };
    // Do not index thin report/guide sections until real dated reports or verified guides are present.
    const unfilledSection = (loaderData.section === "reports" && loaderData.reports.length === 0)
      || (loaderData.section === "guides" && !loaderData.guides.some((guide) => guide.verifiedListing));
    const hasStandaloneAuthority = loaderData.kind !== "showcase"
      || isShowcaseLakeSectionIndexReady(loaderData.pageData, loaderData.section);
    const robots = unfilledSection || !hasStandaloneAuthority ? "noindex, follow" : undefined;
    if (loaderData.kind === "conroe") {
      const { section, pageData } = loaderData;
      const page = pageData.sections.find((item) => item.slug === section);
      if (!page) return { meta: [{ title: "Fishing guide unavailable" }, { name: "robots", content: "noindex, nofollow" }] };
      const canonicalPath = lakeConroeCanonicalPath(section);
      const url = `${siteUrl}${canonicalPath}`;
      const overviewUrl = `${siteUrl}${lakeConroeCanonicalPath()}`;
      const sourceDate = (section === "camping" || section === "nearby" || section === "regulations") ? pageData.sectionResearch.reviewedAt : pageData.verifiedAt;
      const sourcesForSection = section === "camping" ? pageData.camping.map((row) => row.href)
        : section === "regulations" ? pageData.regulations.map((row) => row.sourceUrl)
        : section === "nearby" ? pageData.nearby.filter((row) => row.external).map((row) => row.href)
        : sectionCitations(section, pageData.sources);
      const webPageSchema = { "@type": "WebPage", "@id": url, url, name: page.title, description: page.description, isPartOf: { "@id": `${siteUrl}/#website` }, about: { "@id": `${overviewUrl}#reservoir` }, breadcrumb: { "@id": `${url}#breadcrumbs` }, dateModified: sourceDate, citation: [...new Set(sourcesForSection)] };
      const breadcrumbSchema = { "@type": "BreadcrumbList", "@id": `${url}#breadcrumbs`, itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: siteUrl }, { "@type": "ListItem", position: 2, name: "Fishing", item: `${siteUrl}/fishing` }, { "@type": "ListItem", position: 3, name: pageData.overview.name, item: overviewUrl }, { "@type": "ListItem", position: 4, name: page.label, item: url }] };
      return { meta: buildMeta(texasDefinedBrand, { title: page.title, description: page.description, canonicalPath, robots }), links: [canonicalLink(texasDefinedBrand, canonicalPath)], scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@graph": [webPageSchema, breadcrumbSchema] }) }] };
    }
    const { section, pageData } = loaderData;
    const page = pageData.sections.find((item) => item.slug === section);
    if (!page) return { meta: [{ title: "Fishing guide unavailable" }, { name: "robots", content: "noindex, nofollow" }] };
    const canonicalPath = showcaseLakeCanonicalPath(pageData.slug, section);
    const url = `${siteUrl}${canonicalPath}`;
    const overviewUrl = `${siteUrl}${showcaseLakeCanonicalPath(pageData.slug)}`;
    const sourceDate = (section === "camping" || section === "nearby" || section === "regulations") ? pageData.sectionResearch?.reviewedAt ?? pageData.verifiedAt : pageData.verifiedAt;
    const sourcesForSection = section === "camping" ? pageData.camping.map((row) => row.href)
      : section === "regulations" ? pageData.regulations.map((row) => row.sourceUrl).filter((url): url is string => Boolean(url))
      : section === "nearby" ? pageData.nearby.filter((row) => row.external).map((row) => row.href)
      : showcaseSectionCitations(section, pageData.sources);
    const webPageSchema = { "@type": "WebPage", "@id": url, url, name: page.title, description: page.description, isPartOf: { "@id": `${siteUrl}/#website` }, about: { "@id": `${overviewUrl}#reservoir` }, breadcrumb: { "@id": `${url}#breadcrumbs` }, dateModified: sourceDate, citation: [...new Set(sourcesForSection)] };
    const breadcrumbSchema = { "@type": "BreadcrumbList", "@id": `${url}#breadcrumbs`, itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: siteUrl }, { "@type": "ListItem", position: 2, name: "Fishing", item: `${siteUrl}/fishing` }, { "@type": "ListItem", position: 3, name: pageData.overview.name, item: overviewUrl }, { "@type": "ListItem", position: 4, name: page.label, item: url }] };
    return { meta: buildMeta(texasDefinedBrand, { title: page.title, description: page.description, canonicalPath, robots }), links: [canonicalLink(texasDefinedBrand, canonicalPath)], scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@graph": [webPageSchema, breadcrumbSchema] }) }] };
  },
  notFoundComponent: () => <Container className="py-24"><p className="eyebrow text-primary">Lake fishing guide</p><h1 className="mt-3 font-display text-4xl">This fishing section is not available</h1><p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">Return to the <Link to="/fishing" className="border-b border-primary text-primary">Texas fishing guide</Link>.</p></Container>,
  component: FishingLakeSectionRoute,
});

// One dated operator notice, not a generated park status or clearance.
const BASTROP_TRAIL_NOTICE_END = Date.parse("2026-12-19T06:00:00Z"); // End of Dec 18 in Texas Central time.
const BASTROP_TRAIL_NOTICE_SOURCE = "https://lcraparks.com/parks/lake-bastrop-south-shore-park";
const showBastropTrailNotice = (now: number) => now < BASTROP_TRAIL_NOTICE_END;

function BastropTrailNotice() {
  // Never include this time-sensitive note in a potentially cached SSR response.
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const sync = () => setVisible(showBastropTrailNotice(Date.now()));
    sync();
    const remaining = BASTROP_TRAIL_NOTICE_END - Date.now();
    if (remaining <= 0) return;
    const timer = window.setTimeout(sync, Math.min(remaining, 2_147_483_647));
    window.addEventListener("focus", sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", sync);
    };
  }, []);
  if (!visible) return null;
  return <aside className="mx-auto max-w-5xl px-4 py-3 text-sm" aria-label="Lake Bastrop South Shore trail advisory">
    LCRA says some trails at Lake Bastrop South Shore Park may close December 18, 2026, due to a planned prescribed burn.{" "}
    <a className="underline" href={BASTROP_TRAIL_NOTICE_SOURCE}>Check the official park notice</a> before heading to the trails.
  </aside>;
}

function FishingLakeSectionRoute() {
  const data = Route.useLoaderData();
  if (data.kind === "conroe") return <>
    {data.section !== "camping" && <LiveLakeLevelStrip lakeName={data.pageData.overview.name} sourceUrl={data.pageData.sources.liveLevel.url} snapshot={data.liveLakeLevel} />}
    <LakeConroeGuide section={data.section} reports={data.reports} guides={data.guides} pageData={data.pageData} />
  </>;
  return <>
    {isLiveLakeLevelSource(data.pageData.sources.liveLevel.url) && <LiveLakeLevelStrip lakeName={data.pageData.overview.name} sourceUrl={data.pageData.sources.liveLevel.url} snapshot={data.liveLakeLevel} />}
    {data.pageData.slug === "lake-bastrop" && data.section === "camping" && <BastropTrailNotice />}
    <ShowcaseLakeGuide section={data.section} reports={data.reports} guides={data.guides} businesses={data.businesses} placements={data.placements} pageData={data.pageData} />
  </>;
}

function sectionCitations(section: LakeConroeSection, sources: LakeConroeSources) {
  if (section === "access") return [sources.tpwdAccess.url, sources.usfsCagle.url, sources.usfsScottsRidge.url, sources.usfsStubblefield.url];
  if (section === "regulations") return [sources.tpwdRegulations.url, sources.tpwdLake.url];
  if (section === "boating") return [sources.tpwdLake.url, sources.liveLevel.url, sources.sjra.url];
  if (section === "camping") return [sources.usfsCagle.url, sources.usfsScottsRidge.url, sources.usfsStubblefield.url];
  if (section === "reports") return [sources.tpwdReport.url, sources.tpwdLake.url];
  if (section === "fish") return [sources.tpwdLake.url, sources.tpwdHabitat.url];
  return [sources.tpwdLake.url, sources.twdb.url];
}

function showcaseSectionCitations(section: ShowcaseLakeSection, sources: Record<string, { url: string }>) {
  if (section === "access") return [sources.tpwdAccess.url, sources.tpwdLake.url];
  if (section === "regulations") return [sources.tpwdRegulations.url, sources.tpwdLake.url];
  if (section === "boating") return [sources.liveLevel.url, sources.tpwdLake.url];
  return [sources.tpwdLake.url];
}
