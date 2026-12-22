import type { ArticleBlock } from "./types";

// This exact-slug, preimage-guarded editorial overlay corrects the remote
// article's historical claims without mutating its stored record or silently
// replacing other articles. Retain unrecognized content for editorial review.
const slug = "juan-seguin-tejano-texas-revolution";
const corrections = [
  ["He helped evacuate the Alamo, carried messages through Mexican lines and later fought at San Jacinto.",
   "He left the besieged Alamo on a courier mission and later fought at San Jacinto."],
  ["There he was compelled to serve in the Mexican military, placing him in the bitter position of fighting against the political community he had previously defended.",
   "In Mexico he took part in Adrián Woll’s September 1842 invasion of Texas, which Seguín said he did under duress. His company later fought U.S. forces during the Mexican War."],
] as const;
const legacySources = [
  "Handbook of Texas — Juan Nepomuceno Seguín: https://www.tshaonline.org/handbook/entries/seguin-juan-nepomuceno",
  "Texas State Library and Archives Commission — Giants of Texas History: https://www.tsl.texas.gov/treasures/giants",
];

export function applyReviewedSeguinRemoteCorrection(articleSlug: string, body: ArticleBlock[]): ArticleBlock[] {
  if (articleSlug !== slug) return body;
  let result = body;
  for (const [before, after] of corrections) {
    const hits = result.reduce((sum, block) =>
      sum + (block.type === "paragraph" ? block.text.split(before).length - 1 : 0), 0);
    if (hits !== 1) continue;
    result = result.map(block => block.type === "paragraph" && block.text.includes(before)
      ? { ...block, text: block.text.replace(before, after) } : block);
  }
  // The route supplies the existing governed, clickable authority-source
  // panel only if the body has no source heading. Remove only this exact
  // legacy terminal heading/list, whose identical two URLs are preserved by
  // remoteEvergreenAuthoritySources. Never discard extra or changed sources.
  const heading = result.at(-2), list = result.at(-1);
  if (heading?.type === "heading" && heading.text.trim() === "Sources and further reading"
    && list?.type === "list" && list.items.length === legacySources.length
    && list.items.every((item, i) => item.trim() === legacySources[i])) {
    result = result.slice(0, -2);
  }
  return result;
}
