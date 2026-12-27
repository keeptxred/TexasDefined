import concurrent.futures, urllib.request, hashlib, re, json, sys
from pathlib import Path
current=json.loads(Path('src/data/acs-2024-neutral-aggregates.json').read_text())
assert current['vintage']=='2020–2024 ACS 5-year detailed tables'
base='https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-'
spec={'B01003':2,'B19013':2,'B25003':6,'B08303':2,'B08013':2}
include_state=sys.argv[1:]==['--include-state-tenure']
assert not sys.argv[1:] or include_state
def load(t):
 u=base+t.lower()+'.dat'
 with urllib.request.urlopen(u,timeout=150) as r:
  assert r.geturl()==u
  data=r.read(160_000_001)
  assert 0<len(data)<=160_000_000
 lines=data.decode('utf-8-sig').splitlines()
 expect=['GEO_ID']+[f'{t}_{x}{i:03d}' for i in range(1,spec[t]//2+1) for x in ('E','M')]
 assert lines[0].split('|')[:len(expect)]==expect
 out={}; state_tenure=None
 for line in lines[1:]:
  cells=line.split('|')
  k=cells[0]
  if include_state and t=='B25003' and k=='0400000US48':
   assert state_tenure is None and len(cells)==len(expect), 'Unexpected statewide tenure row'
   state_tenure=[int(v) if v else None for v in cells[1:len(expect)]]
   assert len(state_tenure)==6 and all(v is not None and v>=0 for v in state_tenure) and state_tenure[0]==state_tenure[2]+state_tenure[4], 'Invalid statewide tenure partition'
   continue
  if re.fullmatch(r'(?:0500000US48\d{3}|1600000US48\d{5})',k):
   assert k not in out
   vals=[int(v) if v else None for v in cells[1:len(expect)]]
   assert len(vals)==spec[t] and all(v is None or v>=0 or v in {-999999999,-888888888,-666666666,-555555555,-333333333,-222222222} for v in vals)
   out[k]=vals
 meta=dict(url=u,bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),rows=len(out),missing=sum(v is None or v<0 for row in out.values() for v in row),sentinels=sorted({v for row in out.values() for v in row if v is not None and v<0}),fields=expect[1:])
 return t,out,meta,state_tenure
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as e: parts=list(e.map(load,spec))
keys=set(parts[0][1])
assert keys==set(current['rows']), 'Source geography drift requires separately reviewed identity and vintage update'
for t,d,m,_ in parts:
 assert set(d)<=keys
 if t!='B08013': assert set(d)==keys
 assert m['url']==current['sources'][t]['url'] and m['fields']==current['sources'][t]['fields']
# preserve source row absence separately, do not synthesize zeros.
assert sum(k.startswith('050') for k in keys)==254, len(keys)
rows={k:[v for t,d,_,_ in parts for v in d.get(k,[None]*spec[t])] for k in sorted(keys)}
for key,row in rows.items():
 assert len(row)==14 and row[4]>=0 and row[6]>=0 and row[8]>=0 and row[4]==row[6]+row[8], key
recomputed={**current,'sources':{t:{**m,'absentGeographies':sorted(keys-set(d))} for t,d,m,_ in parts},'rows':rows}
assert len(recomputed['rows'])==2117
if include_state:
 state=next(s for t,_,_,s in parts if t=='B25003')
 assert state is not None, 'Missing Texas statewide renter-occupied source'
 print(json.dumps({'neutral':recomputed,'stateTenure':state},ensure_ascii=False,separators=(',',':')))
else:
 print(json.dumps(recomputed,ensure_ascii=False,separators=(',',':')))