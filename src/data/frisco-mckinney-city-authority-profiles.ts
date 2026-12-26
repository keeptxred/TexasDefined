import type { CityAuthorityProfile } from './city-authority-profiles';

// Staged authority research; does not change Google eligibility or imply live acceptance.
export const friscoCityAuthorityProfile: CityAuthorityProfile = {
  "updatedAt": "2026-12-24",
  "population2020": 200509,
  "censusUrl": "https://www.census.gov/quickfacts/fact/table/friscocitytexas/HSG650223",
  "jurisdiction": {
    "primaryCounty": "Collin County",
    "counties": [
      "Collin County",
      "Denton County"
    ],
    "note": "Frisco is an incorporated municipality spanning Collin and Denton counties. A mailing address, Frisco ISD assignment, city limits and county appraisal account identify different boundaries. The city’s tax page specifically describes tax collection in the Denton County portion; verify the parcel before calculating a bill.",
    "sourceUrl": "https://www.friscotexas.gov/143/Tax"
  },
  "editorial": {
    "headline": "Frisco, Texas: compare the city, address and everyday travel",
    "intro": [
      "Frisco is a city in the northern Dallas–Fort Worth area with a downtown heritage district, large recreation destinations and residential development on both sides of a county line. Its name reflects railroad history, but the historic depot is not evidence of a current passenger rail stop. Start with an official city map, then map the actual work, school and household trips you would take.",
      "For a household considering a move, distinguish the municipal boundary from an address marketed as Frisco. The city provides an address-research starting point; its two county tax jurisdictions, four school districts and varied electricity arrangements make one citywide estimate insufficient. Our planning method below compares official historical Census figures and your actual parcel information, not listing prices or school rankings."
    ],
    "faqs": [
      {
        "question": "Is Frisco in Collin or Denton County?",
        "answer": "Both. Confirm the particular parcel’s county and municipal limits; do not infer them from a Frisco mailing address.",
        "href": "https://www.friscotexas.gov/143/Tax"
      },
      {
        "question": "Which school district serves a Frisco address?",
        "answer": "The city lists Frisco, Prosper, Little Elm and Lewisville ISDs. Confirm the address and campus assignment directly with the applicable district.",
        "href": "https://www.friscotexas.gov/870/New-Resident-Guide"
      },
      {
        "question": "What is Frisco’s city property tax?",
        "answer": "The city’s adopted FY 2027 rate is $0.425517 per $100 of taxable value. That is municipal tax alone, not the total bill; county, schools and additional districts may apply.",
        "href": "https://www.friscotexas.gov/153/Property-Tax-Rate"
      },
      {
        "question": "Can I commute to Dallas by train from the historic depot?",
        "answer": "Do not plan a current rail commute using the historic depot. Check the city’s current transit programs, transfer options and eligibility for the actual trip.",
        "href": "https://www.friscotexas.gov/1078/Transit"
      },
      {
        "question": "How can I estimate the full cost of owning a Frisco home?",
        "answer": "Use a parcel-level taxable value and all applicable tax units, insurance quotes, utilities, HOA costs if applicable, and a mortgage scenario. Historical Census owner costs are context, not a quoted housing payment.",
        "href": "/find-my-property-tax"
      },
      {
        "question": "Can I walk around downtown without buying a ticket?",
        "answer": "Public downtown streets and plazas offer a walking option; separate venues may have hours, admissions, event rules or private closures. Check the city’s Rail District and redevelopment information.",
        "href": "https://www.friscotexas.gov/1599/Downtown-Redevelopment"
      },
      {
        "question": "Where can I find utilities and household services?",
        "answer": "The city describes its water, sewer, sanitation and recycling services and electricity contacts; check actual serviceability before move day.",
        "href": "https://www.friscotexas.gov/870/New-Resident-Guide"
      }
    ]
  },
  "districts": [
    {
      "name": "Historic Rail District",
      "summary": "The 2026 public-realm redevelopment included street improvements, parking and public gathering space. Use the downtown map for the short walking trip and current notices; the railroad heritage name is not a commuter rail promise."
    },
    {
      "name": "Dallas Parkway civic facilities",
      "summary": "The city resident guide lists the public library and Discovery Center along Dallas Parkway. Confirm individual opening hours, accessibility and parking rather than treating the corridor as one attraction."
    },
    {
      "name": "Residential parcels near the county line",
      "summary": "Compare municipal limits and county appraisal account first. The same city name can lead to different county tax offices and school assignments; use the official GIS viewer before testing a mortgage budget."
    }
  ],
  "featured": [
    {
      "title": "Downtown redevelopment",
      "summary": "Read the official project information and distinguish the completed public works from operator-specific events.",
      "href": "https://www.friscotexas.gov/1599/Downtown-Redevelopment"
    },
    {
      "title": "City parks and trails",
      "summary": "Plan a public outdoor visit with current closures, trail access and seasonal amenities.",
      "href": "https://www.friscotexas.gov/522/Parks-Trails"
    },
    {
      "title": "Collin County guide",
      "summary": "Explore wider regional history and public services.",
      "href": "/county/collin"
    },
    {
      "title": "Denton County guide",
      "summary": "Check the separate county geography and regional context.",
      "href": "/county/denton"
    },
    {
      "title": "Statewide city and town comparison",
      "summary": "Compare legal municipalities and historical housing context using exact Census identities before researching an address.",
      "href": "/browse/cities"
    }
  ],
  "systems": [
    {
      "title": "Housing costs: know which numbers you are comparing",
      "summary": "Census ACS 2020–2024 five-year estimates for Frisco: median value of owner-occupied units $642,100; median monthly owner costs for units with a mortgage $3,386. These measure occupied housing during a historical survey window, not the current market, a specific parcel, or a current mortgage quote. Comparing cities on the same time window is meaningful; mixing with listing medians is not.",
      "links": [
        {
          "label": "Census QuickFacts",
          "href": "https://www.census.gov/quickfacts/fact/table/friscocitytexas/HSG650223"
        },
        {
          "label": "Texas home budget",
          "href": "/texas-cost-of-living-calculator"
        }
      ]
    },
    {
      "title": "Property tax: a worked municipal-only example",
      "summary": "Using the adopted FY 2027 municipal rate of $0.425517 per $100 and a hypothetical $500,000 taxable value gives about $2,128 in city tax, rounded to the nearest dollar. This is not the full tax bill, a market-value estimate, or a prediction of exemptions. A county-line move can change other taxing units; use the actual city and appraisal records.",
      "links": [
        {
          "label": "City rate",
          "href": "https://www.friscotexas.gov/153/Property-Tax-Rate"
        },
        {
          "label": "City tax collection",
          "href": "https://www.friscotexas.gov/143/Tax"
        },
        {
          "label": "Property tax research",
          "href": "/find-my-property-tax"
        }
      ]
    },
    {
      "title": "School district and utilities",
      "summary": "Frisco lists four school districts. A house near the city line does not automatically receive a particular campus assignment. Likewise municipal utility services and retail electricity choices vary by address and supplier; ask the actual providers before scheduling transfers.",
      "links": [
        {
          "label": "City resident guide",
          "href": "https://www.friscotexas.gov/870/New-Resident-Guide"
        },
        {
          "label": "School district lookup",
          "href": "/find-my-school-district"
        },
        {
          "label": "Utility lookup",
          "href": "/find-my-utilities"
        }
      ]
    },
    {
      "title": "Commute and mobility",
      "summary": "Test the same weekday window from the candidate address to your actual destination, using route options and tolls separately. The city describes the downtown Rail District Boxcar pilot and central-area DCTA GoZone service; check current service coverage and eligibility instead of assuming DART rail or unlimited first-mile transit.",
      "links": [
        {
          "label": "City transit",
          "href": "https://www.friscotexas.gov/1078/Transit"
        },
        {
          "label": "Texas toll tags",
          "href": "/texas-toll-tags"
        }
      ]
    },
    {
      "title": "City limits, maps and risk",
      "summary": "Use the official municipal GIS to establish city boundaries and then verify individual taxes, drainage and flood context from the relevant offices. Citywide summaries cannot establish a property's flood exposure or insurance cost.",
      "links": [
        {
          "label": "Frisco GIS",
          "href": "https://www.friscotexas.gov/168/GIS"
        },
        {
          "label": "Address research",
          "href": "/moving-to-texas#address-research-desk"
        },
        {
          "label": "Insurance planning",
          "href": "/texas-home-insurance-calculator"
        }
      ]
    },
    {
      "title": "Parks and public facilities",
      "summary": "The city manages park and trail facilities with distinct hours and rules; seasonal drinking-water availability and closures can affect a long walk. The city normally switches off park water fountains from December 1 until March. Use the current park listing and bring water rather than relying on an old photograph.",
      "links": [
        {
          "label": "Parks and trails",
          "href": "https://www.friscotexas.gov/522/Parks-Trails"
        }
      ]
    }
  ],
  "supportingPhoto": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Frisco_Heritage_Center_July_2016_04_%28Frisco_Railroad_Depot%29.jpg/1280px-Frisco_Heritage_Center_July_2016_04_%28Frisco_Railroad_Depot%29.jpg",
    "alt": "Frisco Railroad Depot at the Frisco Heritage Center, photographed July 2016; not a current streetscape",
    "width": 1280,
    "height": 853,
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Frisco_Heritage_Center_July_2016_04_(Frisco_Railroad_Depot).jpg",
    "credit": "Michael Barera · July 4, 2016 · Wikimedia Commons",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
  }
};

export const mckinneyCityAuthorityProfile: CityAuthorityProfile = {
  "updatedAt": "2026-12-24",
  "population2020": 195308,
  "censusUrl": "https://www.census.gov/quickfacts/fact/table/mckinneycitytexas/PST040224",
  "jurisdiction": {
    "primaryCounty": "Collin County",
    "counties": [
      "Collin County"
    ],
    "note": "McKinney is an incorporated city in Collin County. The city's tax information explicitly identifies Trinity Falls as outside the City of McKinney’s tax jurisdiction. A mailing address is not enough to establish city taxes, utility responsibilities, school attendance or a municipal service entitlement.",
    "sourceUrl": "https://www.mckinneytexas.org/214/Tax-Information"
  },
  "editorial": {
    "headline": "McKinney, Texas: homes, historic districts and address-level decisions",
    "intro": [
      "McKinney is the Collin County seat and a northern Dallas–Fort Worth city whose historic square provides a walkable visit distinct from outlying residential and employment areas. Historic downtown is anchored by the former courthouse; the current county courthouse is a separate facility. Use the city's maps and historic walking tours to explore the actual location rather than confusing visitor districts and county offices.",
      "For relocation, distinguish the city boundary from postal communities and taxing districts. McKinney's own tax guidance identifies Trinity Falls as outside its city tax jurisdiction; that distinction is useful when comparing homes even though their marketing may say McKinney. Start with official geography, then budget actual parcel and household costs, with citywide Census figures only as a historical comparison."
    ],
    "faqs": [
      {
        "question": "Is Trinity Falls inside the City of McKinney's tax jurisdiction?",
        "answer": "No: the city's tax information identifies Trinity Falls as outside its municipal tax jurisdiction. Check the actual appraisal record and other tax units rather than assuming zero property tax.",
        "href": "https://www.mckinneytexas.org/214/Tax-Information"
      },
      {
        "question": "What is the municipal property tax rate in McKinney?",
        "answer": "Collin County’s official tax year 2026 rate summary lists McKinney City at $0.412284 per $100 of taxable value. Other applicable taxes are separate.",
        "href": "https://www.collincountytx.gov/docs/default-source/tax-assessor/documents/taxratesummary.pdf"
      },
      {
        "question": "Which school district serves a particular address?",
        "answer": "Use an address-based district lookup and confirm enrollment and campus boundaries with the district itself, especially near the city edge.",
        "href": "/find-my-school-district"
      },
      {
        "question": "Where can I find the old courthouse?",
        "answer": "On the historic downtown square. The original courthouse was completed in the 1870s, substantially rebuilt in 1927–28 and reopened as the McKinney Performing Arts Center in 2006. Use the downtown square, not the current county courthouse, when planning a visit.",
        "href": "https://www.mckinneytexas.org/631/Our-History"
      },
      {
        "question": "Does McKinney have public transit?",
        "answer": "The city participates in Collin County Transit, an on-demand shared service with eligibility requirements. The municipal program page requires riders to be over 18 and meet at least one eligibility category: age 65 or older, disability or low income. Travel coverage, fares and wheelchair-accessible vehicles depend on program rules and availability.",
        "href": "https://www.mckinneytexas.org/1944/Transit-Services"
      },
      {
        "question": "What does a historic district designation mean for a home purchase?",
        "answer": "Research the specific property and applicable local preservation rules through the city. A historical survey or nearby historic district does not establish a particular parcel’s legal designation.",
        "href": "https://www.mckinneytexas.org/350/Historic-Preservation-Resources"
      },
      {
        "question": "How can I compare McKinney with another Texas city?",
        "answer": "Use same-period Census measures as background, then run the same address, tax, insurance, commute and household budget assumptions for both cities.",
        "href": "/compare-texas-cities"
      }
    ]
  },
  "districts": [
    {
      "name": "Historic downtown square",
      "summary": "The nineteenth-century former courthouse anchors the historic square; its present exterior reflects the 1927–28 remodeling. The city provides walking-tour materials for commercial and residential history; venue hours and access require separate checks."
    },
    {
      "name": "Historic residential areas",
      "summary": "Read the city’s preservation guidance and survey before assuming historic status or alteration rules; map the specific parcel rather than assigning all nearby houses one designation."
    },
    {
      "name": "Trinity Falls and the wider postal area",
      "summary": "Use the city's explicit tax jurisdiction guidance and county appraisal record. Postal community, marketing name and legal municipal boundary differ."
    }
  ],
  "featured": [
    {
      "title": "Historic walking tours",
      "summary": "City-produced routes distinguish residential architecture, historic buildings and downtown history; use the separate municipal walking-tour maps to plan your route.",
      "href": "https://www.mckinneytexas.org/357/Walking-Tours"
    },
    {
      "title": "Historic preservation resources",
      "summary": "Research local historic designations before planning alterations to a property.",
      "href": "https://www.mckinneytexas.org/350/Historic-Preservation-Resources"
    },
    {
      "title": "Municipal parks and trails",
      "summary": "Check current information for park-specific facilities and access. The city lists general hours of 5:30 a.m.–11 p.m., with Erwin Park 7 a.m.–10 p.m.; confirm the exact park before visiting.",
      "href": "https://www.mckinneytexas.org/612/Parks-Trails"
    },
    {
      "title": "Collin County guide",
      "summary": "Explore the broader county history and public services.",
      "href": "/county/collin"
    },
    {
      "title": "Statewide city and town comparison",
      "summary": "Compare legal municipalities and historical housing context using exact Census identities before researching an address.",
      "href": "/browse/cities"
    }
  ],
  "systems": [
    {
      "title": "Housing costs: a comparable Census window",
      "summary": "Census ACS 2020–2024 estimates for McKinney report a median owner-occupied home value of $471,800 and median monthly owner costs with a mortgage of $2,763. These are historical citywide estimates for occupied properties, not current sale prices, a rental quote or a financing offer.",
      "links": [
        {
          "label": "Census QuickFacts",
          "href": "https://www.census.gov/quickfacts/fact/table/mckinneycitytexas/PST040224"
        },
        {
          "label": "Household budget",
          "href": "/texas-cost-of-living-calculator"
        }
      ]
    },
    {
      "title": "Property tax: a worked municipal-only example",
      "summary": "At the published tax year 2026 McKinney City rate of $0.412284 per $100, a hypothetical $500,000 taxable value yields about $2,061 in city tax. That is not total property tax. The city's own guidance explicitly excludes Trinity Falls from its municipal tax jurisdiction, so verify the parcel, all taxing units and applicable exemptions.",
      "links": [
        {
          "label": "City adopted FY27 budget",
          "href": "https://www.mckinneytexas.org/m/newsflash/Home/Detail/6988"
        },
        {
          "label": "Collin County published tax-year rates",
          "href": "https://www.collincountytx.gov/docs/default-source/tax-assessor/documents/taxratesummary.pdf"
        },
        {
          "label": "City tax information",
          "href": "https://www.mckinneytexas.org/214/Tax-Information"
        },
        {
          "label": "Property tax lookup",
          "href": "/find-my-property-tax"
        }
      ]
    },
    {
      "title": "Municipal geography and house-specific risk",
      "summary": "Start with the official GIS map and county appraisal records. Confirm municipality, flood and drainage context, utility provider, HOA obligations and taxable value individually; city averages cannot settle these questions.",
      "links": [
        {
          "label": "City GIS",
          "href": "https://www.mckinneytexas.org/158/GIS-Maps-Data-Sets"
        },
        {
          "label": "Address research",
          "href": "/moving-to-texas#address-research-desk"
        },
        {
          "label": "Insurance calculator",
          "href": "/texas-home-insurance-calculator"
        }
      ]
    },
    {
      "title": "Transit and commute",
      "summary": "Collin County Transit uses shared rides for eligible residents, not a general fixed-route rail promise. The municipal program page requires riders to be over 18 and meet at least one eligibility category: age 65 or older, disability or low income. Test the actual trip to work, school and services by planned weekday/time and include tolls and parking in the budget.",
      "links": [
        {
          "label": "City transit",
          "href": "https://www.mckinneytexas.org/1944/Transit-Services"
        },
        {
          "label": "Texas toll tags",
          "href": "/texas-toll-tags"
        }
      ]
    },
    {
      "title": "School and utility decisions",
      "summary": "Verify a district and assigned campus from the address and confirm utilities with the providers serving that particular location. The municipal Public Works directory identifies Utility Billing for starting water, sewer and trash services; a city mailing name cannot guarantee a school or utility company.",
      "links": [
        {
          "label": "District research",
          "href": "/find-my-school-district"
        },
        {
          "label": "Utility lookup",
          "href": "/find-my-utilities"
        },
        {
          "label": "McKinney Public Works contacts",
          "href": "https://www.mckinneytexas.org/3570/Public-Works"
        }
      ]
    },
    {
      "title": "Historic visits and property context",
      "summary": "The city publishes walking maps and preservation resources. Historic streets offer a distinct visit from newer areas; confirm venue hours, curb access, parking and specific building designation separately.",
      "links": [
        {
          "label": "Historic walking tours",
          "href": "https://www.mckinneytexas.org/357/Walking-Tours"
        },
        {
          "label": "Preservation resources",
          "href": "https://www.mckinneytexas.org/350/Historic-Preservation-Resources"
        }
      ]
    }
  ],
  "supportingPhoto": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Former_collin_county_tx_courthouse.jpg/1280px-Former_collin_county_tx_courthouse.jpg",
    "alt": "Former Collin County Courthouse, now the McKinney Performing Arts Center, photographed June 2014",
    "width": 1280,
    "height": 854,
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Former_collin_county_tx_courthouse.jpg",
    "credit": "Larry D. Moore · June 29, 2014 · Wikimedia Commons",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/"
  }
};
