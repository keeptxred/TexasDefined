import urllib.request,io,zipfile,hashlib,json,re,sys,copy
from PIL import Image
def audit(data,e):
 h=hashlib.sha256(data).hexdigest()
 assert len(data)==e['chromeArtifactBytes'] and h==e['artifactSha256']
 z=zipfile.ZipFile(io.BytesIO(data));n=z.namelist();assert len(n)==len(set(n))==76 and z.testzip() is None and all(not x.startswith('/') and '..' not in x.split('/') for x in n)
 r=json.loads(z.read('b035-chrome-report.json'))
 w=e['workerVersion']
 assert (r['batch'],str(r['deployRun']),str(r['deployAttempt']),str(r['ledgerId']),r['sourceCommit'],r['workerVersion'],r['technicalOnly'])==(35,str(e['deployRun']),str(e['deployAttempt']),str(e['ledgerId']),e['sourceSha'],w,True)
 assert (str(r['evidenceRun']),str(r['evidenceAttempt']))==(str(e['chromeRun']),str(e['chromeAttempt']))
 sl=e['sl']; assert sl==["midland-greenwood","midland-lee","midlothian","midlothian-heritage","milano","mildred","miles","milford","millsap","mineola","mineral-wells","mission","mission-sharyland","mission-veterans-memorial","monahans","mont-belvieu-barbers-hill","monte-alto","montgomery","montgomery-lake-creek","moody","moran","morgan","morton","mount-calm","mount-enterprise"]; pairs={(s,v) for s in sl for v in (1366,390,320)}
 assert r['schoolSlugs']==sl and not r['failures']
 for k in ('schoolChecks','identityChecks','screenshots'):assert len(r[k])==75 and {(x['slug'],x['width']) for x in r[k]}==pairs
 for k in ('openingOriginProof','closingOriginProof'):
  assert len(r[k])==2 and {x['origin'] for x in r[k]}=={'https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'} and all(x['status']==200 and x['workerVersion']==w for x in r[k])
 controls=r['allenScoreControl']
 assert len(controls)==2 and {x['origin'] for x in controls}=={'https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'}
 assert all(x['slug']=='allen' and x['opponent']=='Odessa Permian' and x['score']=='W 59-21' and x['workerVersion']==w for x in controls)
 assert r['closingProof']['status']==200 and r['closingProof']['workerVersion']==w
 assert len(r['countyChecks'])==25 and {x['slug']:x['county'] for x in r['countyChecks']}=={s:'/county/'+v for s,v in e['county'].items()}
 assert all(x['pass'] is True and x['county']=='/county/'+e['county'][x['slug']] for k in ('countyChecks','schoolChecks') for x in r[k])
 names={}
 for x in r['identityChecks']:
  y=e['ids'][x['slug']];assert x['pass'] is True and all(x[k]==y[k] for k in ('mascot','verifiedAt')) and x['visibleOfficialSourceUrl']==y['sourceUrl'],x
  assert x['heading'].endswith(' '+y['mascot']+' Football') and x['teamName'].endswith(' '+y['mascot'])
  assert names.setdefault(x['slug'],(x['heading'],x['teamName']))==(x['heading'],x['teamName'])
 assert len(e['ready'])==12 and set(e['ready'])<=set(sl)
 assert r['manifestPolicy']==dict(eligible=e['ready'],staged=[x for x in sl if x not in e['ready']]) and r['eligibilityManifestGitBlob']==e['blob']
 assert len(r['googleDeliveryChecks'])==25 and {x['slug'] for x in r['googleDeliveryChecks']}==set(sl)
 for x in r['googleDeliveryChecks']:
  b=x['slug'] in e['ready'];assert x['indexableForGoogle']==b and ('noindex' in x['googlebot'].lower())==(not b) and 'noindex' not in x['robots'].lower()
  if 'noindex' in x['xRobots'].lower():assert not b and re.search(r'googlebot:\s*noindex',x['xRobots'],re.I)
 sp=r['sitemapPolicy'];assert (sp['googleEligible'],sp['googleStaged'],sp['googleFeed'],sp['bingFeed'])==(len(e['ready']),25-len(e['ready']),'/sitemap.xml','/sitemap-bing-football.xml')
 seen=set()
 for x in r['screenshots']:
  sn=x['slug']+'-'+str(x['width'])+'.png'; matches=[a for a in n if a.split('/')[-1]==sn]
  assert len(matches)==1 and x['path'].split('/')[-1]==sn
  b=z.read(matches[0]); h2=hashlib.sha256(b).hexdigest();assert h2 not in seen and b.startswith(bytes.fromhex('89504e470d0a1a0a'));seen.add(h2)
  im=Image.open(io.BytesIO(b));assert im.size[0]==x['width'] and im.height>=900;im.verify()
  with Image.open(io.BytesIO(b)) as im:im.load()
 assert len(seen)==75 and set(n)=={'b035-chrome-report.json'}|{'b035-chrome-screenshots/'+s+'-'+str(v)+'.png' for s,v in pairs}
 return dict(auditPass=True,bytes=len(data),sha256=h,viewports=75,identities=len(names),countyCases=25,googlePolicyCases=25,png=len(seen),eligible=len(e['ready']),staged=25-len(e['ready']),opening=r['openingOriginProof'],closing=r['closingOriginProof'])
def validate_with_negative_controls(data,e):
 result=audit(data,e)
 def reject(data,pins,label):
  try: audit(data,pins)
  except AssertionError: return label
  raise AssertionError('Accepted invalid control: '+label)
 def mutated(field,value):
  p=copy.deepcopy(e);p[field]=value;return p
 def with_bad_report(change, label):
  src=zipfile.ZipFile(io.BytesIO(data)); buff=io.BytesIO()
  with zipfile.ZipFile(buff,'w',compression=zipfile.ZIP_DEFLATED) as dst:
   for name in src.namelist():
    raw=src.read(name)
    if name=='b035-chrome-report.json':
     report=json.loads(raw); change(report); raw=json.dumps(report).encode()
    dst.writestr(name,raw)
  b=buff.getvalue()
  return reject(b,{**e,'chromeArtifactBytes':len(b),'artifactSha256':hashlib.sha256(b).hexdigest()},label)
 def with_bad_entries(change,label):
  src=zipfile.ZipFile(io.BytesIO(data)); buff=io.BytesIO()
  rows=[(name,src.read(name)) for name in src.namelist()]
  change(rows)
  with zipfile.ZipFile(buff,'w',compression=zipfile.ZIP_DEFLATED) as dst:
   for name,raw in rows: dst.writestr(name,raw)
  b=buff.getvalue()
  return reject(b,{**e,'chromeArtifactBytes':len(b),'artifactSha256':hashlib.sha256(b).hexdigest()},label)
 sid=e['sl'][0]
 result['negativeControls']=[
  reject(data[:-1]+bytes([data[-1]^1]),e,'original ZIP digest'),
  reject(data,mutated('sl',list(reversed(e['sl']))),'exact cohort order'),
  reject(data,mutated('county',{**e['county'],sid:'audit-wrong'}),'county identity'),
  reject(data,mutated('ids',{**e['ids'],sid:{**e['ids'][sid],'mascot':'Audit Negative Control'}}),'mascot identity'),
  with_bad_entries(lambda rows: rows.__setitem__(1,rows[2]),'duplicate ZIP member'),
  with_bad_entries(lambda rows: rows.__setitem__(1,('../wrong.png',rows[1][1])),'malformed ZIP path'),
  with_bad_report(lambda r: r['schoolChecks'].pop(),'missing viewport row'),
  with_bad_report(lambda r: r['schoolChecks'].__setitem__(0,r['schoolChecks'][1]),'duplicate viewport row'),
  with_bad_report(lambda r: r['openingOriginProof'][0].__setitem__('workerVersion','a-wrong-worker'),'wrong opening Worker'),
  with_bad_report(lambda r: r['closingOriginProof'][0].__setitem__('workerVersion','a-wrong-worker'),'wrong closing Worker'),
  with_bad_report(lambda r: r.__setitem__('sourceCommit','wrong-source'),'wrong source'),
  with_bad_report(lambda r: r['allenScoreControl'][0].__setitem__('score','W 59-22'),'wrong Allen final'),
  reject(data,mutated('ready',([x for x in e['ready'] if x!=sid] if sid in e['ready'] else [*e['ready'],sid])),'search-delivery policy'),
 ]
 return result
if __name__=='__main__':
 with open(sys.argv[1],'rb') as f: data=f.read()
 with open(sys.argv[2],encoding='utf-8') as f:e=json.load(f)
 if not __debug__: raise RuntimeError('Audit assertions must remain enabled')
 print(json.dumps(validate_with_negative_controls(data,e),indent=2))
