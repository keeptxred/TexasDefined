import bbqBrisket from "@/assets/bbq-brisket.jpg";
import bigBend from "@/assets/big-bend.jpg";
import blueHole from "@/assets/blue-hole.jpg";
import bluebonnets from "@/assets/bluebonnets.jpg";
import caddoLake from "@/assets/caddo-lake.jpg";
import enchantedRock from "@/assets/enchanted-rock.jpg";
import heroHillCountry from "@/assets/hero-hill-country.jpg";
import paloDuro from "@/assets/palo-duro.jpg";
import roadTrip from "@/assets/road-trip.jpg";
import shopFlatlay from "@/assets/shop-flatlay.jpg";
import smallTown from "@/assets/small-town.jpg";
import wildlife from "@/assets/wildlife.jpg";

import { supplementalExploreCategories } from "../explore-categories";
import type { Category, ImageRef } from "../types";

const img = (src: string, alt: string, credit?: string): ImageRef => ({
  src,
  alt,
  width: 1600,
  height: 1067,
  ...(credit ? { credit } : {}),
});

export const images = {
  heroHillCountry: img(
    heroHillCountry,
    "Golden evening light across rolling Texas Hill Country ridgelines and live oaks",
  ),
  caddoLake: img(caddoLake, "Bald cypress trees draped in Spanish moss on Caddo Lake at dawn"),
  enchantedRock: img(enchantedRock, "The pink granite dome of Enchanted Rock under a wide sky"),
  paloDuro: img(paloDuro, "Layered red rock walls of Palo Duro Canyon in late afternoon light"),
  bigBend: img(bigBend, "The Chisos Mountains rising over the Chihuahuan Desert in Big Bend"),
  blueHole: img(blueHole, "Cypress-shaded green water at Blue Hole in Wimberley, Texas"),
  bluebonnets: img(bluebonnets, "A field of bluebonnets running to a fence line in spring"),
  bbqBrisket: img(bbqBrisket, "Sliced smoked brisket with a dark peppery bark on butcher paper"),
  roadTrip: img(roadTrip, "A two-lane Texas farm road running straight to the horizon"),
  smallTown: img(smallTown, "A historic Texas courthouse square in a small town at golden hour"),
  wildlife: img(wildlife, "White-tailed deer at the edge of Texas brush country at dusk"),
  shopFlatlay: img(shopFlatlay, "A flatlay of Texas-made goods on a warm linen surface"),
};

export const categories: Category[] = [
  {
    slug: "lakes-rivers",
    name: "Lakes & Rivers",
    eyebrow: "Water",
    description:
      "Spring-fed swimming holes, cypress bayous and reservoirs big enough to lose a weekend in.",
    image: images.caddoLake,
  },
  {
    slug: "state-parks",
    name: "State Parks",
    eyebrow: "Public land",
    description: "Find Texas state parks, from granite domes to canyon rims — with verified visitor facilities, maps and entry guidance.",
    image: images.enchantedRock,
  },
  {
    slug: "road-trips",
    name: "Road Trips",
    eyebrow: "Drives",
    description: "Two-lane routes worth the tank of gas, mapped stop by stop.",
    image: images.roadTrip,
  },
  {
    slug: "small-towns",
    name: "Small Towns",
    eyebrow: "Places",
    description: "Courthouse squares, dance halls and the towns that still make their own bread.",
    image: images.smallTown,
  },
  {
    slug: "food-bbq",
    name: "Food & Barbecue",
    eyebrow: "The table",
    description: "Post oak smoke, breakfast tacos, Gulf shrimp and the long line as a way of life.",
    image: images.bbqBrisket,
  },
  {
    slug: "outdoors",
    name: "Outdoors & Wildlife",
    eyebrow: "Wild Texas",
    description: "Bluebonnet season, spring migration, dark skies and the animals that stayed.",
    image: images.wildlife,
  },
];

/** The fixture taxonomy is local; reading it must not initialize articles, products, or destinations. */
export function getFixtureExploreCategories(): Category[] {
  const merged = new Map(categories.map((category) => [category.slug, category]));
  for (const category of supplementalExploreCategories) merged.set(category.slug, category);
  return [...merged.values()];
}
