import type { Article } from "../types";

// A substantive, same-day editorial revision; the version distinguishes it for edge XML.
export const ACREAGE_EDITORIAL_REVISION = "2026-12-15-v2";
export const acreageSearchMetadata = {
  title: "Texas Acreage: Tractor vs. Mini Skid Steer",
  description: "Choose equipment for Texas acreage: compare tractors, mini skid steers and contractors for brush, fences and gravel drives, plus rent-versus-buy costs.",
};
export const texasFirstYearAcreageStub: Article = {
  id: "evergreen-texas-first-year-acreage",
  brandId: "texasdefined",
  slug: "texas-first-year-acreage",
  title: "Your First Year on Texas Acreage: Choosing the Right Small Machine",
  dek: "A practical guide for new landowners: match equipment to your terrain and chores, plan brush and fence work safely, maintain gravel drives, and compare the real costs of renting versus owning.",
  category: "real-estate",
  hero: {
    src: "/images/editorial/texas-first-year-acreage/auger-bits.webp",
    alt: "Three orange earth auger bits of different diameters at Chupp Industrial's Oklahoma shop",
    width: 1800,
    height: 874,
    credit: "Photo: Chupp Industrial · used with permission",
  },
  authorId: "braden-chupp",
  publishedAt: "2026-12-15",
  updatedAt: "2026-12-15",
  readingMinutes: 12,
  readingTimeVerified: true,
  tags: ["Texas acreage", "land ownership", "compact equipment", "brush clearing", "gravel driveways", "rural property"],
  featured: false,
  body: [],
  relatedCollections: [],
  relatedDestinations: [],
};
