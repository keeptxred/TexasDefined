import { reviewedPalestineRailroadImage } from "@/lib/palestine-railroad-reviewed-images";
import { ElPasoAreaCrossLinks } from '@/components/content/ElPasoAreaAuthority';
import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";

import { texasDefinedBrand } from "@/brand/texasdefined";
import { heritagePhotoRightsForPath } from "@/data/heritage-photo-license-links";
import { heldHistoryHeroEvidenceFor, heldHistoryResponsiveHeroFor } from "@/data/held-history-hero-evidence";
import { SAN_AUGUSTINE_ROAD_TRIP_REFERENCES } from "@/data/san-augustine-road-trip-references";
import { ArticleBody, Byline } from "@/components/editorial/ArticleBody";
import { LostMaplesFoliageStatus } from "@/components/editorial/LostMaplesFoliageStatus";
import { ArticleCard } from "@/components/editorial/ArticleCard";
import type { Article } from "@/data/types";
import { DestinationCard } from "@/components/editorial/DestinationCard";
import { projectDestinationRelationshipCard } from "@/data/destination-card-payload";
import { Section, SectionHeader } from "@/components/editorial/SectionHeader";
import { Container } from "@/components/layout/Container";
import { magnoliaPeopleSchemaForArticle } from "@/data/magnolia-people-schema";
import { articleInternalLinks } from "@/data/article-internal-links";
import { riverAuthorityLinksForArticleMetadata } from "@/data/river-authority-relations";
import { isDestinationPhotoPlaceholder } from "@/data/explore-hero-reconciliation";
import { showSeasonDecision } from "@/data/destination-editorial-relevance";
import { shouldNoindexTexasGatewayArticle } from "@/data/fixtures/texas-gateway-index-readiness";
import { articleQuery, articlesQuery, authorsQuery, categoriesQuery } from "@/data/queries";
import { getDestinationsBySlugs } from "@/data/destination-collections.functions";
import type { loadTexasKnowledgeGraph } from "@/data/knowledge-graph";
import { canonicalEntityPath } from "@/data/knowledge-graph/relationships";
import { AcreageDecisionGuide } from "@/components/editorial/AcreageDecisionGuide";
import { acreageEditorialDisclosure, acreageSearchMetadata } from "@/data/fixtures/texas-first-year-acreage-stub";
import { acreageSectionReferences } from "@/data/acreage-section-references";
import { authorEntityFragment, guestContributorById, guestContributorSchema } from "@/data/guest-contributors";
import { localArticleAuthoritySources } from "@/data/local-article-authority-sources";
import { remoteEvergreenAuthoritySources } from "@/data/remote-evergreen-authority-sources";
import { formatDate, formatReadingTime } from "@/domain/utils/format";
import { recoverOrHideImage } from "@/lib/image-fallback";
import { absoluteUrl, buildMeta, canonicalLink, schemaTypeForEntityKind } from "@/lib/seo";
import { unusualBusinessAnalyticsAttributes } from "@/lib/unusual-business-analytics";
import { FootballPlayoffsReference } from "@/components/content/FootballPlayoffsReference";
import { TexasCitiesComparison } from "@/components/content/TexasCitiesComparison";

// Monetization modules are visitor-only enhancements; avoid loading their
// application code on every editorial article or in the primary JS bundle.
const SchoolSupplyPartners = lazy(() =>
  import("@/components/monetization/SchoolSupplyPartners").then((m) => ({ default: m.SchoolSupplyPartners })),
);
const FootballFanOffers = lazy(() =>
  import("@/components/sports/FootballFanOffers").then((m) => ({ default: m.FootballFanOffers })),
);

// Magnolia-only affiliate UI stays off the shared article client bundle.
const MagnoliaWacoAffiliateLinks = lazy(() =>
  import("@/components/monetization/MagnoliaWacoAffiliateLinks").then((module) => ({ default: module.MagnoliaWacoAffiliateLinks })),
);

const AuthorityVisitorTools = lazy(() =>
  import("@/components/editorial/AuthorityVisitorTools").then((module) => ({ default: module.AuthorityVisitorTools })),
);

// Keep the 14 KB interactive foliage map/gallery module out of the default
// client bundle; these tools are used only by the East Texas fall guide.
const EastTexasFoliageParkMap = lazy(() =>
  import("@/components/editorial/EastTexasFoliageMedia").then((module) => ({ default: module.EastTexasFoliageParkMap })),
);
const EastTexasFoliagePhotoGallery = lazy(() =>
  import("@/components/editorial/EastTexasFoliageMedia").then((module) => ({ default: module.EastTexasFoliagePhotoGallery })),
);

// This large comparison is isolated to the single Houston commuter article.
const HoustonCommuterPlanner = lazy(() =>
  import("@/components/relocation/HoustonCommuterPlanner").then((module) => ({ default: module.HoustonCommuterPlanner })),
);

const TexasWaterSearchResource = lazy(() =>
  import("@/components/content/TexasWaterSearchResource").then((module) => ({ default: module.TexasWaterSearchResource })),
);

const TexasRiversAuthorityHub = lazy(() =>
  import("@/components/content/TexasRiversAuthorityHub").then((module) => ({ default: module.TexasRiversAuthorityHub })),
);
const TexasRiversAfterArticle = lazy(() =>
  import("@/components/content/TexasRiversAuthorityHub").then((module) => ({ default: module.TexasRiversAfterArticle })),
);
const TexasRiverBasinReference = lazy(() =>
  import("@/components/content/TexasRiverBasinReference").then((module) => ({ default: module.TexasRiverBasinReference })),
);

const siteUrl = `https://${texasDefinedBrand.identity.domain}`;
// Exact complete search metadata. Preserve article titles, narrative deks, rights and dates.
const ARTICLE_SEARCH_OVERRIDES: Readonly<Record<string, { title?: string; description: string }>> = {
  "james-bowie-texas-alamo-life-legend": {"title":"James Bowie: Alamo Biography & Historical Evidence","description":"Explore James Bowie’s life, land and slavery controversies, contested Alamo command and the two primary Travis letters that illuminate his final months."},
  "audie-murphy-texas-war-hero-actor": {"description":"Learn about Audie Murphy’s Texas childhood, Medal of Honor, conflicting birth-year and award accounts, film career and Greenville museum trail."},
  "battleship-texas-bb-35-history-restoration": {"title":"Battleship Texas (BB-35): History & Restoration","description":"Follow Battleship Texas BB-35 from World War I and World War II service through preservation, dry-dock work, restoration and its Texas legacy."},
  "best-native-plants-texas-yard": {"description":"Choose Texas native flowers, grasses, shrubs and trees suited to your region’s soils, heat and wildlife. Explore native planting and habitat choices."},
  "big-bend-in-winter": {"description":"Plan a winter Big Bend trip around milder desert afternoons, freezing nights, scarce services, elevation-driven weather and long drives."},
  "big-dogs-texas-sized-problems": {"description":"Explore the practical and funny logistics of life with a giant dog, from couches and truck space to doorways and lap-dog ambitions."},
  "bluebonnet-season-field-guide": {"description":"Follow Texas bluebonnet bloom timing, rain, soils and safe roadside photography, with responsible planting and trip-planning tips."},
  "brazoria-plantations-slavery-emancipation-history": {"title":"Brazoria Plantation History: Slavery & Emancipation","description":"Explore Levi Jordan and Varner-Hogg for Brazoria County’s history of enslavement, emancipation, Reconstruction, sharecropping and archaeology."},
  "buffalo-soldiers-texas-frontier-guide": {"title":"Buffalo Soldiers in Texas: The Black Regulars & Frontier History","description":"Explore the history of Buffalo Soldiers in Texas after the Civil War through Fort Davis, Fort Concho, Fort McKavett and Fort Lancaster."},
  "butterfield-overland-national-historic-trail": {"description":"Trace the 1858–1861 Butterfield mail route in Texas, visit the Pinery ruins in Guadalupe Mountains National Park, and respect private-land access."},
  "camping-in-texas-with-your-dog": {"title":"Camping in Texas With Your Dog: Rules, Heat & Safety","description":"Plan camping with your dog in Texas around the exact campsite, pet rules, heat, wildlife and overnight setup before arrival."},
  "chip-and-joanna-gaines-magnolia-waco": {"description":"Follow Chip and Joanna Gaines’ Magnolia story in Waco, from Baylor and their first store to the Silos, Magnolia Table and Hotel 1928."},
  "el-camino-real-de-los-tejas-national-historic-trail": {"title":"El Camino Real de los Tejas: Texas Trail Guide","description":"Explore Caddo roads, Spanish mission history and public visitor stops along El Camino Real de los Tejas, a historic Texas–Louisiana corridor."},
  "el-camino-real-de-tierra-adentro-national-historic-trail": {"title":"El Camino Real de Tierra Adentro: El Paso Missions","description":"Explore the historic Mexico City–Santa Fe road through El Paso and the nine-mile Ysleta–Socorro–San Elizario mission corridor."},
  "fredericksburg-history-weekend-guide": {"description":"Plan a history-first Fredericksburg weekend with the National Museum of the Pacific War, Fort Martin Scott and the town’s German-Texas heritage."},
  "friday-night-and-the-texas-town": {"description":"Explore why the Texas high-school football stadium is a bandstand, reunion, civic stage, student workplace and mirror of the surrounding town."},
  "goliad-history-weekend-guide": {"description":"Follow the Goliad campaign from the Coleto battlefield to Presidio La Bahía and explore the area’s Spanish, Mexican and Republic-era history."},
  "hiking-texas-trails-with-your-dog": {"description":"Check each Texas trail’s pet access, leash rules, heat, water, closures and route before bringing your dog on a hike."},
  "hill-country-two-lane-loop": {"description":"Plan a flexible Texas Hill Country road trip through granite country, rivers, ranch roads and small towns, with room to change course safely."},
  "history-of-the-texas-flag": {"description":"Trace the Lone Star flag from revolution-era proposals and the Burnet flag through the Republic redesign, annexation and modern Texas Flag Code."},
  "hogg-family-heritage-trail-texas": {"description":"Follow the Hogg family from East Texas through Austin, Houston, Brazoria County and Winedale in a six-place heritage trail."},
  "hogg-family-texas-legacy": {"title":"The Hogg Family in Texas: Politics & Philanthropy","description":"Explore the Hogg family’s Texas legacy in political reform, oil wealth, mental-health philanthropy, River Oaks, Bayou Bend and preservation."},
  "hogg-foundation-mental-health-texas-history": {"description":"Learn how Will Hogg’s estate, Ima and Mike Hogg, and the University of Texas established a statewide mental-health institution in 1940."},
  "horses-on-the-beach-corpus-christi": {"description":"Plan a guided horseback ride along the Padre Island shoreline near Corpus Christi and pair it with a North Padre Island or Coastal Bend trip."},
  "ima-hogg-texas-legacy": {"description":"Explore Ima Hogg’s legacy in Houston music, Texas mental-health philanthropy, decorative arts, Bayou Bend, Varner-Hogg and historic preservation."},
  "indigenous-texas-history-native-nations": {"title":"Indigenous Texas History: Native Nations & Homelands","description":"Explore Texas’s Native peoples, homelands, trade networks and living nations before and after European colonization."},
  "kolache-or-klobasnek-texas-story": {"description":"Fruit-filled kolaches and sausage-filled klobasneks share Czech roots but are different pastries. Learn how Texas traditions blurred the two names."},
  "live-2026-06-29-the-history-behind-the-texas-stock-tank-name-bxkvg7": {"description":"Learn why Texans call a pond a stock tank, from livestock water and ranch infrastructure to a term that spread beyond the pasture."},
  "military-family-moving-to-texas": {"description":"Plan a Texas PCS move around installation resources, housing, schools, TRICARE, household goods, spouse employment and arrival tasks."},
  "mum-queen-spring-texas-homecoming-mums": {"description":"Explore Spring’s Mum Queen, Elizabeth Cleaver, custom homecoming mums and garters, ordering and consultation options, and the Texas tradition."},
  "newmans-castle-bellville-texas": {"description":"Explore the history of Mike Newman’s medieval-style Bellville castle, the Welty family’s role, its drawbridge and how to plan a visit."},
  "palo-duro-lighthouse-walk": {"description":"Plan Palo Duro Canyon’s Lighthouse Trail around its distance, canyon-floor heat, limited shade, water needs and the final climb."},
  "phenix-knives-bellville": {"title":"Phenix Knives in Bellville: Blacksmith Shop & History","description":"Explore Phenix Knives, a working bladesmith shop in Bellville, with visitor demonstrations and connections to Austin County’s small-town history."},
  "point-bolivar-lighthouse-history": {"description":"Explore the cast-iron Point Bolivar Lighthouse, its Galveston Bay navigation history, hurricane survival and location by the ferry approach."},
  "prepare-texas-house-freeze": {"description":"Prepare a Texas house before a freeze with practical steps for pipes, plants, pools, pets and easily overlooked parts of the home."},
  "presidential-texas-historic-homes": {"title":"Historic Texas Homes: Eisenhower, Bush & Sam Rayburn","description":"Explore three modest Texas homes revealing Eisenhower, Bush and Sam Rayburn’s ties to railroad towns, oil-boom neighborhoods and rural North Texas."},
  "rio-grande-wild-and-scenic-river": {"title":"Rio Grande Wild & Scenic River: Texas Visit Guide","description":"Plan a visit to the 196-mile protected Rio Grande corridor, from Big Bend canyon views to remote floats, with NPS permit and safety guidance."},
  "river-oaks-hogg-brothers-houston-planning-history": {"description":"Explore Will and Mike Hogg’s role in River Oaks, Houston’s planned landscape, private controls, civic ambition and historic exclusion."},
  "sallie-hogg-texas-legacy": {"description":"Explore Sallie Stinson Hogg’s role in the Hogg family’s education, music, social life and Texas public-service legacy before her death in 1895."},
  "san-antonio-military-aviation-history": {"description":"Explore San Antonio’s military aviation history through Kelly Field, Brooks Field, Randolph, Lackland and Fort Sam Houston."},
  "six-flags-over-texas-meaning": {"description":"Learn what the six flags over Texas represent, the governments that claimed Texas across centuries and why the phrase still matters."},
  "small-dogs-big-texas-attitude": {"description":"Enjoy the outsized personality of little Texas dogs, from porch ownership and household antics to the comedy of their big attitudes."},
  "spanish-texas-military-battle-medina": {"description":"Explore the 1813 Battle of Medina south of San Antonio, its revolutionary coalition, Spanish Royalist opposition and place in Texas history."},
  "taking-your-dog-to-the-texas-coast": {"title":"Taking Your Dog to the Texas Coast: Beach Rules & Safety","description":"Plan a Texas beach trip with your dog around exact pet rules, heat, water quality, wildlife and vehicle access before arrival."},
  "texas-aquifers-springs-explained": {"description":"Explore how Texas aquifers store groundwater, how springs bring it to the surface and why both shape cities, farms, wildlife and land decisions."},
  "texas-backup-power-generator-guide": {"description":"Compare Texas home backup power options, essential loads, generators, transfer switches, carbon monoxide safety, fuel and freeze outages."},
  "texas-before-united-states-how-texas-began": {"description":"Trace Texas from Indigenous homelands through Spanish, French and Mexican eras, the Texas Revolution, the Republic and U.S. statehood."},
  "texas-borderlands-historic-sites-guide": {"description":"Explore Texas borderlands history at Old Socorro Mission, Magoffin Home, Casa Navarro, Lipantitlán and Mission Dolores."},
  "texas-cattle-ranching-history-guide": {"description":"Follow Texas cattle history through the Official State Longhorn Herd, Fort Griffin, Goodnight Ranch, cattle drives and trail towns."},
  "texas-cold-war-military-history": {"description":"Explore Texas’s Cold War military history through Fort Worth, Abilene, Laughlin and Pantex, and the state’s role in national defense."},
  "texas-courthouses-town-square": {"description":"Explore how Texas courthouse architecture, politics and geography shaped county seats and why historic town squares still anchor public life."},
  "texas-dance-hall-survival": {"description":"Explore how historic Texas dance halls survive through preservation, working floors, live music and communities that keep their traditions useful."},
  "texas-dog-friendly-patios-law": {"description":"Learn how Texas law lets qualifying outdoor dining areas allow dogs, why individual businesses may choose differently and what to check."},
  "texas-dog-heat-safety": {"description":"Plan Texas dog walks, trails and park days around pavement heat, shade, water, timing and your dog’s limits with a practical go-or-no-go routine."},
  "texas-dog-lake-river-safety": {"description":"Plan safer Texas lake and river trips with dogs: check access, water conditions, heat, currents, algae and the exact shoreline entry."},
  "texas-farm-to-market-roads-explained": {"description":"Learn how Texas Farm-to-Market roads connect rural communities to schools, towns and markets, and what the black-and-white FM shields mean."},
  "texas-flag-etiquette-display-guide": {"description":"Follow the Texas Flag Code for Lone Star flag position, vertical display, half-staff, U.S. flag placement, state pledge, folding and retirement."},
  "texas-foundation-care-clay-soil-drought": {"title":"Texas Foundation Care: Clay Soil, Heat & Drought","description":"Explore how expansive clay, drought, rain, drainage, plumbing, trees and moisture affect Texas slab foundations and when to seek help."},
  "texas-frontier-forts-road-trip": {"title":"Texas Frontier Forts Road Trip: Four Historic Posts","description":"Visit Fort Martin Scott, Fort Griffin, Fort McKavett and Fort Lancaster to explore soldiers, settlers, ranchers and Native nations on the Texas frontier."},
  "texas-hill-country-what-makes-it": {"description":"Explore what defines the Texas Hill Country: limestone, spring-fed rivers, live oaks, ranch roads, small towns and its distinctive mix of cultures."},
  "texas-historic-memorial-highways-explained": {"title":"Texas Historic Routes & Memorial Highway Names","description":"Learn how TxDOT records historic routes and memorial highway names separately from official numbered Texas highway designations."},
  "texas-home-maintenance-calendar": {"description":"Plan seasonal Texas home maintenance around freezes, extreme heat, hail, drought and tropical rain to catch small problems before severe weather."},
  "texas-homeowner-field-manual": {"description":"Explore Texas homeownership systems: storms, foundations, roofs, utilities, insurance, water, pests, pools, records and seasonal maintenance."},
  "texas-hurricane-preparation-homeowners-renters": {"description":"Prepare a Texas hurricane plan for evacuation, outages, flooding, pets, medications, insurance records and the first days after a storm."},
  "texas-loops-spurs-explained": {"description":"Learn what Texas Loop and Spur road signs mean, why loops often grew from bypasses, and how official route designations differ from road shape."},
  "texas-main-street-downtowns-guide": {"description":"Explore how Texas Main Streets, storefronts, depots, courthouse squares and civic buildings shaped historic downtowns and community growth."},
  "texas-medal-of-honor-heroes": {"title":"Texas Medal of Honor Heroes: Murphy, Garcia & Benavidez","description":"Explore the Texas lives and military service of Audie Murphy, Macario Garcia and Roy Benavidez, from World War II to Vietnam."},
  "texas-military-history-timeline": {"description":"Trace Texas military history from the Revolution through frontier forts, state forces, naval history, border mobilizations and global wars."},
  "texas-military-museums-historic-sites-guide": {"description":"Explore Texas military history at aircraft carriers, battlefields, frontier forts, WASP hangars, glider training sites and Pacific War museums."},
  "texas-national-cemeteries-guide": {"title":"Texas National Cemeteries: Houston, DFW & Fort Sam","description":"Explore the Fort Sam Houston, Houston and Dallas–Fort Worth VA national cemeteries, their visitor information, landscapes and veteran history."},
  "texas-national-guard-history": {"title":"Texas National Guard: Militia to Modern Guard","description":"Trace Texas National Guard history from militia traditions and Camp Mabry to the 36th Infantry Division, world wars and disaster response."},
  "texas-native-garden-that-survives-august": {"description":"Plan a Texas garden for late-summer heat with regionally appropriate native plants, soil, roots, shade and irrigation before August arrives."},
  "texas-park-recreational-roads-explained": {"description":"Learn what Texas PR and RE highway shields mean: Park Roads serve recognized parks, while Recreational Roads connect recreation areas."},
  "texas-pool-owner-guide": {"description":"Plan year-round Texas pool maintenance: water chemistry, circulation, filters, pumps, evaporation, leaks, storms, freeze protection and safety."},
  "texas-recent-wars-military-history": {"title":"Texas in Recent Wars: Desert Storm to Modern Guard","description":"Explore the history of Texas installations and Guard service in Desert Storm, Balkan peacekeeping, Afghanistan, Iraq and later missions."},
  "texas-revolution-historic-sites-road-trip": {"description":"Follow the Texas Revolution through historic sites where colonists organized, delegates declared independence and the campaign ended at San Jacinto."},
  "texas-road-trip-rules": {"description":"Plan a Texas drive around passing lanes, emergency vehicles, flooded crossings, electronic tolls and long stretches between services."},
  "texas-roofs-hail-wind-heat": {"description":"Explore how hail, wind, hurricanes, sun and heat affect Texas roofs, and what homeowners should inspect before damage becomes a leak."},
  "texas-spanish-american-war-guide": {"description":"Explore Texas’s role in the 1898 Spanish-American War, from San Antonio and the Rough Riders to Texas volunteer regiments and overseas service."},
  "texas-trees-around-home-guide": {"description":"Care for trees near Texas homes with guidance on storms, oak wilt, roots, drought, pruning, utility conflicts and when to consult an arborist."},
  "texas-prairies-grasslands-guide": {"title":"Texas Prairies & Grasslands: Regions, Plants & Wildlife","description":"Explore Texas prairies and grasslands, including Blackland Prairie, coastal prairie and High Plains habitats, with plants, wildlife and landscape context."},
  "texas-railroads-town-growth-explained": {"title":"Texas Railroad Towns: How Rail Lines Shaped City Growth","description":"See how railroads shaped Texas town growth, depot districts, commerce and settlement patterns as rail lines redirected travel and trade across the state."},
  "texas-ranch-to-market-roads-explained": {"title":"What Does RM Mean on Texas Roads? Ranch-to-Market Roads","description":"RM means Ranch-to-Market Road in Texas. Learn how RM roads differ from FM roads, where they are used and how TxDOT designates them."},
  "texas-school-districts-explained": {"title":"What Does ISD Stand For in Texas? School District Guide","description":"ISD stands for Independent School District in Texas. See why city limits and ZIP codes do not control school boundaries—and how to find your ISD by address."},
  "texas-settlement-patterns-explained": {"title":"Texas Settlement Patterns: How Geography Shaped Towns","description":"See how rivers and reliable water drew early Texas settlement, while rainfall and fertile soils supported denser farm communities than drier ranch country."},
  "texas-trees-guide": {"title":"Texas Trees Guide: Oak, Pecan, Mesquite & Pine","description":"Explore Texas trees by region, from live oaks and Hill Country junipers to East Texas pines, river pecans and dry-country mesquite."},
  "texas-us-mexican-war-palo-alto-guide": {"description":"Explore the U.S.–Mexican War through Palo Alto, Resaca de la Palma, annexation, the disputed border and the Treaty of Guadalupe Hidalgo."},
  "texas-wildflowers-guide": {"description":"Follow Texas wildflower seasons from early desert blooms and Hill Country bluebonnets to summer prairie color and fall sunflowers."},
  "texas-wildlife-guide": {"description":"Discover Texas wildlife and habitats, from deer, armadillos, coyotes and bats to feral hogs, snakes, alligators, javelinas and bobcats."},
  "texas-world-war-i-history-guide": {"description":"Trace Texas in World War I through border mobilization, training camps, airfields, the 36th and 90th Divisions and home-front social change."},
  "texas-world-war-ii-bases-pow-camps": {"description":"Explore how Texas World War II camps, airfields, depots and prisoner-of-war facilities reshaped towns, transportation and postwar growth."},
  "texas-world-war-ii-historic-sites-guide": {"description":"Explore five Texas World War II historic places, including Battleship Texas, Eisenhower’s birthplace, Pacific War museum and Iwo Jima monument."},
  "the-unofficial-job-description-of-a-texas-porch-dog": {"description":"Enjoy the Texas porch dog’s unofficial duties as security department, weather station and neighborhood gossip desk, taken entirely seriously."},
  "uss-lexington-cv16-history-visitor-guide": {"title":"USS Lexington CV-16: Blue Ghost, WWII & Museum","description":"Explore USS Lexington CV-16’s Pacific service, Blue Ghost story and Corpus Christi museum, with original photos, hours and admission guidance."},
  "uss-texas-1895-original-battleship": {"title":"Original USS Texas (1895): Santiago, San Marcos & Photos","description":"Explore the first USS Texas, its Spanish–American War service at Santiago de Cuba, later San Marcos identity and original archival photographs."},
  "washington-on-the-brazos-weekend-guide": {"description":"Plan a Washington-on-the-Brazos history weekend around Independence Hall, the Star of the Republic Museum and Barrington Living History Farm."},
  "why-texas-has-254-counties": {"title":"Why Does Texas Have 254 Counties? History & County Seats","description":"Texas has more counties than any other state. See how distance, settlement, county seats and 19th-century travel created the 254-county map."},
  "will-hogg-texas-legacy": {"description":"Explore Will Hogg’s Texas legacy in Houston business, River Oaks, city planning, university advocacy, arts and mental-health philanthropy."},
};
// Primary-record citations appear next to the historical sections they support.
const BLUE_BELL_SECTION_REFERENCES: Record<string, ReadonlyArray<{ label: string; url: string }>> = {
  "A creamery built around Washington County dairies": [{ label: "Handbook of Texas", url: "https://www.tshaonline.org/handbook/entries/blue-bell-creameries" }, { label: "Texas Historical Commission", url: "https://thc.texas.gov/blog/little-creamery-ice-cream-dreams-come-true-blue-bell" }],
  "E. F. Kruse and the change to Blue Bell": [{ label: "Texas Historical Commission", url: "https://thc.texas.gov/blog/little-creamery-ice-cream-dreams-come-true-blue-bell" }, { label: "Blue Bell company history", url: "https://www.bluebell.com/about-us/" }],
  "Blue Bell history at a glance": [{ label: "Handbook of Texas", url: "https://www.tshaonline.org/handbook/entries/blue-bell-creameries" }, { label: "Homemade Vanilla history", url: "https://www.bluebell.com/news/blue-bell-homemade-vanilla-celebrates-50th-anniversary/" }],
  "Why Homemade Vanilla became a symbol": [{ label: "Blue Bell 50th-anniversary account", url: "https://www.bluebell.com/news/blue-bell-homemade-vanilla-celebrates-50th-anniversary/" }],
  "Growth without becoming available everywhere": [{ label: "Blue Bell company history", url: "https://www.bluebell.com/about-us/" }],
  "The Brenham factory is part of the historical record": [{ label: "Texas Historical Commission", url: "https://thc.texas.gov/blog/little-creamery-ice-cream-dreams-come-true-blue-bell" }],
  "The 2015 listeria outbreak and recalls": [{ label: "CDC 2015 outbreak record", url: "https://archive.cdc.gov/www_cdc_gov/listeria/outbreaks/ice-cream-03-15/index.html" }, { label: "FDA investigation records", url: "https://www.fda.gov/about-fda/oii-foia-electronic-reading-room/blue-bell-creameries" }],
  "Federal penalties and what happened in 2020": [{ label: "Justice Department sentencing record", url: "https://www.justice.gov/archives/opa/pr/blue-bell-creameries-ordered-pay-1725-million-criminal-penalties-connection-2015-listeria" }, { label: "DOJ civil resolution", url: "https://www.justice.gov/civil/consumer-protection-branch/cases/blue-bell-creameries" }],
  "Visiting Blue Bell in Brenham": [{ label: "Official Brenham visitor information", url: "https://www.bluebell.com/visit-blue-bell/" }],
};

const CULTURAL_REGIONS_SECTION_REFERENCES: Record<string, ReadonlyArray<{ label: string; url: string }>> = {
  "Before there was a Texas, there were Indigenous cultural landscapes": [
    {
      "label": "NPS: early Caddo history",
      "url": "https://www.nps.gov/articles/000/early-caddo-history.htm"
    },
    {
      "label": "NPS: Caddo sacred landscape and living nation",
      "url": "https://www.nps.gov/elte/learn/historyculture/caddo-nation-introduction.htm"
    }
  ],
  "East Texas absorbed the Lower South—and slavery with it": [
    {
      "label": "Texas State Library and Archives: slavery and the 1860 census",
      "url": "https://www.tsl.texas.gov/treasures/earlystate/slavery-01.html"
    }
  ],
  "Central Texas became a belt of European immigrant communities": [
    {
      "label": "Texas Historical Commission: Fayette County migration and historic sites",
      "url": "https://thc.texas.gov/blog/finding-fayette-county"
    },
    {
      "label": "Handbook of Texas: Czechs",
      "url": "https://www.tshaonline.org/handbook/entries/czechs"
    }
  ],
  "The Gulf Coast became Texas's doorway to the world": [
    {
      "label": "Texas Historical Commission: Houston's Asian heritage",
      "url": "https://thc.texas.gov/blog/discover-asia-houston"
    }
  ],
  "The Panhandle and Plains were shaped by Indigenous power, cattle, railroads and farming": [
    {
      "label": "NPS: bison, Comanche and Kiowa history",
      "url": "https://www.nps.gov/articles/000/what-happened-to-the-bison.htm"
    }
  ],
  "Compare three places without treating their cultures as boundaries": [
    {
      "label": "NPS: Caddo landscape",
      "url": "https://www.nps.gov/elte/learn/historyculture/caddo-nation-introduction.htm"
    },
    {
      "label": "THC: Fayette County",
      "url": "https://thc.texas.gov/blog/finding-fayette-county"
    },
    {
      "label": "THC: Houston's Asian heritage",
      "url": "https://thc.texas.gov/blog/discover-asia-houston"
    }
  ]
};

const DISCOVER_MIN_IMAGE_WIDTH = 1200;
const MOVING_TO_TEXAS_PILLAR_SLUG = "moving-to-texas-what-nobody-tells-you";
const texasExplainedPillarOrder = [
  "texas-rivers-explained",
  "texas-lakes-reservoirs-explained",
  "texas-farm-to-market-roads-explained",
  "texas-courthouses-town-square",
  "texas-wildflowers-guide",
  "texas-trees-guide",
  "texas-home-architecture-regions",
  "buying-land-in-texas-guide",
  "texas-wildlife-guide",
  "texas-cultural-regions-explained",
] as const;
const texasExplainedSupportOrder = [
  "texas-river-basins-guide",
  "texas-highway-designations-explained",
  "texas-courthouse-architecture-guide",
  "texas-ecoregions-habitats-guide",
  "texas-settlement-patterns-explained",
  "texas-aquifers-springs-explained",
  "texas-prairies-grasslands-guide",
  "texas-main-street-downtowns-guide",
  "texas-railroads-town-growth-explained",
  "texas-rural-wells-water-guide",
  "texas-brazos-river-guide",
  "texas-colorado-river-guide",
  "texas-guadalupe-river-guide",
  "texas-trinity-river-guide",
  "texas-rio-grande-river-guide",
  "lake-buchanan-water-system-guide",
  "lake-travis-water-system-guide",
  "lake-whitney-water-system-guide",
  "possum-kingdom-water-system-guide",
  "toledo-bend-water-system-guide",
  "texas-ranch-to-market-roads-explained",
  "texas-loops-spurs-explained",
  "texas-business-routes-explained",
  "texas-park-recreational-roads-explained",
  "texas-historic-memorial-highways-explained",
] as const;
const texasExplainedPillarSlugs = new Set<string>(texasExplainedPillarOrder);
const texasExplainedSupportSlugs = new Set<string>(texasExplainedSupportOrder);
const texasExplainedCollectionSlugs = new Set<string>([...texasExplainedPillarOrder, ...texasExplainedSupportOrder]);
const schoolSupplyArticleSlugs = new Set(["texas-school-districts-explained", "texas-schools-family-life"]);
// Only football planning explainers get the generic overnight-travel offer.
// No event, venue or hotel proximity is claimed for these editorial pages.
const footballTravelArticleSlugs = new Set([
  "texas-high-school-football-newcomers",
  "texas-high-school-football-scores-schedules",
  "texas-high-school-football-classifications-1a-6a",
  "texas-six-man-football-rules-explained",
  "texas-high-school-football-playoffs-explained",
]);

// Keep existing reviewed evergreen guides eligible, and allow new high-school
// football guides only when the actual editorial body has an explicit travel
// planning section. This rule covers future relevant articles without turning
// every football explainer or unrelated sports story into a shopping page.
function isFootballTravelPlanningArticle(article: Article): boolean {
  if (article.category !== "sports") return false;
  if (footballTravelArticleSlugs.has(article.slug)) return true;
  const topic = `${article.slug.replace(/-/g, " ")} ${article.title}`;
  if (!/\b(?:high school football|six man football)\b/i.test(topic)) return false;
  return article.body.some((block) =>
    block.type === "heading"
      && /\b(?:before you travel|travel planning|planning (?:your|a) (?:football )?(?:trip|visit|weekend)|road.trip planning|where to stay|championship weekend|game.day travel)\b/i.test(block.text ?? ""),
  );
}

type FaqEntry = { question: string; answer: string };
type FaqBlock = { type: string; text?: string; items?: string[] };
const FAQ_ARTICLE_SLUGS = new Set([
  "chip-and-joanna-gaines-magnolia-waco",
  MOVING_TO_TEXAS_PILLAR_SLUG,
  "history-of-the-texas-flag",
  "texas-flag-etiquette-display-guide",
  "texas-loops-spurs-explained",
  "east-texas-fall-colors",
  "hill-country-fall-colors",
  "texas-high-school-football-playoffs-explained",
  "moving-to-el-paso-guide",
]);
const FAQ_START_HEADING_BY_SLUG: Readonly<Record<string, string>> = {
  "chip-and-joanna-gaines-magnolia-waco": "Frequently asked questions about Chip and Joanna Gaines",
  "texas-high-school-football-playoffs-explained": "Frequently asked questions",
  [MOVING_TO_TEXAS_PILLAR_SLUG]: "Frequently asked questions about moving to Texas",
  "texas-loops-spurs-explained": "Frequently asked questions about Texas Loops and Spurs",
  "east-texas-fall-colors": "Frequently asked questions",
  "hill-country-fall-colors": "Frequently asked questions",
  "moving-to-el-paso-guide": "Frequently asked questions about moving to El Paso",
};

function faqEntriesForArticle(article: { slug: string; body: FaqBlock[] }): FaqEntry[] | null {
  if (!FAQ_ARTICLE_SLUGS.has(article.slug)) return null;
  const marker = FAQ_START_HEADING_BY_SLUG[article.slug];
  const markerIndex = marker
    ? article.body.findIndex((block) => block.type === "heading" && block.text?.trim() === marker)
    : -1;
  const entries: FaqEntry[] = [];

  for (let index = Math.max(0, markerIndex + 1); index < article.body.length; index += 1) {
    const block = article.body[index];
    const question = block.type === "heading" ? block.text?.trim() : "";
    if (!question?.endsWith("?")) continue;

    const answerParts: string[] = [];
    for (let next = index + 1; next < article.body.length; next += 1) {
      const candidate = article.body[next];
      if (candidate.type === "heading") break;
      if (candidate.type === "paragraph" && candidate.text?.trim()) answerParts.push(candidate.text.trim());
      if (candidate.type === "quote" && candidate.text?.trim()) answerParts.push(candidate.text.trim());
      if (candidate.type === "list" && candidate.items?.length) answerParts.push(candidate.items.join(" "));
      if (answerParts.length >= 2) break;
    }
    const answer = answerParts.join(" ").trim();
    if (answer) entries.push({ question, answer });
  }

  return entries.length ? entries.slice(0, 10) : null;
}

type ArticleDepartment = { name: string; path: string; usesExploreCategory: boolean };

function articleDepartment(category: string): ArticleDepartment {
  const livingHere = new Set(["moving-to-texas", "home-garden", "real-estate"]);
  if (livingHere.has(category)) return { name: "Texas Life", path: "/texas-living", usesExploreCategory: false };
  if (category === "sports") return { name: "Sports", path: "/sports", usesExploreCategory: false };
  if (category === "guides") return { name: "Guides", path: "/guides", usesExploreCategory: false };
  if (category === "texas-history" || category === "history") return { name: "History", path: "/texas-history", usesExploreCategory: false };
  return { name: "Explore", path: "/explore", usesExploreCategory: true };
}

// Keep recommendation imagery editorially distinct, even when several old
// articles still point to one shared placeholder. Query-string sizes are not
// distinct photographs; prefer fewer valid cards over repeated filler.
function relatedWithDistinctHeroImages(related: Article[], current: Article): Article[] {
  const seenSources = new Set<string>();
  return related
    .filter((item) => item.id !== current.id && (current.slug !== "east-texas-fall-colors" || /fall|autumn|foliage|park|road.trip/i.test(`${item.title} ${item.slug}`)))
    .filter((item) => {
      const source = item.hero.src.split("?")[0];
      if (seenSources.has(source)) return false;
      seenSources.add(source);
      return true;
    })
    .slice(0, 3);
}

function articleText(article: { title: string; dek: string; body: Array<{ type: string; text?: string; items?: string[] }> }) {
  return [article.title, article.dek, ...article.body.flatMap((block) => block.type === "list" ? block.items ?? [] : block.text ? [block.text] : [])].join(" ");
}
function articleEntityAppearsInText(entity: Awaited<ReturnType<typeof loadTexasKnowledgeGraph>>[number], text: string) {
  return [entity.name, ...entity.aliases].some((rawLabel) => {
    const label = rawLabel.trim();
    if (label.length < 4) return false;
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|\\W)${escaped}(?=$|\\W)`, "i").test(text);
  });
}

function articleAutoLinkGraph(
  article: { title: string; dek: string; body: Array<{ type: string; text?: string; items?: string[] }> },
  graph: Awaited<ReturnType<typeof loadTexasKnowledgeGraph>>,
) {
  const text = articleText(article);
  if (!text.trim()) return [];
  return graph.filter((entity) => articleEntityAppearsInText(entity, text));
}

const isHeldHistoryReader = (slug: string) =>
  slug === "james-bowie-texas-alamo-life-legend" || slug === "audie-murphy-texas-war-hero-actor";

function wordCount(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function articlePrimarySource(article: { slug: string; sourceName?: string; sourceUrl?: string }) {
  const fallback = remoteEvergreenAuthoritySources[article.slug]?.[0];
  const url = article.sourceUrl ?? fallback?.url;
  if (!url) return null;
  return {
    label: article.sourceName ?? fallback?.label ?? "Source material",
    url,
  };
}

function hasSourcesAndFurtherReading(body: FaqBlock[]) {
  return body.some(
    (block) => block.type === "heading" && block.text?.trim().toLowerCase() === "sources and further reading",
  );
}

export const Route = createFileRoute("/article/$slug")({
  loader: async ({ context, params }) => {
    const article = await context.queryClient.ensureQueryData(articleQuery(params.slug));
    if (!article) throw notFound();
    const [authors, categories, related, destinations, completeGraph] = await Promise.all([
      context.queryClient.ensureQueryData(authorsQuery()),
      context.queryClient.ensureQueryData(categoriesQuery()),
      ["texas-ecoregions-habitats-guide", "texas-state-railroad-rusk-palestine-history-guide"].includes(article.slug) ? Promise.resolve([]) : context.queryClient.ensureQueryData(articlesQuery({ category: article.category, limit: 4 })),
      // The railroad guide renders related-place cards and their schema, not
      // duplicate full destination editorials in its hydration data.
      getDestinationsBySlugs({ data: { slugs: article.relatedDestinations.slice(0, 8) } }).then((destinations) =>
        article.slug === "texas-state-railroad-rusk-palestine-history-guide"
          ? destinations.map(projectDestinationRelationshipCard)
          : destinations),
      // This guide has explicit, reviewed editorial links. A statewide alias scan
      // misidentifies the town of Rusk as Rusk County and the city of Austin
      // as Austin County; avoid that scan and curate its structured entities.
      (article.slug === "texas-state-railroad-rusk-palestine-history-guide" || article.slug === "texas-first-year-acreage")
        ? Promise.resolve([])
        : import("@/data/knowledge-graph").then(({ loadTexasKnowledgeGraph }) => {
            if (!isHeldHistoryReader(article.slug)) return loadTexasKnowledgeGraph();
            const text = articleText(article);
            // County enrichment changes description, coordinates and tags, never
            // identity. Only matched counties reach article links or schema.
            return loadTexasKnowledgeGraph({}, "full", (entity) => articleEntityAppearsInText(entity, text));
          }),
    ]);
    const graph = articleAutoLinkGraph(article, completeGraph);
    // A Wikimedia photo inside /media/remote?url= carries double encoding:
    // Britten%2520USA. Keep the lazy gate source-specific, but accept that
    // exact delivery form; imageRightsFor independently verifies Commons origin.
    // The flag rendering is listed as public domain by Commons, with author
    // Paul B. Joiner. These links identify the real asset; neither the State
    // Library's signed 1839 artwork nor a generic license is substituted.
    const texasFlagImageRights = article.slug === "history-of-the-texas-flag"
      && article.hero.src.includes("Flag_of_Texas.svg")
      ? {
          license: "https://commons.wikimedia.org/wiki/Commons:Public_domain",
          acquireLicensePage: "https://commons.wikimedia.org/wiki/File:Flag_of_Texas.svg",
          copyrightNotice: "Public domain flag illustration; Wikimedia Commons lists Paul B. Joiner as file author",
          creator: { "@type": "Person" as const, name: "Paul B. Joiner" },
        }
      : null;
    const newmansCastleImageRights = article.slug === "newmans-castle-bellville-texas" && article.hero.src === "/images/newmans-castle-bellville-2013-1600.webp"
      ? {
          license: "https://creativecommons.org/licenses/by/2.0/",
          acquireLicensePage: "https://www.flickr.com/photos/57412095@N05/10611367506/",
          copyrightNotice: "© 2013 A Yee; CC BY 2.0; full-frame WebP re-encoding without cropping or retouching",
          creator: { "@type": "Person" as const, name: "A Yee" },
        }
      : null;
    const imageRights = heldHistoryHeroEvidenceFor(article.slug, article.hero.src)?.rights ?? texasFlagImageRights ?? newmansCastleImageRights ?? ((article.slug === "cisco-santa-claus-bank-robbery" || /Nacogdoches(?:%2520|%20| )downtown[.]jpg|29567585500|Daingerfield_sp_reflection|guadalupe-river-state-park[.]jpg|Celina_High_School|Bart_Coan_Field_from_west|Panna_Maria_|Houston_texas_usa_skyline|ray-roberts-lake-isle-du-bois-unit|Modern_Blue_Bell_Creameries_factory_located_in_Brenham|Britten(?:%2520|%20| )USA|Cafe_Table_at_Ocho_Restaurant|State_Fair_of_Texas_September_2019_13|Magoffin_home_2009|Fredericksburg(?:%2520|%20| )July|Lee_Map_of_Texas_1836_UTA|Locomotive_125_Texas_State_Railroad_2024|van-zandt-county-courthouse-2010[.]webp/.test(article.hero.src))
      ? (await import("@/data/image-rights")).imageRightsFor(article.hero.src) : null);
    return { article, authors, categories, related, destinations, graph, imageRights };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Unavailable" }, { name: "robots", content: "noindex, nofollow" }] };
    const { article, authors, categories, destinations, graph, imageRights } = loaderData;
    const primarySource = articlePrimarySource(article);
    const canonicalPath = `/article/${params.slug}`;
    const articleUrl = `${siteUrl}${canonicalPath}`;
    const railroadHero = article.slug === "texas-state-railroad-rusk-palestine-history-guide" ? reviewedPalestineRailroadImage(article.hero.src) : undefined;
    const originalImageUrl = absoluteUrl(texasDefinedBrand, article.hero.src);
    const imageUrl = railroadHero ? absoluteUrl(texasDefinedBrand, railroadHero.src) : originalImageUrl;
    // This licensed Commons photograph has verified attribution and reuse terms.
    // Carry its existing on-page credit/source links into Google-readable ImageObject metadata.
    const houstonCommuterImageRights = article.slug === "best-houston-suburbs-for-commuters"
      ? heritagePhotoRightsForPath(canonicalPath)
      : null;
    const author = authors.find((item) => item.id === article.authorId);
    const authorUrl = author ? `${siteUrl}/authors/${author.id}` : null;
    const authorId = authorUrl && author ? `${authorUrl}#${authorEntityFragment(author.id)}` : `${siteUrl}/#organization`;
    const fullText = articleText(article);
    const text = fullText.toLowerCase();
    const mentions = graph.filter((entity) => [entity.name, ...entity.aliases].some((label) => {
      if (label.length < 4) return false;
      const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(^|\\W)${escaped}(?=$|\\W)`, "i").test(text);
    })).slice(0, 20);
    const categoryName = categories.find((category) => category.slug === article.category)?.name
      ?? article.category.replace(/-/g, " ");
    const department = articleDepartment(article.category);
    const isTexasExplainedCollectionArticle = texasExplainedCollectionSlugs.has(article.slug);
    const faqEntries = faqEntriesForArticle(article);
    const relatedDestinations = article.relatedDestinations
      .map((slug) => destinations.find((destination) => destination.slug === slug))
      .filter((destination): destination is NonNullable<typeof destination> => Boolean(destination))
      .slice(0, 8);
    const imageSchema = {
      "@type": "ImageObject",
      "@id": `${articleUrl}#primaryimage`,
      url: imageUrl,
      contentUrl: imageUrl,
      caption: article.hero.alt,
      width: railroadHero?.width ?? article.hero.width,
      height: railroadHero?.height ?? article.hero.height,
      representativeOfPage: true,
      ...(article.hero.credit ? { creditText: article.hero.credit } : {}),
      ...(article.slug === "texas-first-year-acreage" ? { creator: { "@type": "Organization", name: "Chupp Industrial" }, copyrightNotice: "Chupp Industrial; used with permission for this article" } : {}),
      ...(houstonCommuterImageRights ? {
        license: houstonCommuterImageRights.licenseUrl,
        acquireLicensePage: houstonCommuterImageRights.sourceUrl,
        creator: { "@type": "Person", name: "Famartin" },
      } : {}),
      ...(imageRights ?? {}),
    };

    const webPageSchema = {
      "@type": "WebPage",
      "@id": articleUrl,
      url: articleUrl,
      name: article.title,
      description: article.dek,
      inLanguage: texasDefinedBrand.identity.locale,
      isPartOf: { "@id": `${siteUrl}/#website` },
      primaryImageOfPage: { "@id": `${articleUrl}#primaryimage` },
      mainEntity: { "@id": `${articleUrl}#article` },
      breadcrumb: { "@id": `${articleUrl}#breadcrumbs` },
      datePublished: article.publishedAt,
      dateModified: article.updatedAt ?? article.publishedAt,
    };
    const authorSchema = author && authorUrl ? (guestContributorSchema(author.id, authorUrl) ?? {
      "@type": "Organization",
      "@id": authorId,
      name: author.name,
      description: author.bio,
      url: authorUrl,
      parentOrganization: { "@id": `${siteUrl}/#organization` },
      publishingPrinciples: `${siteUrl}/editorial-policy`,
    }) : null;
    const articleSchema = {
      "@type": "Article",
      "@id": `${articleUrl}#article`,
      url: articleUrl,
      mainEntityOfPage: { "@id": articleUrl },
      headline: article.title,
      description: article.dek,
      abstract: article.dek,
      inLanguage: texasDefinedBrand.identity.locale,
      image: [{ "@id": `${articleUrl}#primaryimage` }],
      thumbnailUrl: imageUrl,
      datePublished: article.publishedAt,
      dateModified: article.updatedAt ?? article.publishedAt,
      articleSection: categoryName,
      genre: department.name,
      keywords: article.tags,
      wordCount: wordCount(fullText),
      isAccessibleForFree: true,
      author: { "@id": authorId },
      publisher: { "@id": `${siteUrl}/#organization` },
      publishingPrinciples: `${siteUrl}/editorial-policy`,
      ...(article.sourceUrl ? { citation: article.sourceUrl } : primarySource ? { citation: primarySource.url } : {}),
      ...((article.slug === "nacogdoches-san-augustine-historic-road-trip" || guestContributorById(article.authorId)) && article.sources?.length ? { citation: article.sources.map((source) => source.url) } : {}),
      ...((texasExplainedPillarSlugs.has(article.slug) || texasExplainedSupportSlugs.has(article.slug)) ? {
        isPartOf: {
          "@type": "CollectionPage",
          "@id": `${siteUrl}/texas-explained#collection`,
          name: "Texas Explained",
          url: `${siteUrl}/texas-explained`,
        },
      } : {}),
      ...(article.slug === "texas-state-railroad-rusk-palestine-history-guide" ? {
        about: [
          { "@type": "TouristAttraction", name: "Texas State Railroad", url: "https://texasstaterailroad.net/" },
          { "@type": "Place", name: "Historic Rusk Penitentiary and ironworks" },
        ],
        mentions: [
          { "@type": "AdministrativeArea", "@id": `${siteUrl}/county/anderson#entity`, name: "Anderson County, Texas", url: `${siteUrl}/county/anderson` },
          { "@type": "AdministrativeArea", "@id": `${siteUrl}/county/cherokee#entity`, name: "Cherokee County, Texas", url: `${siteUrl}/county/cherokee` },
          { "@type": "City", name: "Palestine, Texas", url: `${siteUrl}/destination/palestine` },
          { "@type": "City", name: "Rusk, Texas" },
          { "@type": "LandmarksOrHistoricalBuildings", name: "Texas State Capitol", url: `${siteUrl}/destination/texas-state-capitol` },
          { "@type": "Place", name: "Piney Woods", url: `${siteUrl}/explore/region/piney-woods` },
          { "@type": "GovernmentOrganization", name: "Texas Parks and Wildlife Department", url: "https://tpwd.texas.gov/" },
        ],
      } : article.slug === "texas-first-year-acreage" ? {
        // Exact article subjects, not ambiguous geography/animal/ordinary-word aliases.
        about: [
          { "@type": "Thing", name: "Texas rural acreage ownership" },
          { "@type": "Thing", name: "Compact utility loaders and mini skid steers" },
          { "@type": "Thing", name: "Compact tractors" },
          { "@type": "Thing", name: "Brush, driveway and fence maintenance" },
        ],
        mentions: [
          { "@type": "Organization", name: "Texas A&M AgriLife Extension", url: "https://agrilifeextension.tamu.edu/" },
          { "@type": "GovernmentOrganization", name: "Texas Parks and Wildlife Department", url: "https://tpwd.texas.gov/" },
          { "@type": "GovernmentOrganization", name: "Railroad Commission of Texas", url: "https://www.rrc.texas.gov/" },
          { "@type": "GovernmentOrganization", name: "USDA Natural Resources Conservation Service", url: "https://www.nrcs.usda.gov/" },
        ],
      } : {
        about: mentions.slice(0, 8).map((entity) => ({ "@id": `${siteUrl}${canonicalEntityPath(entity)}#entity` })),
        mentions: mentions.map((entity) => ({ "@type": schemaTypeForEntityKind(entity.kind), "@id": `${siteUrl}${canonicalEntityPath(entity)}#entity`, name: entity.name, url: `${siteUrl}${canonicalEntityPath(entity)}` })),
      }),
      ...(relatedDestinations.length ? {
        hasPart: relatedDestinations.map((destination) => ({
          "@type": "TouristAttraction",
          "@id": `${siteUrl}/destination/${destination.slug}#attraction`,
          name: destination.name,
          url: `${siteUrl}/destination/${destination.slug}`,
        })),
      } : {}),
    };
    const breadcrumbItems = [
      { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
      ...(isTexasExplainedCollectionArticle
        ? [{ "@type": "ListItem", position: 2, name: "Texas Explained", item: `${siteUrl}/texas-explained` }]
        : [
            { "@type": "ListItem", position: 2, name: department.name, item: `${siteUrl}${department.path}` },
            ...(department.usesExploreCategory ? [{ "@type": "ListItem", position: 3, name: categoryName, item: `${siteUrl}${article.category === "events" ? "/events" : `/explore/${article.category}`}` }] : []),
          ]),
      { "@type": "ListItem", position: isTexasExplainedCollectionArticle ? 3 : department.usesExploreCategory ? 4 : 3, name: article.title, item: articleUrl },
    ];
    const breadcrumbSchema = {
      "@type": "BreadcrumbList",
      "@id": `${articleUrl}#breadcrumbs`,
      itemListElement: breadcrumbItems,
    };
    const faqSchema = faqEntries ? {
      "@type": "FAQPage",
      "@id": `${articleUrl}#faq`,
      mainEntity: faqEntries.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    } : null;
    const magnoliaPeopleSchema = article.slug === "chip-and-joanna-gaines-magnolia-waco"
      ? magnoliaPeopleSchemaForArticle(articleUrl) : [];
    const heldHero = heldHistoryResponsiveHeroFor(article.slug, article.hero.src);
    const schemaGraph = [
      ...magnoliaPeopleSchema,
      webPageSchema,
      imageSchema,
      ...(authorSchema ? [authorSchema] : []),
      articleSchema,
      breadcrumbSchema,
      ...(faqSchema ? [faqSchema] : []),
    ];

    return {
      meta: buildMeta(texasDefinedBrand, {
        title: ARTICLE_SEARCH_OVERRIDES[article.slug]?.title ?? article.title,
        description: ARTICLE_SEARCH_OVERRIDES[article.slug]?.description ?? article.dek,
        ...(article.slug === "texas-first-year-acreage" ? acreageSearchMetadata : {}),
        type: "article",
        canonicalPath,
        image: railroadHero?.src ?? article.hero.src,
        imageAlt: article.hero.alt,
        imageWidth: article.hero.width,
        imageHeight: article.hero.height,
        ...(railroadHero ? { imageWidth: railroadHero.width, imageHeight: railroadHero.height, imageType: "image/webp" } : {}),
        publishedTime: article.publishedAt,
        modifiedTime: article.updatedAt ?? article.publishedAt,
        robots: shouldNoindexTexasGatewayArticle(article) ? "noindex, follow, max-image-preview:large" : undefined,
      }),
      links: [
        canonicalLink(texasDefinedBrand, canonicalPath),
        ...(culturalRegionsResponsiveHero(article.slug) ? [
          { rel: "preload", as: "image", href: culturalRegionsResponsiveHero(article.slug)!.mobile, imageSrcSet: culturalRegionsResponsiveHero(article.slug)!.mobileSrcSet, imageSizes: "100vw", media: "(max-width: 639px)", fetchPriority: "high" as const },
          { rel: "preload", as: "image", href: culturalRegionsResponsiveHero(article.slug)!.large, imageSrcSet: culturalRegionsResponsiveHero(article.slug)!.srcSet, imageSizes: "100vw", media: "(min-width: 640px)", fetchPriority: "high" as const },
        ] : heldHero ? [{ rel: "preload", as: "image", href: heldHero.src, imageSrcSet: heldHero.srcSet, imageSizes: heldHero.sizes, fetchPriority: "high" as const }] : !railroadHero && article.hero.width >= DISCOVER_MIN_IMAGE_WIDTH ? [{ rel: "preload", as: "image", href: article.hero.src, fetchPriority: "high" as const }] : []),
      ],
      scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@graph": schemaGraph }) }],
    };
  },
  notFoundComponent: () => <Container className="py-24"><p className="eyebrow text-primary">Story unavailable</p><h1 className="mt-3 font-display text-4xl">This story is no longer available</h1><p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">Browse current stories and field guides in <Link to="/explore" className="border-b border-primary text-primary">Explore Texas</Link>.</p></Container>,
  component: ArticlePage,
});

// Keep the original Commons file and its license in metadata. The same-origin
// local WebP renditions preserve that identical photograph without upstream fetches.
function culturalRegionsResponsiveHero(slug: string) {
  if (slug !== "texas-cultural-regions-explained") return undefined;
  return {
    mobile: "/images/editorial/optimized/panna-maria-480.webp",
    large: "/images/editorial/optimized/panna-maria-1280.webp",
    srcSet: "/images/editorial/optimized/panna-maria-480.webp 480w, /images/editorial/optimized/panna-maria-640.webp 640w, /images/editorial/optimized/panna-maria-960.webp 960w, /images/editorial/optimized/panna-maria-1280.webp 1280w",
    mobileSrcSet: "/images/editorial/optimized/panna-maria-480.webp 480w, /images/editorial/optimized/panna-maria-640.webp 640w",
  };
}

function ArticlePage() {
  const { article, graph, categories, destinations, authors, related, imageRights } = Route.useLoaderData();
  const railroadHero = article.slug === "texas-state-railroad-rusk-palestine-history-guide" ? reviewedPalestineRailroadImage(article.hero.src) : undefined;
  const culturalHero = culturalRegionsResponsiveHero(article.slug);
  const heldHero = heldHistoryResponsiveHeroFor(article.slug, article.hero.src);
  // Do not suppress this licensed hero on subsequent visits. Only display the
  // notice after this page's exact image request actually fails.
  const isNewmansCastleRemoteHero = article.slug === "newmans-castle-bellville-texas" && ["https://live.staticflickr.com/5526/10611367506_e2b11e7f30_h.jpg", "/images/newmans-castle-bellville-2013-1600.webp"].includes(article.hero.src);
  const castleHeroImage = useRef<HTMLImageElement>(null);
  const [castleHeroFailed, setCastleHeroFailed] = useState(false);
  const castleHeroSourceUnavailable = isNewmansCastleRemoteHero && castleHeroFailed;
  useEffect(() => {
    if (!isNewmansCastleRemoteHero) {
      setCastleHeroFailed(false);
      return;
    }
    // A remote image can fail before React attaches its onError handler.
    const image = castleHeroImage.current;
    setCastleHeroFailed(Boolean(image?.complete && image.naturalWidth === 0));
  }, [isNewmansCastleRemoteHero, article.hero.src]);
  // The root shell can commit before this lazy article. External DOM
  // integrations must match the actual mounted article, including SPA changes.
  useEffect(() => {
    const path = `/article/${article.slug}`;
    document.documentElement.dataset.tdArticleHydratedPath = path;
    window.dispatchEvent(new Event("texasdefined:article-hydrated"));
    return () => {
      if (document.documentElement.dataset.tdArticleHydratedPath === path) {
        delete document.documentElement.dataset.tdArticleHydratedPath;
      }
    };
  }, [article.slug]);
  // BB-35's long lazy article hydrates after the root shell. Third-party
  // lodging integrations must not mutate this React-owned subtree until mount.
  useEffect(() => {
    if (article.slug !== "battleship-texas-bb-35-history-restoration") return;
    document.documentElement.dataset.tdBattleshipArticleHydrated = "1";
    window.dispatchEvent(new Event("texasdefined:battleship-article-hydrated"));
    return () => {
      delete document.documentElement.dataset.tdBattleshipArticleHydrated;
    };
  }, [article.slug]);
  const primarySource = articlePrimarySource(article);
  const corridorHeroRights = heritagePhotoRightsForPath(`/article/${article.slug}`);
  const authoritySources = localArticleAuthoritySources[article.slug] ?? remoteEvergreenAuthoritySources[article.slug] ?? [];
  const visibleSources = authoritySources.length ? authoritySources : (article.sources ?? []).map((source) => ({ ...source, scope: "" }));
  const hasAuthoritySourceSection = hasSourcesAndFurtherReading(article.body);
  const author = authors.find((item) => item.id === article.authorId) ?? null;
  const guest = guestContributorById(article.authorId);
  const categoryName = categories.find((category) => category.slug === article.category)?.name
    ?? article.category.replace(/-/g, " ");
  const department = articleDepartment(article.category);
  const texasExplainedPillarPosition = texasExplainedPillarOrder.findIndex((pillarSlug) => pillarSlug === article.slug);
  const isTexasExplainedPillar = texasExplainedPillarPosition >= 0;
  const isTexasExplainedSupport = texasExplainedSupportSlugs.has(article.slug);
  const isTexasExplainedCollectionArticle = isTexasExplainedPillar || isTexasExplainedSupport;
  const texasExplainedQuickAnswer = isTexasExplainedPillar ? article.dek.trim() : null;
  const previousTexasExplainedSlug = texasExplainedPillarPosition > 0
    ? texasExplainedPillarOrder[texasExplainedPillarPosition - 1]
    : null;
  const nextTexasExplainedSlug = texasExplainedPillarPosition >= 0 && texasExplainedPillarPosition < texasExplainedPillarOrder.length - 1
    ? texasExplainedPillarOrder[texasExplainedPillarPosition + 1]
    : null;
  const embeddedInternalLinks = article.internalLinks ?? [];
  const supplementalInternalLinks = articleInternalLinks[article.slug] ?? [];
  const topicallyRelevantRiverLinks = riverAuthorityLinksForArticleMetadata(article);
  const availableArticleLinks = [...embeddedInternalLinks, ...supplementalInternalLinks, ...topicallyRelevantRiverLinks];
  const internalLinks = availableArticleLinks.filter(
    (link, index, links) => links.findIndex((item) => item.href === link.href) === index,
  );
  const relatedDestinations = article.relatedDestinations
    .map((destinationSlug) => destinations.find((destination) => destination.slug === destinationSlug))
    .filter((destination): destination is NonNullable<typeof destination> => Boolean(destination))
    .slice(0, 6);

  const hasSchoolSupplyRail = schoolSupplyArticleSlugs.has(article.slug);
  const isTexasRiversArticle = article.slug === "texas-rivers-explained";
  const isCaminoRealArticle = article.slug === "el-camino-real-de-tierra-adentro-national-historic-trail";
  const foliageHeroRights = imageRights;
  const hideGenericRelatedRail = article.slug === "texas-state-railroad-rusk-palestine-history-guide" || article.slug === "hill-country-fall-colors" || article.slug === "east-texas-fall-colors" || article.slug === "texas-ecoregions-habitats-guide" || article.slug === "texas-high-school-football-playoffs-explained";
  const articleDisplayTitle = isTexasRiversArticle ? "Texas Rivers Explained" : article.title;
  const isSixManFootballArticle = article.slug === "texas-six-man-football-rules-explained";
  const showFootballTravelOffers = isFootballTravelPlanningArticle(article) && !shouldNoindexTexasGatewayArticle(article);
  // Position the offer after useful planning guidance, before FAQs and sources.
  // Other eligible guides without those headings use the after-body fallback.
  const footballTravelInsertIndex = showFootballTravelOffers
    ? article.body.findIndex((block) => block.type === "heading"
      && /^(?:frequently asked questions|sources and verification|sources and further reading)\b/i.test(block.text?.trim() ?? ""))
    : -1;
  const footballTravelOffer = showFootballTravelOffers
    ? <Suspense fallback={null}><FootballFanOffers slug={article.slug} hasUpcomingAwayTravel={false} showTravelPlanning /></Suspense>
    : null;
  const riverBasinHeadingIndex = isTexasRiversArticle
    ? article.body.findIndex((block) => block.type === "heading" && block.text === "How a Texas River Is Born")
    : -1;
  const riverBasinInsertIndex = riverBasinHeadingIndex >= 0
    ? article.body.findIndex((block, index) => index > riverBasinHeadingIndex && block.type === "heading")
    : -1;
  const waterTopic = article.slug === "texas-river-basins-guide" ? "basins" : null;

  return <article>
    <Container className="pt-8 sm:pt-12">
      <nav aria-label="Breadcrumb" className="text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link to="/" className="py-1 hover:text-foreground">Front page</Link></li><li aria-hidden="true">·</li>
          {isTexasExplainedCollectionArticle ? <>
            <li><Link to="/texas-explained" className="py-1 hover:text-foreground">Texas Explained</Link></li>
          </> : <>
            <li><Link to={department.path} className="py-1 hover:text-foreground">{department.name}</Link></li>
            {department.usesExploreCategory && <><li aria-hidden="true">·</li><li>{article.category === "events" ? <Link to="/events" className="py-1 hover:text-foreground">{categoryName}</Link> : <Link to="/explore/$category" params={{ category: article.category }} className="py-1 hover:text-foreground">{categoryName}</Link>}</li></>}
          </>}
          <li aria-hidden="true">·</li><li aria-current="page" className="max-w-full truncate py-1 text-foreground">{articleDisplayTitle}</li>
        </ol>
      </nav>
    </Container>
    <section className="relative isolate mt-4 overflow-hidden bg-ink text-ink-foreground">
      {culturalHero ? <picture><source media="(max-width: 639px)" srcSet={culturalHero.mobileSrcSet} sizes="100vw" /><img src={culturalHero.large} srcSet={culturalHero.srcSet} sizes="100vw" alt={article.hero.alt} width={1280} height={844} fetchPriority="high" decoding="async" className="absolute inset-0 size-full object-cover opacity-60" onError={(event) => { if (railroadHero || culturalHero) { event.currentTarget.removeAttribute("srcset"); event.currentTarget.parentElement?.querySelector("source")?.removeAttribute("srcset"); } recoverOrHideImage(event.currentTarget, railroadHero || culturalHero ? { src: article.hero.src, alt: article.hero.alt } : undefined); }} /></picture> : <img ref={isNewmansCastleRemoteHero ? castleHeroImage : undefined} src={railroadHero?.src ?? heldHero?.src ?? article.hero.src} srcSet={railroadHero?.srcSet ?? heldHero?.srcSet} sizes={railroadHero?.sizes ?? heldHero?.sizes} alt={article.hero.alt} width={railroadHero?.width ?? article.hero.width} height={railroadHero?.height ?? article.hero.height} fetchPriority="high" decoding="async" className={castleHeroSourceUnavailable ? "hidden" : "absolute inset-0 size-full object-cover opacity-60"} onLoad={isNewmansCastleRemoteHero ? () => setCastleHeroFailed(false) : undefined} onError={(event) => { if (isNewmansCastleRemoteHero) { setCastleHeroFailed(true); return; } if (railroadHero || heldHero) event.currentTarget.removeAttribute("srcset"); recoverOrHideImage(event.currentTarget, railroadHero || heldHero ? { src: article.hero.src, alt: article.hero.alt } : undefined); }} />}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/25" />
      <Container className="relative flex flex-col justify-end pb-10 pt-24 sm:pb-14 sm:pt-28" style={{ minHeight: "clamp(24rem, 48vw, 34rem)" }}>
        {isHeldHistoryReader(article.slug) ? (
          <div data-held-history-opaque-title="true" className="max-w-4xl bg-ink p-4 text-ink-foreground sm:p-6">
            <p className="eyebrow">{categoryName}</p>
            <h1 className="mt-4 max-w-4xl font-display text-4xl leading-[1] sm:text-6xl lg:text-7xl">{articleDisplayTitle}</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 sm:mt-6 sm:text-lg sm:leading-8">{article.dek}</p>
          </div>
        ) : <>
        <p className="eyebrow text-ink-foreground/80">{isTexasExplainedCollectionArticle ? "Texas Explained" : categoryName}</p>
        <h1 className="mt-4 max-w-4xl font-display text-4xl leading-[1] sm:text-6xl lg:text-7xl">{articleDisplayTitle}</h1>
        {!isTexasExplainedPillar && <p className="mt-5 max-w-2xl text-base leading-7 text-ink-foreground/86 sm:mt-6 sm:text-lg sm:leading-8">{article.dek}</p>}
        </>}
        {castleHeroSourceUnavailable && <p data-newmans-hero-unavailable="true" role="status" className="mt-4 max-w-2xl rounded-md border px-4 py-3 text-sm leading-6 text-ink-foreground" style={{ borderColor: "rgb(255 255 255 / 30%)", backgroundColor: "color-mix(in oklab, var(--ink) 80%, transparent)" }}>The licensed opening photograph is temporarily unavailable. Other separately credited historical photographs are included below.</p>}
      </Container>
    </section>
    <Container className="relative max-w-3xl py-10 sm:py-16">
      {isTexasRiversArticle ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-border pb-5 text-sm text-muted-foreground">
          {author && <span className="text-foreground">By <Link to="/authors/$author" params={{ author: author.id }} className="font-semibold underline decoration-border underline-offset-4 transition-colors hover:text-primary">{author.name}</Link></span>}
          {author && <span aria-hidden="true">·</span>}
          <span>{article.updatedAt ? `Updated ${formatDate(article.updatedAt)}` : formatDate(article.publishedAt)}</span>
          <span aria-hidden="true">·</span>
          <span>{formatReadingTime(article.readingMinutes)}</span>
        </div>
      ) : <Byline author={author} meta={`${formatDate(article.publishedAt)}${article.updatedAt && article.updatedAt !== article.publishedAt ? ` · Updated ${formatDate(article.updatedAt)}` : ""} · ${formatReadingTime(article.readingMinutes)}`} />}
      
      {article.slug === "texas-first-year-acreage" && <p id="acreage-affiliation-disclosure" className="mt-3 text-sm text-muted-foreground">Chupp Industrial sells equipment. <a href="#authority-sources-heading" className="underline underline-offset-4 hover:text-primary">Editorial transparency &amp; sources</a>.</p>}
      {!isTexasRiversArticle && <nav aria-label="Editorial standards" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <a href="/editorial-policy" className="py-1 underline decoration-border underline-offset-4 hover:text-primary">Editorial policy</a>
        <a href="/sourcing-methodology" className="py-1 underline decoration-border underline-offset-4 hover:text-primary">How we source</a>
        <a href="/corrections-policy" className="py-1 underline decoration-border underline-offset-4 hover:text-primary">Corrections &amp; updates</a>
      </nav>}
      {article.slug === "east-texas-fall-colors" && <nav aria-label="East Texas fall guide navigation" className="mt-4 text-sm"><a href="#east-texas-fall-trip-planner" className="font-semibold text-primary underline underline-offset-4">Jump to the six-park comparison, map and dated photographs ↓</a></nav>}
      {isTexasExplainedPillar && (isTexasRiversArticle ? <aside className="mt-6 border-y border-border py-4" aria-label="Texas Explained series">
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="font-semibold text-foreground">Texas Explained · Guide {texasExplainedPillarPosition + 1} of {texasExplainedPillarOrder.length}</p>
          <nav aria-label="Texas Explained guide navigation" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em]">
            <Link to="/texas-explained" className="text-primary">All 10 guides</Link>
            {nextTexasExplainedSlug ? <Link to="/article/$slug" params={{ slug: nextTexasExplainedSlug }} className="text-foreground transition-colors hover:text-primary">Guide {texasExplainedPillarPosition + 2} of {texasExplainedPillarOrder.length} →</Link> : null}
          </nav>
        </div>
      </aside> : <aside className="mt-8 border-l-2 border-primary pl-5" aria-label="Texas Explained series">
        <p className="eyebrow text-primary">Texas Explained · Guide {texasExplainedPillarPosition + 1} of {texasExplainedPillarOrder.length}</p>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">Part of our 10-guide series on the systems, landscapes and people that explain how Texas works. <Link to="/texas-explained" className="border-b border-primary py-1 text-foreground transition-colors hover:text-primary">See all 10 guides →</Link></p>
        <nav aria-label="Texas Explained guide navigation" className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4 text-xs font-semibold uppercase tracking-[0.12em] sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          <Link to="/texas-explained" className="col-span-2 text-center text-primary sm:col-span-1 sm:col-start-2 sm:row-start-1">All 10 guides</Link>
          <div className="sm:col-start-1 sm:row-start-1">{previousTexasExplainedSlug ? <Link to="/article/$slug" params={{ slug: previousTexasExplainedSlug }} className="inline-block py-2 text-foreground transition-colors hover:text-primary">← Guide {texasExplainedPillarPosition} of {texasExplainedPillarOrder.length}</Link> : null}</div>
          <div className="text-right sm:col-start-3 sm:row-start-1">{nextTexasExplainedSlug ? <Link to="/article/$slug" params={{ slug: nextTexasExplainedSlug }} className="inline-block py-2 text-foreground transition-colors hover:text-primary">Guide {texasExplainedPillarPosition + 2} of {texasExplainedPillarOrder.length} →</Link> : null}</div>
        </nav>
      </aside>)}
      {isTexasExplainedSupport && <aside className="mt-8 border-l-2 border-primary pl-5" aria-label="Texas Explained supporting explainer">
        <p className="eyebrow text-primary">Texas Explained · Supporting explainer</p>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">This focused guide extends one of the collection's core topics. <Link to="/texas-explained" className="border-b border-primary py-1 text-foreground transition-colors hover:text-primary">Browse the full Texas Explained collection →</Link></p>
      </aside>}
      {texasExplainedQuickAnswer && !isTexasRiversArticle && <section className="mt-8 rounded-sm border border-border bg-surface p-6 sm:p-7" aria-labelledby="texas-explained-quick-answer">
        <p className="eyebrow text-primary">Quick answer</p>
        <h2 id="texas-explained-quick-answer" className="mt-3 font-display text-2xl">The short version</h2>
        <p className="mt-3 text-base leading-8 text-foreground/85">{texasExplainedQuickAnswer}</p>
        <a href="#guide-body" className="mt-4 inline-block py-1 text-sm font-semibold text-primary underline-offset-4 hover:underline">Read the full guide ↓</a>
      </section>}
      {article.slug === "texas-rivers-explained" ? <Suspense fallback={<section className="mt-10 border-y border-border py-10" style={{ minHeight: "28rem" }} aria-label="Loading Texas river atlas" />}><TexasRiversAuthorityHub /></Suspense> : null}
      {article.slug === "texas-major-cities-regional-differences" ? <TexasCitiesComparison /> : null}
      {article.slug === "texas-high-school-football-playoffs-explained" ? <FootballPlayoffsReference /> : null}
      <div id={isTexasExplainedPillar ? "guide-body" : undefined} className="mt-10 scroll-mt-28">
        {isTexasRiversArticle ? (
          <ArticleBody
            blocks={article.body}
            entities={graph}
            insertBeforeIndex={riverBasinInsertIndex > 0 ? riverBasinInsertIndex : undefined}
            insertBefore={<Suspense fallback={<section className="my-10 border-y border-border py-8" style={{ minHeight: "18rem" }} aria-label="Loading Texas river basin reference" />}><TexasRiverBasinReference /></Suspense>}
          />
        ) : article.slug === "best-houston-suburbs-for-commuters" ? (
          <ArticleBody blocks={article.body} entities={graph}
            insertBeforeIndex={9}
            insertBefore={<Suspense fallback={<section className="my-8 border-y border-border py-6 text-sm" aria-label="Houston suburb comparison loading">Loading Houston corridor comparison and cost worksheet…</section>}><HoustonCommuterPlanner /></Suspense>} />
        ) : footballTravelInsertIndex >= 0 ? (
          <ArticleBody blocks={article.body} entities={graph}
            insertBeforeIndex={footballTravelInsertIndex}
            insertBefore={footballTravelOffer} />
        ) : article.slug === "blue-bell-ice-cream-brenham-texas-history" ? (
          <ArticleBody blocks={article.body} entities={graph} sectionReferences={BLUE_BELL_SECTION_REFERENCES} />
         ) : article.slug === "texas-first-year-acreage" ? <ArticleBody blocks={article.body} entities={graph} insertBeforeIndex={article.body.findIndex((block) => block.type === "heading" && block.text === "Start with the jobs, not the machine")} insertBefore={<AcreageDecisionGuide />} sectionReferences={acreageSectionReferences} sectionReferenceLabel="References and related guidance" /> : article.slug === "nacogdoches-san-augustine-historic-road-trip" ? <ArticleBody blocks={article.body} entities={graph} sectionReferences={SAN_AUGUSTINE_ROAD_TRIP_REFERENCES} /> : article.slug === "texas-cultural-regions-explained" ? <ArticleBody blocks={article.body} entities={graph} sectionReferences={CULTURAL_REGIONS_SECTION_REFERENCES} /> : <ArticleBody blocks={article.body} entities={graph} />}
      </div>
      {article.slug === "fredericksburg-texas-wineries-things-to-do-guide" ? (
        <Suspense fallback={<section className="my-10 border-t border-border pt-8" aria-label="Loading wine-country comparison and trip tools" />}>
          <AuthorityVisitorTools />
        </Suspense>
      ) : null}
      {article.slug === "chip-and-joanna-gaines-magnolia-waco" && <Suspense fallback={<div className="my-10 h-36 border-y border-border" aria-label="Loading Waco tour options" />}><MagnoliaWacoAffiliateLinks /></Suspense>}
      <ElPasoAreaCrossLinks kind="article" slug={article.slug} />
      {showFootballTravelOffers && footballTravelInsertIndex < 0 ? footballTravelOffer : null}
      {isTexasRiversArticle ? <Suspense fallback={null}><TexasRiversAfterArticle /></Suspense> : null}
      {waterTopic ? (
        <Suspense fallback={<section className="mt-8 border-y border-border bg-surface" style={{ minHeight: "10rem" }} aria-label="Loading Texas water reference" />}>
          <TexasWaterSearchResource active={waterTopic} />
        </Suspense>
      ) : null}
      {hasSchoolSupplyRail ? <><style>{`@media(min-width:1536px){.school-supply-responsive{position:absolute;left:calc(100% + 2rem);top:2.5rem;width:18rem;margin-top:0}}`}</style><Suspense fallback={null}><SchoolSupplyPartners className="school-supply-responsive mt-8 border border-border bg-surface p-5" /></Suspense></> : null}
      {guest && <aside className="mt-10 border-y border-border py-6" aria-label="About the contributor"><h2 className="font-display text-2xl">About {guest.name}</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">{guest.bio}</p><p className="mt-3 text-sm"><a href={guest.commercialUrl} target="_blank" rel="nofollow noopener noreferrer" className="font-semibold underline underline-offset-4">{guest.company} website</a> · Commercial website; no paid placement.</p></aside>}
      {article.hero.credit && <p className="mt-10 break-words text-xs text-muted-foreground">{castleHeroSourceUnavailable ? "Unavailable opening photograph credit: " : "Image credit: "}{article.slug === "texas-high-school-football-playoffs-explained" ? <>
        <a href="https://commons.wikimedia.org/wiki/File:Celina_High_School,_Friday_Night_Football.jpg" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-2">Heidi Knapp · original photograph</a>
        {" · "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">CC BY-SA 4.0 license</a>
        {" · Responsive display may crop the photograph"}
      </> : imageRights ? <>
        <a href={imageRights.acquireLicensePage} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-2">{article.hero.credit}</a>
        {imageRights.license !== imageRights.acquireLicensePage && <>{" · "}<a href={imageRights.license} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Image license and reuse terms</a></>}
        {imageRights.creator["@type"] === "Person" && <>{" · Responsive display may crop or resize the photograph"}</>}
      </> : corridorHeroRights ? <a href={corridorHeroRights.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-2">{article.hero.credit}</a> : article.hero.credit}{corridorHeroRights && <> · <a href={corridorHeroRights.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">License terms</a></>}{article.slug === "blue-bell-ice-cream-brenham-texas-history" && corridorHeroRights ? " · Photo may be cropped for responsive display" : null}</p>}
      {primarySource && <p className="mt-4 text-xs leading-6 text-muted-foreground">Primary source: <a href={primarySource.url} target="_blank" rel="noreferrer" className="font-semibold text-foreground underline decoration-border underline-offset-4 hover:text-primary">{primarySource.label} ↗</a></p>}
      {isTexasRiversArticle && <nav aria-label="Editorial standards" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <a href="/editorial-policy" className="py-1 underline decoration-border underline-offset-4 hover:text-primary">Editorial policy</a>
        <a href="/sourcing-methodology" className="py-1 underline decoration-border underline-offset-4 hover:text-primary">How we source</a>
        <a href="/corrections-policy" className="py-1 underline decoration-border underline-offset-4 hover:text-primary">Corrections &amp; updates</a>
      </nav>}
      {!hasAuthoritySourceSection && visibleSources.length > 0 && <section className="mt-10 border-t border-border pt-6" aria-labelledby="authority-sources-heading">
        <h2 id="authority-sources-heading" className="font-display text-2xl">{article.slug === "texas-first-year-acreage" ? "Editorial Transparency & Sources" : "Sources and further reading"}</h2>
        {article.slug === "texas-first-year-acreage" && <p id="acreage-editorial-disclosure" className="mt-4 text-sm leading-7 text-muted-foreground">{acreageEditorialDisclosure}</p>}
        <ul className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">{visibleSources.map((source) => <li key={source.url}>
          <a href={source.url} target="_blank" rel="noreferrer" className="font-semibold text-foreground underline decoration-border underline-offset-4 hover:text-primary">{source.label} ↗</a>
          {source.scope && <span className="block">{source.scope}</span>}
        </li>)}</ul>
      </section>}
      {!isTexasRiversArticle && internalLinks.length > 0 && <aside className="mt-14 border-y border-border py-8" aria-label="Related reading">
        <p className="eyebrow text-primary">Related reading</p>
        <ul className="mt-5 divide-y divide-border">{internalLinks.map((item) => <li key={item.href} className="py-4 first:pt-0 last:pb-0">
          <a href={item.href} {...unusualBusinessAnalyticsAttributes(item.href, `article-related:${article.slug}`)} className="group block py-1">
            <span className="font-display text-xl group-hover:text-primary">{item.label}</span>
            {item.description && <span className="mt-1 block text-sm leading-7 text-muted-foreground">{item.description}</span>}
          </a>
        </li>)}</ul>
      </aside>}
      {!isTexasRiversArticle && article.tags.length > 0 && <div className="mt-10 border-t border-border pt-5"><p className="eyebrow text-muted-foreground">Filed under</p><ul className="mt-3 flex flex-wrap gap-2">{article.tags.map((tag) => <li key={tag}><a href={`/search?q=${encodeURIComponent(tag)}`} className="inline-block rounded-full border border-border px-3 py-2 text-sm text-foreground/75 transition-colors hover:border-primary hover:text-primary">{tag}</a></li>)}</ul></div>}
    </Container>
    {article.slug !== "east-texas-fall-colors" && relatedDestinations.length > 0 && <Section><Container><SectionHeader eyebrow={isTexasRiversArticle ? "Explore the rivers" : isCaminoRealArticle ? "El Paso history" : "Plan Your Visit"} title={isTexasRiversArticle ? "Places to experience Texas rivers" : "Places connected to this story"} description={isTexasRiversArticle ? "Parks and destinations where the statewide river story becomes a place you can visit, from clear Hill Country water to desert tributaries and East Texas wetlands." : isCaminoRealArticle ? "Explore the El Paso mission corridor and directly related borderlands places." : "Destinations explicitly tied to this article in the Texas Defined guide."} /><ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">{relatedDestinations.map((destination) => <li key={destination.id}>{isDestinationPhotoPlaceholder(destination.hero.src)
  ? <article className="border-t border-border pt-5">
      <p className="eyebrow text-primary">{destination.nearestTown || destination.region.replace(/-/g, " ")}</p>
      <h3 className="mt-2 font-display text-2xl"><Link to="/destination/$slug" params={{ slug: destination.slug }} className="hover:text-primary">{destination.name}</Link></h3>
      <p className="mt-3 text-sm leading-7 text-muted-foreground">{destination.summary}</p>
      {showSeasonDecision(destination) && <p className="mt-4 text-xs uppercase tracking-[0.08em] text-muted-foreground">Best season: {destination.bestSeason}</p>}
      <Link to="/destination/$slug" params={{ slug: destination.slug }} className="eyebrow mt-5 inline-block border-b border-primary pb-1 text-primary">Explore this place →</Link>
    </article>
  : <DestinationCard destination={destination} />}</li>)}</ul></Container></Section>}
    {article.slug === "east-texas-fall-colors" && <Section tone="surface"><Container>
      <span id="east-texas-fall-trip-planner" className="block scroll-mt-28" />
      <SectionHeader eyebrow="Plan your fall trip" title="Six places to compare" />
      <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">The autumn-colored hero photograph shows Daingerfield State Park on October 24, 2014, not verified current-season conditions. Photo: <a href={foliageHeroRights?.acquireLicensePage} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Larry D. Moore via Wikimedia Commons ↗</a> · <a href={foliageHeroRights?.license} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">CC BY 4.0 license (cropped to layout) ↗</a>.</p>

      <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">Compare the six parks below and use their official visitor information to check current alerts, trails and reservations before setting out.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {([
          { name: "Daingerfield State Park", note: "Little Pine Lake and mixed hardwoods", walk: "Rustling Leaves · 2.4 mi · moderate", url: "https://tpwd.texas.gov/state-parks/daingerfield", guide: "/destination/daingerfield-state-park" },
          { name: "Caddo Lake State Park", note: "Bronze bald cypress and wetland views", walk: "Caddo Forest · 0.7 mi · moderate, with steps", url: "https://tpwd.texas.gov/state-parks/caddo-lake", guide: "/destination/caddo-lake-state-park" },
          { name: "Lake Bob Sandlin State Park", note: "Woodland shoreline and reflections", walk: "Lakeview Loop · 0.6 mi · easy", url: "https://tpwd.texas.gov/state-parks/lake-bob-sandlin", guide: "/destination/lake-bob-sandlin-state-park" },
          { name: "Tyler State Park", note: "Mixed forest and lakeside trails", walk: "Lakeshore · 2.1 mi · easy", url: "https://tpwd.texas.gov/state-parks/tyler", guide: "/destination/tyler-state-park" },
          { name: "Cooper Lake State Park", note: "South Sulphur and Doctors Creek are separate units", walk: "Honey Creek (South Sulphur) · 0.3 mi · easy", url: "https://tpwd.texas.gov/state-parks/cooper-lake", guide: "/destination/cooper-lake-state-park" },
          { name: "Martin Creek Lake State Park", note: "Alternative woodland and lakeshore outing", walk: "Harmony Hill · 1.7 mi · easy", url: "https://tpwd.texas.gov/state-parks/martin-creek-lake", guide: "/destination/martin-creek-lake-state-park" },
        ] as const).map((place) => <article key={place.name} className="border border-border bg-background p-5">
          <h3 className="font-display text-xl">{place.name}</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{place.note}</p>
          <p className="mt-2 text-sm leading-6"><strong>Suggested first trail:</strong> {place.walk}</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <a href={place.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Official park info ↗</a>
            {place.guide && <a href={place.guide} className="font-semibold text-primary underline underline-offset-4">Texas Defined guide →</a>}
            {place.name === "Caddo Lake State Park" && <a href="https://tpwd.texas.gov/state-parks/caddo-lake/park_events/" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Current ranger programs ↗</a>}
          </div>
        </article>)}
      </div>
      <Suspense fallback={<section className="mt-8 border border-border p-6" aria-label="Loading East Texas parks map">Loading the six-park map…</section>}><EastTexasFoliageParkMap /></Suspense>
      <Suspense fallback={<section className="mt-8 border border-border p-6" aria-label="Loading East Texas photograph gallery">Loading the credited photo gallery…</section>}><EastTexasFoliagePhotoGallery /></Suspense>
      <nav aria-label="Regional foliage planning" className="mt-8 flex flex-wrap gap-4 border-t border-border pt-5 text-sm">
        <a href="https://www.openstreetmap.org/#map=8/32.65/-94.95" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Explore the East Texas region on a map ↗</a>
        <a href="/article/texas-fall-foliage-road-trip" className="font-semibold text-primary underline underline-offset-4">Texas fall foliage road trip →</a>
        <a href="/article/best-texas-state-parks-for-fall-colors" className="font-semibold text-primary underline underline-offset-4">More fall-color state parks →</a>
      </nav>
    </Container></Section>}
    {article.slug === "hill-country-fall-colors" && <Section tone="surface"><Container>
      <SectionHeader eyebrow="Plan with current information" title="Lost Maples foliage updates and photo credits" />
      <LostMaplesFoliageStatus />
      <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">Check dated Texas Parks and Wildlife foliage photographs and park alerts before choosing a trip date. The hero photograph shows golden-orange and rust-red autumn leaves at Lost Maples State Natural Area on November 24, 2012; it is a historical example, not a verified report of current foliage conditions.</p>
      <nav aria-label="Lost Maples current reports and credited hero photograph" className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
        <a href="https://tpwd.texas.gov/state-parks/lost-maples/foliage-reports" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Official Lost Maples foliage report ↗</a>
        <a href="https://tpwd.texas.gov/state-parks/lost-maples/images/foliage" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Official TPWD foliage photographs ↗</a>
        <a href="https://tpwd.texas.gov/state-parks/lost-maples" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Lost Maples access and alerts ↗</a>
        <a href={foliageHeroRights?.acquireLicensePage} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Hero photo: G. Lamar, November 2012 ↗</a>
        <a href={foliageHeroRights?.license} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">CC BY 2.0 license (image adapted for layout) ↗</a>
      </nav>
    </Container></Section>}
    {!isTexasRiversArticle && !hideGenericRelatedRail && <Section tone="surface"><Container><SectionHeader eyebrow={isSixManFootballArticle ? "Keep exploring" : "From the magazine"} title={isSixManFootballArticle ? "More Texas high school football" : "More stories to read next"} /><ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">{relatedWithDistinctHeroImages(related, article).map((item) => <li key={item.id}><ArticleCard article={item} size="compact" /></li>)}</ul><nav aria-label="Continue through this section" className="mt-10 border-t border-border pt-6"><div className="flex flex-wrap gap-x-7 gap-y-3"><Link to={department.path} className="eyebrow border-b border-primary py-1 text-primary">More from {department.name} →</Link>{department.usesExploreCategory && (article.category === "events" ? <Link to="/events" className="eyebrow border-b border-primary py-1 text-primary">Browse {categoryName} →</Link> : <Link to="/explore/$category" params={{ category: article.category }} className="eyebrow border-b border-primary py-1 text-primary">Browse {categoryName} →</Link>)}</div></nav></Container></Section>}
  </article>;
}
