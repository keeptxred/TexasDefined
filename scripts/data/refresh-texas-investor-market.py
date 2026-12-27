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


import datetime as dt, email.utils, subprocess, sys
NEUTRAL = ROOT / 'src/data/acs-2024-neutral-aggregates.json'
BANDS = ROOT / 'src/data/acs-county-home-value-bands.snapshot.json'
RENTAL_STOCK = ROOT / 'src/data/texas-rental-stock.snapshot.json'
def refresh_neutral(market,year):
    if year!=2024: raise ValueError('Neutral table migration requires reviewed same-vintage consumer update')
    p=ROOT/'scripts/data/refresh-acs-neutral-aggregates.py'
    envelope=json.loads(subprocess.check_output([sys.executable,str(p),'--include-state-tenure'],cwd=ROOT,timeout=600))
    if set(envelope)!={'neutral','stateTenure'}: raise ValueError('Unexpected neutral/state tenure envelope')
    current=envelope['neutral']; state=envelope['stateTenure']
    if set(current['rows'])!={r[0] for r in market['rows'] if r[1]!='state'}: raise ValueError('Neutral and housing geography identities differ')
    if len(state)!=6 or any(type(v) is not int or v<0 for v in state) or state[0]!=state[2]+state[4]:raise ValueError('Invalid statewide tenure partition')
    return current,state
def value_bands(market,prior):
    if market['year']!=2024: raise ValueError('Value distribution requires same-vintage migration')
    url=prior['source']; expected=source_paths(2024)['value'].replace('b25077','b25075')
    if url!=expected:raise ValueError('Unexpected value distribution source')
    rows={}
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'TexasDefined ACS source review'}),timeout=150) as response:
        if response.geturl()!=url:raise ValueError('Unexpected value distribution redirect')
        digest=hashlib.sha256(); head=response.readline();digest.update(head);length=len(head)
        cols=head.decode('utf-8-sig').rstrip('\r\n').split('|')
        es=['B25075_E%03d'%i for i in range(1,28)]; ms=['B25075_M%03d'%i for i in range(1,28)]
        if len(cols)!=55 or set(cols)!={'GEO_ID',*es,*ms}:raise ValueError('Unexpected B25075 schema')
        ix=[cols.index(e) for e in es]; im=[cols.index(m) for m in ms]
        for raw in response:
            length+=len(raw);digest.update(raw)
            if not raw.startswith(b'0500000US48'):continue
            c=raw.decode().rstrip('\r\n').split('|');k=c[0]
            if not re.fullmatch(r'0500000US48\d{3}',k):continue
            if len(c)!=len(cols) or k in rows:raise ValueError('Duplicate/incomplete B25075 row')
            def cell(v):
                if v=='' or v in JAM:return None
                if not re.fullmatch(r'\d+',v):raise ValueError('Unexpected ACS cell')
                return int(v)
            e=[cell(c[i]) for i in ix];m=[cell(c[i]) for i in im]
            if None not in e and sum(e[1:])!=e[0]:raise ValueError('B25075 band partition '+k)
            rows[k]=(e,m)
        lm=email.utils.parsedate_to_datetime(response.headers['Last-Modified']).date().isoformat()
    counties={r[0]:r for r in market['rows'] if r[1]=='county'}
    if len(rows)!=254 or set(rows)!=set(counties):raise ValueError('B25075 incomplete county identity')
    result=[ [k[-5:],counties[k][2].removesuffix(', Texas'),*rows[k],counties[k][3],counties[k][5]] for k in sorted(rows)]
    # Existing December receipt retains original independent hash; future corrected rows get new provenance, no false review restamp.
    if result==prior['rows'] and digest.hexdigest()==prior['sourceSha256'] and length==prior['sourceBytes']:return prior
    payload={**prior,'rows':result,'sourceSha256':digest.hexdigest(),'sourceBytes':length,'sourceLastModified':lm,'lastVerified':dt.date.today().isoformat()}
    payload['existingRentSnapshotBlob']=hashlib.sha1(b'blob '+str(len(serialize(market).encode())).encode()+b'\0'+serialize(market).encode()).hexdigest()
    return payload


RENTAL_STOCK_FIELDS=['GEO_ID','B25003_E003','B25003_M003','B25004_E002','B25004_M002','B25004_E003','B25004_M003']
def project_rental_stock(market,neutral,state,blob,url):
    year=market['year']
    if year!=2024 or neutral['vintage']!='2020–2024 ACS 5-year detailed tables':raise ValueError('Rental stock requires coordinated same-vintage migration')
    expected=source_paths(year)['value'].replace('b25077','b25004')
    tenure_url=expected.replace('b25004','b25003')
    if url!=expected or not blob or len(blob)>45_000_000:raise ValueError('Unexpected B25004 source')
    tenure=neutral['sources']['B25003']
    if tenure['url']!=tenure_url or not isinstance(tenure['bytes'],int) or tenure['bytes']<=0 or not re.fullmatch(r'[0-9a-f]{64}',tenure['sha256']) or tenure['fields']!=['B25003_'+x+f'{i:03d}' for i in range(1,4) for x in ('E','M')]:raise ValueError('Invalid current tenure source')
    keys={r[0] for r in market['rows']}
    if len(keys)!=len(market['rows']) or '0400000US48' not in keys or sum(k.startswith('050') for k in keys)!=254 or set(neutral['rows'])!=keys-{'0400000US48'}:raise ValueError('Incomplete exact GEO_ID inventory join')
    if len(state)!=6 or any(type(v) is not int or v<0 for v in state) or state[0]!=state[2]+state[4]:raise ValueError('Invalid statewide source tenure')
    def raw(v):
        if v=='':return None
        if re.fullmatch(r'\d+',v) or v in JAM:return int(v)
        raise ValueError('Unexpected vacancy cell')
    def tenure_raw(v):
        return v is None or type(v) is int and (v>=0 or str(v) in JAM)
    reader=csv.reader(io.StringIO(blob.decode('utf-8-sig')),delimiter='|')
    header=next(reader)
    if header!=['GEO_ID']+[f'B25004_{x}{i:03d}' for i in range(1,9) for x in ('E','M')]:raise ValueError('Unexpected B25004 schema')
    vacancies={}
    for row in reader:
        if not row or not RX.fullmatch(row[0]):continue
        k=row[0]
        if len(row)!=len(header) or k in vacancies:raise ValueError('Duplicate/incomplete B25004 row')
        # Only the four documented selected cells are projected; preserve their original missing/zero values.
        vacancies[k]=[raw(row[i]) for i in (3,4,5,6)]
    if set(vacancies)!=keys:raise ValueError('Incomplete B25004 exact statewide GEO_ID join')
    rows=[]
    for k in sorted(keys):
        renter=state[4:6] if k=='0400000US48' else neutral['rows'][k][8:10]
        if len(renter)!=2 or not all(tenure_raw(v) for v in renter):raise ValueError('Invalid retained renter count '+k)
        rows.append([k,*renter,*vacancies[k]])
    return {'year':year,'release':market['release'],'sources':{'tenure':{k:tenure[k] for k in ('url','bytes','sha256')},'vacancy':{'url':url,'bytes':len(blob),'sha256':hashlib.sha256(blob).hexdigest()}},'fields':RENTAL_STOCK_FIELDS,'rows':rows}


def main():
    p=argparse.ArgumentParser(); p.add_argument('--verify-current',action='store_true'); args=p.parse_args()
    prior=json.loads(OUTPUT.read_text())
    year=prior['year']
    if not args.verify_current:
        candidate=year+1
        if not release_is_published(candidate):
            print(f'ACS five-year {candidate} not yet published; recheck original {year} data for revisions.')
        else:
            raise ValueError('New ACS five-year vintage released; all nine tables and consumers require coordinated reviewed migration')
    paths=source_paths(year)
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        blobs=dict(pool.map(lambda k:(k,fetch(paths[k],160_000_000)),paths))
    snapshot=project(year,blobs,paths,prior)
    neutral_prior=json.loads(NEUTRAL.read_text()); bands_prior=json.loads(BANDS.read_text()); stock_prior=json.loads(RENTAL_STOCK.read_text())
    neutral,state_tenure=refresh_neutral(snapshot,year); bands=value_bands(snapshot,bands_prior)
    vacancy_url=source_paths(year)['value'].replace('b25077','b25004')
    stock=project_rental_stock(snapshot,neutral,state_tenure,fetch(vacancy_url,45_000_000),vacancy_url)
    if args.verify_current:
        if snapshot!=prior or neutral!=neutral_prior or bands!=bands_prior or stock!=stock_prior: raise ValueError('Current official source differs from exact pinned snapshots, review material differences')
        print('Verified all nine summary tables and geography; same-vintage statewide joins.')
    else:
        if snapshot==prior and neutral==neutral_prior and bands==bands_prior and stock==stock_prior:
            print('Official source snapshots unchanged; no date restamp or PR');return
        # All four projections are computed and reconciled before any output is touched.
        if snapshot!=prior: OUTPUT.write_text(serialize(snapshot))
        if neutral!=neutral_prior: NEUTRAL.write_text(json.dumps(neutral,ensure_ascii=False,separators=(',',':'))+'\n')
        if bands!=bands_prior: BANDS.write_text(json.dumps(bands,ensure_ascii=False,separators=(',',':'))+'\n')
        if stock!=stock_prior: RENTAL_STOCK.write_text(serialize(stock))
        print('Prepared same-vintage housing, neutral, rental-stock and value-band source corrections for one protected PR')
if __name__=='__main__': main()
