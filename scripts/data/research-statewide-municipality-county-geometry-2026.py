from osgeo import gdal,ogr,osr
import urllib.request,hashlib,json,collections,itertools
ogr.UseExceptions(); gdal.UseExceptions()
def get(key,url):
 with urllib.request.urlopen(url,timeout=180) as r:
  d=r.read(); h=hashlib.sha256(d).hexdigest(); print(key,len(d),h,flush=True)
 gdal.FileFromMemBuffer('/vsimem/'+key+'.zip',d)
 ds=ogr.Open('/vsizip/vsimem/'+key+'.zip'); assert ds
 return ds,h,len(d)
placeUrl='https://www2.census.gov/geo/tiger/TIGER2026/PLACE/tl_2026_48_place.zip'
countyUrl='https://www2.census.gov/geo/tiger/TIGER2026/COUNTY/tl_2026_us_county.zip'
p,ph,pn=get('p',placeUrl);c,ch,cn=get('c',countyUrl)
pl=p.GetLayer(0); cl=c.GetLayer(0);pl.SetAttributeFilter("MTFCC = 'G4110'");cl.SetAttributeFilter("STATEFP = '48'")
print('counts',pl.GetFeatureCount(),cl.GetFeatureCount(),flush=True)
s=pl.GetSpatialRef().Clone();s.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
t=osr.SpatialReference();t.ImportFromEPSG(5070);t.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
ct=osr.CoordinateTransformation(s,t)
def prepared(g):
 g=g.Clone()
 if not g.IsValid():g=g.MakeValid()
 assert g and not g.IsEmpty()
 return g
counties=[]; repaired=[]
for f in cl:
 o=f.GetGeometryRef();g=prepared(o)
 if not o.IsValid():repaired.append(('county',f['GEOID']))
 counties.append((f['GEOID'],g,g.GetEnvelope()))
assert len(counties)==254
rows=[]; tiny=[]; discrepancies=[]; uncovered=[]; allparts=0
def env_intersect(a,b):
 return a[0]<=b[1] and a[1]>=b[0] and a[2]<=b[3] and a[3]>=b[2]
for i,f in enumerate(pl):
 o=f.GetGeometryRef();g=prepared(o)
 if not o.IsValid():repaired.append(('place',f['GEOID']))
 pe=g.GetEnvelope(); parts=[]
 for co,cg,ce in counties:
  if not env_intersect(pe,ce):continue
  cut=g.Intersection(cg)
  if cut is None or cut.IsEmpty() or cut.GetArea()<=0:continue
  cut.Transform(ct); a=cut.GetArea()
  if a<=0:continue
  parts.append((co,a))
  if a<10000:tiny.append((f['GEOID'],co,round(a,3)))
  pg=g.Clone();pg.Transform(ct)
 if not parts:uncovered.append(f['GEOID'])
 # source area vs geometry projection sum for full place, ignoring projection edge discretization error
 pg=g.Clone();pg.Transform(ct);total=pg.GetArea(); ss=sum(a for co,a in parts)
 if total<=0 or abs(total-ss)>max(10000,total*0.0001):discrepancies.append((f['GEOID'],f['NAME'],round(total,3),round(ss,3)))
 rows.append({'geoid':f['GEOID'],'name':f['NAMELSAD'],'funcstat':f['FUNCSTAT'],'parts':[[co,round(a,3)] for co,a in sorted(parts)]})
 if i%250==0:print('progress',i,flush=True)
print('done',len(rows),len(tiny),len(discrepancies),len(repaired),len(uncovered),flush=True)
print(json.dumps({'source':placeUrl,'countySource':countyUrl,'sourceVintage':'2026 TIGER/Line, boundaries Jan 1 2026','placeSha256':ph,'placeBytes':pn,'countySha256':ch,'countyBytes':cn,'repaired':repaired,'tiny':tiny,'discrepancies':discrepancies,'uncovered':uncovered,'rows':sorted(rows,key=lambda v:v['geoid'])},separators=(',',':')))
