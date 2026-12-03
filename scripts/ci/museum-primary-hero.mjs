/**
 * Read only the primary destination hero from server-rendered HTML.
 * Related-place cards, recommendation images and editorial body media may
 * legitimately use a placeholder without invalidating this destination's
 * independently licensed, indexable primary photograph.
 *
 * The public destination template renders a marker immediately before its
 * primary <img>. If that markup changes, fail closed: don't silently accept
 * an og:image or another page's unrelated thumbnail as proof of a hero.
 */
export function primaryDestinationHeroSrc(html) {
  const leadingHero = html.match(/<div\b[^>]*\bdata-image-fallback-label\b[^>]*>\s*<\/div>\s*<img\b[^>]*>/i)?.[0] ?? "";
  const imgTag = leadingHero.match(/<img\b[^>]*>/i)?.[0] ?? "";
  return (imgTag.match(/\bsrc=["']([^"']+)["']/i)?.[1] ?? "")
    .replace(/&amp;/gi, "&");
}

/** Primary alt belongs to the same licensed hero image, not a sidebar card. */
export function primaryDestinationHeroAlt(html) {
  const markup = html.match(/<div\b[^>]*\bdata-image-fallback-label\b[^>]*>\s*<\/div>\s*<img\b[^>]*>/i)?.[0] ?? "";
  const tag = markup.match(/<img\b[^>]*>/i)?.[0] ?? "";
  return (tag.match(/\balt=["']([^"']*)["']/i)?.[1] ?? "")
    .replace(/&quot;/gi, '"').replace(/&#(?:39|x27);/gi, "'")
    .replace(/&amp;/gi, "&").trim();
}

export function isMissingPrimaryDestinationHero(html) {
  const src = primaryDestinationHeroSrc(html);
  return !src || /(?:^|\/)texasdefined-destination-placeholder\.svg(?:[?#]|$)/i.test(src);
}

/** Alvin's reviewed derivatives must be the actual marked primary hero, not a
 * matching filename elsewhere in the page. Require the exact immutable source
 * and responsive candidates recorded in the photo provenance manifest. */
export function matchesLocalAlvinPrimaryHero(html, manifest) {
  const primary = html.match(/<div\b[^>]*\bdata-image-fallback-label\b[^>]*>\s*<\/div>\s*<img\b[^>]*>/i)?.[0] ?? "";
  const img = primary.match(/<img\b[^>]*>/i)?.[0] ?? "";
  const srcset = (img.match(/\bsrcset=["']([^"']+)["']/i)?.[1] ?? "").replace(/&amp;/gi, "&");
  const derivatives = manifest.derivatives;
  return manifest.slug === "alvin-historical-museum" && derivatives.length === 3 &&
    primaryDestinationHeroSrc(html) === derivatives.at(-1).path &&
    srcset === derivatives.map(asset => asset.path + " " + asset.width + "w").join(", ");
}
