import type { Article } from "./types";

// Exact item-level rights and delivered image dimensions independently verified
// on the Commons file records, December 31, 2026. Never infer from a topic,
// a related file or an apparently similar filename. The Bowie thumbnail is
// 1920 × 2754; the Audie file is the original 1104 × 1600 portrait.
const reviewed = {
  "james-bowie-texas-alamo-life-legend": {
    source: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Bowie_knife%2C_blade_marked_G._Wostenholm_%26_Son%2C_Washington_Work%2C_I-XL%2C_the_real_IXL_knife%2C_The_Hunters_Companion_-_Lorenzo_de_Zavala_State_Archives_and_Library_Building_-_Austin%2C_Texas_-_DSC08363.jpg/1920px-thumbnail.jpg",
    width: 1920, height: 2754,
    alt: "2015 photograph of a Wostenholm-marked Bowie-style knife in the Lorenzo de Zavala State Archives exhibit",
    rights: {
      license: "https://creativecommons.org/publicdomain/zero/1.0/",
      acquireLicensePage: "https://commons.wikimedia.org/wiki/File:Bowie_knife%2C_blade_marked_G._Wostenholm_%26_Son%2C_Washington_Work%2C_I-XL%2C_the_real_IXL_knife%2C_The_Hunters_Companion_-_Lorenzo_de_Zavala_State_Archives_and_Library_Building_-_Austin%2C_Texas_-_DSC08363.jpg",
      creator: { "@type": "Person", name: "Daderot" },
      copyrightNotice: "CC0 1.0 public-domain dedication by Daderot; exhibit photograph from 2015, not evidence of Bowie's own knife",
    },
  },
  "audie-murphy-texas-war-hero-actor": {
    source: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Audie_Murphy.jpg",
    width: 1104, height: 1600,
    alt: "1948 U.S. Army publicity portrait of Audie Murphy in uniform with decorations",
    rights: {
      license: "https://commons.wikimedia.org/wiki/File:Audie_Murphy.jpg#Licensing",
      acquireLicensePage: "https://commons.wikimedia.org/wiki/File:Audie_Murphy.jpg",
      creator: { "@type": "Organization", name: "U.S. Army" },
      copyrightNotice: "Public domain in the United States — official U.S. Army photograph",
    },
  },
} as const;

function exactOriginalSource(source: string): string {
  if (!source.startsWith("/media/remote?") && !source.startsWith("https://texasdefined.com/media/remote?")) return source;
  try {
    const parsed = new URL(source, "https://texasdefined.com");
    if (parsed.origin !== "https://texasdefined.com" || parsed.pathname !== "/media/remote" || parsed.hash ||
      Array.from(parsed.searchParams.keys()).length !== 1 || !parsed.searchParams.has("url")) return "";
    return parsed.searchParams.get("url") || "";
  } catch { return ""; }
}

export function heldHistoryHeroEvidenceFor(slug: string, source: string) {
  if (!Object.prototype.hasOwnProperty.call(reviewed, slug)) return null;
  const evidence = reviewed[slug as keyof typeof reviewed];
  return exactOriginalSource(source) === evidence.source ? evidence : null;
}
export function applyReviewedHeldHistoryHeroMetadata(article: Article): Article {
  if (article.brandId !== "texasdefined") return article;
  const evidence = heldHistoryHeroEvidenceFor(article.slug, article.hero.src);
  if (!evidence || (article.hero.width === evidence.width && article.hero.height === evidence.height && article.hero.alt === evidence.alt)) return article;
  return { ...article, hero: { ...article.hero, width: evidence.width, height: evidence.height, alt: evidence.alt } };
}
