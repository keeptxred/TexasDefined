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

// Full-frame byte-verified WebP variants from the exact licensed source above.
// Resize only, no crop, stock substitution or source-rights claim change.
const deliveryVariants = {
  "james-bowie-texas-alamo-life-legend": {
    "sourceSha256": "ffc48790746b215bd6871b0df8f877d44ac342cd774814d9cf37d94a6a108e2b",
    "sourceBytes": 777300,
    "sourceMime": "image/jpeg",
    "originalWidth": 1920,
    "originalHeight": 2754,
    "delivery": [
      {
        "path": "/images/editorial/optimized/held-bowie-knife-640.webp",
        "width": 640,
        "height": 918,
        "bytes": 61724,
        "sha256": "110f20ed2f0817b9c75012fb235a4a333d1f1438457a0ca229ff0a4400d92dfb"
      },
      {
        "path": "/images/editorial/optimized/held-bowie-knife-1200.webp",
        "width": 1200,
        "height": 1721,
        "bytes": 204272,
        "sha256": "7953ead7f5af9fe7ba398a2ca7a15066878eaf8e81cb46b38bd8571991ede7ab"
      }
    ]
  },
  "audie-murphy-texas-war-hero-actor": {
    "sourceSha256": "e7cb771215d3d5b28271f60055dc6c8df0450f5822eaf5555ae037ed216d0537",
    "sourceBytes": 363882,
    "sourceMime": "image/jpeg",
    "originalWidth": 1104,
    "originalHeight": 1600,
    "delivery": [
      {
        "path": "/images/editorial/optimized/held-audie-murphy-640.webp",
        "width": 640,
        "height": 928,
        "bytes": 97772,
        "sha256": "c9dd643983492a6287b573f42df4c83c489ff9adf4d73bc2431564038eb6b437"
      },
      {
        "path": "/images/editorial/optimized/held-audie-murphy-1104.webp",
        "width": 1104,
        "height": 1600,
        "bytes": 218602,
        "sha256": "e38d961616179335d80bf8639467b0adf15ca837d042f419d1ffd8c1c300a1dc"
      }
    ]
  }
} as const;

export function heldHistoryResponsiveHeroFor(slug: string, source: string) {
  const evidence = heldHistoryHeroEvidenceFor(slug, source);
  if (!evidence) return null;
  const record = deliveryVariants[slug as keyof typeof deliveryVariants];
  const largest = record.delivery[record.delivery.length-1];
  return { src: largest.path, srcSet: record.delivery.map(v=>`${v.path} ${v.width}w`).join(", "), sizes: "100vw", ...record };
}

export function applyReviewedHeldHistoryHeroMetadata(article: Article): Article {
  if (article.brandId !== "texasdefined") return article;
  const evidence = heldHistoryHeroEvidenceFor(article.slug, article.hero.src);
  if (!evidence || (article.hero.width === evidence.width && article.hero.height === evidence.height && article.hero.alt === evidence.alt)) return article;
  return { ...article, hero: { ...article.hero, width: evidence.width, height: evidence.height, alt: evidence.alt } };
}
