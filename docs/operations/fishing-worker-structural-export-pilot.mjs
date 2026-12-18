// Structural serialization POC, anchored to 3f62afc2; not the React finder or a deployment entrypoint.
const root='/fishing/species', apex='https://texasdefined.com';
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(href,label)=>'<a href="'+escape(href)+'">'+escape(label)+'</a>';
export function renderFishingSnapshot({inventory,profiles}) {
 const bySlug=new Map(inventory.map(x=>[x.slug,x.title]));
 if(inventory.length!==28||bySlug.size!==28||[...bySlug].some(([s,t])=>!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)||!t)) throw Error('Incomplete canonical inventory');
 const href=s=>root+'/'+s;
 const list=slugs=>'<ul>'+slugs.map(s=>'<li>'+link(href(s),bySlug.get(s))+'</li>').join('')+'</ul>';
 const document=(path,label,body)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(label)+'</title><link rel="canonical" href="'+apex+path+'"></head><body><a href="#main">Skip to content</a><main id="main"><h1>'+escape(label)+'</h1>'+body+'</main></body></html>';
 const rendered=new Map([[root,document(root,'Texas freshwater fish species','<nav aria-label="Species guides">'+list([...bySlug.keys()])+'</nav>')]]);
 for(const [s,p] of Object.entries(profiles)){
   if(!bySlug.has(s)||!p.guidance||!p.citation?.url?.startsWith('https://tpwd.texas.gov/')) throw Error('Missing source or fish identity');
   rendered.set(href(s),document(href(s),p.title,'<p>'+escape(p.guidance)+'</p><p>'+link(p.citation.url,p.citation.label)+'</p><nav aria-label="Related guides">'+link(root,'Browse Texas fish species')+list(p.related.filter(x=>bySlug.has(x)))+'</nav>'));
 }
 return rendered;
}
const source={
  "inventory": [
    {
      "slug": "largemouth-bass",
      "title": "Largemouth Bass in Texas: Lakes, Tackle & Identification"
    },
    {
      "slug": "smallmouth-bass",
      "title": "Smallmouth Bass in Texas: Rocky Water & Identification"
    },
    {
      "slug": "guadalupe-bass",
      "title": "Guadalupe Bass: Texas State Fish & Hill Country Fishing"
    },
    {
      "slug": "spotted-bass",
      "title": "Spotted Bass in Texas: Identification & Fishing Habitat"
    },
    {
      "slug": "crappie",
      "title": "Texas Crappie Fishing: Black vs. White Crappie"
    },
    {
      "slug": "black-crappie",
      "title": "Black Crappie in Texas: Identification & Brush Fishing"
    },
    {
      "slug": "white-crappie",
      "title": "White Crappie in Texas: Identification & Fishing Depth"
    },
    {
      "slug": "catfish",
      "title": "Texas Catfish Fishing: Blue, Channel & Flathead"
    },
    {
      "slug": "blue-catfish",
      "title": "Blue Catfish in Texas: River Channels & Fishing Tactics"
    },
    {
      "slug": "channel-catfish",
      "title": "Channel Catfish in Texas: Bank Fishing & Identification"
    },
    {
      "slug": "flathead-catfish",
      "title": "Flathead Catfish in Texas: Cover, Bait & Identification"
    },
    {
      "slug": "white-bass",
      "title": "White Bass in Texas: Spring Runs & Identification"
    },
    {
      "slug": "striped-bass",
      "title": "Striped Bass in Texas: Open-Water Fishing & Identification"
    },
    {
      "slug": "hybrid-striped-bass",
      "title": "Hybrid Striped Bass in Texas: Wipers & Identification"
    },
    {
      "slug": "alligator-gar",
      "title": "Alligator Gar in Texas: Identification & Responsible Fishing"
    },
    {
      "slug": "freshwater-drum",
      "title": "Freshwater Drum in Texas: Identification & Documented Waters"
    },
    {
      "slug": "sunfish",
      "title": "Texas Sunfish Guide: Bluegill, Redear & Other Species"
    },
    {
      "slug": "bluegill",
      "title": "Bluegill in Texas: Identification & Light-Tackle Fishing"
    },
    {
      "slug": "rainbow-trout",
      "title": "Rainbow Trout in Texas: Winter Stocking & Fishing"
    },
    {
      "slug": "bowfin",
      "title": "Bowfin in Texas: Identification & East Texas Backwaters"
    },
    {
      "slug": "common-carp",
      "title": "Common Carp in Texas: Identification & Bank Fishing"
    },
    {
      "slug": "spotted-gar",
      "title": "Spotted Gar in Texas: Identification & Backwater Fishing"
    },
    {
      "slug": "redear-sunfish",
      "title": "Redear Sunfish in Texas: Shellcracker Identification"
    },
    {
      "slug": "green-sunfish",
      "title": "Green Sunfish in Texas: Identification & Small-Water Fishing"
    },
    {
      "slug": "warmouth",
      "title": "Warmouth in Texas: Identification & Shallow Cover"
    },
    {
      "slug": "longear-sunfish",
      "title": "Longear Sunfish in Texas: Creek Fish Identification"
    },
    {
      "slug": "redbreast-sunfish",
      "title": "Redbreast Sunfish in Texas: Stream & Lake Fishing"
    },
    {
      "slug": "rio-grande-cichlid",
      "title": "Rio Grande Cichlid in Texas: Native Range & Identification"
    }
  ],
  "profiles": {
    "bluegill": {
      "title": "Bluegill in Texas: Identification & Light-Tackle Fishing",
      "description": "Identify bluegill by mouth and gill flap and fish small presentations near shallow cover.",
      "guidance": "TPWD’s Alan Henry 2018–2021 fisheries survey identifies bluegill among the reservoir’s principal forage fish. This is biological survey evidence, not a current catch forecast or a recommendation to travel there specifically for bluegill. Compare bluegill with redear by the mouth, ear flap and body shape. Start with a small bait suspended under a float near cover; if fish follow without taking, reduce the presentation or change depth. A general sunfish listing does not establish a specific bluegill fishery.",
      "source": "alabama",
      "related": [
        "redear-sunfish",
        "green-sunfish",
        "longear-sunfish",
        "sunfish"
      ],
      "lakes": [
        "alan-henry-reservoir"
      ],
      "citation": {
        "url": "https://tpwd.texas.gov/publications/pwdpubs/lake_survey/pwd_rp_t3200_1233/",
        "label": "Alan Henry fisheries survey",
        "witness": "Alabama Bass"
      }
    },
    "redear-sunfish": {
      "title": "Redear Sunfish in Texas: Shellcracker Identification",
      "description": "Identify redear sunfish by its gill flap and find documented Texas light-tackle opportunities.",
      "guidance": "Lady Bird Lake is a documented redear opportunity in TPWD's paddling guide. Because redear feed near the bottom, try a small natural bait close to substrate and vary depth rather than assuming it will respond to a shallow bluegill pattern. Use the red or orange edge of the ear flap with mouth and body shape to separate it from other sunfish.",
      "source": "ladybird",
      "related": [
        "bluegill",
        "longear-sunfish",
        "redbreast-sunfish",
        "sunfish"
      ],
      "lakes": [],
      "citation": {
        "url": "https://tpwd.texas.gov/boating/paddling-trails/hill-country/lady-bird-lake/",
        "label": "Lady Bird Lake paddling and angling guide",
        "witness": "redbreast"
      }
    }
  }
};
const pages=renderFishingSnapshot(source), dir=pages.get(root), require=(x,n)=>{if(!x)throw Error(n);};
const destinations=[...dir.matchAll(/href="([^"]+)"/g)].map(x=>x[1]).filter(x=>x.startsWith(root+'/'));
require(destinations.length===28&&new Set(destinations).size===28,'28 canonical navigation entries');
for(const {slug} of source.inventory)require(destinations.includes(root+'/'+slug),'missing inventory link');
for(const [path,html] of pages){
 require(html.includes('rel="canonical" href="'+apex+path+'"'),'self canonical');
 require(html.includes('href="#main"')&&html.includes('<main id="main">'),'landmarks');
 require(!/<meta[^>]+name="robots"|rel="stylesheet"|\bsrc=/i.test(html),'no robots injection or absent CSS/JS/image/dataset dependencies');
 if(path!==root) require(html.includes('https://tpwd.texas.gov/')&&html.includes('href="'+root+'"'),'visible source and directory backlink');
}
require(pages.size===3&&pages.has(root+'/bluegill')&&pages.has(root+'/redear-sunfish'),'two source-backed fixture profiles');
for(const p of [root+'/warmouth',root+'/unknown',root+'/',root+'-old','/property-tax/collin','/sitemap.xml','/robots.txt','/assets/main.js']) require(!pages.has(p),'legacy fallback '+p);

console.log('PASS: 28 canonical links, two sourced profiles, and fallback controls');
