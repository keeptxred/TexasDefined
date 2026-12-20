#!/usr/bin/env python3
"""Offline independent audit of the ORIGINAL B037 Chrome ZIP and GitHub metadata.
Do not use an extracted/repacked archive for acceptance; only the actual GitHub ZIP.
No network, deployment, repository mutation, or indexing assertion is performed here.
"""
import copy, datetime, hashlib, io, json, re, sys, warnings, zipfile
from PIL import Image, PngImagePlugin

FIXED=json.loads(r'''{"batch":37,"sourceSha":"1ddc6373ff4d85f06d89bd7765be9aeb8492f31d","pendingRegistryBlob":"86150e6b5bf4fa116aed2619bbd1e3bc8d9f40b5","runnerBlob":"56ddacdd770b85787074ef7d898d33ac6a881bf1","workflowBlob":"e843adfe1ec5e7d3f618afeee2b5b2b5a37f807c","sl":["newton","nixon-smiley","nocona","normangee","north-crowley","north-dallas","north-forney","north-garland","north-mesquite","north-richland-hills-birdville","north-richland-hills-richland","northside-brandeis","northside-brennan","northside-clark","northside-harlan","northside-holmes","northside-jay","northside-marshall","northside-oconnor","northside-sotomayor","northside-stevens","northside-taft","northside-warren","northwest","northwest-eaton"],"county":{"newton":"newton","nixon-smiley":"gonzales","nocona":"montague","normangee":"leon","north-crowley":"tarrant","north-dallas":"dallas","north-forney":"kaufman","north-garland":"dallas","north-mesquite":"dallas","north-richland-hills-birdville":"tarrant","north-richland-hills-richland":"tarrant","northside-brandeis":"bexar","northside-brennan":"bexar","northside-clark":"bexar","northside-harlan":"bexar","northside-holmes":"bexar","northside-jay":"bexar","northside-marshall":"bexar","northside-oconnor":"bexar","northside-sotomayor":"bexar","northside-stevens":"bexar","northside-taft":"bexar","northside-warren":"bexar","northwest":"denton","northwest-eaton":"tarrant"},"ids":{"newton":{"mascot":"Eagles","sourceUrl":"https://newtonisd.net/91126_2","verifiedAt":"2026-12-17"},"nixon-smiley":{"mascot":"Mustangs","sourceUrl":"https://www.nixonsmiley.net/o/ns-high/live-feed","verifiedAt":"2026-12-17"},"nocona":{"mascot":"Indians","sourceUrl":"https://www.noconaisd.net/","verifiedAt":"2026-12-17"},"normangee":{"mascot":"Panthers","sourceUrl":"https://www.normangeeisd.org/page/panther-club","verifiedAt":"2026-12-17"},"north-crowley":{"mascot":"Panthers","sourceUrl":"https://www.crowleyisdtx.org/coachharris","verifiedAt":"2026-09-20"},"north-dallas":{"mascot":"Bulldogs","sourceUrl":"https://northdallas.dallasisd.org/our-school/about-north-dallas-high-school","verifiedAt":"2026-12-17"},"north-forney":{"mascot":"Falcons","sourceUrl":"https://www.forneyisd.net/departments/athletics/high-school-athletics","verifiedAt":"2026-09-19"},"north-garland":{"mascot":"Raiders","sourceUrl":"https://garlandisd.net/media/18378/download?inline=","verifiedAt":"2026-09-20"},"north-mesquite":{"mascot":"Stallions","sourceUrl":"https://northmesquitehighschool.mesquiteisd.org/who-we-are","verifiedAt":"2026-09-19"},"north-richland-hills-birdville":{"mascot":"Hawks","sourceUrl":"https://birdvillehigh.birdvilleschools.net/our-school","verifiedAt":"2026-12-17"},"north-richland-hills-richland":{"mascot":"Royals","sourceUrl":"https://richlandhigh.birdvilleschools.net/our-school","verifiedAt":"2026-12-17"},"northside-brandeis":{"mascot":"Broncos","sourceUrl":"https://www.nisd.net/o/brandeis/page/about","verifiedAt":"2026-12-17"},"northside-brennan":{"mascot":"Bears","sourceUrl":"https://www.nisd.net/brennan/about","verifiedAt":"2026-12-17"},"northside-clark":{"mascot":"Cougars","sourceUrl":"https://www.nisd.net/clark/services/college-and-career-go-center","verifiedAt":"2026-12-17"},"northside-harlan":{"mascot":"Hawks","sourceUrl":"https://www.nisd.net/harlan/extracurriculars/athletics","verifiedAt":"2026-12-17"},"northside-holmes":{"mascot":"Huskies","sourceUrl":"https://www.nisd.net/o/holmes/page/about","verifiedAt":"2026-12-17"},"northside-jay":{"mascot":"Mustangs","sourceUrl":"https://www.nisd.net/o/jay/page/about","verifiedAt":"2026-12-17"},"northside-marshall":{"mascot":"Rams","sourceUrl":"https://www.nisd.net/o/marshall/page/about","verifiedAt":"2026-12-17"},"northside-oconnor":{"mascot":"Panthers","sourceUrl":"https://www.nisd.net/oconnor/about","verifiedAt":"2026-12-17"},"northside-sotomayor":{"mascot":"Wildcats","sourceUrl":"https://www.nisd.net/sotomayor/about","verifiedAt":"2026-12-17"},"northside-stevens":{"mascot":"Falcons","sourceUrl":"https://www.nisd.net/o/stevens/page/about","verifiedAt":"2026-12-17"},"northside-taft":{"mascot":"Raiders","sourceUrl":"https://www.nisd.net/o/taft/page/about","verifiedAt":"2026-12-17"},"northside-warren":{"mascot":"Warriors","sourceUrl":"https://www.nisd.net/o/warren/page/about","verifiedAt":"2026-12-17"},"northwest":{"mascot":"Texans","sourceUrl":"https://nhs.nisdtx.org/our-school/about-us","verifiedAt":"2026-09-19"},"northwest-eaton":{"mascot":"Eagles","sourceUrl":"https://ehs.nisdtx.org/our-school/about-us","verifiedAt":"2026-09-19"}},"ready":["nixon-smiley","nocona","normangee","north-crowley","north-garland","north-richland-hills-birdville","northside-brandeis","northside-brennan","northside-harlan","northside-holmes","northside-jay","northside-oconnor","northside-sotomayor","northside-stevens","northside-taft","northside-warren","northwest","northwest-eaton"],"blob":"23b64dbdc2787f597a9a8bf3d0a15354f66081a7"}''')
ORIGINS={'https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'}
WIDTHS=(1366,390,320)
REPORT='b037-chrome-report.json'
PREFIX='b037-chrome-screenshots/'
ARTIFACT='football-b037-25-school-live-chrome-evidence'
DEPLOY_NAME='Deploy TexasDefined production'
CHROME_NAME='Football Batch037 25-school live Chrome evidence (no graduation)'
REQUIRED_STEPS={
 'Require 25 authored Batch037 guides without premature registry promotion',
 'Resolve exact live Worker to verified GitHub source SHA',
 'Check out exact published source',
 'Exercise the exact Chrome startup path offline before installing Chrome',
 'Verify all Batch037 schools and counties in real Chrome',
 'Upload compact Batch037 machine evidence',
 'Record original evidence artifact identity',
}
REPO='keeptxred/TexasDefined'
def check(condition,label):
 if not condition: raise AssertionError(label)
def unique_json(raw):
 def pairs(items):
  out={}
  for key,value in items:
   check(key not in out,'duplicate JSON key: '+str(key))
   out[key]=value
  return out
 return json.loads(raw,object_pairs_hook=pairs)
def as_id(value):
 check(type(value) is int and value>0 or isinstance(value,str) and re.fullmatch('[1-9][0-9]*',value),'invalid signed ID')
 return str(value)
def hex_digest(value):
 check(isinstance(value,str) and re.fullmatch('[a-f0-9]{64}',value),'invalid ZIP digest')
 return value
def sha(data):return hashlib.sha256(data).hexdigest()
def pins(e):
 check(set(e)==set(FIXED)|{'deployRun','deployAttempt','ledgerId','workerVersion','chromeRun','chromeAttempt','chromeJobId','artifactId','chromeArtifactBytes','artifactSha256'},'pin keys')
 for k,v in FIXED.items():check(e[k]==v,'fixed source pin mismatch: '+k)
 for k in ['deployRun','deployAttempt','ledgerId','chromeRun','chromeAttempt','chromeJobId','artifactId','chromeArtifactBytes']:as_id(e[k])
 check(type(e['chromeArtifactBytes']) is int,'artifact size must be integer')
 check(re.fullmatch('[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}',e['workerVersion'] or '') is not None,'invalid Worker pin')
 hex_digest(e['artifactSha256'])
 check(len(e['ready'])==18 and len(e['sl'])==25 and len(set(e['sl']))==25,'cohort counts')

def verify_signed_metadata(e,m):
 """Metadata must be exact, independent GitHub REST readbacks, not report assertions."""
 pins(e)
 source=e['sourceSha']; w=e['workerVersion']
 check(m['sourceCommit']['sha']==source,'source commit readback')
 files=m['sourceFiles']
 for path,blob in {
  'docs/football-authority/REGISTRY.json':e['pendingRegistryBlob'],
  'scripts/ci/verify-football-b037-production.mjs':e['runnerBlob'],
  '.github/workflows/verify-football-b037-production.yml':e['workflowBlob'],
  'src/data/high-school-football/google-index-eligibility.generated.json':e['blob'],
 }.items():
  check(files[path]['sha']==blob,'source exact file: '+path)
 d=m['deployRun']; c=m['chromeRun']
 for row,run,attempt,name in [(d,e['deployRun'],e['deployAttempt'],DEPLOY_NAME),(c,e['chromeRun'],e['chromeAttempt'],CHROME_NAME)]:
  check(as_id(row['id'])==as_id(run) and as_id(row['run_attempt'])==as_id(attempt),'run ID/attempt: '+name)
  check(row['name']==name and row['head_sha']==source and row['head_branch']=='main' and row['status']=='completed' and row['conclusion']=='success','protected run identity: '+name)
  check(row['head_repository']['full_name'].lower()==REPO.lower(),'run repository: '+name)
 check(c['event']=='workflow_run','Chrome is not ordinary workflow-run evidence')
 check(c['path'].split('@')[0]=='.github/workflows/verify-football-b037-production.yml','Chrome workflow path')
 jobs=m['chromeJobs']['jobs']
 job=[j for j in jobs if as_id(j['id'])==as_id(e['chromeJobId'])]
 check(len(job)==1 and job[0]['name']=='chrome' and job[0]['conclusion']=='success','Chrome job identity')
 j=job[0];check(as_id(j['run_id'])==as_id(e['chromeRun']) and as_id(j['run_attempt'])==as_id(e['chromeAttempt']),'Chrome job run/attempt')
 check(REQUIRED_STEPS <= {x['name'] for x in j['steps'] if x['conclusion']=='success'},'required Chrome steps')
 ledger=m['ledger']
 check(as_id(ledger['id'])==as_id(e['ledgerId']) and ledger['sha']==source and ledger['environment']=='texasdefined-verified-worker' and ledger['task']=='verified-worker-ledger','ledger identity')
 p=ledger['payload'];p=unique_json(p) if isinstance(p,str) else p
 check(p['commit_sha']==source and p['worker_version']==w and as_id(p['source_run_id'])==as_id(e['deployRun']) and as_id(p['source_run_attempt'])==as_id(e['deployAttempt']),'ledger payload')
 statuses=m['ledgerStatuses']
 check(isinstance(statuses,list) and len(statuses)>=1,'missing ledger status')
 st=statuses[0]
 check(st['state']=='success' and st['environment']=='texasdefined-verified-worker' and st['environment_url']=='https://texasdefined-site.freddy-coppola.workers.dev' and st['description']=='Complete TexasDefined production verification passed','ledger latest status')
 a=m['artifact'];ar=a['workflow_run']
 check(as_id(a['id'])==as_id(e['artifactId']) and a['name']==ARTIFACT and a['expired'] is False,'original artifact identity')
 check(type(a['size_in_bytes']) is int and a['size_in_bytes']==e['chromeArtifactBytes'] and a['digest']=='sha256:'+e['artifactSha256'],'original artifact size/digest')
 check(as_id(ar['id'])==as_id(e['chromeRun']) and ar['head_sha']==source and ar['head_branch']=='main','artifact workflow run')
 return True

def audit(data,e):
 pins(e);h=sha(data)
 check(len(data)==e['chromeArtifactBytes'] and h==e['artifactSha256'],'original ZIP bytes/digest')
 sl=e['sl'];pairs={(s,v) for s in sl for v in WIDTHS}
 expected={REPORT}|{PREFIX+s+'-'+str(v)+'.png' for s,v in pairs}
 with zipfile.ZipFile(io.BytesIO(data)) as z:
  n=z.namelist();check(len(n)==len(set(n))==76 and set(n)==expected,'exact unique ZIP members')
  check(all(not x.startswith('/') and '..' not in x.split('/') and '\\' not in x for x in n),'ZIP unsafe path')
  check(all(not x.is_dir() and not (x.flag_bits&1) for x in z.infolist()),'ZIP directories/encryption')
  r=unique_json(z.read(REPORT));w=e['workerVersion']
  check(r['batch']==37 and r['technicalOnly'] is True and r['sourceCommit']==e['sourceSha'] and r['workerVersion']==w,'report source/Worker/batch')
  for report,pin in [('deployRun','deployRun'),('deployAttempt','deployAttempt'),('ledgerId','ledgerId'),('evidenceRun','chromeRun'),('evidenceAttempt','chromeAttempt')]:
   check(as_id(r[report])==as_id(e[pin]),'report '+report)
  check(r['schoolSlugs']==sl and r['failures']==[],'exact ordered school list and no failures')
  for k in ('schoolChecks','identityChecks','screenshots'):
   check(len(r[k])==75 and {(x['slug'],x['width']) for x in r[k]}==pairs and all(type(x['width']) is int for x in r[k]),'exact viewport rows '+k)
  for k in ('openingOriginProof','closingOriginProof'):
   check(len(r[k])==2 and {x['origin'] for x in r[k]}==ORIGINS and all(x['status']==200 and x['workerVersion']==w for x in r[k]),'exact both origins '+k)
  controls=r['allenScoreControl']
  check(len(controls)==2 and {x['origin'] for x in controls}==ORIGINS,'Allen both origin rows')
  check(all(x['slug']=='allen' and x['opponent']=='Odessa Permian' and x['score']=='W 59-21' and x['workerVersion']==w for x in controls),'exact Allen historical control')
  check(r['closingProof']['status']==200 and r['closingProof']['workerVersion']==w,'closing pinned Worker')
  check(len(r['countyChecks'])==25 and {x['slug']:x['county'] for x in r['countyChecks']}=={s:'/county/'+v for s,v in e['county'].items()},'exact reciprocal county cases')
  check(all(x['pass'] is True and x['county']=='/county/'+e['county'][x['slug']] for k in ('countyChecks','schoolChecks') for x in r[k]),'passed exact county/viewport')
  names={}
  for x in r['identityChecks']:
   y=e['ids'][x['slug']]
   check(x['pass'] is True and all(x[k]==y[k] for k in ('mascot','verifiedAt')) and x['visibleOfficialSourceUrl']==y['sourceUrl'],'exact identity/source/date: '+x['slug'])
   check(x['heading'].endswith(' '+y['mascot']+' Football') and x['teamName'].endswith(' '+y['mascot']),'mascot visible/schema: '+x['slug'])
   check(names.setdefault(x['slug'],(x['heading'],x['teamName']))==(x['heading'],x['teamName']),'viewport identity drift: '+x['slug'])
  check(r['manifestPolicy']==dict(eligible=e['ready'],staged=[x for x in sl if x not in e['ready']]) and r['eligibilityManifestGitBlob']==e['blob'],'unchanged ordered manifest')
  check(len(r['googleDeliveryChecks'])==25 and {x['slug'] for x in r['googleDeliveryChecks']}==set(sl),'exact 25 delivery cases')
  for x in r['googleDeliveryChecks']:
   b=x['slug'] in e['ready'];nt=lambda v: bool(re.search(r'\bnoindex\b',v,re.I))
   check(x['indexableForGoogle'] is b and nt(x['googlebot'])==(not b) and not nt(x['robots']),'Googlebot/Bing policy '+x['slug'])
   if nt(x['xRobots']):
    check(not b and len(re.findall(r'googlebot:\s*noindex\b',x['xRobots'],re.I))==len(re.findall(r'\bnoindex\b',x['xRobots'],re.I)),'generic X-Robots noindex '+x['slug'])
  sp=r['sitemapPolicy'];check((sp['googleEligible'],sp['googleStaged'],sp['googleFeed'],sp['bingFeed'])==(18,7,'/sitemap.xml','/sitemap-bing-football.xml'),'exact 18/7 sitemap delivery')
  def stamp(v): return datetime.datetime.fromisoformat(v.replace('Z','+00:00'))
  check(stamp(r['closingProof']['checkedAt'])>=stamp(sp['checkedAt']),'closing proof predates sitemap')
  encoded=set();decoded=set()
  with warnings.catch_warnings():
   warnings.simplefilter('error',Image.DecompressionBombWarning)
   for x in r['screenshots']:
    sn=x['slug']+'-'+str(x['width'])+'.png'
    check(x['path']=='artifacts/'+PREFIX+sn,'exact screenshot report path')
    raw=z.read(PREFIX+sn);h2=sha(raw)
    check(h2 not in encoded and raw.startswith(bytes.fromhex('89504e470d0a1a0a')),'duplicate or invalid PNG bytes')
    encoded.add(h2)
    with Image.open(io.BytesIO(raw)) as im:
     check(im.format=='PNG' and im.size[0]==x['width'] and im.height>=900,'PNG size/format')
     im.verify()
    with Image.open(io.BytesIO(raw)) as im:
     im.load()
     with im.convert('RGBA') as pixels:
      pixel_digest=sha(str(pixels.size).encode()+b'\0'+pixels.tobytes())
     check(pixel_digest not in decoded,'duplicate decoded PNG pixels')
     decoded.add(pixel_digest)
  check(len(encoded)==len(decoded)==75,'75 distinct fully decoded PNGs')
  # Every exact member was fully read with ZipFile's CRC verification.
 return dict(auditPass=True,batch=37,sourceSha=e['sourceSha'],workerVersion=w,artifactId=e['artifactId'],bytes=len(data),sha256=h,viewports=75,identities=len(names),countyCases=25,googlePolicyCases=25,png=len(encoded),decodedUnique=len(decoded),eligible=18,staged=7,opening=r['openingOriginProof'],closing=r['closingOriginProof'])

def validate_with_negative_controls(data,e,m):
 result=audit(data,e);check(verify_signed_metadata(e,m),'signed metadata');result['signedMetadataPass']=True
 result['signedMetadata']={key:e[key] for key in ('deployRun','deployAttempt','ledgerId','chromeRun','chromeAttempt','chromeJobId','artifactId')}
 result['technicalOnly']=True
 def reject(fn,label):
  try: fn()
  except (AssertionError,KeyError,TypeError,ValueError,zipfile.BadZipFile,OSError,Image.DecompressionBombWarning):return label
  raise AssertionError('Accepted invalid control: '+label)
 def altered(field,value):
  p=copy.deepcopy(e);p[field]=value;return p
 with zipfile.ZipFile(io.BytesIO(data)) as src:
  original=[(n,src.read(n)) for n in src.namelist()]
 def rebuild(rows):
  dest=io.BytesIO()
  with warnings.catch_warnings():
   warnings.simplefilter('ignore',UserWarning)
   with zipfile.ZipFile(dest,'w',compression=zipfile.ZIP_STORED) as z:
    for name,raw in rows:z.writestr(name,raw)
  return dest.getvalue()
 def mutated_archive(rows,label):
  b=rebuild(rows);p={**e,'chromeArtifactBytes':len(b),'artifactSha256':sha(b)}
  return reject(lambda:audit(b,p),label)
 def bad_report(change,label):
  rows=list(original);i=next(i for i,(n,_) in enumerate(rows) if n==REPORT)
  r=unique_json(rows[i][1]);change(r);rows[i]=(REPORT,json.dumps(r).encode())
  return mutated_archive(rows,label)
 def bad_entries(change,label):
  rows=list(original);change(rows);return mutated_archive(rows,label)
 def bad_meta(change,label):
  copy_meta=copy.deepcopy(m);change(copy_meta)
  return reject(lambda:verify_signed_metadata(e,copy_meta),label)
 sid=e['sl'][0]
 first_name=PREFIX+sid+'-1366.png';second_name=PREFIX+e['sl'][1]+'-1366.png'
 def repeat_pixel(rows):
  source=next(raw for n,raw in rows if n==first_name)
  buff=io.BytesIO()
  with Image.open(io.BytesIO(source)) as im:
   im.load();meta=PngImagePlugin.PngInfo();meta.add_text('Independent negative control','different PNG bytes, same decoded pixels');im.save(buff,format='PNG',pnginfo=meta)
  other=buff.getvalue();check(other!=source,'negative control must alter bytes')
  i=next(i for i,(n,_) in enumerate(rows) if n==second_name);rows[i]=(second_name,other)
 def replace_image(rows):
  i=next(i for i,(n,_) in enumerate(rows) if n==first_name)
  rows[i]=(first_name,bytes.fromhex('89504e470d0a1a0a')+b'not a PNG')
 result['negativeControls']=[
  reject(lambda:audit(data[:-1]+bytes([data[-1]^1]),e),'original ZIP digest'),
  reject(lambda:audit(data,altered('sl',list(reversed(e['sl'])))),'exact cohort order'),
  reject(lambda:audit(data,altered('county',{**e['county'],sid:'audit-wrong'})),'fixed county pin'),
  reject(lambda:audit(data,altered('ids',{**e['ids'],sid:{**e['ids'][sid],'mascot':'Audit Negative Control'}})),'fixed identity pin'),
  bad_entries(lambda rows: rows.__setitem__(1,rows[2]),'duplicate ZIP member'),
  bad_entries(lambda rows: rows.__setitem__(1,('../wrong.png',rows[1][1])),'unsafe ZIP path'),
  bad_report(lambda r:r['schoolChecks'].pop(),'missing viewport row'),
  bad_report(lambda r:r['schoolChecks'].__setitem__(0,r['schoolChecks'][1]),'duplicate viewport row'),
  bad_report(lambda r:r['openingOriginProof'][0].__setitem__('workerVersion','wrong-worker'),'wrong opening Worker'),
  bad_report(lambda r:r['closingOriginProof'][0].__setitem__('workerVersion','wrong-worker'),'wrong closing Worker'),
  bad_report(lambda r:r.__setitem__('sourceCommit','wrong-source'),'wrong source'),
  bad_report(lambda r:r['allenScoreControl'][0].__setitem__('score','W 59-22'),'wrong Allen final'),
  bad_report(lambda r:r['identityChecks'][0].__setitem__('visibleOfficialSourceUrl','https://example.invalid'),'wrong mascot source'),
  bad_report(lambda r:r['countyChecks'][0].__setitem__('county','/county/wrong'),'wrong county reciprocal'),
  bad_report(lambda r:r['googleDeliveryChecks'][0].__setitem__('robots','noindex, follow'),'generic noindex'),
  bad_report(lambda r:r['googleDeliveryChecks'][0].__setitem__('indexableForGoogle',not r['googleDeliveryChecks'][0]['indexableForGoogle']),'wrong Google eligibility'),
  bad_report(lambda r:r['screenshots'][0].__setitem__('path','wrong.png'),'wrong report screenshot path'),
  bad_entries(replace_image,'invalid PNG decode'),
  bad_entries(repeat_pixel,'same decoded pixels, distinct PNG bytes'),
  bad_meta(lambda x:x['deployRun'].__setitem__('head_sha','wrong'),'wrong signed deploy source'),
  bad_meta(lambda x:x['chromeRun'].__setitem__('run_attempt',999999),'wrong Chrome attempt'),
  bad_meta(lambda x:next(j for j in x['chromeJobs']['jobs'] if as_id(j['id'])==as_id(e['chromeJobId'])).__setitem__('conclusion','failure'),'failed Chrome job'),
  bad_meta(lambda x:x['ledgerStatuses'][0].__setitem__('state','failure'),'failed verified ledger'),
  bad_meta(lambda x:x['artifact'].__setitem__('digest','sha256:'+'0'*64),'wrong original artifact digest'),
 ]
 return result

if __name__=='__main__':
 check(len(sys.argv)==4,'usage: audit ZIP PINS_JSON GITHUB_METADATA_JSON')
 with open(sys.argv[1],'rb') as f:data=f.read()
 with open(sys.argv[2],encoding='utf-8') as f:e=unique_json(f.read())
 with open(sys.argv[3],encoding='utf-8') as f:m=unique_json(f.read())
 print(json.dumps(validate_with_negative_controls(data,e,m),indent=2))


