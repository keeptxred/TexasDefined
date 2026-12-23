// Signed-browser scoped evidence for incomplete axe contrast, never suppresses axe.
export function bryanContrastAudit({district, calendar, incomplete}) {
 const root=district?document.querySelector('[data-bryan-hero-contrast="solid"]'):calendar?document.querySelector('.ev-hero-brazos-contrast .ev-brazos-readable'):null;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d',{willReadFrequently:true});
 const rgba=color=>{if(!CSS.supports('color',color))throw Error('unsupported computed color '+color);ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data)};
 const blend=(fg,bg)=>fg.slice(0,3).map((v,i)=>v*fg[3]/255+bg[i]*(1-fg[3]/255));
 const luminance=rgb=>rgb.slice(0,3).map(v=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
 const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const rows=[];
 for(const target of incomplete.filter(a=>a.id==='color-contrast').flatMap(a=>a.targets)){
  const selector=target.length===1?target[0]:'';
  let nodes=[];try{nodes=selector?[...document.querySelectorAll(selector)]:[]}catch{}
  if(nodes.length!==1){rows.push({selector,pass:false,reason:'missing or ambiguous target'});continue}
  const node=nodes[0], style=getComputedStyle(node);
  if(node.matches('span[aria-hidden="true"]')&&node.closest('a[href]')&&node.closest('a[href]').innerText.replace(node.innerText,'').trim()){rows.push({selector,decorative:true,pass:true});continue}
  const button=calendar&&node.matches('button[aria-label="Previous events"],button[aria-label="Next events"]');
  const boundary=button?node:root;
  if(!boundary||!boundary.contains(node)){rows.push({selector,pass:false,reason:'outside exact opaque backplate'});continue}
  let path=[],el=node;
  while(el){path.push(el);if(el===boundary)break;el=el.parentElement}
  const css=path.map(e=>getComputedStyle(e));
  if(css.some(s=>s.opacity!=='1'||s.mixBlendMode!=='normal'||s.filter!=='none'||s.backgroundImage!=='none')){rows.push({selector,pass:false,reason:'unresolved paint effect'});continue}
  const bg=rgba(css.at(-1).backgroundColor);
  if(bg[3]!==255){rows.push({selector,pass:false,reason:'backplate not opaque',background:bg});continue}
  let composited=bg;for(const s of css.slice(0,-1).reverse())composited=[...blend(rgba(s.backgroundColor),composited),255];
  const fg=rgba(style.color), contrast=ratio(blend(fg,composited),composited);
  const size=parseFloat(style.fontSize), weight=parseInt(style.fontWeight,10), required=button?4.5:(size>=24||(size>=18.66&&weight>=700))?3:4.5;
  const rect=node.getBoundingClientRect(), brect=boundary.getBoundingClientRect();
  const contained=rect.width>0&&rect.height>0&&rect.left>=brect.left-1&&rect.right<=brect.right+1&&rect.top>=brect.top-1&&rect.bottom<=brect.bottom+1;
  rows.push({selector,fg,background:composited,ratio:contrast,required,contained,pass:contained&&contrast>=required});
 }
 return {rows,pass:rows.every(r=>r.pass)};
}
