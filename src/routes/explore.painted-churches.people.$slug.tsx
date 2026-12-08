import { createFileRoute, lazyRouteComponent, notFound } from "@tanstack/react-router";

import { texasDefinedBrand } from "@/brand/texasdefined";
import { buildMeta, canonicalLink, jsonLd } from "@/lib/seo";

const siteUrl = `https://${texasDefinedBrand.identity.domain}`;

export const Route = createFileRoute("/explore/painted-churches/people/$slug")({
  loader: async ({ params }) => {
    const { paintedChurchPersonBySlug } = await import("@/data/painted-church-people");
    const person = paintedChurchPersonBySlug.get(params.slug);
    if (!person) throw notFound();
    return { person };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Painted Church person unavailable" }, { name: "robots", content: "noindex, nofollow" }] };
    const { person } = loaderData;
    const canonicalPath = `/explore/painted-churches/people/${params.slug}`;
    const pageUrl = `${siteUrl}${canonicalPath}`;
    const isFlury = person.slug === "gottfried-flury";
    const description = isFlury
      ? "Gottfried (Godfrey) Flury painted St. Mary’s Church in Praha in 1895. Read about his life in Texas, the church’s artwork and the sources behind his story."
      : `${person.name}: documented role in the Texas Painted Churches, connected churches, techniques, sources and historical significance.`;
    return {
      meta: buildMeta(texasDefinedBrand, { canonicalPath, title: isFlury ? "Gottfried (Godfrey) Flury | Praha Painted Church Artist" : `${person.name} | Texas Painted Churches`, description }),
      links: [canonicalLink(texasDefinedBrand, canonicalPath)],
      scripts: [jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebPage", "@id": `${pageUrl}#webpage`, url: pageUrl, name: isFlury ? "Gottfried (Godfrey) Flury | Praha Painted Church Artist" : `${person.name} | Texas Painted Churches`, description, mainEntity: { "@id": `${pageUrl}#person` }, ...(isFlury ? { author: { "@type": "Organization", name: "Texas Defined History & Heritage Desk", url: `${siteUrl}/about` }, dateModified: "2026-11-11", citation: ["https://www.tshaonline.org/handbook/entries/flury-godfrey", "https://austinpbs.org/paintedchurches/praha", "https://atlas.thc.texas.gov/Details?atlasnumber=2083003138", "https://npgallery.nps.gov/AssetDetail/NRIS/83003138", "https://w3.biosci.utexas.edu/prc/Sabal/Praha-hist.html", "https://austinpbs.org/paintedchurches/highhill", "https://austinpbs.org/paintedchurches/filmupdates"] } : {}) },
          { "@type": "Person", "@id": `${pageUrl}#person`, name: person.name, alternateName: isFlury ? "Godfrey Flury" : undefined, birthDate: isFlury ? "1864-07-06" : undefined, deathDate: isFlury ? "1936-10-28" : undefined, birthPlace: isFlury ? { "@type": "Place", name: "Oensingen, Switzerland" } : undefined, hasOccupation: isFlury ? ["Decorative painter", "Commercial artist"] : undefined, url: pageUrl, description: person.answer, mainEntityOfPage: { "@id": `${pageUrl}#webpage` }, sameAs: isFlury ? ["https://www.tshaonline.org/handbook/entries/flury-godfrey"] : undefined, subjectOf: person.churchSlugs.map((slug) => `${siteUrl}/explore/painted-churches/${slug}`), knowsAbout: person.techniqueSlugs?.map((slug) => `${siteUrl}/explore/painted-churches/techniques/${slug}`) },
          { "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            { "@type": "ListItem", position: 2, name: "Painted Churches", item: `${siteUrl}/explore/painted-churches` },
            { "@type": "ListItem", position: 3, name: "People", item: `${siteUrl}/explore/painted-churches/people` },
            { "@type": "ListItem", position: 4, name: person.name, item: pageUrl },
          ] },
        ],
      })],
    };
  },
  component: lazyRouteComponent(() => import("@/components/editorial/PaintedChurchPersonPage"), "PersonPage"),
});
