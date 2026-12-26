import sys,zipfile,io,json,hashlib
from PIL import Image
def check(condition,label):
 if not condition: raise AssertionError(label)
ROOTS=('https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev')
load=json.loads
def check_main_binding(p,m,registry_blob):
 source=p['sourceCommit']; main=m['main']['commit']['sha']; h=m.get('history')
 if main==source:
  check(h is None,'unexpected historical metadata for original current audit');return
 check(isinstance(h,dict) and h.get('main')==main,'historical current main binding')
 check(registry_blob==h.get('registry')=='ea1322df4c5055b0bb62c40317b668050db9a65d','exact terminal historical registry blob')
 a=h['ancestry'];check(a['status']=='ahead' and a['behind_by']==0 and a['ahead_by']>0 and a['base_commit']['sha']==source and a['merge_base_commit']['sha']==source,'historical source must be ancestor of main')
def metadata(p,m,registry_blob):
 source=p['sourceCommit'];worker=p['workerVersion']
 for k,name,rid,attempt in [('deploy','Deploy TexasDefined production',p['deployRun'],p['deployAttempt']),('chrome','Football Batch053 12-school Chrome evidence (no graduation)',p['evidenceRun'],p['evidenceAttempt'])]:
  row=m[k]
  check((str(row['id']),str(row['run_attempt']),row['name'],row['head_sha'],row['head_branch'],row['status'],row['conclusion'],row['head_repository']['full_name'].lower())==(str(rid),str(attempt),name,source,'main','completed','success','keeptxred/texasdefined'),'exact current signed native run '+k)
 c=m['chrome'];event=c['event']
 check(event in ('workflow_run','workflow_dispatch') and c['path'].split('@')[0]=='.github/workflows/verify-football-b053-production.yml','Chrome workflow provenance')
 j=m['chromeJob'];check((str(j['id']),str(j['run_id']),str(j['run_attempt']),j['name'],j['conclusion'])==(str(p['chromeJobId']),str(p['evidenceRun']),str(p['evidenceAttempt']),'chrome','success'),'exact Chrome job')
 steps={x['name']:x['conclusion'] for x in j['steps']}
 check(len(steps)==len(j['steps']),'duplicate job steps')
 for k in ('Require 12 exact schools without registry promotion','Resolve exact live Worker to verified GitHub source SHA','Check out exact published source','Exercise the exact Chrome startup path offline before installing Chrome','Install isolated real Chrome driver','Verify 12 assigned Batch053 programs in real Chrome','Upload compact Batch053 machine evidence','Record original evidence artifact identity'):
  check(steps.get(k)=='success','step not passed: '+k)
 check(steps.get('Prevent repeat automatic evidence on unchanged pending registry')==('success' if event=='workflow_run' else 'skipped'),'exact auto/manual guard')
 check(steps.get('Require protected current main for evidence-only recovery')==('skipped' if event=='workflow_run' else 'success'),'exact manual guard')
 check_main_binding(p,m,registry_blob)
 led=m['ledger'];payload=load(led['payload']) if isinstance(led['payload'],str) else led['payload']
 check((str(led['id']),led['sha'],led['task'],led['environment'],payload['commit_sha'],payload['worker_version'],str(payload['source_run_id']),str(payload['source_run_attempt']))==(str(p['ledgerId']),source,'verified-worker-ledger','texasdefined-verified-worker',source,worker,str(p['deployRun']),str(p['deployAttempt'])),'signed Worker ledger binding')
 st=m['ledgerStatuses'][0]
 check((st['state'],st['environment'],st['environment_url'],st['description'])==('success','texasdefined-verified-worker',ROOTS[1],'Complete TexasDefined production verification passed'),'signed ledger status')
 art=m['artifact'];run=art['workflow_run']
 check((str(art['id']),art['name'],str(art['size_in_bytes']),art['digest'],art['expired'],str(run['id']),run['head_sha'],run['head_branch'])==(str(p['artifactId']),'football-b053-live-chrome-evidence',str(p['bytes']),'sha256:'+p['sha256'],False,str(p['evidenceRun']),source,'main'),'exact original artifact metadata')
 check(m['sourceBlobs']==p['sourceBlobs'],'current source blob drift')
p=json.load(open(sys.argv[2])); m=json.load(open(sys.argv[3])); registry_blob=None
if len(sys.argv)==5:
 rb=open(sys.argv[4],'rb').read(); registry_blob=hashlib.sha1(b'blob '+str(len(rb)).encode()+b'\x00'+rb).hexdigest()
metadata(p,m,registry_blob)
if m['main']['commit']['sha']!=p['sourceCommit']:
 import copy
 for mutate in [lambda bad:bad.update(history=None),lambda bad:bad['history'].update(registry='wrong'),lambda bad:bad['history']['ancestry'].update(behind_by=1),lambda bad:bad['history']['ancestry']['merge_base_commit'].update(sha='wrong')]:
  bad=copy.deepcopy(m);mutate(bad)
  try: check_main_binding(p,bad,registry_blob)
  except (AssertionError,KeyError,TypeError): pass
  else: raise AssertionError('bad historical main binding accepted')
if len(sys.argv)==5:
 reg=json.load(open(sys.argv[4])); b=reg['batch']; t=b['technicalAcceptance']; check(b['number']==53 and b['state']=='VERIFIED_BATCH_053_COMPLETE' and b['slugs']==p['sl'],'exact graduating roster'); check(reg['counts']['VERIFIED']==1284 and reg['counts']['NOT_REVIEWED']==8,'exact final counts'); check((t['sourceCommit'],t['worker'],t['deploymentRunId'],t['ledgerId'],t['chromeRunId'],t['artifactId'],t['artifactBytes'],t['artifactSha256'])==(p['sourceCommit'],p['workerVersion'],p['deployRun'],p['ledgerId'],p['evidenceRun'],p['artifactId'],p['bytes'],p['sha256']),'exact registry proof pins'); check([x['slug'] for x in reg['schoolRecords'] if x['status']=='NOT_REVIEWED']==['mesquite-ptaa','pathway-academy','pawnee','priddy','san-antonio-legacy','san-perlita','utopia','wilson'],'eight exact earlier holds'); check([x['slug'] for x in reg['schoolRecords'] if x['batch']==53 and x['status']=='VERIFIED' and x['actualProductionVerified'] is True]==p['sl'],'exact 12 graded rows')
import copy,re
e=p
raw=open(sys.argv[1],'rb').read()
assert len(raw)==p['bytes'] and hashlib.sha256(raw).hexdigest()==p['sha256']
z=zipfile.ZipFile(io.BytesIO(raw));n=z.namelist()
assert z.testzip() is None and len(n)==len(set(n))==37 and all('..' not in x.split('/') and not x.startswith('/') for x in n)
r=json.loads(z.read('b053-chrome-report.json'))
w=p['workerVersion'];origins={'https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'}
def semantic(r):
 assert (r['batch'],str(r['deployRun']),str(r['deployAttempt']),str(r['ledgerId']),r['sourceCommit'],r['workerVersion'],r['technicalOnly'],r['noGraduation'])== (53,str(p['deployRun']),str(p['deployAttempt']),str(p['ledgerId']),p['sourceCommit'],w,True,True)
 assert (str(r['evidenceRun']),str(r['evidenceAttempt']))==(str(p['evidenceRun']),str(p['evidenceAttempt']))
 assert r['schoolSlugs']==e['sl'] and not r['failures']
 pairs={(s,i) for s in e['sl'] for i in (320,390,1366)}
 for k in ('schoolChecks','identityChecks','screenshots'):
  assert len(r[k])==36 and {(a['slug'],a['width']) for a in r[k]}==pairs
 for k in ('openingOriginProof','closingOriginProof'):
  assert len(r[k])==2 and {a['origin'] for a in r[k]}==origins and all(a['status']==200 and a['workerVersion']==w for a in r[k])
 assert len(r['allenScoreControl'])==2 and {a['origin'] for a in r['allenScoreControl']}==origins and all((a['slug'],a['opponent'],a['score'],a['workerVersion'])==('allen','Odessa Permian','W 59-21',w) for a in r['allenScoreControl'])
 assert r['closingProof']['status']==200 and r['closingProof']['workerVersion']==w
 assert len(r['countyChecks'])==12 and {a['slug']:a['county'] for a in r['countyChecks']}=={s:'/county/'+v for s,v in e['county'].items()}
 assert all(a['pass'] is True and a['county']=='/county/'+e['county'][a['slug']] for k in ('schoolChecks','countyChecks') for a in r[k])
 assert len(e['sl'])==12 and set(e['sl'])==set(e['titles'])==set(e['schedules'])
 assert all(a['title']==e['titles'][a['slug']] and a['officialSchedule']==e['schedules'][a['slug']] for a in r['schoolChecks'])
 ids={}
 for a in r['identityChecks']:
  b=e['ids'][a['slug']];assert a['pass'] is True and a['mascot']==b['mascot'] and a['verifiedAt']==b['verifiedAt'] and a['visibleOfficialSourceUrl']==b['sourceUrl']
  assert a['heading'].endswith(' '+b['mascot']+' Football') and a['teamName'].endswith(' '+b['mascot'])
  assert ids.setdefault(a['slug'],(a['heading'],a['teamName']))==(a['heading'],a['teamName'])
 assert r['associationChecks']==[]
 assert len(e['eligible'])==6 and len(e['staged'])==6 and set(e['eligible']).isdisjoint(e['staged']) and set(e['eligible'])|set(e['staged'])==set(e['sl'])
 assert r['eligibilityManifestGitBlob']=='32f88377aecb637eda76323869aab5f061bce5e0' and r['manifestPolicy']==dict(eligible=e['eligible'],staged=e['staged'])
 assert len(r['googleDeliveryChecks'])==12 and {a['slug'] for a in r['googleDeliveryChecks']}==set(e['sl'])
 for a in r['googleDeliveryChecks']:
  b=a['slug'] in e['eligible'];assert a['indexableForGoogle']==b and ('noindex' in a['googlebot'].lower())==(not b) and 'noindex' not in a['robots'].lower()
  if 'noindex' in a['xRobots'].lower():assert not b and re.search(r'googlebot:\s*noindex',a['xRobots'],re.I)
 s=r['sitemapPolicy'];assert (s['googleEligible'],s['googleStaged'],s['googleFeed'],s['bingFeed'])==(len(e['eligible']),len(e['staged']),'/sitemap.xml','/sitemap-bing-football.xml')
semantic(r)
seen=set();pixels=set();names=set()
for a in r['screenshots']:
 k=a['path'].replace('artifacts/','',1);matches=[x for x in n if x.endswith(k)]
 assert len(matches)==1 and matches[0] not in names;names.add(matches[0])
 b=z.read(matches[0]);seen.add(hashlib.sha256(b).hexdigest())
 im=Image.open(io.BytesIO(b));assert im.format=='PNG' and im.width==a['width'] and im.height>=900;im.verify()
 im=Image.open(io.BytesIO(b));im.load();pixels.add(hashlib.sha256(im.tobytes()).hexdigest())
assert len(seen)==len(pixels)==len(names)==36
assert set(n)=={'b053-chrome-report.json'}|names
controls=[]
for field,f in [('worker',lambda x:x.update(workerVersion='wrong')),('identity',lambda x:x['identityChecks'][0].update(mascot='wrong')),('county',lambda x:x['countyChecks'][0].update(county='/county/wrong')),('eligibility',lambda x:x['manifestPolicy']['eligible'].pop()),('screenshot',lambda x:x['screenshots'].pop()),('unexpected-association',lambda x:x['associationChecks'].append({'slug':'wolfe-city','pass':True})),('title',lambda x:x['schoolChecks'][0].update(title='wrong')),('schedule',lambda x:x['schoolChecks'][0].update(officialSchedule='wrong'))]:
 bad=copy.deepcopy(r);f(bad)
 try: semantic(bad)
 except AssertionError: controls.append(field)
 else: raise AssertionError(field)
print(json.dumps(dict(bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),members=len(n),decoded=len(pixels),identities=12,counties=12,eligible=len(e['eligible']),staged=len(e['staged']),negatives=controls,worker=w,ledger=r['ledgerId'])))
