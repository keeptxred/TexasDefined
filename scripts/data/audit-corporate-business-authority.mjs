import { mkdirSync, writeFileSync } from "node:fs";
import {
  BUSINESS_PLANNING_REVIEWED_ON, BUSINESS_PLANNING_REVIEW_DUE, BUSINESS_PLANNING_URLS,
  BUSINESS_SITE_SELECTION, EVENT_PLANNING_SOURCES, BUSINESS_STARTUP_PLANNING_SOURCES,
  BUSINESS_RELOCATION_PLANNING_SOURCES,
} from "../../src/data/corporate-business-authority.ts";

const today = new Date().toISOString().slice(0, 10);
const due = today >= BUSINESS_PLANNING_REVIEW_DUE;
const sourceUrls = [...new Set([...EVENT_PLANNING_SOURCES, ...BUSINESS_STARTUP_PLANNING_SOURCES, ...BUSINESS_RELOCATION_PLANNING_SOURCES,
  ...Object.values(BUSINESS_SITE_SELECTION).flatMap((guide) => guide.sources)].map((source) => source.url))];
const report = {
  checkedOn: today,
  reviewedOn: BUSINESS_PLANNING_REVIEWED_ON,
  reviewDue: BUSINESS_PLANNING_REVIEW_DUE,
  status: due ? "EDITORIAL_REVIEW_DUE" : "NOT_YET_DUE",
  urls: BUSINESS_PLANNING_URLS,
  sourceUrls,
  nextAction: "Re-read the listed official sources and media rights evidence, correct changed claims, revalidate the ten routes, and record the true review date in source evidence and the publication checkpoint. This is a date reminder, not a substantive source or availability audit.",
};
mkdirSync(".artifacts", { recursive: true });
writeFileSync(".artifacts/corporate-business-authority-review.json", JSON.stringify(report, null, 2) + "\n");
console.log(report.status, report.reviewDue, report.urls.length, "routes;", sourceUrls.length, "unique source URLs.");
if (due) {
  console.error("Quarterly source review is due; no verification dates were renewed. See the corporate-business authority review artifact.");
  process.exitCode = 1;
}
