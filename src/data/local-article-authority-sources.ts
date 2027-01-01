export interface LocalArticleAuthoritySource {
  label: string;
  url: string;
  scope: string;
}

/**
 * Multi-source research trails for source-backed local cornerstone articles.
 * Keep these separate from the governed remote-evergreen cohort: local articles
 * already own their primary source metadata and only need the richer visible
 * "Sources and further reading" panel.
 */
export const localArticleAuthoritySources: Readonly<Record<string, readonly LocalArticleAuthoritySource[]>> = {
  "cisco-santa-claus-bank-robbery": [
    {
        "label": "Texas Historical Commission — First National Bank marker",
        "url": "https://atlas.thc.texas.gov/Details/5133001782",
        "scope": "Official landmark identity, address, 1967 designation, community losses and recovery."
    },
    {
        "label": "Texas State Historical Association — Santa Claus Bank Robbery",
        "url": "https://www.tshaonline.org/handbook/entries/santa-claus-bank-robbery",
        "scope": "Historical synthesis, public consequences, differing court outcomes and local folklore."
    },
    {
        "label": "Texas State Historical Association — Cisco, Texas",
        "url": "https://www.tshaonline.org/handbook/entries/cisco-tx",
        "scope": "Railroad junction, oil-era growth, commercial setting and later community history."
    },
    {
        "label": "University of North Texas Libraries — Galveston Tribune front page, 1927",
        "url": "https://texashistory.unt.edu/ark:/67531/metapth1927584/m1/1/",
        "scope": "Original contemporary newspaper scan; reports were preliminary and subject to correction."
    },
    {
        "label": "Texas State Library and Archives Commission — Henry Helms death row file",
        "url": "https://www.tsl.texas.gov/exhibits/prisons/inquiry/henry_helms_sep6_1929_1.html",
        "scope": "Original state prison archive with editorial context on the court outcomes and extrajudicial killing."
    },
    {
        "label": "National Park Service — Cisco Historic District",
        "url": "https://npgallery.nps.gov/AssetDetail/NRIS/84000334",
        "scope": "National Register documentation for the surrounding commercial district."
    },
    {
        "label": "Texas Historical Commission — Cisco Historic District nomination",
        "url": "https://www.thc.texas.gov/public/upload/preserve/survey/highway/Cisco%20Historic%20District%20Cisco.pdf",
        "scope": "Architectural and civic context, commercial development and historic buildings."
    },
    {
        "label": "Texas Register — memorial recognition of fallen Texas officers",
        "url": "https://texashistory.unt.edu/ark:/67531/metapth114030/m2/1/high_res_d/0511is.pdf#page=121",
        "scope": "State publication recognizing Cisco officers George Bedford and George Carmichael."
    },
    {
        "label": "Texas Highways — Cisco historic collections",
        "url": "https://texashighways.com/culture/history/sinister-santa-a-look-at-the-1927-cisco-bank-robbery/",
        "scope": "Historical account of local museum interpretation; not current hours or artifact-display confirmation."
    },
    {
        "label": "Conrad Hilton Center — official operator contact",
        "url": "https://www.conradhiltoncenter.com/",
        "scope": "Operator’s published street address and main office telephone; currently no confirmed regular hours."
    },
    {
        "label": "Cisco Chamber of Commerce — local museum directory",
        "url": "https://ciscochamberofcommerce.com/cisco-museums/",
        "scope": "Published local museum listing; its Hilton opening schedule differs from the state museum listing."
    },
    {
        "label": "Texas Historical Commission — Conrad Hilton Center and Museum",
        "url": "https://atlas.thc.texas.gov/Details/4200000722",
        "scope": "State museum inventory and published hours that differ from the Chamber listing; neither is an operator-confirmed opening schedule."
    }
],
  "indigenous-texas-history-native-nations": [
    {
      label: "Texas Historical Commission — Indigenous Texas and Exploration",
      url: "https://learning.thc.texas.gov/texas-history/indigenous-texas/",
      scope: "Statewide Indigenous-history framework, early peoples, regional cultures and the context for European exploration.",
    },
    {
      label: "Texas Historical Commission — Caddo Mounds History",
      url: "https://thc.texas.gov/state-historic-sites/caddo-mounds/caddo-mounds-history",
      scope: "Ancestral Caddo settlement, civic-ceremonial mounds, regional trade, forced removal and the continuing Caddo Nation.",
    },
    {
      label: "Texas Parks & Wildlife — Hueco Tanks History",
      url: "https://tpwd.texas.gov/state-parks/hueco-tanks/history",
      scope: "Ten thousand years of human use, Jornada Mogollon agriculture, rock imagery and living tribal connections to Hueco Tanks.",
    },
    {
      label: "National Park Service — Caddo Nation: The Sacred Landscape",
      url: "https://www.nps.gov/elte/learn/historyculture/caddo-nation-introduction.htm",
      scope: "Caddo mound centers, Indigenous trail networks and the Native routes later incorporated into El Camino Real de los Tejas.",
    },
    {
      label: "Handbook of Texas — Karankawa Indians",
      url: "https://www.tshaonline.org/handbook/entries/karankawa-indians",
      scope: "Karankawa homelands, coastal lifeways, colonial violence and the persistence of Karankawa descendants into the present.",
    },
    {
      label: "Alabama-Coushatta Tribe of Texas",
      url: "https://www.alabama-coushatta.com/",
      scope: "First-person tribal history and present-day government of the Alabama-Coushatta Tribe of Texas.",
    },
    {
      label: "Ysleta del Sur Pueblo",
      url: "https://www.ysletadelsurpueblo.org/",
      scope: "First-person Tigua history, sovereign Pueblo government, cultural preservation and the Ysleta del Sur community established in 1682.",
    },
    {
      label: "Kickapoo Traditional Tribe of Texas",
      url: "https://kickapootexas.org/",
      scope: "First-person tribal information on the federally recognized Kickapoo community and reservation near Eagle Pass.",
    },
    {
      label: "Caddo Nation",
      url: "https://mycaddonation.com/",
      scope: "Present-day Caddo Nation government and community information from the Nation itself.",
    },
    {
      label: "Comanche Nation",
      url: "https://www.comanchenation.com/",
      scope: "Present-day Comanche Nation government and community information from the Nation itself.",
    },
    {
      label: "Tonkawa Tribe of Oklahoma",
      url: "https://tonkawatribe.com/",
      scope: "Present-day Tonkawa tribal government, reservation and community information from the Tribe itself.",
    },
  ],
  "texas-before-united-states-how-texas-began": [
    {
      label: "Handbook of Texas — Joel Roberts Poinsett",
      url: "https://www.tshaonline.org/handbook/entries/poinsett-joel-roberts",
      scope: "Specialist historical account of the distinct 1827 and 1829 purchase instructions, proposed boundaries and the unpresented second proposal.",
    },
    {
      label: "U.S. Department of State, Office of the Historian — Joel Roberts Poinsett",
      url: "https://history.state.gov/departmenthistory/people/poinsett-joel-roberts",
      scope: "Official diplomatic appointment and Mexican government's request for recall on October 17, 1829; not the text of a purchase agreement.",
    },
    {
      label: "Library of Congress — Henry Clay's published recollection of Poinsett's instructions",
      url: "https://tile.loc.gov/storage-services/public/gdcmassbookdig/worksofhenryclay03clay/worksofhenryclay03clay.pdf#page=36",
      scope: "Historical scanned source, Clay's own recollection that Poinsett did not make the overture; manually review page 36, not proof of Mexican acceptance.",
    },
    {
      label: "Texas Historical Commission — Indigenous Texas and Exploration",
      url: "https://learning.thc.texas.gov/texas-history/indigenous-texas/",
      scope: "Indigenous cultures, early European contact and the exploration context before colonial Texas.",
    },
    {
      label: "Texas Historical Commission — Military in Spanish Texas",
      url: "https://thc.texas.gov/learn/military-history/military-spanish-texas",
      scope: "Spanish Texas from early mapping through La Salle, presidios, imperial rivalry and the 1821 transition.",
    },
    {
      label: "Texas Historical Commission — Military in Mexican Texas",
      url: "https://thc.texas.gov/learn/military-history/military-mexican-texas",
      scope: "Mexican Texas, settler militias, immigration enforcement, Anahuac and other precursors to revolution.",
    },
    {
      label: "Texas State Library and Archives Commission — Texas Declaration of Independence",
      url: "https://www.tsl.texas.gov/declaration-independence.html",
      scope: "Primary-document context for the Convention of 1836 and the March 2 declaration at Washington-on-the-Brazos.",
    },
    {
      label: "Texas Historical Commission — Texas Revolution and Republic",
      url: "https://thc.texas.gov/learn/military-history/texas-revolution-and-republic",
      scope: "The 1835–1836 military sequence, San Jacinto, the unsettled peace and Republic-era armed forces.",
    },
    {
      label: "Handbook of Texas — Republic of Texas",
      url: "https://www.tshaonline.org/handbook/entries/republic-of-texas",
      scope: "Independent-republic government, diplomacy, finance, territorial claims and the road toward annexation.",
    },
    {
      label: "Texas State Library and Archives Commission — Statehood",
      url: "https://www.tsl.texas.gov/lobbyexhibits/homefortexashistory/statehood",
      scope: "Annexation debate, the 1845 admission process and the February 19, 1846 transfer of governmental authority.",
    },
    {
      label: "Texas State Library and Archives Commission — Ordinance of Annexation",
      url: "https://www.tsl.texas.gov/ref/abouttx/annexation/4july1845.html",
      scope: "Primary-source text of the Texas Convention ordinance accepting the United States annexation terms on July 4, 1845.",
    },
    {
      label: "Texas Historical Commission — Texas in the Mexican War",
      url: "https://thc.texas.gov/learn/military-history/texas-mexican-war",
      scope: "The disputed Nueces Strip, the 1846 war and the postwar Rio Grande boundary context following annexation.",
    },
  ],
  "texas-ecoregions-habitats-guide": [
    {
      label: "Texas Parks & Wildlife — Texas Ecoregions",
      url: "https://tpwd.texas.gov/education/hunter-education/online-course/wildlife-conservation/texas-ecoregions",
      scope: "Controlling 10-region Texas natural-region framework and statewide descriptions of climate, soils, vegetation and habitat.",
    },
    {
      label: "Texas Parks & Wildlife — Ecoregion GIS data",
      url: "https://tpwd.texas.gov/gis/programs/landscape-ecology/by-ecoregion-vector",
      scope: "Official TPWD ecoregion GIS reference for users who need more exact mapped boundaries than the simplified TexasDefined orientation graphic.",
    },
    {
      label: "Texas Water Development Board — Texas Aquifers",
      url: "https://www.twdb.texas.gov/groundwater/aquifer/",
      scope: "Official statewide groundwater and aquifer context supporting the guide's discussion of geology, recharge and regional water systems.",
    },
    {
      label: "National Park Service — Big Thicket ecosystems",
      url: "https://www.nps.gov/bith/learn/nature/naturalfeaturesandecosystems.htm",
      scope: "Protected-area ecosystem context where Piney Woods and coastal ecological influences meet in southeast Texas.",
    },
    {
      label: "National Park Service — Big Bend ecosystems",
      url: "https://www.nps.gov/bibe/learn/nature/ecosystems.htm",
      scope: "Protected-area context for Chihuahuan Desert, Rio Grande and elevation-driven mountain ecosystems in the Trans-Pecos.",
    },
  ],
};
