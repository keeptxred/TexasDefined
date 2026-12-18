// Offline fixture. No network, bindings, config or deploy entrypoint.
const data={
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
    ]
  };
const host='texasdefined.com', index='/fishing/species', fish=index+'/bluegill', css='/_td-fishing-assets/pilot-v1/species.css';
const esc=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function run(target, {authority=host,method='GET',enabled=true}={}) {
 const p=target.split('?')[0], family=[index,fish];
 if (!enabled || authority!==host || !([...family,...family.map(x=>x+'/')].includes(p) || p.startsWith('/_td-fishing-assets/'))) return {owner:'main'};
 const ret=(status, headers={}, body='')=>({owner:'pilot',status,headers,body:method==='HEAD'?'':body});
 if (!['GET','HEAD'].includes(method)) return ret(405,{allow:'GET, HEAD'});
 if (p.endsWith('/')) return ret(308,{location:p.slice(0,-1)+target.slice(p.length)});
 if (p===css) return ret(200,{'content-type':'text/css','cache-control':'public, max-age=31536000, immutable'},'body{font:1rem system-ui}a:focus-visible{outline:3px solid currentColor}');
 if (!family.includes(p)) return ret(404,{'cache-control':'no-store'});
 const title=p===index?'Texas freshwater fish species':data.title;
 const body=p===index?'<p>Offline sample, not the full finder.</p><ul><li><a href="'+fish+'">Bluegill</a></li></ul>':'<p>'+esc(data.guidance)+'</p><a href="https://tpwd.texas.gov/publications/pwdpubs/lake_survey/pwd_rp_t3200_1233/">TPWD Alan Henry fisheries survey</a><p><a href="'+index+'">Browse Texas fish species</a></p>';
 return ret(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'},'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><link rel="canonical" href="https://'+host+p+'"><link rel="stylesheet" href="'+css+'"></head><body><a href="#main">Skip to content</a><main id="main"><h1>'+esc(title)+'</h1>'+body+'</main></body></html>');
}
let checks=0;const ok=(x,m)=>{if(!x)throw Error(m);checks++;};
for (const p of [index,fish]) {
 const res=run(p+'?utm_source=fixture');
 ok(res.status===200,'200'); ok(res.body.includes('href="https://'+host+p+'"'),'self-canonical');
 ok(res.body.includes('href="'+(p===index?fish:index)+'"'),'reciprocal href');
 ok(res.body.includes('href="'+css+'"'),'local asset');ok(res.body.includes('href="#main"')&&res.body.includes('<main id="main">'),'landmark');
 ok(run(p,{method:'HEAD'}).status===200&&!run(p,{method:'HEAD'}).body,'HEAD');
}
ok(run(fish).body.includes(esc(data.guidance))&&run(fish).body.includes('TPWD Alan Henry fisheries survey'),'repository content and primary source');
ok(run(css).headers['cache-control'].includes('immutable'),'asset immutable');
ok(run('/_td-fishing-assets/pilot-v0/species.css').status===404,'missing asset');
ok(run(fish+'/?q=1').status===308&&run(fish+'/?q=1').headers.location===fish+'?q=1','slash/query');
ok(run(fish,{method:'POST'}).status===405,'methods');
for(const p of ['/fishing/species/unknown','/fishing/species-report','/fishing/lakes','/property-tax/collin','/robots.txt','/sitemap.xml','/assets/main.js'])ok(run(p).owner==='main','legacy '+p);
ok(run(fish,{authority:'example.workers.dev'}).owner==='main','no duplicate origin');
ok(run(fish,{enabled:false}).owner==='main','rollback');

console.log('PASS: ' + checks + ' offline fishing pilot assertions');
