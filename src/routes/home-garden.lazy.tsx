import { createLazyFileRoute } from "@tanstack/react-router";

import { HOME_GARDEN_HERO } from "@/data/home-garden-hub-authority";
import { CategoryPage } from "@/components/editorial/CategoryPage";
import { TexasHomeGardenPlanner } from "@/components/editorial/TexasHomeGardenPlanner";

const description = "Plan a Texas yard and home around local weather, native plants, water use, seasonal upkeep and household preparation. Find practical guides and official sources.";

export const Route = createLazyFileRoute("/home-garden")({
  component: HomeGardenPage,
});

function HomeGardenPage() {
  return <CategoryPage category="home-garden" eyebrow="Home & Garden" title="Texas home and garden: plan for your place and season" intro={description} image={{ src: HOME_GARDEN_HERO.src, alt: HOME_GARDEN_HERO.alt, width: HOME_GARDEN_HERO.width, height: HOME_GARDEN_HERO.height }} beforeStories={<TexasHomeGardenPlanner />} />;
}
