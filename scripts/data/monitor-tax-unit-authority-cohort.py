"""Bounded, read-only local adopted-rate drift monitor. Never edits published figures."""
import argparse
import concurrent.futures
import html
import json
import os
import re
import subprocess
import sys
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

DATA = Path('src/data/property/tax-unit-authority-cohort.json')
HARRIS = 'https://www.hctax.net/Property/TaxRates'
NUMBER = r'(?<![\d.])\$?\s*(\d+\.\d+)(?![\d.])'
LABELS = {
    'carrollton-farmers-branch-isd': 'CARROLLTON FB ISD',
    'gladewater-isd': 'Gladewater Independent School District',
    'iowa-park': 'CITY OF IOWA PARK',
    'jarrell-isd': 'Jarrell ISD',
    'galveston-county-fwsd-6-tiki': 'GC Fresh Water Supply Dist. No. 6',
    'beaumont-isd': 'BEAUMONT ISD',
    'brazoria-county-mud-28': 'Brazoria County MUD #28',
    'collin-county-mud-cr412': 'Collin County MUD CR 412',
}

def plain(document):
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style)\b[^>]*>.*?</\1>', '', document, flags=re.S|re.I))).split())

def numbers(text):
    return [float(n) for n in re.findall(NUMBER,text)]

def close(a,b):
    return abs(a-b)<1e-8

def required(row):
    return [row[key] for key in ('totalRate', 'operationsRate', 'debtRate', 'roadRate') if row[key] is not None]

def ordered_contains(actual, expected):
    it=iter(actual)
    return all(any(close(n,wanted) for n in it) for wanted in expected)

def obtain(url):
    cmd=['curl','--fail','--silent','--show-error','--location','--proto','=https','--max-time','35']
    if os.environ.get('SSL_CERT_FILE'): cmd+=['--cacert',os.environ['SSL_CERT_FILE']]
    raw=subprocess.run([*cmd,url],check=True,capture_output=True).stdout
    if raw.startswith(b'%PDF'):
        return subprocess.run(['pdftotext','-layout','-','-'],input=raw,check=True,capture_output=True).stdout.decode('utf-8','replace'),True
    return raw.decode('utf-8','replace'),False

def check_row(entry,row,document,pdf):
    slug=entry['slug']
    url=entry['sources'][row['source']]['url']
    expected=required(row)
    if url==HARRIS:
        marker=entry['identifier'].replace(' – ',' - ')
        match=re.search(r'<td>\s*'+re.escape(marker)+r'\s*</td>.*?<table\b[^>]*>(.*?)</table>',document,re.S|re.I)
        if not match: return False
        yr=re.search(r'<tr>\s*<td>\s*'+str(row['year'])+r'\s*</td>(.*?)</tr>',match.group(1),re.S|re.I)
        return bool(yr and len(numbers(yr.group(1)))>=3 and all(close(a,b) for a,b in zip(numbers(yr.group(1))[:3],expected)))
    if slug in ('kendall-county-wcid-2a','harris-county-mud-460'):
        text=plain(document)
        match=re.search(r'Adopted\s+'+str(row['year'])+r'\s+Tax Rate(.{0,350}?)(?:Adopted|Proposed|resolution|ADDITIONAL INFORMATION|$)',text,re.I)
        return bool(match and ordered_contains(numbers(match.group(1)),expected))
    if slug=='collin-county-mud-cr412' and not pdf:
        text=plain(document)
        mo=re.search(r'maintenance and operations tax rate for the preceding two years:.{0,140}?2025:\s*\$(\d+\.\d+)',text,re.I)
        debt=re.search(r'debt service tax rate for the preceding two years:.{0,140}?2025:\s*\$(\d+\.\d+)',text,re.I)
        return bool(mo and debt and close(float(mo.group(1)),row['operationsRate']) and close(float(debt.group(1)),row['debtRate']) and close(float(mo.group(1))+float(debt.group(1)),row['totalRate']))
    if slug=='harris-county-mud-504' and pdf:
        # Signed order specifies the total and component sequence debt, road, operations.
        match=re.search(r'for the tax year\s+'+str(row['year'])+r'\s+consisting of the following\s+components:(.*?)(?:Section 2)',document,re.S|re.I)
        return (bool(match) and ordered_contains(numbers(match.group(1)),[row['debtRate'],row['roadRate'],row['operationsRate']])
                and any(close(n,row['totalRate']) for n in numbers(document)))
    label=LABELS.get(slug)
    if not label: return False
    if pdf and slug!='jarrell-isd':
        if str(row['year']) not in document[:6000]: return False
        # CAD row includes NNR/VA and exemptions; require source-specific column order.
        if slug=='galveston-county-fwsd-6-tiki': expected=[row['operationsRate'],row['debtRate'],row['totalRate']]
        return any(ordered_contains(numbers(line),expected) for line in document.splitlines() if label.lower() in line.lower())
    text=' '.join(document.split()) if pdf else plain(document)
    match=re.search(re.escape(label)+r'(.{0,1300})',text,re.I)
    if not match: return False
    # Table section has the target entity's row and tax year, followed by its adopted-rate components.
    start=match.group(1)
    yr=re.search(r'(?:Tax Year\s+'+str(row['year'])+'|'+str(row['year'])+r'\s+Tax Year)(.{0,150})',start,re.I)
    return bool(yr and len(numbers(yr.group(1)))>=len(expected) and all(close(a,b) for a,b in zip(numbers(yr.group(1)),expected)))

def pending_check(entry, docs):
    if entry['slug']=='harris-county-mud-457':
        # An all-zero placeholder must not be declared adopted; any nonzero 2026 county row warrants review.
        doc,_=docs[HARRIS]
        match=re.search(r'<td>HC MUD 457 - 376</td>.*?<table\b[^>]*>(.*?)</table>',doc,re.S)
        return bool(match and re.search(r'<tr><td>2026</td><td>0\.0000000</td><td>0\.0000000</td><td>0\.0000000</td>',match.group(1)))
    if entry['slug']=='kendall-county-wcid-2a':
        doc,_=docs[entry['sources'][0]['url']]
        return bool(re.search(r'Proposed 2026 Tax Rate.{0,120}Total TBD',plain(doc),re.I))
    return True

def main():
    data=json.loads(DATA.read_text())
    entries=data['records']
    urls=sorted({entry['sources'][row['source']]['url'] for entry in entries for row in entry['rows']})
    docs={}
    errors=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        jobs={pool.submit(obtain,url):url for url in urls}
        for job in concurrent.futures.as_completed(jobs):
            url=jobs[job]
            try: docs[url]=job.result()
            except Exception as exc: errors.append(f'SOURCE ACCESS: {url}: {exc}')
    count=0
    for entry in entries:
        for row in entry['rows']:
            url=entry['sources'][row['source']]['url']
            if url not in docs: continue
            if not check_row(entry,row,*docs[url]):errors.append(f'ROW REVIEW: {entry["slug"]} {row["year"]}: source row or adopted components changed/unreadable: {url}')
            else: count+=1
        if all(entry['sources'][r['source']]['url'] in docs for r in entry['rows']) and not pending_check(entry,docs):
            errors.append(f'CURRENT YEAR REVIEW: {entry["slug"]} pending status changed')
    if date.today()>date.fromisoformat(data['recheckBy']):
        errors.append(f'EDITORIAL RECHECK OVERDUE: {data["recheckBy"]}; research and reconcile actual adopted-rate documents before updating review dates.')
    print(f'Reviewed {count}/{sum(len(e["rows"]) for e in entries)} source rows across {len(urls)} deduplicated URLs.')
    for e in errors: print(e,file=sys.stderr)
    return 1 if errors else 0

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--self-test',action='store_true')
    if p.parse_args().self_test:
        row={'year':2026,'totalRate':.32,'operationsRate':.31,'debtRate':.01,'roadRate':None,'source':0}
        entry={'slug':'x','identifier':'HC MUD 130 – 430','sources':[{'url':HARRIS}]}
        raw='<td>HC MUD 130 - 430</td><table><tr><td>2026</td><td>0.3200000</td><td>0.3100000</td><td>0.0100000</td></tr></table>'
        assert check_row(entry,row,raw,False)
        assert not check_row(entry,row,raw.replace('0.3200000','0.3300000'),False)
        assert not check_row(entry,row,raw.replace('2026','2025'),False)
        assert ordered_contains([0.1,0.3,0.5],[0.3,0.5])
        assert not ordered_contains([0.1,0.3,0.5],[0.5,0.3])
        print('PASS: source-row drift monitor self-test')
    else:
        sys.exit(main())
