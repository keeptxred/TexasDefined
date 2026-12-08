import { statewideMuseumExpansionWave72Destinations } from "./museum-expansion-statewide-wave72";
import type { Destination } from "./types";

const SOURCE_CHECKED_AT = "2026-09-18";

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
    summary: "Learn about Vernon’s former county jail museum and its documented local-history collections. Current public access, hours and admission remain unconfirmed.",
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
    hero: {
      src: "/images/vernon-county-jail-sanborn-1920.webp",
      alt: "June 1920 Sanborn fire insurance map excerpt marking the county jail on Cumberland Street in downtown Vernon; not a photograph of the present museum",
      width: 1570, height: 884,
      credit: "Sanborn Map Company · June 1920 · Library of Congress, Geography and Map Division · Public domain · Cropped map"
    },
    bestSeason: "No current visitor season or staffing schedule is confirmed. If the museum confirms access, combine a visit with downtown Vernon or Doan's Crossing.",
    entryNote: "Vernon tourism lists the attraction, but no dependable current operator schedule or admission rate was confirmed. Third-party hours and telephone listings conflict; call Vernon tourism at 940-552-2581 for the current museum contact before making a dedicated trip.",
    highlights: [
      "Former Wilbarger County jail setting",
      "Vernon business and community memorabilia",
      "Roy Orbison and local-music history",
      "Waggoner Ranch and Wilbarger County heritage",
    ],
    body: [
      "Wilbarger County Historical Museum gives Vernon a highly local counterpoint to the larger Red River Valley Museum. City tourism and a 2021 curator-led documentary describe collections about Vernon businesses, music, ranching and everyday life. Those records document the museum’s past interpretation, not current exhibit availability.",
      "The building adds another historical layer. The museum occupies Vernon's former county jail complex on Cumberland Street, allowing the setting itself to carry part of the story. Documented displays have included business artifacts, community memorabilia, Roy Orbison material and Waggoner Ranch interpretation. The current exhibits and any access to former jail interiors are not independently confirmed.",
      "A June 1920 Sanborn insurance map marks a county jail on the Cumberland Street block between East Wilbarger and East Marshall streets, south of the courthouse. This documents the historic jail location, not that all of the present building dates to 1920. Vernon’s tourism site continues to list the historic jail museum; a listing alone does not confirm that it is open or staffed. Its documented local-history role is distinct from the regional Red River Valley Museum on College Drive, which publishes its own visitor information.",
    ],
    bodyReferences: { 0: [{ label: "Vernon tourism museum listing", href: "https://www.visitvernontx.com/about/" }, { label: "2021 curator documentary", href: "https://www.youtube.com/watch?v=S6M-GI1nAzo" }], 1: [{ label: "2021 local-industry and artifact documentary", href: "https://www.youtube.com/watch?v=UMbdKiFB6lI" }], 2: [{ label: "Vernon city guide", href: "/city/vernon" }, { label: "Wilbarger County", href: "/county/wilbarger" }, { label: "1920 Sanborn map, sheet 4 — Library of Congress", href: "https://www.loc.gov/resource/g4034vm.g4034vm_g088001920/?sp=4" }] },
    officialUrl: "https://www.visitvernontx.com/about/",
    managingAuthority: "Wilbarger County Historical Museum",
    address: "1826 Cumberland St, Vernon, TX 76384",
    sourceCheckedAt: "2026-12-07",
    updatedAt: "2026-12-07",
  },
  ...statewideMuseumExpansionWave72Destinations,
];
