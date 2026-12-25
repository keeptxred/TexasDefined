import urllib.request, io, csv, hashlib, json, re, datetime, math, concurrent.futures
import openpyxl
URLS={
 'county':'https://www.fhfa.gov/hpi/download/annual/hpi_at_county.xlsx',
 'zip5':'https://www.fhfa.gov/hpi/download/annual/hpi_at_zip5.xlsx',
 'relation':'https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt'
}
def fetch(item):
 k,url=item
 with urllib.request.urlopen(url, timeout=100) as r:
  if r.status!=200 or r.geturl()!=url: raise ValueError('Unexpected source response')
  b=r.read(70_000_001)
  if len(b)>70_000_000:raise ValueError('Oversized source')
 return k,(b,{'url':url,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest()})
def select_zcta(raw):
 states={}
 for row in csv.DictReader(io.StringIO(raw.decode('utf-8-sig')),delimiter='|'):
  z,c=row['GEOID_ZCTA5_20'],row['GEOID_COUNTY_20']
  if z and c and int(row['AREALAND_PART'])>0:
   if not re.fullmatch(r'\d{5}',z) or not re.fullmatch(r'\d{5}',c):raise ValueError('Bad geography')
   states.setdefault(z,set()).add(c[:2])
 return {z:sorted(s) for z,s in states.items() if '48' in s}
def val(x):
 if x in (None,'.',''):return None
 if isinstance(x,bool) or not isinstance(x,(int,float)) or not math.isfinite(x):raise ValueError('Invalid observation')
 return x
def workbook(raw,kind,allowed):
 w=openpyxl.load_workbook(io.BytesIO(raw),read_only=True,data_only=True)
 if w.sheetnames!=['county' if kind=='county' else 'ZIP5']:raise ValueError('Unexpected workbook sheet')
 rows=iter(w.active.values)
 title=next(rows)[0];next(rows);note=next(rows)[0];updated=next(rows)[0];next(rows);header=next(rows)
 expected=('State','County','FIPS code','Year','Annual Change (%)','HPI','HPI with 1990 base','HPI with 2000 base') if kind=='county' else ('Five-Digit ZIP Code','Year','Annual Change (%)','HPI','HPI with 1990 base','HPI with 2000 base')
 if tuple(header[:len(expected)])!=expected or 'Annual Appreciation' not in title or 'developmental' not in note:raise ValueError('Unexpected workbook semantics')
 if not re.fullmatch(r'Last updated: [A-Za-z]+ \d{1,2}, \d{4}\.',updated):raise ValueError('Unexpected date')
 release=datetime.datetime.strptime(updated.removeprefix('Last updated: ').removesuffix('.'),'%B %d, %Y').date().isoformat()
 rec={};max_year=0;source_ids=set()
 for row in rows:
  rid=row[2] if kind=='county' else row[0]
  if rid is None: continue
  if kind=='county' and row[0]!='TX':continue
  rid=str(rid).zfill(5) if isinstance(rid,int) else str(rid).strip().zfill(5)
  if rid not in allowed:continue
  year=row[3] if kind=='county' else row[1]
  if not isinstance(year,int) or not 1970<=year<=datetime.date.today().year:raise ValueError('Invalid year')
  change=val(row[4] if kind=='county' else row[2]); index=val(row[5] if kind=='county' else row[3])
  if index is not None and index<=0:raise ValueError('Nonpositive HPI')
  if change is not None and change<=-100:raise ValueError('Impossible annual change')
  v=rec.setdefault(rid,{})
  if year in v:raise ValueError('Duplicate observation')
  v[year]=[change,index]
  max_year=max(max_year,year);source_ids.add(rid)
 if max_year<2020 or not source_ids:raise ValueError('Missing data')
 years=list(range(max_year-5,max_year+1))
 out={k:[rec.get(k,{}).get(y,[None,None]) for y in years] for k in sorted(allowed)}
 coverage={'possible':len(allowed),'anySourceRow':len(source_ids),'latestIndex':sum(v[-1][1] is not None for v in out.values()),'latestAnnualChange':sum(v[-1][0] is not None for v in out.values())}
 return {'release':release,'years':years,'coverage':coverage,'rows':out}
def build():
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as e:src=dict(e.map(fetch,URLS.items()))
 z=select_zcta(src['relation'][0]);assert 1500<len(z)<2500
 county={f'48{i:03d}' for i in range(1,508,2)}
 c=workbook(src['county'][0],'county',county);a=workbook(src['zip5'][0],'zip5',z)
 if c['coverage']['possible']!=254 or c['coverage']['latestIndex']<100 or a['coverage']['latestIndex']<500:raise ValueError('Implausibly sparse data')
 return {'schema':1,'sources':{k:v[1] for k,v in src.items()},'county':c,'zip5':a,'crossStateZcta':{k:v for k,v in z.items() if len(v)>1},'method':'FHFA All-Transactions annual developmental nominal HPI: repeat sales and appraisals of single-family mortgages purchased or guaranteed by Fannie Mae/Freddie Mac. Index native base 100 at first record, not dollar value or comparable level across places. ZIP code selections match codes with positive 2020 Census ZCTA Texas land intersection; ZIP and ZCTA boundaries differ and may cross state lines. No current city or property-specific estimates, no missing value interpolation. Tuple [published annual change percent, native index].'}
def refresh_needed(old,new):
 if old.get('schema')!=1 or new.get('schema')!=1:raise ValueError('Unsupported schema')
 for area in ('county','zip5'):
  o,n=old[area],new[area]
  if n['release']<o['release'] or n['years'][-1]<o['years'][-1]:raise ValueError('Older source vintage')
  if area=='county' and set(n['rows'])!={f'48{i:03d}' for i in range(1,508,2)}:raise ValueError('Missing county skeleton')
  if len(n['rows'])!=n['coverage']['possible']:raise ValueError('Inconsistent geography count')
  for metric in ('anySourceRow','latestIndex','latestAnnualChange'):
   if n['coverage'][metric]<o['coverage'][metric]*.9:raise ValueError('Material coverage regression')
  if n['coverage']['latestIndex']!=sum(v[-1][1] is not None for v in n['rows'].values()) or n['coverage']['latestAnnualChange']!=sum(v[-1][0] is not None for v in n['rows'].values()):raise ValueError('Inconsistent observations')
 return old!=new

if __name__=='__main__':
 print(json.dumps(build(),ensure_ascii=False,separators=(',',':')))
