import type { Article, ArticleBlock } from "./types";

export const AUDIE_REVIEWED_DATE = "2026-12-30";
const slug = "audie-murphy-texas-war-hero-actor";
const before = "Murphy was born in 1925 near Kingston, Texas, and grew up in a large family during the Depression.";
const after = "Murphy was born near Kingston, Texas, and grew up in a large family during the Depression. The year is disputed in the available records: the Handbook of Texas and the Texas Historical Commission use 1924; Arlington National Cemetery describes a birth certificate altered to qualify for service in 1942 when he was actually seventeen. A later congressional tribute gives 1925. This guide does not present either biographical year as independently settled.";
const legacySources = [
  "Arlington National Cemetery — Audie Murphy: https://www.arlingtoncemetery.mil/Explore/Notable-Graves/Medal-of-Honor-Recipients/World-War-II-MoH-recipients/Audie-Murphy",
  "Handbook of Texas — Audie Leon Murphy: https://www.tshaonline.org/handbook/entries/murphy-audie-leon",
];
const additions: ArticleBlock[] = [
  { type: "heading", text: "How to read three different accounts of Murphy’s service" },
  { type: "paragraph", text: "The official Medal of Honor citation reproduced by Arlington National Cemetery is an award document: it identifies Company B, the action and the reasons for recognition. It is stronger evidence for the award itself than a film adaptation or an anniversary tribute. Arlington's interpretive biography then follows his life beyond the citation. The Handbook of Texas supplies a separate account of his training, campaigns, Texas National Guard service and later career. A careful reader should use them for different questions rather than treat their summaries as interchangeable." },
  { type: "paragraph", text: "Notice the different measures of recognition: Arlington's biography counts 28 medals, including four foreign medals; the Handbook counts 33 awards, citations and decorations. Those are different described categories, not necessarily rival totals of identical objects. Neither source provides a reconciled item-by-item tally on these pages. The citation establishes the specific Medal of Honor; it does not by itself settle every superlative about the number of honors or his complete military record." },
  { type: "paragraph", text: "The date disagreement has a similar lesson. The Texas Historical Commission's historical overview and the Handbook give the same 1924 birth year; Arlington describes a change to his certificate. The January 11, 2024 Congressional Record tribute uses 1925. A ceremonial tribute is not a vital record. To resolve the original date independently would require inspecting the underlying birth registration and contemporary documentary evidence, not voting among retellings." },
  { type: "heading", text: "A North Texas research and museum trail" },
  { type: "paragraph", text: "Start with the official award citation online, then visit the Audie Murphy/American Cotton Museum in Greenville to connect his service with the agricultural community in which he grew up. The museum uses both military displays and cotton-industry material. Reading these together is particularly useful for students because it connects the economic context of a tenant-farming childhood with the later public memory of a soldier and film actor. The museum also provides a research library by advance appointment; its books and archival materials must remain on site. This is a research suggestion, not a claim that Texas Defined inspected the collection." },
  { type: "paragraph", text: "The museum is at 600 I-30 East, Greenville, Hunt County. Its Visit page provides a map and lists regular hours Tuesday through Saturday, 10 a.m. to 5 p.m., excluding major holidays. The main galleries are described by the operator as accessible, with a loan wheelchair and walker available on a first-come basis; confirm any specific access or parking requirements directly. Allow roughly one hour for an introductory self-guided visit and more time if reading displays closely. Guided groups of ten or more should arrange a visit ahead of time." },
  { type: "paragraph", text: "The current Visit and home pages list $10 for an adult and $8 for seniors and veterans. Their youth and college categories disagree with the footer, including the footer on the FAQ page; the current adult rate agrees across those pages. Confirm the price for your own group and current hours at 903-450-4502 before leaving. In particular, do not budget around one of the conflicting child or college prices. School groups can arrange a separate educational program through the museum; the operator asks schools to schedule tours at least two weeks ahead." },
  { type: "paragraph", text: "For the next stage, compare the Hunt County birthplace context with Farmersville in neighboring Collin County, where the Handbook records a funeral service and memorial. This distinguishes a birthplace and upbringing from a later community of commemoration instead of assigning his entire life to one town. A researcher who cannot travel can still compare the linked state and federal historical sources, recording which document supports each claim and marking the unresolved birth-year question." },
];
export function applyReviewedAudieRemoteCorrection(article: Article): Article {
  if (article.slug !== slug || article.brandId !== "texasdefined") return article;
  const body = article.body;
  const hits = body.reduce((sum, block) => sum + (block.type === "paragraph" ? block.text.split(before).length - 1 : 0), 0);
  const heading = body.at(-2), list = body.at(-1);
  // Exact current legacy source list only. An independently revised or changed
  // article is not overwritten on the assumption that it is the audited copy.
  if (hits !== 1 || heading?.type !== "heading" || heading.text.trim() !== "Sources and further reading" ||
      list?.type !== "list" || list.items.length !== legacySources.length ||
      !list.items.every((item, i) => item.trim() === legacySources[i])) return article;
  const corrected = body.slice(0,-2).map(block => block.type === "paragraph" && block.text.includes(before)
    ? {...block,text:block.text.replace(before,after)} : block);
  const revised = [...corrected,...additions];
  const words = revised.reduce((n,b)=>n+(b.type==='list'?b.items.join(' ').split(/\s+/).length:b.type==='image'||b.type==='shop'?0:b.text.split(/\s+/).length),0);
  return {...article,body:revised,updatedAt:article.updatedAt && article.updatedAt.slice(0,10)>AUDIE_REVIEWED_DATE ? article.updatedAt : AUDIE_REVIEWED_DATE,readingMinutes:Math.max(article.readingMinutes,Math.ceil(words/220))};
}
