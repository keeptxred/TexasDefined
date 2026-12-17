import { createFileRoute } from "@tanstack/react-router";

import { HOME_GARDEN_HERO } from "@/data/home-garden-hub-authority";

import { texasDefinedBrand } from "@/brand/texasdefined";
import { articlesQuery, destinationsQuery, regionsQuery } from "@/data/queries";
import type { Article, Destination } from "@/data/types";
import { buildEditorialCollectionHead, buildMeta, canonicalLink, jsonLd } from "@/lib/seo";

const description = "Plan a Texas yard and home around local weather, native plants, water use, seasonal upkeep and household preparation. Find practical guides and official sources.";
const imageAlt = HOME_GARDEN_HERO.alt;
const imageUrl = `https://texasdefined.com${HOME_GARDEN_HERO.src}`;
const imageSchema = jsonLd({
  "@context": "https://schema.org", "@type": "ImageObject",
  "@id": "https://texasdefined.com/home-garden#hero-image",
  contentUrl: imageUrl, url: imageUrl, caption: imageAlt,
  width: HOME_GARDEN_HERO.width, height: HOME_GARDEN_HERO.height,
  creditText: `Dcrjsr via Wikimedia Commons`, creator: { "@type": "Person", name: HOME_GARDEN_HERO.creator },
  copyrightNotice: "© Dcrjsr, CC BY 3.0", license: HOME_GARDEN_HERO.licenseUrl, acquireLicensePage: HOME_GARDEN_HERO.sourceUrl,
});

export const Route = createFileRoute("/home-garden")({
  head: ({ loaderData }: { loaderData?: { articles: Article[]; destinations: Destination[] } }) => {
    if (!loaderData) return { meta: buildMeta(texasDefinedBrand, { canonicalPath: "/home-garden", title: "Texas Home & Garden", description, image: HOME_GARDEN_HERO.src, imageAlt }), links: [canonicalLink(texasDefinedBrand, "/home-garden")], scripts: [imageSchema] };
    const collection = buildEditorialCollectionHead(texasDefinedBrand, {
    canonicalPath: "/home-garden",
    title: "Texas Home & Garden",
    collectionName: "Texas Home & Garden",
    description,
    image: HOME_GARDEN_HERO.src,
    imageAlt,
    breadcrumbParentName: "Texas Life",
    breadcrumbParentPath: "/texas-living",
    items: [
      ...loaderData.articles.map((article) => ({ type: "Article" as const, name: article.title, url: `/article/${article.slug}`, image: article.hero.src, description: article.dek })),
      ...loaderData.destinations.map((destination) => ({ type: "TouristAttraction" as const, name: destination.name, url: `/destination/${destination.slug}`, image: destination.hero.src, description: destination.summary })),
    ],
  });
    return { ...collection, scripts: [...collection.scripts, imageSchema] };
  },
  loader: async ({ context }): Promise<{ articles: Article[]; destinations: Destination[] }> => {
    const [articles, destinations] = await Promise.all([
      context.queryClient.ensureQueryData(articlesQuery({ category: "home-garden" })),
      context.queryClient.ensureQueryData(destinationsQuery({ category: "home-garden" })),
      context.queryClient.ensureQueryData(regionsQuery()),
    ]);
    return { articles, destinations };
  },
});
