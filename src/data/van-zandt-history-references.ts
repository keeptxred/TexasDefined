/**
 * Sources placed beside the relevant historical sections on the county page.
 * These provide traceable background for the subject of each section; they are
 * not blanket certification of every editorial interpretation in the prose.
 */
const county = { label: 'Handbook of Texas — Van Zandt County', url: 'https://www.tshaonline.org/handbook/entries/van-zandt-county' };
const towns = { label: 'Van Zandt County Historical Commission — towns', url: 'https://vanzandtcountyhistoricalcommission.wordpress.com/towns-of-van-zandt-county/' };
const wills = { label: 'Handbook of Texas — Wills Point', url: 'https://www.tshaonline.org/handbook/entries/wills-point-tx' };
const courthouse = { label: 'Texas Historical Commission — 1937 courthouse', url: 'https://atlas.thc.texas.gov/Details/4302000092' };
const salt = { label: 'Grand Saline Salt Palace Museum — salt history', url: 'https://grandsalinesaltpalace.com/about' };
const market = { label: 'Canton First Monday — history and visitor information', url: 'https://www.firstmondaycanton.com/about' };
const tawakoni = { label: 'Texas Parks & Wildlife — Lake Tawakoni State Park', url: 'https://tpwd.texas.gov/state-parks/lake-tawakoni' };
const purtis = { label: 'Texas Parks & Wildlife — Purtis Creek State Park', url: 'https://tpwd.texas.gov/state-parks/purtis-creek' };

export const VAN_ZANDT_HISTORY_REFERENCES: Record<string, ReadonlyArray<{ label: string; url: string }>> = {
  'A county carved from Henderson County': [county, towns],
  'Canton grew around county government': [county, courthouse],
  'The Wills Point War was really a fight over transportation': [county, wills],
  "Wills Point became the county's railroad gateway": [wills, towns],
  'Salt made Grand Saline different from every other county town': [county, salt],
  'Grand Saline became Texas salt country': [salt, county],
  'Farming shaped most of the county': [county],
  'Reconstruction changed labor and politics': [county],
  'Van: the 1929 oil discovery and 1930 railroad spur': [county, {label: 'Handbook of Texas — Van Field', url: 'https://www.tshaonline.org/handbook/entries/van-field'}, {label: 'City of Van — railway marker', url: 'https://www.vantx.gov/m/newsflash/home/detail/88'}, {label: 'Texas Historical Commission — railroad spur marker research', url: 'https://www.thc.texas.gov/sites/default/files/2024-01/THC_Quarterly_HPD_Jan2024.pdf#page=41'}, {label: 'American Oil & Gas Historical Society', url: 'https://aoghs.org/texas-petroleum-museums/'}],
  'First Monday Trade Days gave Canton a second identity': [market],
  'First Monday also shows how rural traditions adapt': [market],
  "Lake Tawakoni changed the county's northwest corner": [tawakoni, county],
  'Purtis Creek adds a quieter outdoor landscape': [purtis],
  'The county sits on a major east-west corridor': [county, {label: 'U.S. Census Bureau — 2025 county population', url: 'https://www.census.gov/quickfacts/fact/table/vanzandtcountytexas/PST045225'}],
  'Canton, Wills Point, Grand Saline and Van tell four different stories': [county, wills, salt, {label: 'Handbook of Texas — Van', url: 'https://www.tshaonline.org/handbook/entries/van-tx'}],
  'How to explore Van Zandt County': [market, tawakoni, purtis],
  'A half-day eastern county heritage trip': [{label: 'City museum visitor information', url: 'https://www.vantx.gov/2314/Van-Area-Oil-and-Historical-Museum'}, {label: 'City parks', url: 'https://vantexas.org/2169/Parks-Recreation'}, {label: 'City parks FAQ: swimming restriction and seasonal access', url: 'https://vantexas.org/m/faq?cat=67'}, {label: 'Canton first-time market planning', url: 'https://www.firstmondaycanton.com/post/a-first-timer-s-guide-to-the-world-s-largest-flea-market'}],
  'What to check before an outdoor or courthouse trip': [{label: 'County outdoor-burning order, December 30, 2026', url: 'https://www.vanzandtcounty.org/upload/page/2685/2026/Dec%202026%20Burn%20Ban.pdf'}, {label: 'County courthouse restoration town hall, December 29, 2026', url: 'https://www.vanzandtcounty.org/upload/page/2685/2026/Townhall%2012292026%20PPT%20color%204.pdf'}],
  'What defines Van Zandt County': [county, courthouse, salt],
};
