import { texasDefinedBrand } from "@/brand/texasdefined";
import { YOUTH_HUNTING_IMAGE, YOUTH_HUNTING_SECTIONS, YOUTH_HUNTING_SOURCES } from "@/data/hunting/youth-hunting-data";
import type { HuntingAuthorityTopic } from "@/data/hunting/authority";
import { HUNTING_REGULATION_FRESHNESS } from "@/data/hunting/freshness";
import { absoluteUrl } from "@/lib/seo";

function JsonLd({ value }: { value: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(value) }} />;
}

export function HuntingHubSchema() {
  const pageUrl = absoluteUrl(texasDefinedBrand, "/hunting");
  const homeUrl = absoluteUrl(texasDefinedBrand, "/");

  return <JsonLd value={{
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#page`,
        url: pageUrl,
        name: "Texas Hunting Guide — Public Land, Licenses, Seasons & Species",
        description: "Plan hunting in Texas with guides to public land, licenses, hunter education, APH, drawn hunts, species and current-season TPWD verification.",
        dateModified: HUNTING_REGULATION_FRESHNESS.editorialUpdated,
        // Source-monitor checks alone must not advance an editorial modification date.
        isPartOf: { "@id": `${homeUrl}#website` },
        about: [
          { "@type": "Thing", name: "Texas hunting" },
          { "@type": "Thing", name: "Texas public hunting" },
          { "@type": "Thing", name: "Texas wildlife management areas" },
          { "@type": "Thing", name: "Texas hunting licenses" },
        ],
        breadcrumb: { "@id": `${pageUrl}#breadcrumbs` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumbs`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: homeUrl },
          { "@type": "ListItem", position: 2, name: "Hunting", item: pageUrl },
        ],
      },
    ],
  }} />;
}

export function HuntingTopicSchema({ topic }: { topic: HuntingAuthorityTopic }) {
  const canonicalPath = `/hunting/${topic.slug}`;
  const pageUrl = absoluteUrl(texasDefinedBrand, canonicalPath);
  const homeUrl = absoluteUrl(texasDefinedBrand, "/");
  const huntingUrl = absoluteUrl(texasDefinedBrand, "/hunting");
  const isAuthorityArticle = topic.slug === "texas-deer-hunting" || topic.slug === "turkey-hunting" || topic.slug === "youth-hunting";

  return <JsonLd value={{
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#page`,
        url: pageUrl,
        name: topic.title,
        description: topic.description,
        dateModified: topic.reviewedOn ?? HUNTING_REGULATION_FRESHNESS.lastVerified,
        isPartOf: { "@id": `${homeUrl}#website` },
        about: topic.about.map((name) => ({ "@type": "Thing", name })),
        mainEntity: { "@id": `${pageUrl}#${isAuthorityArticle ? "article" : "sections"}` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumbs` },
      },
      ...(isAuthorityArticle ? [{
        "@type": "Article",
        "@id": `${pageUrl}#article`,
        headline: topic.title,
        description: topic.description,
        image: topic.slug === "texas-deer-hunting" ? { "@type": "ImageObject", url: "https://www.fws.gov/sites/default/files/styles/max_1300x1300/public/banner_images/2021-05/White-tailed%20deer.jpg?itok=tsL8BNDt", width: 1300, height: 863, creditText: "Tom Koerner / US Fish and Wildlife Service", license: "https://www.fws.gov/media/white-tailed-deer-buck-0" } : topic.slug === "youth-hunting" ? { "@type": "ImageObject", url: YOUTH_HUNTING_IMAGE.src, width: YOUTH_HUNTING_IMAGE.width, height: YOUTH_HUNTING_IMAGE.height, creditText: YOUTH_HUNTING_IMAGE.credit, license: YOUTH_HUNTING_IMAGE.source } : { "@type": "ImageObject", url: "https://www.fws.gov/carp/carp/sites/default/files/2021-06/rio_grande_wild_turkey_pair_buffalo_lake_nwr_robert_burton_usfws.jpg", width: 1920, height: 1280, creditText: "Robert Burton / U.S. Fish & Wildlife Service", acquireLicensePage: "https://www.fws.gov/media/rio-grande-turkeys-buffalo-lake-refuge" },
        dateModified: topic.reviewedOn ?? HUNTING_REGULATION_FRESHNESS.lastVerified,
        mainEntityOfPage: { "@id": `${pageUrl}#page` },
        author: topic.slug === "texas-deer-hunting"
          ? { "@type": "Organization", name: "Texas Defined Travel & Outdoors Desk", url: absoluteUrl(texasDefinedBrand, "/authors/a-dell") }
          : { "@type": "Organization", name: "TexasDefined", url: homeUrl },
        publisher: { "@type": "Organization", name: "TexasDefined", url: homeUrl },
        about: topic.about.map((name) => ({ "@type": "Thing", name })),
        citation: topic.slug === "youth-hunting" ? [...new Set(Object.values(YOUTH_HUNTING_SOURCES))] : [...new Set([
          ...topic.sections.flatMap((section) => (section.links ?? []).filter((link) => link.external).map((link) => link.href)),
          ...(topic.slug === "texas-deer-hunting" && /^2026/.test(topic.eyebrow) ? [
            "https://tpwd.texas.gov/huntwild/hunt/public/public_hunt_drawing/hunt-area-details.phtml?OArea=AL",
            "https://tpwd.texas.gov/huntwild/hunt/public/annual_public_hunting/need-to-know/",
          ] : []),
        ])],
      }] : []),
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#sections`,
        name: `${topic.title} guide sections`,
        numberOfItems: topic.slug === "youth-hunting" ? YOUTH_HUNTING_SECTIONS.length : topic.sections.length,
        itemListElement: topic.slug === "youth-hunting"
          ? YOUTH_HUNTING_SECTIONS.map((section, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: section.label,
              url: pageUrl + "#" + section.id,
            }))
          : topic.sections.map((section, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: section.heading,
              description: section.paragraphs.join(" "),
            })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumbs`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: homeUrl },
          { "@type": "ListItem", position: 2, name: "Hunting", item: huntingUrl },
          { "@type": "ListItem", position: 3, name: topic.title, item: pageUrl },
        ],
      },
      ...(topic.faq.length ? [{
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: topic.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      }] : []),
    ],
  }} />;
}
