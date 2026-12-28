import { createFileRoute } from "@tanstack/react-router";

import { texasDefinedBrand } from "@/brand/texasdefined";
import { buildMeta, canonicalLink } from "@/lib/seo";

const description = "Find all 254 Texas county guides by county, city, ZIP or address. Explore local history, towns, attractions, government services, DMV and property taxes.";

export const Route = createFileRoute("/county")({
  head: () => ({
    meta: buildMeta(texasDefinedBrand, {
      canonicalPath: "/county",
      title: "Texas County Guides & County Finder",
      description,
    }),
    links: [canonicalLink(texasDefinedBrand, "/county")],
  }),
});
