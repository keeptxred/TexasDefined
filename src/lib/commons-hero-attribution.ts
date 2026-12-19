/**
 * Attribution metadata for an exact Wikimedia Commons image in a Destination hero.
 *
 * Only links to original file descriptions and license terms when the source is
 * a Commons file path or individually reviewed first-party derivative. No image rights are inferred from a URL alone: the
 * displayed credit must explicitly name the Commons license. This helper
 * never overrides the source's actual copyright/usage restrictions.
 */
// Local derivatives of these exact Commons files are documented in
// docs/historic-sites/IMAGE_PROVENANCE.md. Match the complete first-party path,
// author and license; no similarly named image inherits attribution.
const localCommonsHeroFiles = [
  { path: "/images/explore/historic-sites/fannin-battleground-obelisk.webp", file: "Statue_on_the_Battlefield_of_Coleto.jpg", author: "Ernest Mettendorf", license: "Public domain", licenseUrl: null },
  { path: "/images/editorial/optimized/dallas-holocaust-human-rights-museum-1200.webp", file: "Dallas_Holocaust_%26_Human_Rights_Museum_Photo.png", author: "MacTheWikiman", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  { path: "/images/explore/small-towns/goliad-courthouse-2008.webp", file: "Goliad_courthouse.jpg", author: "Larry D. Moore", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" },
] as const;

export function localCommonsHeroAttribution(src: string, credit?: string | null) {
  try {
    const url = new URL(src, "https://texasdefined.com");
    if (url.origin !== "https://texasdefined.com" || url.search || url.hash) return null;
    const photo = localCommonsHeroFiles.find((candidate) => candidate.path === url.pathname);
    const creditParts = credit?.split(" · ") ?? [];
    if (!photo || !creditParts.includes(photo.author) || !creditParts.includes(photo.license)) return null;
    return {
      sourceUrl: "https://commons.wikimedia.org/wiki/File:" + photo.file,
      licenseCode: photo.licenseUrl ? photo.license : null,
      licenseUrl: photo.licenseUrl,
    };
  } catch {
    return null;
  }
}

export function commonsHeroAttribution(src: string, credit?: string | null): {
  sourceUrl: string;
  licenseUrl: string | null;
  licenseCode: string | null;
} | null {
  const local = localCommonsHeroAttribution(src, credit);
  if (local) return local;
  try {
    const delivered = new URL(src, "https://texasdefined.com");
    const originalUrl = delivered.pathname === "/media/remote"
      ? delivered.searchParams.get("url") || src
      : src;
    const original = new URL(originalUrl);
    if (original.hostname !== "commons.wikimedia.org") return null;
    const match = original.pathname.match(/^\/wiki\/Special:Redirect\/file\/(.+)$/);
    if (!match) return null;
    const sourceUrl = "https://commons.wikimedia.org/wiki/File:" + match[1];
    const licenseCode = credit?.match(/\bCC BY(?:-SA)? [0-9]+(?:\.[0-9]+)?\b/i)?.[0] ?? null;
    const licenseUrl = licenseCode
      ? "https://creativecommons.org/licenses/" +
        (licenseCode.toUpperCase().includes("BY-SA") ? "by-sa/" : "by/") +
        (licenseCode.match(/[0-9]+(?:\.[0-9]+)?/)?.[0] ?? "") + "/"
      : null;
    return { sourceUrl, licenseCode, licenseUrl };
  } catch {
    return null;
  }
}
