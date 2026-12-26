// Two existing city source-review guides. This is not the certified city index.
type StagedRelocationLink = { slug: "frisco" | "mckinney"; name: string; description: string };
const frisco = { slug: "frisco", name: "Frisco" } as const;
const mckinney = { slug: "mckinney", name: "McKinney" } as const;
export function stagedDfwRelocationLinks(kind: "city" | "county" | "directory", slug: string): StagedRelocationLink[] {
  if (kind === "directory" && slug === "cities") return [
    { ...frisco, description: "One municipality spans Collin and Denton counties; school, tax and service boundaries can differ." },
    { ...mckinney, description: "A McKinney mailing address does not establish city tax jurisdiction. Compare the parcel and municipal records." },
  ];
  if (kind !== "county") return [];
  if (slug === "collin") return [
    { ...frisco, description: "Compare address-level tax and school boundaries for a city spanning Collin and Denton counties." },
    { ...mckinney, description: "Distinguish the city tax jurisdiction from nearby postal communities, and compare housing and commute considerations." },
  ];
  if (slug === "denton") return [
    { ...frisco, description: "Check the county-line distinction and verify actual taxes, school district and daily travel for a Frisco address." },
  ];
  return [];
}
