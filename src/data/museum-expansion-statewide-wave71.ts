import { DESTINATION_PHOTO_PLACEHOLDER } from "./explore-hero-reconciliation";
import { statewideMuseumExpansionWave72Destinations } from "./museum-expansion-statewide-wave72";
import type { Destination, ImageRef } from "./types";

const SOURCE_CHECKED_AT = "2026-09-18";

function museumPlaceholder(name: string): ImageRef {
  return {
    src: DESTINATION_PHOTO_PLACEHOLDER,
    alt: `${name} — destination-specific photograph not yet available`,
    width: 1600,
    height: 1067,
  };
}

/**
 * Seventy-first statewide museum wave. This record adds the Wilbarger County
 * Historical Museum as a separate local-history destination from Vernon's
 * already-covered Red River Valley Museum.
 */
export const statewideMuseumExpansionWave71Destinations: Destination[] = [
  {
    id: "museum-statewide-wave71-wilbarger-county-historical-museum",
    brandId: "texasdefined",
    slug: "wilbarger-county-historical-museum-vernon",
    name: "Wilbarger County Historical Museum",
    summary: "Visit Vernon’s former county jail museum for local history and memorabilia. Confirm hours, admission and access before planning a dedicated visit.",
    category: "historic-sites",
    region: "prairies-lakes",
    geography: {
      primaryRegionId: "north-texas",
      subregionIds: ["north-texas-prairies"],
      countySlugs: ["wilbarger"],
      travelRegionIds: ["prairies-lakes"],
    },
    nearestTown: "Vernon",
    county: "Wilbarger County",
    coordinates: { lat: 34.1521, lng: -99.28343 },
    hero: museumPlaceholder("Wilbarger County Historical Museum"),
    bestSeason: "Year-round when the museum is staffed; fall through spring is especially comfortable for combining the museum with downtown Vernon, Doan's Crossing and other Red River Rolling Plains heritage stops.",
    entryNote: "Vernon tourism lists the attraction, but no dependable current operator schedule or admission rate was confirmed. Third-party hours and telephone listings conflict; call Vernon tourism at 940-552-2581 for the current museum contact before making a dedicated trip.",
    highlights: [
      "Former Wilbarger County jail setting",
      "Vernon business and community memorabilia",
      "Roy Orbison and local-music history",
      "Waggoner Ranch and Wilbarger County heritage",
    ],
    body: [
      "Wilbarger County Historical Museum gives Vernon a highly local counterpoint to the larger Red River Valley Museum. Its collection focuses on the people, businesses, music, ranching and everyday objects that shaped Vernon and the surrounding county, preserving material that can be too specific or too personal for a broader regional institution.",
      "The building adds another historical layer. The museum occupies Vernon's former county jail complex on Cumberland Street, allowing the setting itself to carry part of the story. Inside, local-business artifacts, community memorabilia and material connected to Vernon musicians such as Roy Orbison sit alongside county-history displays and Waggoner Ranch interpretation, creating a deliberately dense record of local life rather than a minimalist gallery experience.",
      "The museum is also still part of Vernon's active tourism infrastructure. The City's tourism site currently promotes it to visitors. That makes this a distinct visitor destination rather than a duplicate of the Red River Valley Museum: one is an intimate city-and-county collection in a historic jail, while the other is a larger regional museum with science, art and ranching galleries.",
    ],
    bodyReferences: { 2: [{ label: "Vernon city guide", href: "/city/vernon" }, { label: "Wilbarger County", href: "/county/wilbarger" }] },
    officialUrl: "https://www.visitvernontx.com/about/",
    managingAuthority: "Wilbarger County Historical Museum",
    address: "1826 Cumberland St, Vernon, TX 76384",
    sourceCheckedAt: "2026-12-07",
  },
  ...statewideMuseumExpansionWave72Destinations,
];
