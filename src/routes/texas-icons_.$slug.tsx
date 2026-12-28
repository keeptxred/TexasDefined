import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { SamRayburnContext } from "@/components/editorial/SamRayburnContext";
import { Container } from "@/components/layout/Container";
import { texasDefinedBrand } from "@/brand/texasdefined";
import { getTexasIconProfile } from "@/data/texas-icons.functions";
import { cassMusicPortraits } from "@/data/texas-icons-cass-photography";
import { authorityPortraits } from "@/data/texas-icons-authority-portraits";
import {
  TEXAS_ICON_CATEGORIES,
  TEXAS_ICON_CATEGORY_AUTHORITY_HUBS,
  type TexasIconNarrativeProfile,
} from "@/data/texas-icons-types";
import { buildMeta, canonicalLink } from "@/lib/seo";

// Complete source-backed search summaries for exact biography profiles; authority context takes precedence.
const iconSearchDescriptions: Readonly<Record<string, string>> = {
  "aaron-watson": "Aaron Watson built an independent Texas country career through dance halls, rodeos and direct audience development. Explore The Underdog and his legacy.",
  "adrian-peterson": "Palestine native Adrian Peterson starred in Oklahoma and won the 2012 NFL MVP after rushing for 2,097 yards. Explore his East Texas football roots.",
  "aj-foyt": "Houston-born A.J. Foyt became the Indianapolis 500’s first four-time winner. Explore his 35 starts, Texas racing roots and open-wheel legacy.",
  "alan-bean": "Wheeler-born Alan Bean studied at UT, walked on the Moon during Apollo 12 and commanded a Skylab mission. Explore his Texas roots and space art.",
  "albert-collins": "Albert Collins grew up in Leon County and Houston and became a distinctive electric blues guitarist. Explore his Telecaster sound and Texas music roots.",
  "alberto-gonzales": "Raised in Houston, Alberto Gonzales served in Texas legal and judicial offices before becoming the first Hispanic U.S. attorney general in 2005.",
  "alex-jones": "Dallas-born broadcaster Alex Jones built Infowars in Austin. Explore his broadcasting career and documented Sandy Hook defamation litigation.",
  "andre-johnson": "Andre Johnson became the Houston Texans’ defining receiver and entered the Pro Football Hall of Fame in 2024. Explore his Houston football legacy.",
  "ann-richards": "Ann Richards moved from teaching and Travis County government to the Texas treasury and governorship. Explore her public career and historical legacy.",
  "anthony-lucas": "Anthony F. Lucas pursued salt-dome geology at Spindletop near Beaumont and directed the drilling behind the 1901 gusher. Explore his oil-industry legacy.",
  "asleep-at-the-wheel": "Asleep at the Wheel formed in West Virginia and moved to Austin in the 1970s. Explore the band’s Texas Western Swing legacy and Bob Wills connections.",
  "barbara-jordan": "Barbara Jordan rose from Houston’s Fifth Ward and Texas Southern University to Congress and UT Austin. Explore her constitutional and public-service legacy.",
  "ben-hogan": "Dublin-born Ben Hogan learned golf in Fort Worth, won nine majors and returned after the 1949 crash. Explore his Texas roots and championship career.",
  "bernard-harris": "Temple-born physician Bernard Harris studied in Texas and became the first African American to perform a spacewalk in 1995. Explore his NASA career.",
  "beyonce-knowles": "Beyoncé grew up performing in Houston before Girls Tyme and Destiny’s Child. Explore her Texas music roots and path to a global solo career.",
  "big-tex": "Big Tex has greeted State Fair of Texas visitors since 1952. Explore the giant cowboy’s history at Dallas’s Fair Park and its role in Texas culture.",
  "bill-moyers": "Marshall-raised Bill Moyers moved from East Texas journalism to the Johnson administration and public television. Explore his civic and media career.",
  "blind-lemon-jefferson": "Blind Lemon Jefferson brought East Texas music to Dallas’s Deep Ellum and influential 1920s blues records. Explore his Texas roots and musical legacy.",
  "bob-lilly": "Olney native Bob Lilly became the Dallas Cowboys’ first draft choice, an 11-time Pro Bowler and Hall of Famer. Explore his Texas football legacy.",
  "bob-wills": "Bob Wills fused Texas fiddle music with blues, jazz and swing. Explore his Fort Worth beginnings, the Texas Playboys and Western Swing history.",
  "boz-scaggs": "Ohio-born Boz Scaggs grew up in Plano, absorbed North Texas blues and R&B, and built a soul, rock and pop career. Explore his Texas music roots.",
  "buddy-holly": "Buddy Holly grew up in Lubbock and carried West Texas music into early rock and roll. Explore his hometown roots, career and enduring musical influence.",
  "bun-b": "Bun B helped establish UGK’s Port Arthur sound before a Houston-centered solo career, teaching and civic work. Explore his Texas rap legacy.",
  "byron-nelson": "Waxahachie-area golfer Byron Nelson won 11 consecutive tournaments in an 18-win 1945 season. Explore his Texas roots, swing and championship career.",
  "carol-burnett": "Born in San Antonio, Carol Burnett helped reshape television variety comedy. Explore her Texas origins, character work and entertainment career.",
  "carroll-shelby": "Leesburg-born Carroll Shelby won Le Mans in 1959 before founding Shelby American and creating the Cobra. Explore his Texas roots and motorsport career.",
  "chace-crawford": "Lubbock-born and Plano-raised Chace Crawford moved from North Texas schools into television and film, including Gossip Girl and The Boys.",
  "charles-goodnight": "Charles Goodnight shaped the cattle trails and JA Ranch. Explore his Texas ranching innovations alongside the record of enslaved labor and frontier conflict.",
  "chris-simms": "New Jersey-raised Chris Simms became a starting Texas quarterback before an NFL career and sports broadcasting. Explore his Longhorn football years.",
  "clara-driscoll": "Clara Driscoll financed a key Alamo preservation purchase and supported Texas arts and children’s medicine. Explore her collaborative preservation legacy.",
  "colt-mccoy": "Tuscola-raised Colt McCoy became a four-year Texas Longhorns starter and played 13 NFL seasons. Explore his West Texas roots and football career.",
  "cormac-mccarthy": "Cormac McCarthy’s mature Western novels drew on El Paso, West Texas and the borderlands. Explore the Texas landscapes of his fiction.",
  "craig-biggio": "Craig Biggio spent 20 major-league seasons with Houston, recorded 3,060 hits and entered the Baseball Hall of Fame in 2015. Explore his Astros career.",
  "cynthia-ann-parker": "Cynthia Ann Parker was taken as a child, lived with the Comanche for nearly 25 years and was forcibly returned in 1860. Explore her complex Texas history.",
  "dan-rather": "Wharton-born Dan Rather learned reporting in Huntsville and Houston before a national CBS news career. Explore his Texas journalism roots.",
  "dat-nguyen": "Rockport-raised Dat Nguyen became Texas A&M’s tackles leader, earned major college football awards and played for Dallas. Explore his Texas football roots.",
  "deion-sanders": "Deion Sanders brought his two-sport career to Dallas and won Super Bowl XXX with the Cowboys. Explore his Texas football and baseball connections.",
  "demi-lovato": "Demi Lovato grew up in the Dallas area before children’s television, recording and acting. Explore the North Texas performance roots of their career.",
  "denton-cooley": "Houston-born Denton Cooley founded the Texas Heart Institute and helped shape the Texas Medical Center. Explore his cardiovascular surgery legacy.",
  "derrick-lewis": "New Orleans-born Derrick Lewis built his adult life and MMA career in Houston. Explore his Texas connections and documented Hurricane Harvey rescues.",
  "dj-screw": "DJ Screw’s slowed turntables and South Houston freestyle sessions shaped a distinct musical language. Explore his influence on Texas hip-hop culture.",
  "drew-brees": "Austin-born Drew Brees starred at Westlake before Purdue and a long NFL career. Explore his Texas football roots and record-setting passing career.",
  "dusty-baker": "Dusty Baker guided the Houston Astros to the 2022 World Series title after decades as a player and manager. Explore his Texas baseball legacy.",
  "dwight-d-eisenhower": "Dwight D. Eisenhower was born in Denison and grew up in Kansas before Allied command and the presidency. Explore his documented Texas connections.",
  "earl-campbell": "Tyler’s Earl Campbell became the Longhorns’ first Heisman winner and a Houston Oilers power runner. Explore the Tyler Rose’s Texas football legacy.",
  "ebby-halliday": "Ebby Halliday moved from sales into Dallas real estate in 1945 and built a North Texas brokerage. Explore her business and professional legacy.",
  "emmitt-smith": "Emmitt Smith joined the Dallas Cowboys in 1990, anchored three Super Bowl teams and finished with 18,355 rushing yards. Explore his Dallas legacy.",
  "ernest-tubb": "Born near Crisp, Ernest Tubb moved from farm life to Texas radio and electric honky-tonk. Explore the Texas Troubadour’s music and touring legacy.",
  "erykah-badu": "Dallas-born Erykah Badu drew on jazz, hip-hop, theater and local Black arts to help define neo-soul. Explore her Dallas roots and musical career.",
  "eva-longoria": "Corpus Christi native Eva Longoria studied at Texas A&M-Kingsville before television stardom, producing, directing and Latino representation advocacy.",
  "flaco-jimenez": "San Antonio accordionist Flaco Jiménez carried family conjunto traditions into collaborations with rock, country and roots musicians worldwide.",
  "freddie-king": "Gilmer-born Freddie King learned guitar in East Texas, honed electric blues in Chicago and returned to Dallas and Austin. Explore his guitar legacy.",
  "freddy-fender": "San Benito-born Freddy Fender turned bilingual border music into country-pop success and later joined ensembles connecting conjunto, Tejano and rock.",
  "gary-clark-jr": "Austin native Gary Clark Jr. learned from working blues musicians at clubs including Antone’s. Explore his Grammy-winning blues, rock and soul career.",
  "gene-kranz": "Ohio-born Gene Kranz became a Houston Mission Control leader during Apollo 11 and Apollo 13. Explore his NASA flight director and mission operations career.",
  "gene-roddenberry": "El Paso-born Gene Roddenberry moved from aviation and police work into television writing. Explore the Texas roots and career of Star Trek’s creator.",
  "gene-stallings": "Paris-born Gene Stallings played for Texas A&M’s Junction Boys and coached at A&M and Alabama. Explore his 1992 championship and disability advocacy.",
  "george-foreman": "Marshall-born George Foreman grew up in Houston’s Fifth Ward, won Olympic gold and two heavyweight title reigns, and became a minister and entrepreneur.",
  "george-h-w-bush": "George H. W. Bush built a career in West Texas oil and Houston politics before Congress and the presidency. Explore his Texas roots and public service.",
  "george-strait": "George Strait grew up near Pearsall and carried South Texas country music from dance halls to stadiums. Explore his ranching roots and musical legacy.",
  "george-t-ruby": "George T. Ruby worked in Reconstruction-era Texas education, the constitutional convention, Senate and Galveston Black labor organizing.",
  "george-w-brackenridge": "Indiana-born George W. Brackenridge became a San Antonio banker, park donor and longtime University of Texas regent. Explore his philanthropy and legacy.",
  "george-w-bush": "George W. Bush grew up in Midland and Houston and worked in oil and baseball before becoming governor and president. Explore his Texas roots and career.",
  "geto-boys": "Geto Boys brought Houston’s Fifth Ward and Rap-A-Lot Records to national audiences. Explore the group’s Southern rap influence and censorship debates.",
  "gregg-popovich": "Gregg Popovich coached the San Antonio Spurs to five NBA championships before ending his head-coaching career in 2025. Explore his coaching legacy.",
  "guy-clark": "Guy Clark brought West Texas and Gulf Coast observations into his Nashville songwriting career. Explore the craft behind his enduring songs.",
  "h-l-hunt": "Illinois-born H. L. Hunt built a major oil fortune through the East Texas Oil Field and based his family business in Dallas. Explore his Texas oil legacy.",
  "hakeem-olajuwon": "Lagos-born Hakeem Olajuwon starred for the University of Houston and won two consecutive NBA titles with the Rockets. Explore his Houston basketball legacy.",
  "harry-huntt-ransom": "Galveston-born Harry Huntt Ransom reshaped the University of Texas and founded the Humanities Research Center, now the Harry Ransom Center.",
  "henry-b-gonzalez": "Henry B. González took San Antonio civil-rights and housing advocacy from city hall to the Texas Senate and U.S. Congress. Explore his public career.",
  "herb-kelleher": "Herb Kelleher co-founded Southwest Airlines around low-fare, frequent flights among Texas cities. Explore his airline’s Texas business beginnings.",
  "hilary-duff": "Houston-born Hilary Duff began in Texas productions before Lizzie McGuire launched her teen stardom. Explore her music, screen and publishing career.",
  "howard-hughes": "Houston-born Howard Hughes used an oil-tool fortune to pursue filmmaking, record-setting aviation and airline business. Explore his Texas roots.",
  "irma-rangel": "Kingsville attorney Irma Rangel became the first Mexican American woman elected to the Texas Legislature in 1976 and championed higher-education access.",
  "j-frank-dobie": "J. Frank Dobie made Texas folklore a literary subject by collecting ranch tales, lost-mine legends and oral traditions. Explore his writing legacy.",
  "jack-kilby": "Jack Kilby developed the first working integrated circuit at Texas Instruments in Dallas in 1958 and shared the 2000 Nobel Prize in Physics.",
  "james-hogg": "Texas-born governor James S. Hogg challenged railroad and corporate power and helped create the Texas Railroad Commission. Explore his 1891–95 reforms.",
  "jared-padalecki": "San Antonio-born Jared Padalecki starred in Gilmore Girls and Supernatural before returning to a Texas setting in Walker. Explore his television career.",
  "jeff-bagwell": "Jeff Bagwell played 15 seasons in Houston, won the 1994 National League MVP and hit 449 home runs. Explore his Astros and Hall of Fame career.",
  "jensen-ackles": "Dallas-born and Richardson-raised Jensen Ackles moved from soap operas to Supernatural, directing, producing and music. Explore his Texas roots.",
  "jerry-jones": "Jerry Jones bought the Dallas Cowboys in 1989 and built a three-Super-Bowl era alongside a stadium, media and sponsorship business strategy.",
  "jim-mcingvale": "Jim “Mattress Mack” McIngvale built Gallery Furniture into a Houston retail institution. Explore his business, disaster relief and community work.",
  "jim-parsons": "Houston-born Jim Parsons studied theater at the University of Houston before earning four Emmys as Sheldon Cooper. Explore his screen and stage career.",
  "jj-watt": "J.J. Watt won three NFL Defensive Player of the Year awards and raised more than $41 million for Hurricane Harvey relief. Explore his Houston legacy.",
  "john-connally": "John Connally served as Navy secretary, three-term Texas governor and Treasury secretary. Explore his Texas political roots and national public career.",
  "john-nance-garner": "John Nance Garner rose from Uvalde to the U.S. House speakership and two terms as Franklin D. Roosevelt’s vice president. Explore his political career.",
  "john-young": "John Young flew Gemini, Apollo and Space Shuttle missions, walked on the Moon and led engineering and safety work at Houston’s Johnson Space Center.",
  "jordan-spieth": "Dallas native Jordan Spieth played at UT and won three major golf championships, including the 2015 Masters and U.S. Open. Explore his Texas roots.",
  "jose-altuve": "Venezuela-born José Altuve became a Houston Astros star, won the 2017 American League MVP and earned two World Series titles. Explore his career.",
  "justin-verlander": "Justin Verlander joined the Houston Astros in 2017 and won two Cy Young Awards as an Astro. Explore his role in Houston’s championship years.",
  "kacey-musgraves": "Kacey Musgraves moved from East Texas songwriting contests to a country-pop career known for precise lyrics and genre-crossing production.",
  "kamaru-usman": "Nigeria-born, Dallas-raised Kamaru Usman developed into an elite wrestler and UFC welterweight champion. Explore his Texas roots and athletic career.",
  "katherine-anne-porter": "Katherine Anne Porter’s Central Texas childhood shaped the acclaimed writer’s exacting prose, moral complexity and long memory. Explore her Texas roots.",
  "kay-bailey-hutchison": "Kay Bailey Hutchison moved from Houston journalism and Texas government to become the state’s first woman U.S. senator in 1993. Explore her career.",
  "kenny-rogers": "Kenny Rogers grew up in Houston and moved from local vocal groups and jazz to country-pop stardom. Explore his Texas roots and crossover music.",
  "khruangbin": "Khruangbin grew from Houston musical relationships into a trio blending Thai funk, surf, soul, dub and cumbia. Explore the group’s Texas roots.",
  "kris-kristofferson": "Brownsville-born Kris Kristofferson moved from Rhodes Scholar and Army captain to songwriting, recording, acting and the Highwaymen.",
  "lady-bird-johnson": "Lady Bird Johnson turned her love of Texas landscapes into conservation and highway beautification work. Explore her Austin and native-plant legacy.",
  "lamar-hunt": "Arkansas-born Lamar Hunt launched the American Football League and Dallas Texans before moving his franchise to Kansas City. Explore his Texas sports legacy.",
  "lance-armstrong": "Plano-born cyclist Lance Armstrong rose to global fame before a lifetime doping ban and disqualification of results from August 1998. Explore his career.",
  "larry-mcmurtry": "Larry McMurtry drew on the cattle country and small towns around Archer City to write fiction that reshaped perceptions of Texas and the American West.",
  "lee-trevino": "Garland-born Lee Trevino grew up in East Dallas and rose from caddie yards and Marine Corps golf to six major championships. Explore his Texas roots.",
  "leon-bridges": "Leon Bridges built his modern soul sound through Fort Worth open mics and local musical collaborations. Explore the North Texas roots of his career.",
  "lightnin-hopkins": "Lightnin’ Hopkins carried East Texas country blues into Houston through conversational guitar and storytelling. Explore his Texas blues legacy.",
  "lorenzo-de-zavala": "Lorenzo de Zavala moved from Mexican public life to Texas independence and became the Republic’s first vice president. Explore his political career.",
  "lowry-mays": "Houston-born Lowry Mays built San Antonio’s Clear Channel Communications into a global media company and supported Texas A&M’s business school.",
  "luke-wilson": "Dallas-born Luke Wilson entered film through the Texas-made Bottle Rocket and went on to comedy, drama and television. Explore his Texas roots.",
  "lulu-belle-madison-white": "Houston NAACP organizer Lulu B. White fought Texas’s white primary, recruited Heman Sweatt and built a major local civil-rights organization.",
  "lydia-mendoza": "Lydia Mendoza brought a twelve-string guitar and family borderlands repertoire to recorded popular music. Explore her pioneering Texas music legacy.",
  "mark-cuban": "Mark Cuban turned an internet-era fortune into a 24-year run as controlling owner of the Dallas Mavericks. Explore his Dallas sports-business legacy.",
  "mary-kay-ash": "Texas-born Mary Kay Ash founded Mary Kay Cosmetics in Dallas in 1963, building a direct-selling company around independent sales consultants.",
  "matt-stone": "Houston-born Matt Stone became an animation and musical-comedy creator through South Park and The Book of Mormon. Explore his Texas birth connection.",
  "matthew-mcconaughey": "Matthew McConaughey’s Texas roots span Uvalde, Longview and UT Austin, from Dazed and Confused to his later university role. Explore his career.",
  "megan-thee-stallion": "Megan Thee Stallion drew on her Houston upbringing, college cyphers and the city’s rap tradition to build her hip-hop career. Explore her Texas roots.",
  "mia-hamm": "Mia Hamm spent formative youth-soccer years in Wichita Falls before winning two World Cups and two Olympic gold medals. Explore her Texas roots.",
  "michael-debakey": "Michael DeBakey built his surgical career at Baylor College of Medicine in Houston, helping make the Texas Medical Center a cardiovascular surgery hub.",
  "michael-dell": "Michael Dell turned a UT Austin dorm-room business into Dell Technologies and helped make Austin a major computing center. Explore his Texas legacy.",
  "mike-judge": "Mike Judge’s Dallas-area engineering experience and Austin creative base shaped King of the Hill and Office Space. Explore his Texas media career.",
  "molly-goodnight": "Molly Goodnight supported the JA Ranch community and urged the rescue of orphaned bison calves. Explore her role in the Texas State Bison Herd’s history.",
  "myles-garrett": "Arlington native Myles Garrett starred at Texas A&M, became the NFL’s No. 1 draft pick and set a 23-sack season record in 2025. Explore his Texas roots.",
  "nolan-ryan": "Nolan Ryan grew up in Alvin and played 27 major-league seasons, including landmark Astros and Rangers years. Explore his record seven no-hitters.",
  "norris-wright-cuney": "Norris Wright Cuney organized Galveston waterfront labor and became a leading Black Republican in late-19th-century Texas. Explore his political legacy.",
  "owen-wilson": "Dallas-born Owen Wilson met Wes Anderson at UT Austin and turned a student-film collaboration into Bottle Rocket. Explore his acting and writing career.",
  "pantera": "Pantera formed in Arlington in the early 1980s and evolved from glam-influenced metal into a defining 1990s heavy-metal band. Explore its Texas roots.",
  "patrick-mahomes": "Tyler-born Patrick Mahomes starred at Texas Tech before winning championships with Kansas City. Explore his East Texas upbringing and Lubbock career.",
  "patrick-swayze": "Houston-born Patrick Swayze trained in his mother’s dance studio before becoming a dancer and film star. Explore his Texas performance roots.",
  "peggy-whitson": "Iowa-born biochemist Peggy Whitson built a Houston spaceflight career through Rice, NASA and Axiom Space. Explore her long-duration missions.",
  "phil-gramm": "Phil Gramm moved from a Texas A&M economics professorship to the U.S. House and Senate. Explore his party change and economic policy career.",
  "pimp-c": "Port Arthur’s Pimp C brought church, soul and blues into UGK’s production, helping define a Gulf Coast Southern rap sound. Explore his Texas legacy.",
  "prada-marfa": "Prada Marfa is a 2005 Elmgreen & Dragset land-art installation near Valentine, Texas, featuring a sealed faux boutique in the West Texas landscape.",
  "quanah-parker": "Quanah Parker moved from Quahada Comanche resistance to reservation-era diplomacy, defending Comanche interests and cultural traditions.",
  "ray-price": "Ray Price moved from East Texas and Dallas radio to the Grand Ole Opry, pioneering a driving country shuffle and later orchestral country-pop.",
  "rex-tillerson": "Wichita Falls-born Rex Tillerson rose from a Texas Exxon engineering assignment to CEO of ExxonMobil and U.S. secretary of state.",
  "richard-king": "Richard King built the South Texas cattle enterprise that became King Ranch. Explore his ranching innovations, land expansion and labor system.",
  "robert-dennard": "Terrell-born Robert Dennard studied engineering at SMU and developed the one-transistor DRAM cell at IBM. Explore his Texas roots and memory legacy.",
  "robert-earl-keen": "Robert Earl Keen carried Houston storytelling and Texas A&M songwriting into an Americana career known for humor, regional detail and road-tested songs.",
  "robert-rodriguez": "Robert Rodriguez drew on San Antonio and UT Austin filmmaking to build an independent studio system and help shape Austin genre cinema.",
  "roger-staubach": "Roger Staubach joined Dallas after Navy service, won two Super Bowls and later built a Dallas real-estate business. Explore his Cowboys legacy.",
  "ross-perot": "Texarkana-born Ross Perot built Dallas technology companies, backed Texas education reform and ran for president. Explore his business and civic career.",
  "roy-bedichek": "Roy Bedichek shaped the University Interscholastic League and wrote about Texas nature, linking public education with close environmental observation.",
  "sallie-reynolds-matthews": "Albany-area ranch woman Sallie Reynolds Matthews preserved West Texas frontier memories in her 1936 memoir Interwoven and inspired the Fandangle.",
  "scott-joplin": "Scott Joplin grew up in the Texarkana borderlands and became a defining composer of classic ragtime. Explore his Northeast Texas musical roots.",
  "selena-gomez": "Grand Prairie-born Selena Gomez moved from North Texas child acting into music, film, television, producing and beauty entrepreneurship.",
  "selena-quintanilla": "Selena rose from a Texas family band to become a defining voice of modern Tejano, connecting Corpus Christi, Houston and bilingual pop culture.",
  "shaquille-oneal": "Shaquille O’Neal won a 1989 state title at San Antonio’s Robert G. Cole High School before his four-time NBA championship career. Explore his Texas roots.",
  "sheryl-swoopes": "Brownfield native Sheryl Swoopes led Texas Tech to the 1993 title and won three WNBA MVP awards and four championships with the Houston Comets.",
  "shiner-bock": "Shiner Bock was first brewed in 1913 at Spoetzl Brewery in Shiner. Explore its Czech- and German-Texan brewing roots and Lavaca County legacy.",
  "simone-biles": "Simone Biles built a historic gymnastics career from her Spring-area training base, combining difficult routines with success across Olympic cycles.",
  "spoon": "Spoon grew from Austin’s 1990s indie-rock circuit into a long-running rock band known for stripped arrangements, rhythmic precision and reinvention.",
  "spud-webb": "Dallas-born Spud Webb built a 12-season NBA career from Wilmer-Hutchins and Midland College roots and won the 1986 Slam Dunk Contest in his hometown.",
  "steve-martin": "Waco-born Steve Martin built a career spanning stand-up, film, fiction, theater and bluegrass. Explore his Texas beginnings and creative reinvention.",
  "t-boone-pickens": "T. Boone Pickens built Mesa Petroleum through Amarillo and Dallas, reshaped corporate takeover tactics and supported Texas medical institutions.",
  "taylor-sheridan": "Taylor Sheridan grew up in Fort Worth and learned ranch life near Cranfills Gap before building a television and screenwriting career about the West.",
  "tex-avery": "Taylor-born and Dallas-raised Tex Avery reshaped American animation through elastic timing, self-aware gags and characters including Daffy Duck and Droopy.",
  "texas-longhorn": "The Texas Longhorn links cattle drives, breed preservation and state symbolism. Texas designated it the official large state mammal in 1995.",
  "texas-sheet-cake": "Texas Sheet Cake is a thin chocolate cake for a crowd, topped with warm cooked chocolate icing, often with pecans. Its exact origins remain uncertain.",
  "texas-smoked-brisket": "Smoked beef brisket became a Texas barbecue signature through cattle culture, Central Texas meat-market smoking and pit-barbecue traditions.",
  "the-bluebonnet": "Texas designated the bluebonnet its state flower in 1901 and broadened the designation in 1971. Explore its history and highway wildflower traditions.",
  "the-chicks": "The Chicks grew from a Dallas bluegrass group into a major country music act. Explore their Texas roots and the history of music and political speech.",
  "the-cowboy-boot": "Cowboy boots evolved from practical riding footwear into a Texas symbol. Texas named them official State Footwear in 2007 and El Paso Boot Capital in 2025.",
  "the-texas-mockingbird": "The Northern Mockingbird became the Texas state bird in 1927. Explore the familiar resident’s mimicry, territorial behavior and symbolic history.",
  "tilman-fertitta": "Galveston-born Tilman Fertitta built a Houston hospitality and entertainment empire and bought the Rockets in 2017. Explore his Texas business roots.",
  "tim-duncan": "Tim Duncan came from St. Croix and Wake Forest to play his entire NBA career in San Antonio, becoming the centerpiece of five Spurs championships.",
  "tom-connally": "Tom Connally served Texas in Congress for 36 years and helped build support for the United Nations while defending southern segregationist politics.",
  "travis-scott": "Travis Scott built a global rap brand from Houston and Astroworld memories. Explore his music and the civic impact of the fatal 2021 festival disaster.",
  "troy-aikman": "Oklahoma-raised Troy Aikman joined Dallas as the first 1989 draft pick and helped lead three Super Bowl championships. Explore his Cowboys legacy.",
  "vince-young": "Houston’s Vince Young led the 2005 Texas Longhorns to a 13–0 season and a 41–38 Rose Bowl victory over USC. Explore his championship career.",
  "von-miller": "DeSoto product Von Miller became a Super Bowl MVP and leading NFL pass rusher. Explore his Texas football roots and professional career.",
  "walter-cronkite": "Walter Cronkite’s Houston journalism and UT Austin years preceded a national CBS career as a defining 20th-century television news anchor.",
  "walter-prescott-webb": "Walter Prescott Webb shaped the Handbook of Texas and study of the Great Plains and frontier. Explore his scholarship and its contested perspectives.",
  "walter-splawn": "Arlington-born economist Walter Splawn led UT, served on the Railroad Commission and shaped federal railroad and communications regulation.",
  "whataburger": "Whataburger began in Corpus Christi in 1950 and grew into a multistate chain with distinctive orange-and-white architecture. Explore its Texas roots.",
  "william-bill-clements": "Bill Clements built an offshore-drilling business and became Texas’s first Republican governor since Reconstruction. Explore his political legacy.",
  "william-marsh-rice": "William Marsh Rice built a Houston fortune that founded Rice University. Explore his legacy alongside slavery and the antebellum cotton economy.",
  "willie-nelson": "Willie Nelson’s Texas story spans Abbott church music, Central Texas dance halls and Austin outlaw country. Explore his musical identity and legacy.",
  "woody-harrelson": "Midland-born Woody Harrelson moved from Cheers to distinctive dramatic and comic roles in film and television. Explore his Texas beginnings.",
  "zz-top": "ZZ Top turned Houston blues and boogie into a durable rock identity, from Tres Hombres to the MTV era and the Rock & Roll Hall of Fame.",
};

const cassMusicSeoTitles: Readonly<Record<string, string>> = {
  "don-henley": "Don Henley: Linden, Early Texas Bands & the Eagles",
  "t-bone-walker": "T-Bone Walker: Linden Birthplace & Electric Blues Pioneer",
  "scott-joplin": "Scott Joplin: Ragtime & Northeast Texas Beginnings",
};

// Named historical links instead of auto-generated county backlinks. Scott
// Joplin's possible Cass County birth area is disputed, not a confirmed origin.
const cassMusicHistoryLinks: Readonly<Record<string, readonly { href: string; label: string; description: string }[]>> = {
  "don-henley": [
    { href: "/county/cass", label: "Linden and Cass County music history", description: "Follow Henley's East Texas school bands, his early work with Richard Bowden and Linden's later community theater." },
    { href: "/texas-music-venues", label: "Music City Texas Theater and other Texas stages", description: "See how a reused Linden auditorium brought touring music back to a small East Texas town." },
  ],
  "t-bone-walker": [
    { href: "/county/cass", label: "Cass County: T-Bone Walker's Linden birthplace", description: "Follow the local history of the blues guitarist's birthplace and the later T-Bone Walker festival." },
    { href: "/texas-music-venues", label: "Linden's surviving and historic music venues", description: "Compare the town's later concert rooms with the older blues legacy they help commemorate." },
  ],
  "scott-joplin": [
    { href: "/county/cass", label: "Cass County and the disputed Caves Spring connection", description: "See why Joplin is associated with northeast Texas without treating a specific Linden-area birthplace as certain." },
  ],
};

export const Route = createFileRoute("/texas-icons/$slug")({
  loader: async ({ params }) => {
    const result = await getTexasIconProfile({ data: { slug: params.slug } });
    if (!result) throw notFound();

    const ownPath = `/texas-icons/${params.slug}`;
    if (result.icon.href !== ownPath) {
      throw redirect({ href: result.icon.href, statusCode: 301 });
    }

    // Pure roster/fact data can power lists and editorial systems, but it is not
    // a standalone article. Only a real narrative profile gets a public route.
    if (!result.talentProfile && !result.researchProfile) throw notFound();

    return result;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const canonicalPath = `/texas-icons/${loaderData.icon.slug}`;
    const narrativeProfile = (loaderData.talentProfile ?? loaderData.researchProfile) as TexasIconNarrativeProfile | null;
    const portrait = authorityPortraits[loaderData.icon.slug] ?? cassMusicPortraits[loaderData.icon.slug];
    return {
      meta: buildMeta(texasDefinedBrand, {
        canonicalPath,
        title: narrativeProfile?.authorityContext?.seoTitle ?? narrativeProfile?.seoTitle ?? cassMusicSeoTitles[loaderData.icon.slug] ?? `${loaderData.icon.name}: Texas Icon`,
        description: narrativeProfile?.authorityContext?.description ?? iconSearchDescriptions[loaderData.icon.slug] ?? (cassMusicSeoTitles[loaderData.icon.slug]
          ? (narrativeProfile?.dek ?? loaderData.icon.summary)
          : loaderData.icon.summary),
        image: portrait?.src,
        imageAlt: portrait?.alt,
        imageWidth: portrait?.width,
        imageHeight: portrait?.height,
        // The local heritage links and licensed photo publication materially
        // changed these three profiles on Nov 24. This is not a blanket
        // rewrite of older biography source-review dates.
        modifiedTime: narrativeProfile?.authorityContext?.reviewedAt ?? (cassMusicPortraits[loaderData.icon.slug] ? "2026-11-24" : undefined),
        type: "article",
      }),
      links: [canonicalLink(texasDefinedBrand, canonicalPath)],
    };
  },
  component: TexasIconProfilePage,
});

function TexasIconProfilePage() {
  const { icon, related, talentProfile, researchProfile } = Route.useLoaderData();
  const category = TEXAS_ICON_CATEGORIES.find((candidate) => candidate.id === icon.category);
  const authorityHub = TEXAS_ICON_CATEGORY_AUTHORITY_HUBS[icon.category];
  const canonicalPath = `/texas-icons/${icon.slug}`;
  const canonicalUrl = `https://texasdefined.com${canonicalPath}`;
  const narrativeProfile: TexasIconNarrativeProfile = talentProfile ?? researchProfile!;
  const portrait = authorityPortraits[icon.slug] ?? cassMusicPortraits[icon.slug];
  const schema = {
    "@context": "https://schema.org",
    "@type": schemaType(icon.subjectType),
    name: icon.name,
    description: narrativeProfile.dek,
    url: canonicalUrl,
    ...(portrait ? {
      image: {
        "@type": "ImageObject",
        contentUrl: portrait.src,
        license: portrait.licenseUrl,
        creditText: portrait.credit,
        acquireLicensePage: portrait.sourcePage,
      },
    } : {}),
    isPartOf: {
      "@type": "CollectionPage",
      name: "250 Texas Icons",
      url: "https://texasdefined.com/texas-icons",
    },
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Texas Defined", item: "https://texasdefined.com/" },
      { "@type": "ListItem", position: 2, name: "Texas Icons", item: "https://texasdefined.com/texas-icons" },
      { "@type": "ListItem", position: 3, name: icon.name, item: canonicalUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Container className="pb-16 pt-12 sm:pb-24 sm:pt-16">
        <article className="mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="border-b border-border pb-4 text-xs uppercase tracking-[0.14em] text-muted-foreground">
            <a href="/" className="hover:text-foreground">Front page</a>
            <span aria-hidden="true" className="mx-2">/</span>
            <a href="/texas-icons" className="hover:text-foreground">Texas Icons</a>
            <span aria-hidden="true" className="mx-2">/</span>
            <span aria-current="page" className="text-foreground">{icon.name}</span>
          </nav>

          <header className="grid gap-8 border-b border-border py-10 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-end">
            <div>
              <p className="eyebrow text-primary">{category?.label ?? "Texas Icon"}</p>
              <h1 className="mt-3 max-w-4xl font-display text-5xl leading-[0.98] sm:text-7xl">{icon.name}</h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground">{icon.summary}</p>
            </div>
            <dl className="border-y border-border py-4 text-sm lg:border-y-0 lg:border-l lg:py-0 lg:pl-6">
              <Fact label="Roster rank" value={`#${icon.rank}`} />
              <Fact label="Category" value={category?.label} />
              <Fact label="Subject type" value={title(icon.subjectType)} />
              <Fact
                label="Profile source"
                value={
                  icon.reuseKind === "texas-talent-ready"
                    ? "Texas Talent canonical profile"
                    : icon.reuseKind === "texas-talent-staged"
                      ? "Published from Texas Talent research"
                      : "Published Texas Icons profile"
                }
              />
            </dl>
          </header>

          {portrait ? (
            <figure className="grid gap-3 border-b border-border py-9">
              <img
                src={portrait.src}
                alt={portrait.alt}
                width={portrait.width}
                height={portrait.height}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-auto w-full max-w-md"
              />
              <figcaption className="max-w-3xl text-sm leading-6 text-muted-foreground">
                {portrait.caption} Photo:{" "}
                <a href={portrait.sourcePage} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">
                  {portrait.credit}
                </a>
                {" · "}
                <a href={portrait.licenseUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                  {portrait.license}
                </a>
                {" · Wikimedia Commons · Shown without editing"}
              </figcaption>
            </figure>
          ) : null}
          <NarrativeProfile profile={narrativeProfile} subjectType={icon.subjectType} slug={icon.slug} />
          {icon.slug === "sam-rayburn" ? <SamRayburnContext surface="profile" /> : null}

          <section className="py-12">
            <div className="flex items-end justify-between gap-6 border-b border-border pb-4">
              <div>
                <p className="eyebrow text-primary">Cross-linked profiles</p>
                <h2 className="mt-2 font-display text-4xl">More {category?.label ?? "Texas icons"}</h2>
              </div>
              <div className="flex flex-col items-end gap-2 text-sm font-semibold text-primary">
                {authorityHub ? <a href={authorityHub.href}>{authorityHub.label} →</a> : null}
                <a href={`/texas-icons#${icon.category}`}>See the category →</a>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4">
              {related.map((candidate, index) => (
                <RelatedIcon key={candidate.slug} candidate={candidate} index={index} />
              ))}
            </div>
          </section>
        </article>
      </Container>
    </>
  );
}

function RelatedIcon({ candidate, index }: { candidate: { slug: string; name: string; rank: number; href: string; indexableAtOwnRoute: boolean; reuseKind: string }; index: number }) {
  const className = `group border-b border-border py-6 sm:px-5 ${index % 4 !== 0 ? "lg:border-l" : ""}`;
  const ownRoute = candidate.href === `/texas-icons/${candidate.slug}`;
  const hasPublicDestination = !ownRoute || candidate.indexableAtOwnRoute;
  const content = (
    <>
      <span className="text-xs font-semibold tabular-nums text-muted-foreground">#{candidate.rank}</span>
      <strong className={`mt-2 block font-display text-2xl leading-tight ${hasPublicDestination ? "group-hover:text-primary" : ""}`}>
        {candidate.name}
      </strong>
      <small className="mt-3 block text-sm leading-6 text-muted-foreground">
        {hasPublicDestination
          ? candidate.href.startsWith("/texas-icons/") ? "Open profile →" : "Open canonical guide →"
          : "Data-only roster record"}
      </small>
    </>
  );
  return hasPublicDestination
    ? <a href={candidate.href} className={className}>{content}</a>
    : <div className={className}>{content}</div>;
}

function NarrativeProfile({
  profile,
  subjectType,
  slug,
}: {
  profile: TexasIconNarrativeProfile;
  subjectType: string;
  slug: string;
}) {
  const storyHeading = subjectType === "person" ? "Life and career" : "Story and significance";
  const relatedReading = [...(profile.authorityContext?.relatedLinks ?? []), ...(profile.relatedLinks ?? []), ...(cassMusicHistoryLinks[slug] ?? [])]
    .filter((link, index, all) => all.findIndex((other) => other.href === link.href) === index);
  return (
    <>
      <section className="grid gap-6 border-b border-border py-10 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Texas story</p>
          <h2 className="mt-2 font-display text-3xl">{storyHeading}</h2>
        </div>
        <div className="max-w-3xl space-y-5 text-base leading-8">
          {profile.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>

      {profile.authorityContext ? (
        <section className="grid gap-6 border-b border-border py-10 lg:grid-cols-[14rem_1fr]">
          <h2 className="font-display text-3xl">{profile.authorityContext.heading}</h2>
          <div className="max-w-3xl space-y-5 text-base leading-8">
            {profile.authorityContext.notes.map((note) => (
              <p key={note.source.url}>
                {note.body}{" "}
                <a href={note.source.url} rel="noreferrer" target="_blank" className="font-semibold text-primary underline underline-offset-4">
                  {note.source.label} ↗
                </a>
              </p>
            ))}
            <div className="border-t border-border pt-5">
              <h3 className="font-display text-2xl">{profile.authorityContext.question.question}</h3>
              <p className="mt-2">{profile.authorityContext.question.answer}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Sources: {profile.authorityContext.notes
                  .filter((note) => profile.authorityContext?.question.sources.includes(note.source.url))
                  .map((note, index) => (
                    <span key={note.source.url}>
                      {index ? " · " : ""}
                      <a href={note.source.url} rel="noreferrer" target="_blank" className="text-primary underline underline-offset-4">{note.source.label}</a>
                    </span>
                  ))}
              </p>
            </div>
            <p className="text-sm text-muted-foreground">This section reviewed <time dateTime={profile.authorityContext.reviewedAt}>{profile.authorityContext.reviewedAt}</time>.</p>
          </div>
        </section>
      ) : null}

      <section className="grid gap-6 border-b border-border py-10 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Defining work</p>
          <h2 className="mt-2 font-display text-3xl">What to know</h2>
        </div>
        <ul className="grid gap-px bg-border sm:grid-cols-2">
          {profile.definingWorks.map((work) => (
            <li key={work} className="bg-background p-4 font-semibold">{work}</li>
          ))}
        </ul>
      </section>

      <section className="grid gap-6 border-b border-border py-10 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Timeline</p>
          <h2 className="mt-2 font-display text-3xl">Key milestones</h2>
        </div>
        <ol>
          {profile.timeline.map((item) => (
            <li key={`${item.year}-${item.event}`} className="grid gap-2 border-t border-border py-4 sm:grid-cols-[7rem_1fr]">
              <strong>{item.year}</strong>
              <span className="text-muted-foreground">{item.event}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-6 border-b border-border py-10 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Texas connections</p>
          <h2 className="mt-2 font-display text-3xl">Places in the story</h2>
        </div>
        <div className="grid gap-px bg-border sm:grid-cols-2">
          {profile.texasPlaces.map((place) => (
            <div key={`${place.name}-${place.context}`} className="bg-background p-5">
              {place.href ? (
                <a href={place.href} className="font-display text-2xl hover:text-primary">{place.name}</a>
              ) : (
                <h3 className="font-display text-2xl">{place.name}</h3>
              )}
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{place.context}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 border-b border-border py-10 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Legacy</p>
          <h2 className="mt-2 font-display text-3xl">Why the story lasts</h2>
        </div>
        <div className="max-w-3xl space-y-5 text-base leading-8">
          {profile.legacy.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>

      {relatedReading.length ? (
        <section className="grid gap-6 border-b border-border py-10 lg:grid-cols-[14rem_1fr]">
          <div>
            <p className="eyebrow text-primary">Related reading</p>
            <h2 className="mt-2 font-display text-3xl">Continue the story</h2>
          </div>
          <div className="grid gap-px bg-border sm:grid-cols-2">
            {relatedReading.map((link) => (
              <a key={link.href} href={link.href} className="bg-background p-5 hover:bg-muted/40">
                <strong className="font-display text-2xl">{link.label}</strong>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{link.description}</p>
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <section className="grid gap-6 border-b border-border py-10 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Sources</p>
          <h2 className="mt-2 font-display text-3xl">Research trail</h2>
        </div>
        <div>
          <ul className="space-y-3">
            {profile.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer" className="font-semibold underline decoration-primary/50 underline-offset-4 hover:text-primary">
                  {source.label} ↗
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs uppercase tracking-[0.12em] text-muted-foreground">
            Last reviewed {profile.lastReviewedAt}
          </p>
        </div>
      </section>
    </>
  );
}

function Fact({ label, value }: { label: string; value?: string }) {
  return value ? (
    <div className="border-b border-border py-3 last:border-b-0 lg:first:pt-0 lg:last:pb-0">
      <dt className="text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-medium">{value}</dd>
    </div>
  ) : null;
}

function schemaType(subjectType: string) {
  if (subjectType === "person") return "Person";
  if (subjectType === "group") return "Organization";
  if (subjectType === "brand") return "Organization";
  if (subjectType === "place") return "Place";
  return "Thing";
}

function title(value: string) {
  return value.replaceAll("-", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}
