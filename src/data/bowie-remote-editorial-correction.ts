import type { ArticleBlock } from "./types";

// Exact reviewed reader only; changed remote inputs stay untouched for review.
export const BOWIE_REVIEW_SLUG = "james-bowie-texas-alamo-life-legend";
export const BOWIE_REVIEWED_AT = "2026-12-30";
const edits = [
  [
    "His 1831 expedition in search of the legendary San Saba silver mines ended in a fierce fight with a Native raiding party and added to his frontier reputation.",
    "His 1831 search for a purported lost silver mine near San Sabá brought Bowie’s party into a violent encounter with an Indigenous group. The surviving accounts privilege the expedition’s viewpoint; they establish the encounter and public reputation, not an independent account of Indigenous intentions."
  ],
  [
    "He took part in the Battle of Concepción and the siege of Béxar in late 1835.",
    "He served during the 1835 siege of Béxar and fought at Concepción. The Alamo’s biography distinguishes that campaign from the December 5–10 Battle of Béxar, which Bowie missed after leaving the army."
  ],
  [
    "Mexican and Texian accounts agree that he died inside the compound, but later retellings filled gaps with dramatic detail that cannot always be verified.",
    "His death during the battle is established, but the exact circumstances of his final moments remain uncertain. Later artistic and narrative retellings are not automatically eyewitness evidence."
  ]
] as const;
const legacySources = ["Handbook of Texas — James Bowie: https://www.tshaonline.org/handbook/entries/bowie-james","The Alamo — James Bowie: https://www.thealamo.org/remember/james-bowie"];
const evidenceBlocks: ArticleBlock[] = [
  {
    "type": "heading",
    "text": "Read the evidence: two letters, eleven days apart"
  },
  {
    "type": "paragraph",
    "text": "The February 13, 1836 letter from William Barret Travis to Governor Henry Smith, held by the Texas State Library and Archives Commission in the Army Papers (401-1213), is useful because Travis reports the volunteers’ election of Bowie while asking the governor for clearer command orders and more support. This is a private letter from a participant in the dispute; it establishes his grievance and the election account, not independent proof of every accusation about his rival."
  },
  {
    "type": "paragraph",
    "text": "Compare it with the public appeal Travis signed on February 24. The preserved full text identifies him as the commandant, seeks urgent assistance and was intended for a wider readership. The audience and purpose changed. Read together, these documents show how an internal command dispute became a public appeal for the garrison. The chronology also fits the Alamo’s account of Bowie's illness, but the February 24 letter does not diagnose that illness or describe Bowie's death."
  },
  {
    "type": "paragraph",
    "text": "This is why the famous appeal cannot be treated as a reliable stand-alone biography of Bowie. To examine his personal conduct, use the earlier private letter with its obvious personal stake; for the siege’s public messaging, use the later appeal; for the division between regulars and volunteers, compare both against the Alamo's historical account. The evidence supports a changing command situation rather than a myth of flawless unity or a sweeping judgment of either man."
  },
  {
    "type": "heading",
    "text": "Three kinds of evidence for the business and marriage story"
  },
  {
    "type": "paragraph",
    "text": "The Handbook of Texas describes the brothers’ involvement in slave trading, their sugar plantation, and a 1831 sale that transferred land and 82 enslaved people. It also distinguishes Bowie’s declared property holdings at marriage from claims that were later recognized as fraudulent. These facts give the business story a sharper meaning: a transaction price, a claim about property, and the actual legitimacy of title are not the same form of evidence. They also point to the people harmed by the system that generated wealth."
  },
  {
    "type": "paragraph",
    "text": "The James Bowie Papers finding aid at the University of Texas Briscoe Center describes a photocopy of the 1831 marriage agreement and later estate-proceeding copies. That catalog description identifies records a researcher can request or examine, but is not a transcription of the documents. We did not inspect the agreement itself. The Handbook establishes the marriage and the broader economic context; the archival finding aid identifies where a deeper independent inquiry could begin."
  },
  {
    "type": "heading",
    "text": "A source-based way to visit or study Bowie"
  },
  {
    "type": "paragraph",
    "text": "For a San Antonio visit, begin at the Alamo with the two dated letters and its own Bowie biography. The mission site provides the setting; the archives illuminate how command was contested and represented. A modern image of a Bowie-style knife illustrates the name’s later cultural reach but does not establish the blade in the 1827 encounter or the events of March 1836. For classroom use, ask students to name the author, addressee, date and claim before comparing the two letters. Do not confuse a modern museum object label, historical painting, or later reminiscence with a contemporaneous document."
  },
  {
    "type": "paragraph",
    "text": "The State Archives also preserves Henry McArdle’s research notebooks used in creating his 1905 Alamo painting. This is another distinct source type: the painting interprets earlier recollections and materials, rather than providing a photograph of the battle. The Archives’ own exhibit explains how different forms of evidence illuminate the Revolution. Use these distinctions when evaluating later depictions of Bowie’s final moments. This editorial evidence comparison was completed December 30, 2026; it is not a claim of an on-site visit."
  }
];
export function applyReviewedBowieRemoteCorrection(articleSlug: string, body: ArticleBlock[]): ArticleBlock[] {
  if (articleSlug !== BOWIE_REVIEW_SLUG) return body;
  const heading = body.at(-2), list = body.at(-1);
  if (heading?.type !== "heading" || heading.text.trim() !== "Sources and further reading"
    || list?.type !== "list" || list.items.length !== legacySources.length
    || !list.items.every((item,i) => item.trim() === legacySources[i])) return body;
  if (body.some(block => block.type === "heading" && block.text === "Read the evidence: two letters, eleven days apart")) return body;
  if (edits.some(([before]) => body.reduce((sum,block) => sum+(block.type === "paragraph" ? block.text.split(before).length-1 : 0),0) !== 1)) return body;
  const revised = body.slice(0,-2).map(block => {
    if (block.type !== "paragraph") return block;
    let text = block.text;
    for (const [before,after] of edits) text = text.replace(before,after);
    return text === block.text ? block : {...block,text};
  });
  return [...revised,...evidenceBlocks];
}
