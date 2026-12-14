import { riverAuthorityLinksForDestination } from "@/data/river-authority-relations";
import { fullHistoricSiteCrosslinks } from "./historic-site-crosslinks-all";
import { sanAntonioHeritageLinks } from "./san-antonio-heritage-links";

export type DestinationEditorialLink = {
  href: string;
  label: string;
  description: string;
};

const DESTINATION_EDITORIAL_LINKS: Record<string, DestinationEditorialLink[]> = {
  "south-congress-avenue-austin": [{"href":"/city/austin","label":"Austin city guide","description":"Plan a wider city visit."},{"href":"/county/travis","label":"Travis County guide","description":"Explore the county's history and visitor attractions."},{"href":"/explore/near/austin","label":"Explore near Austin","description":"Compare other destinations and practical trip routes."},{"href":"/continental-club-austin-history","label":"Continental Club history","description":"Explore the documented and disputed opening dates of the South Congress music venue."}],
  "log-cabin-village-fort-worth": [{"href":"/city/fort-worth","label":"Fort Worth city guide","description":"Plan a wider city visit."},{"href":"/county/tarrant","label":"Tarrant County guide","description":"Explore the county's history and visitor attractions."},{"href":"/explore/near/fort-worth","label":"Explore near Fort Worth","description":"Compare other destinations and practical trip routes."},{"href":"/destination/fort-worth-stockyards","label":"Fort Worth Stockyards","description":"Compare domestic history with the later cattle and rail district."}],
  "el-paso-scenic-drive": [{"href":"/city/el-paso","label":"El Paso city guide","description":"Plan a wider city visit."},{"href":"/county/el-paso","label":"El Paso County guide","description":"Explore the county's history and visitor attractions."},{"href":"/explore/near/el-paso","label":"Explore near El Paso","description":"Compare other destinations and practical trip routes."},{"href":"/destination/franklin-mountains-state-park","label":"Franklin Mountains State Park","description":"Plan a separate trail visit with state park access and weather guidance."}],
  "san-antonio-historic-market-square": [
  {
    "href": "/city/san-antonio",
    "label": "San Antonio city guide",
    "description": "Plan the wider city trip and compare visitor districts."
  },
  {
    "href": "/county/bexar",
    "label": "Bexar County guide",
    "description": "Explore the county’s visitor network."
  },
  {
    "href": "/explore/near/san-antonio",
    "label": "Explore near San Antonio",
    "description": "Find other regional trips alongside this downtown outing."
  },
  {
    "href": "/destination/the-alamo",
    "label": "The Alamo",
    "description": "Compare market culture with the former mission and battle site."
  }
],
  "dallas-arts-district": [
  {
    "href": "/city/dallas",
    "label": "Dallas city guide",
    "description": "Plan the wider city trip and compare visitor districts."
  },
  {
    "href": "/county/dallas",
    "label": "Dallas County guide",
    "description": "Explore the county’s visitor network."
  },
  {
    "href": "/explore/near/dallas",
    "label": "Explore near Dallas",
    "description": "Find other regional trips alongside this downtown outing."
  },
  {
    "href": "/destination/sixth-floor-museum-at-dealey-plaza",
    "label": "The Sixth Floor Museum",
    "description": "Keep ticketed museums and other downtown history stops distinct."
  }
],
  "houston-market-square-park": [
  {
    "href": "/city/houston",
    "label": "Houston city guide",
    "description": "Plan the wider city trip and compare visitor districts."
  },
  {
    "href": "/county/harris",
    "label": "Harris County guide",
    "description": "Explore the county’s visitor network."
  },
  {
    "href": "/explore/near/houston",
    "label": "Explore near Houston",
    "description": "Find other regional trips alongside this downtown outing."
  },
  {
    "href": "/destination/houston-botanic-garden",
    "label": "Houston Botanic Garden",
    "description": "Compare a downtown public park with a larger ticketed botanical outing."
  }
],
  "congress-avenue-bridge-bats": [
    { href: "/destination/austin-nature-and-science-center", label: "Austin Nature & Science Center", description: "Choose a daytime nature-learning outing before seasonal bat viewing." },
    {
      "href": "/city/austin",
      "label": "Austin city guide",
      "description": "Plan your downtown Austin visit and compare its visitor districts."
    },
    {
      "href": "/county/travis",
      "label": "Travis County guide",
      "description": "Place this landmark within the county’s historic and natural visitor network."
    },
    {
      "href": "/explore/near/austin",
      "label": "Explore near Austin",
      "description": "Compare other central Austin destinations and regional outings."
    },
    {
      "href": "/wildlife-species/texas-bats",
      "label": "Texas bat species and conservation",
      "description": "Learn how the urban colony fits the statewide wildlife story."
    }
  ],
  "texas-governors-mansion": [
    {
      "href": "/city/austin",
      "label": "Austin city guide",
      "description": "Plan your downtown Austin visit and compare its visitor districts."
    },
    {
      "href": "/county/travis",
      "label": "Travis County guide",
      "description": "Place this landmark within the county’s historic and natural visitor network."
    },
    {
      "href": "/explore/near/austin",
      "label": "Explore near Austin",
      "description": "Compare other central Austin destinations and regional outings."
    },
    {
      "href": "/destination/texas-state-capitol",
      "label": "Texas State Capitol",
      "description": "Compare the landmark with the Capitol’s civic architecture."
    }
  ],
  "historic-driskill-hotel": [
    { href: "/destination/congress-avenue-bridge-bats", label: "Congress Avenue Bridge bats", description: "Combine downtown architecture with seasonal evening wildlife viewing." },
    {
      "href": "/city/austin",
      "label": "Austin city guide",
      "description": "Plan your downtown Austin visit and compare its visitor districts."
    },
    {
      "href": "/county/travis",
      "label": "Travis County guide",
      "description": "Place this landmark within the county’s historic and natural visitor network."
    },
    {
      "href": "/explore/near/austin",
      "label": "Explore near Austin",
      "description": "Compare other central Austin destinations and regional outings."
    },
    {
      "href": "/destination/texas-state-capitol",
      "label": "Texas State Capitol",
      "description": "Compare the landmark with the Capitol’s civic architecture."
    }
  ],
  "mount-bonnell": [
    { href: "/destination/austin-nature-and-science-center", label: "Austin Nature & Science Center", description: "Pair a ridge geology visit with a separate nature-learning outing." },
    { href: "/city/austin", label: "Austin city guide", description: "Plan a west Austin overlook alongside central-city sightseeing." },
    { href: "/county/travis", label: "Travis County guide", description: "Explore the Colorado River and limestone Hill Country landscape." },
    { href: "/explore/near/austin", label: "Explore near Austin", description: "Compare short outdoor stops and longer Hill Country hikes." },
    { href: "/texas-paddling-guide", label: "Texas paddling guide", description: "Compare a land-based overlook with named paddling routes and water access." },
  ],
  "albert-bessie-kronkosky-state-natural-area": [
    { href: "/destination/boerne", label: "Boerne weekend base", description: "Use Boerne for dining and lodging while the protected natural area remains a separate reservation." },
    { href: "/destination/guadalupe-river-state-park", label: "Guadalupe River State Park", description: "Compare a river-focused state park with Kronkosky’s new hiking and nature-center experience." },
    { href: "/destination/government-canyon-state-natural-area", label: "Government Canyon State Natural Area", description: "A different trail-centered nature area closer to San Antonio; check its own capacity and seasonal access." },
    { href: "/county/bandera", label: "Bandera County guide", description: "Understand the county’s Hill Country ranching landscape and other nearby places." },
    { href: "/explore/state-parks", label: "Texas state parks guide", description: "Compare public-access parks and natural areas across Texas before selecting a trip." },
  ],
  "san-antonio-japanese-tea-garden": [
    { href: "/destination/san-antonio-zoo", label: "Nearby San Antonio Zoo", description: "Plan a separate ticketed zoo visit beside Brackenridge Park; its admission and hours differ from the free garden." },
    { href: "/city/san-antonio", label: "San Antonio city guide", description: "Connect the garden to the Broadway, Brackenridge Park and Museum Reach visitor districts." },
    { href: "/county/bexar", label: "Bexar County attractions", description: "Explore the local museum, park and historic-site network without an unnecessary cross-city drive." },
  ],
  "arlington-museum-of-art": [
    { href: "/destination/suti-craft-distillery", label: "SuTi Craft Distillery in Kennedale", description: "For a separate adult-focused cultural and production visit, explore the Vietnamese rice-spirit tradition in nearby Kennedale." },
  ],
  "suti-craft-distillery": [
    { href: "/explore/near/fort-worth", label: "Things to do near Fort Worth", description: "Compare nearby cultural outings and day trips with the Kennedale production visit." },
    { href: "/county/tarrant", label: "Tarrant County guide", description: "Explore Kennedale and the county's urban and industrial heritage." },
    { href: "/made-in-texas", label: "Made in Texas", description: "Compare Texas production with local ingredient sourcing." },
    { href: "/city/fort-worth", label: "Fort Worth city guide", description: "Plan a separate cultural stop in Fort Worth." },
    { href: "/destination/garrison-brothers-distillery-hye", label: "Garrison Brothers Distillery", description: "Compare a Hill Country bourbon producer with Kennedale's Vietnamese rice-spirit tradition." },
  ],
  "fort-worth-water-gardens": [
    { href: "/destination/suti-craft-distillery", label: "SuTi Craft Distillery in Kennedale", description: "Explore a separate Tarrant County manufacturing and Vietnamese-American heritage attraction; check visitor hours." },
    { href: "/city/fort-worth", label: "Fort Worth city guide", description: "Build a downtown architecture walk around the free Water Gardens and nearby convention-center district." },
    { href: "/destination/amon-carter-museum-american-art-fort-worth", label: "Amon Carter Museum of American Art", description: "Compare the Water Gardens' public architecture with a separate free museum visit in the Cultural District." },
    { href: "/county/tarrant", label: "Tarrant County attractions", description: "Continue to Fort Worth museums, parks and nearby visitor places with confirmed local context." },
  ],
  "houston-botanic-garden": [
    { href: "/city/houston", label: "Houston city guide", description: "Place the ticketed garden within southeast Houston rather than the more distant Museum District." },
    { href: "/destination/lone-star-flight-museum-houston", label: "Lone Star Flight Museum", description: "Consider a separate southeast-Houston aviation museum outing and check its own entry rules." },
    { href: "/county/harris", label: "Harris County visitor guide", description: "Find nearby travel context while keeping the garden's operator-ticket rules separate." },
  ],
  "chisholm-trail-heritage-museum": [
    { href: "/destination/yoakum-heritage-museum", label: "Visit Yoakum Heritage Museum", description: "Pair Cuero's cattle-drive history with Yoakum's leather, railways and historic house." },
    { href: "/county/dewitt", label: "Explore DeWitt County", description: "Connect Cuero and Yoakum in DeWitt County's wider ranching region." },
  ],
  "chamizal-national-memorial": [
    { href: "/county/el-paso", label: "Explore El Paso County", description: "Place Chamizal within the county's river-border, missions, military and cultural history." },
    { href: "/metro-area/el-paso-metro", label: "El Paso metropolitan guide", description: "Connect the national memorial with the region's museums, historic neighborhoods and visitor landmarks." },
    { href: "/destination/magoffin-home", label: "Magoffin Home and El Paso history", description: "Compare nineteenth-century borderland family and trade history with Chamizal's twentieth-century treaty story; verify current house restoration access." },
    { href: "/destination/old-socorro-mission", label: "Old Socorro Mission", description: "Trace earlier Rio Grande settlements along the historic El Paso Mission Trail." },
    { href: "/destination/franklin-mountains-state-park", label: "Franklin Mountains State Park", description: "Explore the landscape that frames the binational metro area on a separate outdoor outing." },
    { href: "/article/moving-to-el-paso-guide", label: "Living in El Paso", description: "Understand the contemporary city and neighborhood geography around these historic sites." },
  ],

  "luckenbach": [
    { href: "/article/fredericksburg-johnson-city-historic-road-trip", label: "Historic Fredericksburg to Johnson City road trip", description: "Follow the full west-to-east historical itinerary with Fort Martin Scott, Pacific War Museum, Stonewall, Hye, the two LBJ park districts and current closures." },
  ],
  "stonewall": [
    { href: "/article/fredericksburg-johnson-city-historic-road-trip", label: "Historic Fredericksburg to Johnson City road trip", description: "Follow the full west-to-east historical itinerary with Fort Martin Scott, Pacific War Museum, Stonewall, Hye, the two LBJ park districts and current closures." },
  ],
  "fredericksburg-art-guild": [
    { href: "/article/fredericksburg-johnson-city-historic-road-trip", label: "Historic Fredericksburg to Johnson City road trip", description: "Follow the full west-to-east historical itinerary with Fort Martin Scott, Pacific War Museum, Stonewall, Hye, the two LBJ park districts and current closures." },
  ],
  "national-museum-pacific-war": [
    { href: "/article/fredericksburg-johnson-city-historic-road-trip", label: "Historic Fredericksburg to Johnson City road trip", description: "Follow the full west-to-east historical itinerary with Fort Martin Scott, Pacific War Museum, Stonewall, Hye, the two LBJ park districts and current closures." },
  ],
  "fort-martin-scott": [
    { href: "/article/fredericksburg-johnson-city-historic-road-trip", label: "Historic Fredericksburg to Johnson City road trip", description: "Follow the full west-to-east historical itinerary with Fort Martin Scott, Pacific War Museum, Stonewall, Hye, the two LBJ park districts and current closures." },
  ],
  "fredericksburg-historic-district": [
    { href: "/article/fredericksburg-johnson-city-historic-road-trip", label: "Historic Fredericksburg to Johnson City road trip", description: "Follow the full west-to-east historical itinerary with Fort Martin Scott, Pacific War Museum, Stonewall, Hye, the two LBJ park districts and current closures." },
  ],
  "fredericksburg": [
    { href: "/article/fredericksburg-johnson-city-historic-road-trip", label: "Historic Fredericksburg to Johnson City road trip", description: "Follow the full west-to-east historical itinerary with Fort Martin Scott, Pacific War Museum, Stonewall, Hye, the two LBJ park districts and current closures." },
  ],
  "lbj-boyhood-home-johnson-city": [
    { href: "/article/fredericksburg-johnson-city-historic-road-trip", label: "Historic Fredericksburg to Johnson City road trip", description: "Follow the full west-to-east historical itinerary with Fort Martin Scott, Pacific War Museum, Stonewall, Hye, the two LBJ park districts and current closures." },
    {
      href: "/destination/lyndon-b-johnson-national-historical-park",
      label: "Explore the full LBJ National Historical Park",
      description: "Connect the Boyhood Home with the Johnson Settlement and the separate LBJ Ranch district near Stonewall.",
    },
    {
      href: "/destination/johnson-city",
      label: "Explore Johnson City",
      description: "Add downtown museums, food, the courthouse square and other Johnson City attractions around the free NPS program.",
    },
    {
      href: "/destination/lyndon-b-johnson-state-park-historic-site",
      label: "Add Sauer-Beckmann and LBJ State Park",
      description: "Continue west to the free living-history farm, longhorns, bison and Pedernales River landscape near Stonewall.",
    },
    {
      href: "/destination/science-mill-johnson-city",
      label: "Add Science Mill",
      description: "Pair presidential history with Johnson City's hands-on STEM museum for a broader family day.",
    },
  ],
  "lyndon-b-johnson-state-park-historic-site": [
    { href: "/article/fredericksburg-johnson-city-historic-road-trip", label: "Historic Fredericksburg to Johnson City road trip", description: "Follow the full west-to-east historical itinerary with Fort Martin Scott, Pacific War Museum, Stonewall, Hye, the two LBJ park districts and current closures." },
    {
      href: "/destination/lyndon-b-johnson-national-historical-park",
      label: "Continue into the LBJ Ranch",
      description: "Pair the state park's farm-life interpretation with the adjacent National Park Service ranch district and presidential-history sites.",
    },
    {
      href: "/destination/hye",
      label: "Continue east to Hye",
      description: "Add the historic Hye corridor, wineries and distillery stops along the same U.S. 290 route.",
    },
    {
      href: "/destination/garrison-brothers-distillery-hye",
      label: "Tour Garrison Brothers",
      description: "Pair the living-history farm with a working Texas whiskey distillery in nearby Hye.",
    },
    {
      href: "/destination/johnson-city",
      label: "Explore Johnson City",
      description: "Continue east for LBJ's boyhood history, Science Mill, the motorcycle museum and downtown visitor services.",
    },
    {
      href: "/destination/fredericksburg",
      label: "Continue to Fredericksburg",
      description: "Head west for German-Texan history, museums, restaurants, wineries and the larger Hill Country visitor base.",
    },
    {
      href: "/destination/lbj-boyhood-home-johnson-city",
      label: "Add the LBJ Boyhood Home",
      description: "Connect the Stonewall living-history landscape with Johnson's childhood home and free NPS programs in Johnson City.",
    },
  ],
  "pecan-street-brewing-johnson-city": [
    {
      href: "/event/gears-beers-johnson-city",
      label: "Plan Gears & Beers",
      description: "Use the current event guide for the annual car-and-motorcycle show hosted at Pecan Street Brewing.",
    },
    {
      href: "/destination/johnson-city",
      label: "Explore Johnson City",
      description: "Pair the brewpub with the courthouse square, museums, LBJ history and the rest of the downtown visitor cluster.",
    },
    {
      href: "/destination/texas-vintage-motorcycle-museum-johnson-city",
      label: "Add the vintage motorcycle museum",
      description: "Connect Pecan Street's Gears & Beers role with Johnson City's major vintage-motorcycle collection.",
    },
    {
      href: "/destination/hye",
      label: "Continue west to Hye",
      description: "Build a U.S. 290 food-and-drink route with Garrison Brothers, wineries and the historic Hye corridor.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Connect the downtown brewpub with Blanco, Hye, Real Ale, the Pedernales and the county's broader Hill Country network.",
    },
  ],
  "hye": [
    { href: "/article/fredericksburg-johnson-city-historic-road-trip", label: "Historic Fredericksburg to Johnson City road trip", description: "Follow the full west-to-east historical itinerary with Fort Martin Scott, Pacific War Museum, Stonewall, Hye, the two LBJ park districts and current closures." },
    {
      href: "/destination/garrison-brothers-distillery-hye",
      label: "Tour Garrison Brothers",
      description: "Use the dedicated Hye distillery guide for current tours, tastings, food, release weekends and visitor planning.",
    },
    {
      href: "/destination/william-chris-vineyards-hye",
      label: "Visit William Chris Vineyards",
      description: "Use the dedicated Hye winery guide for current tasting options, hours, Texas-grown vineyard context and reservation planning.",
    },
    {
      href: "/destination/lyndon-b-johnson-national-historical-park",
      label: "Add LBJ country",
      description: "Connect Hye's post-office history with the LBJ Ranch near Stonewall and the Johnson City district.",
    },
    {
      href: "/destination/johnson-city",
      label: "Explore Johnson City",
      description: "Use Johnson City as the eastern base for museums, food, family attractions and Blanco County planning.",
    },
    {
      href: "/article/fredericksburg-texas-wineries-things-to-do-guide",
      label: "Continue toward Fredericksburg",
      description: "Extend west through Stonewall into the larger U.S. 290 wine, history, lodging and shopping corridor.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "See how Hye fits with Johnson City, Blanco, the Pedernales and the county's wider Hill Country geography.",
    },
    {
      href: "/destination/lyndon-b-johnson-state-park-historic-site",
      label: "Add Sauer-Beckmann and LBJ State Park",
      description: "Connect Hye with the living-history farm, longhorns, bison and Pedernales River landscape near Stonewall.",
    },
  ],
  "william-chris-vineyards-hye": [
    {
      href: "/destination/hye",
      label: "Explore Hye",
      description: "Connect the estate winery with Hye's historic post office, Garrison Brothers and the wider U.S. 290 corridor.",
    },
    {
      href: "/destination/garrison-brothers-distillery-hye",
      label: "Add Garrison Brothers",
      description: "Pair the winery with a working Texas bourbon distillery while keeping the day's driving and tasting plan realistic.",
    },
    {
      href: "/destination/lyndon-b-johnson-national-historical-park",
      label: "Add LBJ country",
      description: "Use the LBJ Ranch and Johnson City districts as a history counterpoint to the wine corridor.",
    },
    {
      href: "/destination/johnson-city",
      label: "Explore Johnson City",
      description: "Use the county seat for museums, food, family attractions and a practical eastern base.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Connect Hye wine country with Blanco, Johnson City, the Pedernales and the rest of the county.",
    },
  ],
  "old-blanco-county-courthouse": [
    {
      href: "/destination/blanco",
      label: "Explore Blanco",
      description: "Connect the old courthouse with Blanco's river, downtown, food and wider town planning.",
    },
    {
      href: "/destination/buggy-barn-museum-blanco",
      label: "Add Buggy Barn Museum",
      description: "Continue Blanco history with a major horse-drawn transportation collection and Pine Moore Old West film set.",
    },
    {
      href: "/destination/twin-sisters-dance-hall-blanco",
      label: "Plan Twin Sisters Dance Hall",
      description: "Turn a daytime Blanco history visit into an evening music itinerary when a public dance is scheduled.",
    },
    {
      href: "/destination/blanco-state-park",
      label: "Add Blanco State Park",
      description: "Pair courthouse history with an in-town Blanco River stop when current water conditions are suitable.",
    },
    {
      href: "/destination/real-ale-brewing-company-blanco",
      label: "Visit Real Ale Brewing",
      description: "Add a working local brewery and distillery north of the historic square.",
    },
    {
      href: "/destination/johnson-city",
      label: "Continue to Johnson City",
      description: "See the current county seat and complete the two-town Blanco County courthouse story.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Use the county guide to connect the old courthouse with Johnson City, Hye, rivers and historic sites.",
    },
  ],
  "buggy-barn-museum-blanco": [
    {
      href: "/destination/blanco",
      label: "Explore Blanco",
      description: "Connect the museum with downtown Blanco, the river, food and lodging.",
    },
    {
      href: "/destination/old-blanco-county-courthouse",
      label: "Add the Old Blanco County Courthouse",
      description: "Pair transportation and film history with Blanco's nineteenth-century civic center.",
    },
    {
      href: "/destination/twin-sisters-dance-hall-blanco",
      label: "Add Twin Sisters Dance Hall",
      description: "Use a scheduled public dance as the evening companion to a daytime museum visit.",
    },
    {
      href: "/destination/blanco-state-park",
      label: "Add Blanco State Park",
      description: "Balance the indoor collection with river and outdoor time when conditions allow.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Connect Buggy Barn with Johnson City, Hye, LBJ history and the wider county.",
    },
  ],
  "twin-sisters-dance-hall-blanco": [
    {
      href: "/destination/blanco",
      label: "Explore Blanco",
      description: "Use Blanco for the daytime courthouse, river, food and lodging portion of a dance-hall trip.",
    },
    {
      href: "/destination/buggy-barn-museum-blanco",
      label: "Add Buggy Barn Museum",
      description: "Build a full-day heritage itinerary before the evening dance.",
    },
    {
      href: "/destination/old-blanco-county-courthouse",
      label: "Add the Old Blanco County Courthouse",
      description: "Connect the dance hall's community history with Blanco's original county-seat story.",
    },
    {
      href: "/destination/real-ale-brewing-company-blanco",
      label: "Visit Real Ale Brewing",
      description: "Add a working Blanco brewery and distillery when it fits the day's driving and alcohol plan.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Connect Twin Sisters with Johnson City, Hye, the Pedernales and the rest of the county.",
    },
  ],
  "real-ale-brewing-company-blanco": [
    {
      href: "/destination/blanco",
      label: "Explore Blanco",
      description: "Pair the brewery with the courthouse square, Blanco River and the town's broader Hill Country visitor guide.",
    },
    {
      href: "/destination/old-blanco-county-courthouse",
      label: "Add the Old Blanco County Courthouse",
      description: "Connect the brewery with Blanco's 1886 courthouse, museum, historic square and county-seat history.",
    },
    {
      href: "/destination/blanco-state-park",
      label: "Add Blanco State Park",
      description: "Combine the brewery with swimming, fishing, paddling and riverside time inside town.",
    },
    {
      href: "/destination/garrison-brothers-distillery-hye",
      label: "Compare Garrison Brothers in Hye",
      description: "Build a Blanco County Made-in-Texas route that contrasts Real Ale's beer-and-spirits production with Garrison Brothers bourbon.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Connect Blanco with Johnson City, Hye, the Pedernales corridor and the rest of the county's Hill Country attractions.",
    },
  ],
  "garrison-brothers-distillery-hye": [
    { href: "/destination/suti-craft-distillery", label: "SuTi Craft Distillery in Kennedale", description: "Compare Texas rice spirits and whisky with Hill Country bourbon production." },
    {
      href: "/destination/william-chris-vineyards-hye",
      label: "Add William Chris Vineyards",
      description: "Pair Hye bourbon with a dedicated estate-winery stop while keeping tasting and driving logistics realistic.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Connect the Hye distillery with Johnson City, Blanco, the Pedernales and the county's broader Hill Country identity.",
    },
    {
      href: "/destination/johnson-city",
      label: "Explore Johnson City",
      description: "Use Johnson City as the eastern base for museums, food and the rest of the Blanco County visitor cluster.",
    },
    {
      href: "/destination/lyndon-b-johnson-national-historical-park",
      label: "Add LBJ country",
      description: "Pair the Hye distillery with the LBJ Ranch and Johnson City districts along the same eastern Hill Country corridor.",
    },
    {
      href: "/article/fredericksburg-texas-wineries-things-to-do-guide",
      label: "Continue toward Fredericksburg",
      description: "Extend west on U.S. 290 into the larger winery, museum and Hill Country visitor corridor.",
    },
    {
      href: "/destination/real-ale-brewing-company-blanco",
      label: "Compare Real Ale in Blanco",
      description: "Add Blanco's working brewery and distillery for a second visitable Made-in-Texas production site in the same county.",
    },
    {
      href: "/destination/hye",
      label: "Explore Hye",
      description: "Put the distillery in context with the historic Hye Post Office, wineries and the U.S. 290 Johnson City–Stonewall corridor.",
    },
    {
      href: "/destination/lyndon-b-johnson-state-park-historic-site",
      label: "Add LBJ State Park and Sauer-Beckmann Farm",
      description: "Pair the Hye distillery with the free living-history state park and German-Texan farm landscape near Stonewall.",
    },
  ],
  "pedernales-falls-state-park": [
    {
      href: "/destination/pedernales-river-nature-park-johnson-city",
      label: "Compare Johnson City's in-town river park",
      description: "Use the LCRA nature park for convenient swimming, fishing, paddling and picnicking close to downtown.",
    },
    {
      href: "/destination/johnson-city",
      label: "Explore Johnson City",
      description: "Connect the state park with Johnson City's museums, food, wildlife attractions and LBJ history.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Place Pedernales Falls in the wider Blanco County network of towns, river access and Hill Country destinations.",
    },
  ],
  "pedernales-river-nature-park-johnson-city": [
    {
      href: "/destination/johnson-city",
      label: "Explore Johnson City",
      description: "Pair the river park with downtown museums, food, the courthouse square and LBJ history.",
    },
    {
      href: "/destination/pedernales-falls-state-park",
      label: "Compare Pedernales Falls State Park",
      description: "See the larger TPWD park east of town for the falls, longer trails, camping and designated river access.",
    },
    {
      href: "/destination/science-mill-johnson-city",
      label: "Add Science Mill",
      description: "Build a family day around river time and Johnson City's hands-on STEM museum.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Connect the nature park to Johnson City, Blanco, the Pedernales corridor and the wider Hill Country county guide.",
    },
  ],
  "reptilandia-johnson-city": [
    {
      href: "/destination/exotic-resort-zoo-johnson-city",
      label: "Add the Exotic Resort Zoo",
      description: "Pair Reptilandia's indoor reptile habitats with a large outdoor safari experience just north on the same U.S. 281 corridor.",
    },
    {
      href: "/destination/johnson-city",
      label: "Explore Johnson City",
      description: "Connect the reptile zoo with downtown museums, food, LBJ history and the courthouse square.",
    },
    {
      href: "/destination/science-mill-johnson-city",
      label: "Add Science Mill",
      description: "Build a weather-proof family day around reptiles, amphibians and hands-on STEM exhibits.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Put Reptilandia in the wider county context of Johnson City, Blanco, the Pedernales and Hill Country attractions.",
    },
  ],
  "exotic-resort-zoo-johnson-city": [
    {
      href: "/destination/reptilandia-johnson-city",
      label: "Add Reptilandia",
      description: "Pair the outdoor safari with a temperature-controlled reptile and amphibian zoo a short drive south.",
    },
    {
      href: "/destination/johnson-city",
      label: "Explore Johnson City",
      description: "Use downtown Johnson City for food, museums, the courthouse square and LBJ history before or after the safari.",
    },
    {
      href: "/destination/science-mill-johnson-city",
      label: "Add Science Mill",
      description: "Pair the wildlife park with Johnson City's hands-on STEM museum for a full family day.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Connect the safari park with the county's towns, river corridors, parks and Hill Country road trips.",
    },
  ],
  "johnson-city": [
    { href: "/article/fredericksburg-johnson-city-historic-road-trip", label: "Historic Fredericksburg to Johnson City road trip", description: "Follow the full west-to-east historical itinerary with Fort Martin Scott, Pacific War Museum, Stonewall, Hye, the two LBJ park districts and current closures." },
    {
      href: "/destination/science-mill-johnson-city",
      label: "Plan a Science Mill visit",
      description: "Use the dedicated Science Mill guide for current hours, exhibit highlights and family-planning details.",
    },
    {
      href: "/destination/texas-vintage-motorcycle-museum-johnson-city",
      label: "See Johnson City's vintage motorcycle museum",
      description: "Add a second distinctive downtown museum with more than 100 vintage motorcycles in a restored Ford dealership.",
    },
    {
      href: "/destination/lyndon-b-johnson-national-historical-park",
      label: "Explore the LBJ National Historical Park",
      description: "Connect Johnson City to the Boyhood Home, Johnson Settlement and the separate LBJ Ranch district near Stonewall.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Extend the town visit to Blanco, the Pedernales corridor and the wider county landscape.",
    },
    {
      href: "/destination/reptilandia-johnson-city",
      label: "Visit Reptilandia",
      description: "Add Johnson City's temperature-controlled reptile and amphibian zoo to a family itinerary.",
    },
    {
      href: "/destination/exotic-resort-zoo-johnson-city",
      label: "Plan the Exotic Resort Zoo safari",
      description: "Use the dedicated guide for guided tractor tours, self-drive reservations, animal encounters and onsite cabins.",
    },
    {
      href: "/destination/pedernales-river-nature-park-johnson-city",
      label: "Use the in-town Pedernales River park",
      description: "Add swimming, fishing, paddling, trails and picnic time only minutes from downtown Johnson City.",
    },
    {
      href: "/event/texas-wine-jam",
      label: "Plan Texas Wine Jam",
      description: "Use the current event guide for 2026 ticket tiers, festival schedule, Spotlight Sessions and severe-weather fallback.",
    },
    {
      href: "/event/johnson-city-jazz-fest",
      label: "See Johnson City Jazz Fest",
      description: "Plan the free October 24 downtown concert with the current 2026 lineup and evening schedule.",
    },
    {
      href: "/event/johnson-city-christmas-lights-spectacular",
      label: "Plan the Christmas Lights Spectacular",
      description: "Use the current holiday guide for the nightly light season and the published 2026 special-event calendar.",
    },
    {
      href: "/event/gears-beers-johnson-city",
      label: "Plan Gears & Beers",
      description: "Use the current guide for the October 24 car-and-motorcycle show, participant schedule and same-day Jazz Fest pairing.",
    },
    {
      href: "/destination/garrison-brothers-distillery-hye",
      label: "Tour Garrison Brothers in Hye",
      description: "Add the working bourbon distillery, reserve tastings and U.S. 290 spirits corridor west of Johnson City.",
    },
    {
      href: "/destination/hye",
      label: "Explore Hye",
      description: "Continue west on U.S. 290 to Hye for the historic post office, Texas wine and Garrison Brothers.",
    },
    {
      href: "/destination/pecan-street-brewing-johnson-city",
      label: "Eat and drink at Pecan Street Brewing",
      description: "Use the dedicated brewpub guide for current hours, food, house-brewed beer, live music and event planning.",
    },
    {
      href: "/destination/lyndon-b-johnson-state-park-historic-site",
      label: "Visit LBJ State Park and Sauer-Beckmann Farm",
      description: "Continue west to the free living-history farm, longhorns, bison and Pedernales River landscape near Stonewall.",
    },
    {
      href: "/destination/lbj-boyhood-home-johnson-city",
      label: "Tour the LBJ Boyhood Home",
      description: "Use the dedicated guide for current free NPS program times, summer heat limitations and Johnson City visitor-center logistics.",
    },
  ],
  "science-mill-johnson-city": [
    { href: "/article/fredericksburg-johnson-city-historic-road-trip", label: "Historic Fredericksburg to Johnson City road trip", description: "Follow the full west-to-east historical itinerary with Fort Martin Scott, Pacific War Museum, Stonewall, Hye, the two LBJ park districts and current closures." },
    {
      href: "/destination/johnson-city",
      label: "Explore Johnson City",
      description: "Build the Science Mill into a fuller downtown day with the courthouse square, food, museums and LBJ history.",
    },
    {
      href: "/destination/texas-vintage-motorcycle-museum-johnson-city",
      label: "Add the vintage motorcycle museum",
      description: "Pair hands-on STEM with a very different transportation-history collection just off the Johnson City square.",
    },
    {
      href: "/destination/lyndon-b-johnson-national-historical-park",
      label: "Add the LBJ National Historical Park",
      description: "Combine Science Mill with the Boyhood Home and Johnson Settlement for a science-and-history family day.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "See how Johnson City, Blanco and the Pedernales corridor fit together across the county.",
    },
    {
      href: "/destination/reptilandia-johnson-city",
      label: "Pair Science Mill with Reptilandia",
      description: "Build an all-weather family day around hands-on STEM and a specialized reptile-and-amphibian zoo.",
    },
  ],
  "texas-vintage-motorcycle-museum-johnson-city": [
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Connect the museum with Johnson City, Blanco, the Pedernales corridor, courthouse history and the wider Hill Country county guide.",
    },
    {
      href: "/destination/lyndon-b-johnson-national-historical-park",
      label: "Add the LBJ National Historical Park",
      description: "Pair motorcycle history with the Johnson City and Stonewall districts of Lyndon B. Johnson National Historical Park.",
    },
    {
      href: "/explore/region/hill-country",
      label: "Explore the Texas Hill Country",
      description: "Build the Johnson City stop into a larger Hill Country route with parks, small towns, scenic drives and museums.",
    },
    {
      href: "/destination/johnson-city",
      label: "Explore Johnson City",
      description: "Use the town guide to connect the museum with Science Mill, the courthouse square, LBJ history and Hill Country side trips.",
    },
    {
      href: "/event/gears-beers-johnson-city",
      label: "See Gears & Beers",
      description: "Connect the museum with Johnson City's annual car-and-motorcycle show, which includes six dedicated motorcycle categories.",
    },
    {
      href: "/destination/pecan-street-brewing-johnson-city",
      label: "Add Pecan Street Brewing",
      description: "Pair the motorcycle museum with the historic-square brewpub that hosts Johnson City's annual Gears & Beers show.",
    },
  ],
  "lyndon-b-johnson-national-historical-park": [
    { href: "/article/fredericksburg-johnson-city-historic-road-trip", label: "Historic Fredericksburg to Johnson City road trip", description: "Follow the full west-to-east historical itinerary with Fort Martin Scott, Pacific War Museum, Stonewall, Hye, the two LBJ park districts and current closures." },
    {
      href: "/destination/texas-vintage-motorcycle-museum-johnson-city",
      label: "See Johnson City's vintage motorcycle museum",
      description: "Add a very different layer of Johnson City history with more than 100 vintage motorcycles inside a restored 1930s Ford dealership.",
    },
    {
      href: "/county/blanco",
      label: "Explore Blanco County",
      description: "Place the Johnson City and ranch districts in the broader county landscape of the Pedernales, Blanco, ranching and Hill Country towns.",
    },
    {
      href: "/destination/johnson-city",
      label: "Explore Johnson City beyond the park",
      description: "Connect the national historical park with Science Mill, the motorcycle museum, downtown food and the Blanco County courthouse square.",
    },
    {
      href: "/destination/garrison-brothers-distillery-hye",
      label: "Add a Hye distillery stop",
      description: "Pair LBJ country with a working Texas bourbon distillery along the Johnson City–Stonewall corridor.",
    },
    {
      href: "/destination/lyndon-b-johnson-state-park-historic-site",
      label: "Add Sauer-Beckmann Living History Farm",
      description: "Use the adjacent state park to understand the German-Texan farm culture and Pedernales landscape surrounding LBJ country.",
    },
    {
      href: "/destination/lbj-boyhood-home-johnson-city",
      label: "Tour the LBJ Boyhood Home",
      description: "Use the focused Johnson City guide for current free program times and the restored 1920s household.",
    },
  ],
  "shiner": [
    { href: "/destination/yoakum-heritage-museum", label: "Visit Yoakum Heritage Museum", description: "Follow the railway corridor for Yoakum leather history, train shops and its preserved 1912 home." },
    {
      href: "/destination/spoetzl-brewery",
      label: "Plan the K. Spoetzl Brewery visit",
      description: "See current tour planning, the beer lineup, distillery, barbecue and Rickhouse visitor details before choosing your brewery time.",
    },
    {
      href: "/texas-icons/shiner-bock",
      label: "Read the Shiner Bock history",
      description: "Separate the town trip from the deeper 1909 brewery history, Kosmos Spoetzl story and Shiner Bock timeline.",
    },
    {
      href: "/county/lavaca",
      label: "Explore all of Lavaca County",
      description: "Connect Shiner with Hallettsville, Yoakum, Moulton, river country and the wider Czech and German settlement landscape.",
    },
    {
      href: "/explore/painted-churches/shiner-saints-cyril-methodius",
      label: "Go inside Shiner's painted-church story",
      description: "Use the dedicated church guide for architectural, parish and preservation context before visiting Saints Cyril and Methodius.",
    },
    {
      href: "/event/shiner-oktoberfest-weekends",
      label: "Shiner Oktoberfest Weekends",
      description: "Use the verified three-Saturday 2026 event guide for dates, brewery logistics and trip planning.",
    },
    {
      href: "/event/shinerfest",
      label: "ShinerFest",
      description: "Plan the 4th annual 2026 country-music event at the brewery and build the rest of Shiner around the noon-to-10 p.m. concert day.",
    },
    {
      href: "/event/shiner-beer-run",
      label: "Shiner Beer Run",
      description: "Plan the annual 5K, 10K and half-marathon race weekend at the brewery.",
    },
  ],
  "spoetzl-brewery": [
    {
      href: "/destination/shiner",
      label: "Explore Shiner beyond the brewery",
      description: "Build the brewery into a fuller town visit with the painted church, local museum, municipal park and Lavaca County context.",
    },
    {
      href: "/texas-icons/shiner-bock",
      label: "Read the full Shiner Bock history",
      description: "Follow Shiner Bock from the 1909 brewery story and Kosmos Spoetzl through Prohibition, year-round Bock production and modern Texas brand identity.",
    },
    {
      href: "/county/lavaca",
      label: "Explore Lavaca County",
      description: "Connect the brewery to Hallettsville, Shiner, Yoakum, Czech and German settlement, railroads, ranching and the Lavaca-Navidad landscape.",
    },
    {
      href: "/explore/painted-churches/shiner-saints-cyril-methodius",
      label: "See Shiner's painted church",
      description: "Pair the brewery with Saints Cyril and Methodius Church for a deeper look at the town's Czech and German Catholic heritage.",
    },
    {
      href: "/texas-brand-origin-stories",
      label: "Compare Texas brand origin stories",
      description: "See how Shiner fits alongside H-E-B, Whataburger, Blue Bell, Dickies and Buc-ee's as a place-rooted Texas brand.",
    },
    {
      href: "/event/shiner-oktoberfest-weekends",
      label: "Plan Shiner Oktoberfest Weekends",
      description: "See the three verified 2026 Saturdays and how to combine the event with tours and the rest of Shiner.",
    },
    {
      href: "/event/shinerfest",
      label: "Plan ShinerFest",
      description: "Use the verified 2026 date, hours, admission snapshot and brewery-campus planning guide.",
    },
    {
      href: "/event/shiner-beer-run",
      label: "Plan the Shiner Beer Run",
      description: "See the verified 2026 race date, distance options and brewery-campus planning notes.",
    },
  ],
  "jasper": [
    {
      href: "/article/blue-hole-jasper-county-east-texas",
      label: "Read the history of Jasper County's Blue Hole",
      description: "Learn how a private sandstone quarry became a blue-green East Texas landmark, with railroad history, geology, access limits and the lost-train legend.",
    },
  ],
  "port-isabel-lighthouse": [
    {
      href: "/article/best-lighthouses-to-visit-in-texas",
      label: "Compare the best Texas lighthouse visits",
      description: "See why Port Isabel ranks first, then compare Bolivar, Halfmoon Reef, Lydia Ann, Matagorda Island and Sabine Pass by access and trip style.",
    },
    {
      href: "/article/port-isabel-lighthouse-guide",
      label: "Read the full Port Isabel Lighthouse history",
      description: "Go deeper on the tower's maritime, military and preservation history before or after your visit.",
    },
    {
      href: "/explore/lighthouses",
      label: "Open the Texas lighthouse map",
      description: "Place Port Isabel in the coastwide network of surviving, relocated and historic lighthouse sites.",
    },
  ],
  "enchanted-rock-state-natural-area": [
    {
      href: "/article/texas-bluebonnets-complete-guide",
      label: "Use the Texas bluebonnet season guide",
      description: "Check statewide bloom timing, current-report strategy, viewing etiquette and the regions most worth planning around before a spring visit.",
    },
    {
      href: "/article/best-places-to-see-bluebonnets-in-texas",
      label: "Compare the best bluebonnet regions",
      description: "Put Enchanted Rock and the western Hill Country in context with Ennis, Washington County, the Highland Lakes, Lake Travis and Big Bend.",
    },
    {
      href: "/article/texas-bluebonnet-road-trip",
      label: "Build a spring Hill Country road trip",
      description: "Connect current bloom reports with Fredericksburg, Willow City, the Highland Lakes and other backup-rich spring stops.",
    },
  ],
  "caddo-lake-state-park": [
    {
      href: "/article/fall-in-texas-complete-guide",
      label: "Use the Texas fall-color guide",
      description: "Compare East Texas cypress and hardwood color with Lost Maples, the Frio, the Guadalupe corridor and other statewide fall regions.",
    },
    {
      href: "/article/east-texas-fall-colors",
      label: "Plan an East Texas fall weekend",
      description: "Build a Piney Woods foliage trip around Caddo Lake, Daingerfield, Tyler and Lake Bob Sandlin using current color reports.",
    },
    {
      href: "/article/best-texas-state-parks-for-fall-colors",
      label: "Compare Texas state parks for fall color",
      description: "See which public parks combine reliable tree species, water, trails and autumn scenery for a fall trip.",
    },
    {
      href: "/article/texas-fall-foliage-road-trip",
      label: "Turn Caddo Lake into a fall road trip",
      description: "Compare the East Texas alternative with the Frio, Lost Maples and Guadalupe route, then follow the region with the better current color.",
    },
  ],
  "caddo-lake": [
    {
      href: "/article/fall-in-texas-complete-guide",
      label: "Use the Texas fall-color guide",
      description: "Compare Caddo Lake's bald cypress color with the strongest fall regions across Texas.",
    },
    {
      href: "/article/east-texas-fall-colors",
      label: "Go deeper on East Texas fall color",
      description: "Turn Caddo Lake into a wider Piney Woods foliage trip built around current conditions.",
    },
    {
      href: "/article/best-texas-state-parks-for-fall-colors",
      label: "Compare Texas state parks for fall color",
      description: "See how Caddo Lake stacks up against Lost Maples, Garner, Daingerfield, Guadalupe River and other strong public-land autumn stops.",
    },
  ],
  "garner-state-park": [
    { href: "/article/texas-frio-river-guide", label: "Frio River authority guide", description: "Connect this destination to verified river-wide context, trip planning, fishing, access and conservation." },
    {
      href: "/explore/swimming-holes-river-tubing",
      label: "Compare Texas swimming and tubing destinations",
      description: "Connect Garner's verified Frio River swimming and inner-tube floating with the statewide collection of public swim and float destinations.",
    },
  ],
  "leakey": [
    { href: "/article/texas-frio-river-guide", label: "Frio River corridor guide", description: "Connect this destination to verified river-wide context, trip planning, fishing, access and conservation." },
    {
      href: "/explore/swimming-holes-river-tubing",
      label: "Plan a Frio Canyon water weekend",
      description: "Use the statewide swimming and tubing collection to compare verified Frio River access near Garner and Concan without treating every roadside crossing as public access.",
    },
    {
      href: "/texas-paddling-guide",
      label: "Compare Texas river and paddling trips",
      description: "Place the Frio Canyon in the wider Texas river-recreation network and check current access and flow before choosing a route.",
    },
  ],
  "bandera": [
    {
      href: "/explore/swimming-holes-river-tubing",
      label: "Explore Medina River swimming and tubing",
      description: "Compare Bandera's established Medina River recreation with other verified Texas swim and float destinations and check current river conditions before going.",
    },
    {
      href: "/texas-paddling-guide",
      label: "Compare Texas river and paddling trips",
      description: "Place the Medina River in the statewide paddling and river-recreation network, with current access and conditions checked before launch.",
    },
  ],
  "guadalupe-river-state-park": [
    { href: "/article/texas-guadalupe-river-guide", label: "Guadalupe River access and recreation guide", description: "Connect this destination to verified river-wide context, trip planning, fishing, access and conservation." },
    {
      href: "/explore/swimming-holes-river-tubing",
      label: "Compare Texas swimming and tubing destinations",
      description: "Put the park's Guadalupe River access alongside other verified swimming holes, tubing gateways and float-friendly public destinations.",
    },
    {
      href: "/article/fall-in-texas-complete-guide",
      label: "Use the Texas fall-color guide",
      description: "Compare the Guadalupe River corridor with Lost Maples, the Frio and East Texas using current foliage reports before a fall trip.",
    },
    {
      href: "/article/hill-country-fall-colors",
      label: "Plan a Hill Country fall-color drive",
      description: "Pair Guadalupe River State Park with the strongest Hill Country foliage corridors and backup stops for variable autumn conditions.",
    },
    {
      href: "/article/best-texas-state-parks-for-fall-colors",
      label: "Compare state parks for fall color",
      description: "See how the Guadalupe's cypress-lined riverbanks compare with other public parks that reliably deliver Texas autumn scenery.",
    },
  ],
  "south-llano-river-state-park": [
    { href: "/article/texas-llano-river-guide", label: "Llano River fishing, camping and paddling", description: "Connect this destination to verified river-wide context, trip planning, fishing, access and conservation." },
    {
      href: "/explore/swimming-holes-river-tubing",
      label: "Compare Texas swimming and tubing destinations",
      description: "Connect South Llano's tuber put-ins, float access and swimming with the statewide water-recreation collection.",
    },
    {
      href: "/texas-paddling-guide",
      label: "Plan a Texas paddling trip",
      description: "Use the statewide paddling guide to compare the South Llano with other spring-fed rivers, lakes and public launch corridors.",
    },
  ],
  "new-braunfels": [
    {
      href: "/explore/swimming-holes-river-tubing",
      label: "Explore Texas swimming holes and river tubing",
      description: "Compare New Braunfels' Comal and Guadalupe tubing access with other verified Texas swim and float destinations.",
    },
    {
      href: "/article/christmas-in-texas-complete-guide",
      label: "Plan New Braunfels in the Texas Christmas guide",
      description: "Compare the city's German-Texan holiday traditions with statewide Christmas towns, lights, train rides and coastal celebrations.",
    },
    {
      href: "/article/best-christmas-towns-in-texas",
      label: "Compare Texas Christmas towns",
      description: "See how New Braunfels and nearby Gruene fit alongside Fredericksburg, Grapevine, Johnson City, Marshall and other strong holiday destinations.",
    },
    {
      href: "/article/texas-christmas-road-trip",
      label: "Build a Hill Country Christmas road trip",
      description: "Use New Braunfels as a southern add-on to the Fredericksburg, Johnson City and Marble Falls holiday loop.",
    },
  ],
  "san-marcos": [
    { href: "/article/texas-san-marcos-river-guide", label: "San Marcos River parks, rules and paddling", description: "Connect this destination to verified river-wide context, trip planning, fishing, access and conservation." },
    {
      href: "/explore/swimming-holes-river-tubing",
      label: "Explore Texas swimming holes and river tubing",
      description: "Compare San Marcos River tubing and public access with other verified Texas swim and float destinations.",
    },
    {
      href: "/texas-paddling-guide",
      label: "Plan a Texas paddling trip",
      description: "Compare the spring-fed San Marcos River with other Texas paddling routes and public-water destinations.",
    },
  ],
  "gruene-historic-district": [
    {
      href: "/article/christmas-in-texas-complete-guide",
      label: "Put Gruene in a Texas Christmas trip",
      description: "Connect the historic district's Hill Country setting with the statewide holiday guide and current seasonal planning advice.",
    },
    {
      href: "/article/best-christmas-towns-in-texas",
      label: "Compare the best Texas Christmas towns",
      description: "Use the statewide shortlist to pair Gruene with other places where historic streets and local traditions shape the season.",
    },
  ],
};

const AUSTIN_RESEARCH_LINKS: Record<string, DestinationEditorialLink[]> = {
  "mount-bonnell": [
    {
      "href": "/fishing/lakes/lake-austin",
      "label": "Lake Austin fishing and access guide",
      "description": "Understand the reservoir below the overlook and actual water access."
    },
    {
      "href": "/destination/congress-avenue-bridge-bats",
      "label": "Congress Avenue Bridge bats",
      "description": "Compare a downtown wildlife evening with the west Austin ridge."
    }
  ],
  "congress-avenue-bridge-bats": [
    {
      "href": "/texas-paddling-guide",
      "label": "Texas paddling guide: Lady Bird Lake",
      "description": "Compare official paddling routes and access before a separate water outing."
    },
    {
      "href": "/destination/mount-bonnell",
      "label": "Mount Bonnell",
      "description": "Choose a different Austin outdoor experience."
    },
    {
      "href": "/destination/historic-driskill-hotel",
      "label": "Historic Driskill Hotel",
      "description": "Combine a downtown architecture stop with the seasonal wildlife evening."
    }
  ],
  "texas-governors-mansion": [
    {
      "href": "/destination/historic-driskill-hotel",
      "label": "Historic Driskill Hotel",
      "description": "Compare Greek Revival executive architecture with Romanesque commercial architecture."
    },
    {
      "href": "/destination/lbj-presidential-library-austin",
      "label": "LBJ Presidential Library",
      "description": "Continue Texas government history with archival exhibits."
    }
  ],
  "historic-driskill-hotel": [
    {
      "href": "/destination/texas-governors-mansion",
      "label": "Texas Governor’s Mansion",
      "description": "Compare two distinct nineteenth-century Austin landmarks."
    },
    {
      "href": "/destination/lbj-presidential-library-austin",
      "label": "LBJ Presidential Library",
      "description": "Explore the documentary record behind the hotel's Johnson-era connections."
    }
  ],
  "texas-state-capitol": [
    {
      "href": "/destination/texas-governors-mansion",
      "label": "Texas Governor’s Mansion",
      "description": "Compare the executive residence with the legislative building; reserve mansion tours separately."
    },
    {
      "href": "/destination/historic-driskill-hotel",
      "label": "Historic Driskill Hotel",
      "description": "Compare civic architecture with the city's historic commercial hotel."
    }
  ],
  "lbj-presidential-library-austin": [
    {
      "href": "/destination/historic-driskill-hotel",
      "label": "Historic Driskill Hotel",
      "description": "Read about the hotel’s connection to Lyndon and Lady Bird Johnson."
    },
    {
      "href": "/destination/texas-governors-mansion",
      "label": "Texas Governor’s Mansion",
      "description": "Compare the Texas executive residence and presidential history."
    }
  ]
};

const HISTORIC_SITE_CROSS_LINKS: Record<string, DestinationEditorialLink[]> = {
  "fort-davis-national-historic-site": [
    {
      "href": "/county/jeff-davis",
      "label": "Jeff Davis County",
      "description": "Connect the post with the Davis Mountains, observatory and mountain communities."
    },
    {
      "href": "/destination/davis-mountains-state-park",
      "label": "Davis Mountains State Park",
      "description": "Compare two separate neighboring sites and plan mountain trails or an overnight stay."
    },
    {
      "href": "/article/buffalo-soldiers-texas-frontier-guide",
      "label": "Buffalo Soldiers across Texas",
      "description": "Place Fort Davis's 9th Cavalry and other Black Regular Army service into the wider frontier history."
    }
  ],
  "san-jacinto-battleground": [
    {
      "href": "/destination/the-alamo",
      "label": "The Alamo",
      "description": "Trace the 1836 campaign backward to San Antonio, the siege and its consequences."
    },
    {
      "href": "/destination/washington-on-the-brazos",
      "label": "Washington-on-the-Brazos",
      "description": "Compare the independence convention and the battle that changed the military outcome."
    },
    {
      "href": "/article/texas-revolution-historic-sites-road-trip",
      "label": "Texas Revolution travel route",
      "description": "Place San Jacinto at the end of a chronological route through political sites and battlefields."
    }
  ],
  "the-alamo": [
    {
      "href": "/destination/mission-san-jose-san-antonio",
      "label": "Mission San José visitor center and Rose Window",
      "description": "Compare the downtown Alamo (Mission Valero) with the separate NPS-run Mission San José compound, 6701 San Jose Drive. San José offers free ranger walks and a historic church, but its walled gates close at 5 p.m.; check NPS access before traveling."
    },
    {
      "href": "/destination/san-antonio-missions-national-historical-park",
      "label": "San Antonio Missions",
      "description": "Understand how the earlier mission landscape shapes the Alamo's 1718-to-1836 history."
    },
    {
      "href": "/destination/casa-navarro",
      "label": "Casa Navarro",
      "description": "Balance military history with the political story of Tejano independence leader José Antonio Navarro."
    },
    {
      "href": "/destination/san-jacinto-battleground",
      "label": "San Jacinto Battleground",
      "description": "Follow the military campaign from San Antonio to its decisive April 1836 battle."
    }
  ],
  "goliad-state-park": [
    {
      "href": "/destination/presidio-la-bahia",
      "label": "Presidio La Bahía",
      "description": "Visit the nearby fort as a separate site with its own hours, fees and 1836 history."
    },
    {
      "href": "/destination/fannin-battleground",
      "label": "Fannin Battleground",
      "description": "Connect the mission era with the Coleto campaign and Goliad executions."
    },
    {
      "href": "/destination/goliad",
      "label": "Explore Goliad",
      "description": "Plan a complete visit around the river, courthouse square and historic sites."
    }
  ],
  "fort-lancaster": [
    {
      "href": "/destination/fort-mckavett",
      "label": "Fort McKavett",
      "description": "Compare the extensive rebuilt garrison with Fort Lancaster's remote foundations."
    },
    {
      "href": "/destination/fort-davis-national-historic-site",
      "label": "Fort Davis National Historic Site",
      "description": "Contrast two different military responses to West Texas overland travel."
    },
    {
      "href": "/article/texas-frontier-forts-road-trip",
      "label": "Texas frontier forts route",
      "description": "See how Lancaster fits into the larger frontier-road, water and logistics network."
    }
  ],
  "fort-griffin": [
    {
      "href": "/destination/official-texas-longhorn-herd",
      "label": "Official Texas Longhorn Herd",
      "description": "See the preserved herd and understand Fort Griffin's cattle-trail setting."
    },
    {
      "href": "/destination/fort-richardson-state-park-state-historic-site",
      "label": "Fort Richardson",
      "description": "Compare two North Texas posts with very different surviving buildings."
    },
    {
      "href": "/county/shackelford",
      "label": "Shackelford County guide",
      "description": "Explore Albany, the Clear Fork and the wider ranching landscape."
    }
  ],
  "fort-mckavett": [
    {
      "href": "/destination/fort-lancaster",
      "label": "Fort Lancaster",
      "description": "Contrast the reconstructed daily functions of a fort with a remote West Texas ruin."
    },
    {
      "href": "/destination/fort-griffin",
      "label": "Fort Griffin",
      "description": "Compare military, settlement and cattle-trail histories in the post-Civil War frontier."
    },
    {
      "href": "/county/menard",
      "label": "Menard County guide",
      "description": "Plan a longer visit through the Menard and San Saba River corridor."
    }
  ],
  "washington-on-the-brazos": [
    {
      "href": "/destination/star-of-the-republic-museum",
      "label": "Star of the Republic Museum",
      "description": "Pair the 1836 townsite with the complex's artifact-focused museum when open."
    },
    {
      "href": "/destination/barrington-living-history-farm",
      "label": "Barrington Living History Farm",
      "description": "See the farm-life history beyond the political convention."
    },
    {
      "href": "/destination/san-felipe-de-austin",
      "label": "San Felipe de Austin",
      "description": "Compare Texas's earlier colonial headquarters with the independence convention."
    }
  ],
  "presidio-la-bahia": [
    {
      "href": "/destination/goliad-state-park",
      "label": "Mission Espíritu Santo",
      "description": "Tour the nearby mission and learn the colonial history before the 1836 campaign."
    },
    {
      "href": "/destination/fannin-battleground",
      "label": "Fannin Battleground",
      "description": "Start with the Battle of Coleto to understand what followed at La Bahía."
    },
    {
      "href": "/article/goliad-history-weekend-guide",
      "label": "Goliad history weekend",
      "description": "Build a chronological visit through the Goliad mission, presidio and battlefield."
    }
  ],
  "palo-alto-battlefield-national-historical-park": [
    {
      "href": "/destination/port-isabel-lighthouse",
      "label": "Port Isabel Lighthouse",
      "description": "Follow the Gulf supply line used in the opening 1846 campaign."
    },
    {
      "href": "/destination/palmito-ranch-battlefield",
      "label": "Palmito Ranch Battlefield",
      "description": "Compare two wars fought along the same lower Rio Grande corridor."
    },
    {
      "href": "/article/texas-us-mexican-war-palo-alto-guide",
      "label": "U.S.–Mexican War context",
      "description": "Understand the annexation, boundary dispute and how the 1846 battles changed the war."
    }
  ],
  "goliad": [
    {
      "href": "/destination/goliad-state-park",
      "label": "Mission Espíritu Santo at Goliad State Park",
      "description": "Use the park's mission and river landscape to understand Goliad before the Revolution."
    },
    {
      "href": "/destination/presidio-la-bahia",
      "label": "Presidio La Bahía",
      "description": "Plan a distinct fort visit alongside the Goliad mission landscape."
    }
  ],
  "casa-navarro": [
    {
      "href": "/destination/the-alamo",
      "label": "The Alamo",
      "description": "Connect Navarro's Tejano political leadership to the downtown military landmark."
    }
  ],
  "san-antonio-missions-national-historical-park": [
    {
      "href": "/destination/the-alamo",
      "label": "The Alamo",
      "description": "Complete the San Antonio mission-era story with the separate, downtown Alamo complex."
    }
  ],
  "davis-mountains-state-park": [
    {
      "href": "/destination/fort-davis-national-historic-site",
      "label": "Fort Davis National Historic Site",
      "description": "Add the restored Army post and Buffalo Soldier history to a mountain trip."
    }
  ],
  "official-texas-longhorn-herd": [
    {
      "href": "/destination/fort-griffin",
      "label": "Fort Griffin Historic Site",
      "description": "Connect the state herd with the historic post and ranching landscape."
    }
  ],
  "fort-richardson-state-park-state-historic-site": [
    {
      "href": "/destination/fort-griffin",
      "label": "Fort Griffin",
      "description": "Compare another North Texas army post and its longhorn herd."
    }
  ],
  "fannin-battleground": [
    {
      "href": "/destination/presidio-la-bahia",
      "label": "Presidio La Bahía",
      "description": "Continue from Coleto to the site associated with the captivity and Goliad executions."
    },
    {
      "href": "/destination/goliad-state-park",
      "label": "Goliad mission and park",
      "description": "Place the campaign within the earlier Spanish mission landscape."
    }
  ],
  "san-felipe-de-austin": [
    {
      "href": "/destination/washington-on-the-brazos",
      "label": "Washington-on-the-Brazos",
      "description": "Continue chronologically from the colony to the 1836 declaration."
    }
  ],
  "star-of-the-republic-museum": [
    {
      "href": "/destination/washington-on-the-brazos",
      "label": "Washington-on-the-Brazos townsite",
      "description": "Walk the convention landscape after studying the Republic collection."
    }
  ],
  "barrington-living-history-farm": [
    {
      "href": "/destination/washington-on-the-brazos",
      "label": "Washington-on-the-Brazos",
      "description": "Connect Anson Jones's home with the independence convention and nearby museum."
    }
  ],
  "port-isabel-lighthouse": [
    {
      "href": "/destination/palo-alto-battlefield-national-historical-park",
      "label": "Palo Alto Battlefield",
      "description": "Understand how the coast supplied Taylor's 1846 military campaign."
    }
  ],
  "palmito-ranch-battlefield": [
    {
      "href": "/destination/palo-alto-battlefield-national-historical-park",
      "label": "Palo Alto Battlefield",
      "description": "Compare Civil War and U.S.–Mexican War sites on the lower Rio Grande."
    }
  ],
  "san-jacinto-monument-state-historic-site": [
    {
      "href": "/destination/san-jacinto-battleground",
      "label": "San Jacinto Battleground",
      "description": "Visit the nearby field and understand the monument's original historical context."
    }
  ],
  "fort-martin-scott": [
    {
      "href": "/destination/fort-mckavett",
      "label": "Fort McKavett",
      "description": "Continue the frontier Army comparison with another restored garrison."
    },
    {
      "href": "/destination/fort-lancaster",
      "label": "Fort Lancaster",
      "description": "Follow the Army's overland travel network west toward remote fort ruins."
    }
  ]
};

export function destinationEditorialLinks(slug: string): DestinationEditorialLink[] {
  // Historic, river, and destination navigation all share one deduplicated
  // editorial link graph; retain newer river links when adding historic links.
  const combined = [
    ...(AUSTIN_RESEARCH_LINKS[slug] ?? []),
    ...(DESTINATION_EDITORIAL_LINKS[slug] ?? []),
    ...(HISTORIC_SITE_CROSS_LINKS[slug] ?? []),
    ...fullHistoricSiteCrosslinks(slug),
    ...sanAntonioHeritageLinks(slug),
    ...riverAuthorityLinksForDestination(slug),
  ];
  return combined.filter((link, index) => combined.findIndex((item) => item.href === link.href) === index);
}
