#!/usr/bin/env python3
"""Bounded official title rate refresh. No network writes; candidate only after exact reconciliation."""
import datetime as dt, hashlib, html, json, re, subprocess, urllib.request, urllib.parse
from decimal import Decimal
from pathlib import Path
from zoneinfo import ZoneInfo
ORIGIN = 'https://www.tdi.texas.gov'
LANDING = ORIGIN + '/title/index.html'
RULES = ORIGIN + '/title/titlem3b.html'
CURRENT_RULE_SHA = '9538896a4e026cbd84567ed5cb83f6b7abeae7415c75fb742c3d67a513f0a705'
FEE = 'beginning with closings after September 30, 2026, the amount has been set at Three Dollars and no/100 Dollars ($3.00) per policy.'
MONEY = r'\$?[\d,]+'
BOUNDS = [1000000,5000000,15000000,25000000,50000000,100000000,None]
def require(c, why):
    if not c: raise ValueError(why)
def sha(b): return hashlib.sha256(b).hexdigest()
def clean(s):
    s = re.sub(r'<!--.*?-->|<script\b.*?</script>|<style\b.*?</style>',' ',s,flags=re.S|re.I)
    return ' '.join(html.unescape(re.sub(r'<[^>]*>',' ',s)).split())
def money(s):
    require(re.fullmatch(MONEY,s.strip()) is not None, 'unexpected money fields')
    return int(s.strip().replace('$','').replace(',',''))
def links(s, base):
    out=[]
    for href,label in re.findall(r'<a\b[^>]*href=["\']([^"\']+)["\'][^>]*>(.*?)</a>',s,re.S|re.I):
        u=urllib.parse.urljoin(base,html.unescape(href))
        out.append((u,clean(label)))
    return out
def get(u):
    parsed=urllib.parse.urlsplit(u)
    require(parsed.scheme=='https' and parsed.hostname=='www.tdi.texas.gov' and not parsed.query and not parsed.fragment,'unexpected source URL')
    with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'TexasDefined official title rate source check'}),timeout=30) as r:
        require(r.geturl()==u,'source redirected unexpectedly')
        b=r.read(20_000_001)
    require(len(b)<=20_000_000,'source exceeded expected bounded download')
    return b
def resolve(landing,today):
    charts=[]; undated=[]
    for u,l in links(landing,LANDING):
        try: d=dt.datetime.strptime(l,'%B %d, %Y').date()
        except ValueError:
            match=re.fullmatch(r'https://www\.tdi\.texas\.gov/title/titlerates(\d{4})\.html',u,re.I)
            if match:undated.append(int(match.group(1)))
            continue
        if '/title/' not in u or 'rate' not in u.lower(): continue
        require(re.fullmatch(r'https://www\.tdi\.texas\.gov/title/titlerates\d{4}\.html',u,re.I) is not None,'unexpected dated title-rate chart; review needed')
        if d<=today: charts.append((d,u))
    require(charts,'no directly identified effective current chart')
    newest=max(d for d,_ in charts)
    known_max=max((d.year for d,_ in charts),default=newest.year)
    require(not any(y>=known_max for y in undated),'new/undated chart requires effective date review')
    urls={u for d,u in charts if d==newest}
    require(len(urls)==1,'multiple current charts')
    return newest,urls.pop()
def parse_bands(rows):
    out=[]
    for z,a,r,b in rows:
        rr=re.fullmatch(r'\[\$([\d,]+)\s*-\s*\$([\d,]+)\]',z)
        tail=re.fullmatch(r'\[Greater than \$([\d,]+)\]',z)
        require(rr is not None or tail is not None,'unknown range')
        start,end=(money(rr.group(1)),money(rr.group(2))) if rr else (money(tail.group(1))+1,None)
        base=money(a); require(start==base+1,'range gap')
        rate=Decimal(r)*100000
        require(rate==rate.to_integral_value() and rate>0,'unexpected rate precision')
        out.append([end,base,int(rate),money(b)])
    require([r[0] for r in out]==BOUNDS and [r[1] for r in out]==[100000,*BOUNDS[:-1]],'unsupported band shape')
    return out
def parse_html(s):
    rows=[[clean(a) for a in re.findall(r'<t[dh]\b[^>]*>(.*?)</t[dh]>',x,re.S|re.I)] for x in re.findall(r'<tr\b[^>]*>(.*?)</tr>',s,re.S|re.I)]
    small=[]; bands=[]; examples=[]
    for a in rows:
        if len(a)==8 and re.fullmatch(MONEY,a[0]):
            for x,y in zip(a[::2],a[1::2]):
                if not x and not y:continue
                small.append((money(x),money(y)))
        elif len(a)==4 and a[0].startswith('['): bands.append(a)
        elif len(a)==2 and re.fullmatch(MONEY,a[0]): examples.append([money(a[0]),money(a[1])])
    return validate(small,parse_bands(bands),examples)
def parse_pdf(s):
    small=[]; bands=[]; examples=[]
    for line in s.splitlines():
        a=line.split()
        if len(a) in (6,8) and all(re.fullmatch(MONEY,x) for x in a):
            small.extend((money(x),money(y)) for x,y in zip(a[::2],a[1::2]))
        x=re.match(r'^\s*(\[[^\]]+\])\s+([\d,]+)\s+(\d+\.\d+)\s+(\$?[\d,]+)\s*$',line)
        if x: bands.append(list(x.groups()))
    faces=re.findall(r'(?m)^\(1\) Policy is (\$[\d,]+)\s*$',s)
    costs=re.findall(r'Final Result = (\$[\d,]+)',s)
    require(len(faces)==len(costs)==7,'PDF worked examples incomplete')
    examples=[[money(a),money(b)] for a,b in zip(faces,costs)]
    return validate(small,parse_bands(bands),examples)
def validate(small,bands,examples):
    require([r[0] for r in bands]==BOUNDS and [r[1] for r in bands]==[100000,*BOUNDS[:-1]],'invalid rate band shape')
    small.sort()
    require([x for x,y in small]==list(range(25000,100001,500)),'expected exactly 151 inclusive brackets')
    require(all(y>0 for x,y in small) and all(a[1]<=b[1] for a,b in zip(small,small[1:])),'premium order')
    premiums=[y for x,y in small]
    p=premiums[-1]
    for end,base,rate,add in bands:
        require(p==add,'band discontinuity')
        if end is not None:p=((end-base)*rate+50000)//100000+add
    require(len(examples)==7 and all(x>100000 for x,y in examples),'exact 7 examples required')
    for x,y in examples:
        e,b,r,a=next(z for z in bands if z[0] is None or x<=z[0])
        require(((x-b)*r+50000)//100000+a==y,'official example did not reproduce')
    return dict(small=premiums,bands=bands,examples=examples)
def inspect(today):
    land=get(LANDING); text=land.decode()
    require(FEE in clean(text),'fee or its effective date changed; independent corrective review needed')
    rules=get(RULES)
    require(sha(rules)==CURRENT_RULE_SHA,'official rate rules changed; independent corrective review needed')
    date,url=resolve(text,today)
    chart=get(url); ct=chart.decode()
    pdfs={u for u,l in links(ct,url) if 'Title Rate Chart in PDF'==l}
    require(len(pdfs)==1,'exact chart PDF missing/ambiguous')
    pdfurl=pdfs.pop(); require(re.fullmatch(r'https://www\.tdi\.texas\.gov/title/documents/titlerates\d{4}\.pdf',pdfurl,re.I),'unexpected chart PDF URL')
    pdf=get(pdfurl); require(pdf.startswith(b'%PDF-'),'invalid PDF')
    pt=subprocess.check_output(['pdftotext','-layout','-','-'],input=pdf,timeout=30).decode()
    expected=date.strftime('%B ') + str(date.day) + date.strftime(', %Y')
    require(expected in clean(ct) and 'Rates Effective '+expected in pt,'effective date mismatch')
    parsed=parse_html(ct); require(parsed==parse_pdf(pt),'HTML/PDF tables disagree')
    order=re.search(r'(?m)^\s*(\d{4}-\d{4})\s*$',pt)
    require(order is not None,'no commissioner order in PDF')
    orders={u.replace('texas.gov//','texas.gov/') for u,l in links(text,LANDING) if order.group(1) in l and re.fullmatch(r'https://www\.tdi\.texas\.gov/+orders/documents/\d{8}\.pdf',u)}
    require(len(orders)==1,'official landing commissioner order not uniquely identified')
    orderurl=orders.pop(); odoc=get(orderurl); require(odoc.startswith(b'%PDF-'),'invalid commissioner order')
    ot=subprocess.check_output(['pdftotext','-layout','-','-'],input=odoc,timeout=30).decode()
    require(order.group(1) in ot,'commissioner order number not corroborated')
    parsed.update(effective=date.isoformat(),order=order.group(1),scheduleUrl=url,pdfUrl=pdfurl,orderUrl=orderurl,
      sources={k:{'url':u,'bytes':len(b),'sha256':sha(b)} for k,u,b in [('landing',LANDING,land),('rules',RULES,rules),('chart',url,chart),('pdf',pdfurl,pdf),('order',orderurl,odoc)]})
    return parsed
def replace_one(s,pattern,value):
    s,n=re.subn(pattern,lambda _:value,s,flags=re.S)
    require(n==1,'exact generated source marker missing/duplicate')
    return s
MATERIAL=('effective','order','scheduleUrl','pdfUrl','orderUrl','small','bands','examples')
def apply_candidate(new,old,source,today,verify=False):
    require(new['effective']>=old['effective'],'official effective date regressed')
    # Reject drift rather than silently overwriting engine changes.
    pre=re.search(r'export const TITLE_SMALL_PREMIUMS = (\[[^\n]+\]) as const;',source)
    require(pre and json.loads(pre.group(1))==old['small'],'current chart does not match signed receipt')
    preband=re.search(r'export const TITLE_RATE_BANDS = (\[[\s\S]*?\]) as const;',source)
    require(preband is not None,'current rate bands missing')
    currentbands=json.loads(re.sub(r'_(?=\d)','',preband.group(1)).replace('Number.MAX_SAFE_INTEGER','null').rstrip().replace(',\n]', '\n]'))
    require(currentbands==old['bands'],'current bands do not match signed receipt')
    require("TITLE_RATE_EFFECTIVE = '"+old['effective']+"';" in source,'current date drift')
    for field,name in [('scheduleUrl','schedule'),('pdfUrl','adopted'),('orderUrl','order')]:
        require(name+": '"+old[field]+"'," in source,'current source URL drift')
    material=any(new[k]!=old[k] for k in MATERIAL)
    if verify:
        require(not material,'committed candidate differs from official material source')
        return None
    if not material:return None
    bands='[\n'+''.join('  ['+', '.join('Number.MAX_SAFE_INTEGER' if x is None else str(x) for x in row)+'],\n' for row in new['bands'])+']'
    source=replace_one(source,r'export const TITLE_SMALL_PREMIUMS = \[[^\n]+\] as const;', 'export const TITLE_SMALL_PREMIUMS = ['+', '.join(str(v) for v in new['small'])+'] as const;')
    source=replace_one(source,r'export const TITLE_RATE_BANDS = \[[\s\S]*?\] as const;', 'export const TITLE_RATE_BANDS = '+bands+' as const;')
    source=replace_one(source,r"export const TITLE_RATE_EFFECTIVE = '[^']+';",f"export const TITLE_RATE_EFFECTIVE = '{new['effective']}';")
    source=replace_one(source,r"export const TITLE_SOURCE_CHECKED = '[^']+';",f"export const TITLE_SOURCE_CHECKED = '{today.isoformat()}';")
    source=replace_one(source,r'Commissioner Order \d{4}-\d{4} Exhibit A', f"Commissioner Order {new['order']} Exhibit A")
    source=replace_one(source,r'Official HTML and original PDF independently reconciled \d{4}-\d{2}-\d{2}',f'Official HTML and original PDF independently reconciled {today.isoformat()}')
    for field,name in [('scheduleUrl','schedule'),('pdfUrl','adopted'),('orderUrl','order')]:
        source=replace_one(source,rf"{name}: '[^']+',",f"{name}: '{new[field]}',")
    return source
def main():
    import argparse
    ap=argparse.ArgumentParser()
    ap.add_argument('--verify-current',action='store_true')
    a=ap.parse_args()
    today=dt.datetime.now(ZoneInfo('America/Chicago')).date()
    receipt=Path('src/data/property/title-premium-source.receipt.json')
    engine=Path('src/lib/financial/texas-title-premium.ts')
    old=json.loads(receipt.read_text()); new=inspect(today)
    print(json.dumps(new,indent=2))
    candidate=apply_candidate(new,old,engine.read_text(),today,a.verify_current)
    if candidate is None: print('No material change; no PR; no date restamp'); return
    engine.write_text(candidate)
    receipt.write_text(json.dumps(new,indent=2)+'\n')
    print('Material official chart change; exact two-file candidate prepared for protected review')
if __name__=='__main__':
    main()
