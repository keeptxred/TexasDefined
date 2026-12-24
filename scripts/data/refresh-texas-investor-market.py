#!/usr/bin/env python3
"""Build the complete same-vintage Texas ACS Summary File market snapshot.
No Census API key, licensed property feed, or live site request is used.
"""
import argparse, concurrent.futures, csv, hashlib, io, json, pathlib, re, urllib.request
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUTPUT = ROOT / 'src/data/texas-investor-market.snapshot.json'
RX = re.compile(r'^(?:0400000US48|0500000US48\d{3}|1600000US48\d{5})$')
JAM = {'-999999999','-888888888','-666666666','-555555555','-333333333','-222222222'}

def source_page(year):
    return f'https://www.census.gov/programs-surveys/acs/data/summary-file.{year}.html'

def source_paths(year):
    base = f'https://www2.census.gov/programs-surveys/acs/summary_file/{year}/table-based-SF/'
    return {'geo':base+f'documentation/Geos{year}5YR.txt',
            'rent':base+f'data/5YRData/acsdt5y{year}-b25064.dat',
            'value':base+f'data/5YRData/acsdt5y{year}-b25077.dat'}

def fetch(url, max_bytes):
    req=urllib.request.Request(url,headers={'User-Agent':'TexasDefined ACS research/1.0 (public official Summary File)'})
    with urllib.request.urlopen(req,timeout=150) as res:
        if res.geturl()!=url: raise ValueError(f'Unexpected source redirect: {res.geturl()}')
        body=res.read(max_bytes+1)
        if not body or len(body)>max_bytes: raise ValueError('Unexpected source size '+url)
        return body

def release_is_published(year):
    # Do not guess release from calendar or use the 1-year file.
    page=fetch(source_page(year),5_000_000).decode('utf-8')
    # Official page links to the 5YRData directory and geography file only once published.
    urls=source_paths(year)
    directory=urls['rent'].rsplit('/',1)[0]+'/'
    return directory in page and urls['geo'] in page

def extract_geo(data):
    rows={}
    reader=csv.DictReader(io.StringIO(data.decode('utf-8-sig')),delimiter='|')
    required={'GEO_ID','STATE','COUNTY','PLACE','COMPONENT','NAME','SUMLEVEL'}
    if not required.issubset(reader.fieldnames or []): raise ValueError('Missing geography headings')
    for r in reader:
        k=r['GEO_ID']
        if not RX.fullmatch(k): continue
        if k in rows or r['STATE']!='48' or r['COMPONENT']!='00' or r['SUMLEVEL']!=k[:3]: raise ValueError('Invalid duplicate or component geography '+k)
        name=r['NAME']
        if k.startswith('040'):
            if name!='Texas': raise ValueError('Wrong statewide label')
            kind='state'
        elif k.startswith('050'):
            if k!='0500000US48'+r['COUNTY'] or not name.endswith(' County, Texas'): raise ValueError('Invalid county '+k)
            kind='county'
        else:
            if k!='1600000US48'+r['PLACE']: raise ValueError('Invalid place '+k)
            if re.search(r' CDP(?: \([^)]*\))?, Texas$',name): kind='cdp'
            elif re.search(r' (city|town|village)(?: \([^)]*\))?, Texas$',name): kind='incorporated'
            else: raise ValueError('Unrecognized place type: '+name)
        rows[k]=(kind,name)
    count=Counter(x[0] for x in rows.values())
    if count['state']!=1 or count['county']!=254 or not 1100<=count['incorporated']<=1400 or not 400<=count['cdp']<=1000: raise ValueError('Unexpected statewide geographic coverage '+str(count))
    return rows

def extract_table(data,key):
    rows={}
    reader=csv.reader(io.StringIO(data.decode('utf-8-sig')),delimiter='|')
    if next(reader)!=['GEO_ID',key+'_E001',key+'_M001']: raise ValueError('Unexpected source table '+key)
    for r in reader:
        if not RX.fullmatch(r[0]): continue
        if len(r)!=3 or r[0] in rows: raise ValueError('Duplicate/malformed source row '+key)
        if any(not re.fullmatch(r'\d+',v) and v not in JAM for v in r[1:]): raise ValueError('Unrecognized ACS jam value '+str(r))
        rows[r[0]]=r[1:]
    return rows

def project(year, blobs, paths, prior=None):
    geo=extract_geo(blobs['geo']); rent=extract_table(blobs['rent'],'B25064'); value=extract_table(blobs['value'],'B25077')
    if geo.keys()!=rent.keys() or geo.keys()!=value.keys(): raise ValueError('Incomplete same-vintage exact GEO_ID join')
    if prior:
        old={r[0] for r in prior['rows']}
        if len(old-set(geo))>max(30,int(len(old)*0.05)): raise ValueError('Excessive lost geography IDs; manual reconciliation required')
    counts=Counter(x[0] for x in geo.values())
    rows=[]
    for k in sorted(geo):
        raw=rent[k]+value[k]
        values=[None if s in JAM else int(s) for s in raw]
        jam=[s if s in JAM else '' for s in raw]
        if values[0] is None and values[1] is not None or values[2] is None and values[3] is not None: raise ValueError('Unexpected MOE with absent estimate '+k)
        rows.append([k,*geo[k],*values,*jam])
    return {'year':year,'release':f'{year-4}–{year} ACS 5-Year Estimates','sourcePage':source_page(year),
            'sources':{k:{'url':paths[k],'bytes':len(blobs[k]),'sha256':hashlib.sha256(blobs[k]).hexdigest()} for k in paths},
            'counts':{k:counts[k] for k in ['state','county','incorporated','cdp']},'rows':rows}

def serialize(snapshot):
    # Compact deterministic single-row format; no timestamps that cause spurious updates.
    head={k:v for k,v in snapshot.items() if k!='rows'}
    dump=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
    return dump(head)[:-1]+',"rows":[\n'+',\n'.join(dump(r) for r in snapshot['rows'])+'\n]}\n'

def main():
    p=argparse.ArgumentParser(); p.add_argument('--verify-current',action='store_true'); args=p.parse_args()
    prior=json.loads(OUTPUT.read_text())
    year=prior['year']
    if not args.verify_current:
        candidate=year+1
        if not release_is_published(candidate):
            print(f'ACS five-year {candidate} not yet published; recheck original {year} data for revisions.')
        else:
            year=candidate
    paths=source_paths(year)
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        blobs=dict(pool.map(lambda k:(k,fetch(paths[k],160_000_000)),paths))
    snapshot=project(year,blobs,paths,prior)
    if args.verify_current:
        if snapshot!=prior: raise ValueError('Current published files differ from pinned snapshot; review exact differences')
        print('Verified',len(snapshot['rows']),'geographies and all three original file digests.')
    else:
        if snapshot==prior:
            print('Official source feed and complete snapshot unchanged.',len(snapshot['rows']),'geographies.')
            return
        OUTPUT.write_text(serialize(snapshot))
        print('Prepared',len(snapshot['rows']),'same-vintage geographies for protected data refresh PR')
if __name__=='__main__': main()
