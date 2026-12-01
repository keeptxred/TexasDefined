// Exact owner-reviewed image identities, not filename substrings or a generic substitute.
import records from "./austin-reviewed-image-sources.json";
export const AUSTIN_REVIEWED_SLUGS = new Set(records.map((r) => r.slug));
const base = "/images/editorial/optimized/austin-v1";
export function reviewedAustinImage(slug: string, src: string, kind: "hero" | "gallery") {
  const record = records.find((r) => r.slug === slug && r.kind === kind);
  if (!record) return undefined;
  try {
    let original = new URL(src, "https://texasdefined.com");
    if (original.origin === "https://texasdefined.com" && original.pathname === "/media/remote") {
      if ([...original.searchParams.keys()].join(",") !== "url") return undefined;
      original = new URL(original.searchParams.get("url") ?? "");
    }
    if (original.origin !== "https://commons.wikimedia.org" ||
        original.username || original.password || original.hash ||
        decodeURIComponent(original.pathname) !== "/wiki/Special:Redirect/file/" + record.file ||
        original.search !== "?width=" + record.sourceWidth) return undefined;
    const url = (width: number) => `${base}/${slug}-${kind}-${width}.webp`;
    return { src: url(record.widths.at(-1)!), srcSet: record.widths.map(w => url(w) + " " + w + "w").join(", "), sizes: kind === "hero" ? "100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" };
  } catch { return undefined; }
}
