import sys,zipfile,io,json,hashlib
from PIL import Image
def check(condition,label):
 if not condition: raise AssertionError(label)
ROOTS=('https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev')
load=json.loads
def metadata(p,m):
 source=p['sourceCommit'];worker=p['workerVersion']
 for k,name,rid,attempt in [('deploy','Deploy TexasDefined production',p['deployRun'],p['deployAttempt']),('chrome','Football Batch045 23 normal and two held-status Chrome evidence (no graduation)',p['evidenceRun'],p['evidenceAttempt'])]:
  row=m[k]
  check((str(row['id']),str(row['run_attempt']),row['name'],row['head_sha'],row['head_branch'],row['status'],row['conclusion'],row['head_repository']['full_name'].lower())==(str(rid),str(attempt),name,source,'main','completed','success','keeptxred/texasdefined'),'exact current signed native run '+k)
 c=m['chrome'];event=c['event']
 check(event in ('workflow_run','workflow_dispatch') and c['path'].split('@')[0]=='.github/workflows/verify-football-b045-production.yml','Chrome workflow provenance')
 j=m['chromeJob'];check((str(j['id']),str(j['run_id']),str(j['run_attempt']),j['name'],j['conclusion'])==(str(p['chromeJobId']),str(p['evidenceRun']),str(p['evidenceAttempt']),'chrome','success'),'exact Chrome job')
 steps={x['name']:x['conclusion'] for x in j['steps']}
 check(len(steps)==len(j['steps']),'duplicate job steps')
 for k in ('Require 25 exact reservations; 23 ordinary and two held without registry promotion','Resolve exact live Worker to verified GitHub source SHA','Check out exact published source','Exercise the exact Chrome startup path offline before installing Chrome','Install isolated real Chrome driver','Verify 23 ordinary and two held Batch045 programs in real Chrome','Upload compact Batch045 machine evidence','Record original evidence artifact identity'):
  check(steps.get(k)=='success','step not passed: '+k)
 check(steps.get('Prevent repeat automatic evidence on unchanged pending registry')==('success' if event=='workflow_run' else 'skipped'),'exact auto/manual guard')
 check(steps.get('Require protected current main for evidence-only recovery')==('skipped' if event=='workflow_run' else 'success'),'exact manual guard')
 check(m['main']['commit']['sha']==source,'current main changed')
 led=m['ledger'];payload=load(led['payload']) if isinstance(led['payload'],str) else led['payload']
 check((str(led['id']),led['sha'],led['task'],led['environment'],payload['commit_sha'],payload['worker_version'],str(payload['source_run_id']),str(payload['source_run_attempt']))==(str(p['ledgerId']),source,'verified-worker-ledger','texasdefined-verified-worker',source,worker,str(p['deployRun']),str(p['deployAttempt'])),'signed Worker ledger binding')
 st=m['ledgerStatuses'][0]
 check((st['state'],st['environment'],st['environment_url'],st['description'])==('success','texasdefined-verified-worker',ROOTS[1],'Complete TexasDefined production verification passed'),'signed ledger status')
 art=m['artifact'];run=art['workflow_run']
 check((str(art['id']),art['name'],str(art['size_in_bytes']),art['digest'],art['expired'],str(run['id']),run['head_sha'],run['head_branch'])==(str(p['artifactId']),'football-b045-live-chrome-evidence',str(p['bytes']),'sha256:'+p['sha256'],False,str(p['evidenceRun']),source,'main'),'exact original artifact metadata')
 check(m['sourceBlobs']==p['sourceBlobs'],'current source blob drift')
p=json.load(open(sys.argv[2])); exact_pins=p; m=json.load(open(sys.argv[3])); metadata(p,m)
raw=open(sys.argv[1],'rb').read()
assert len(raw)==p['bytes'] and hashlib.sha256(raw).hexdigest()==p['sha256']
z=zipfile.ZipFile(io.BytesIO(raw)); n=z.namelist()
assert z.testzip() is None and len(n)==len(set(n))==107 and all('..' not in x.split('/') and not x.startswith('/') for x in n)
a,b=[json.loads(z.read(next(x for x in n if x.endswith(k)))) for k in ('b045-chrome-report.json','b045-held-chrome-report.json')]
for r in (a,b):
 assert str(r['deployRun'])==str(p['deployRun']) and str(r['evidenceRun'])==str(p['evidenceRun'])
 assert r['sourceCommit']==p['sourceCommit']
 assert r['technicalOnly'] and r['noGraduation'] and not r['failures']
 assert all(r[k]==a[k] for k in ('evidenceAttempt','deployAttempt','ledgerId','workerVersion'))
for report in (a,b):
 for k in ('workerVersion','ledgerId','deployAttempt','evidenceAttempt'):
  assert str(report[k])==str(p[k])
w=a['workerVersion']; origins={'https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'}
for p in (a['openingOriginProof'],a['closingOriginProof'],b['opening'],b['closing']):
 assert len(p)==2 and {x['origin'] for x in p}==origins and all(x['status']==200 and x['workerVersion']==w for x in p)
assert {x['origin'] for x in a['allenScoreControl']}==origins and all((x['slug'],x['opponent'],x['score'],x['workerVersion'])==('allen','Odessa Permian','W 59-21',w) for x in a['allenScoreControl'])
s=a['schoolSlugs']; widths={320,390,1366}; assert len(set(s))==23 and a['heldSlugs']==['san-antonio-legacy','san-perlita'] and set(a['assignedSlugs'])==set(s)|{'san-antonio-legacy','san-perlita'}
pairs={(x,y) for x in s for y in widths}
for key in ('screenshots','schoolChecks','identityChecks'):
 assert len(a[key])==69 and {(x['slug'],x['width']) for x in a[key]}==pairs
assert len(a['countyChecks'])==23 and {x['slug'] for x in a['countyChecks']}==set(s)
assert all(x['pass'] for k in ('schoolChecks','identityChecks','countyChecks') for x in a[k])
assert a['eligibilityManifestGitBlob']==exact_pins['manifestGitBlob']
# Insert immediately before p=a['manifestPolicy']; first restore p overwritten by the old origin loop.
p=exact_pins
def verify_semantics(a,b,p):
 check(a['schoolSlugs']==p['ordinaryOrder'],'exact ordered school assignment')
 check(a['assignedSlugs']==p['assignedOrder'],'exact ordered full assignment')
 for row in a['identityChecks']:
  w=p['expectedIdentity'][row['slug']]
  check(row['mascot']==w['mascot'] and row['visibleOfficialSourceUrl']==w['sourceUrl'] and row['verifiedAt']==w['verifiedAt'],'exact identity/source/date')
  check(row['heading'].endswith(' '+w['mascot']+' Football') and row['teamName'].endswith(' '+w['mascot']),'exact visible and structured team identity')
 for row in a['schoolChecks']+a['countyChecks']:
  check(row['county']==p['expectedCounties'][row['slug']],'exact county')
 check(a['manifestPolicy']['eligible']==p['expectedEligible'],'exact manifest split')
 check(a['manifestPolicy']['staged']==[s for s in p['ordinaryOrder'] if s not in p['expectedEligible']],'exact staged split')
 for row in a['googleDeliveryChecks']:
  staged=row['slug'] not in p['expectedEligible']
  check(('noindex' in row['googlebot'].lower())==staged and 'noindex' not in row['robots'].lower(),'exact crawler directives')
  check('noindex' not in row['xRobots'].lower() or (staged and 'googlebot:' in row['xRobots'].lower()),'exact x-robots directives')
 check({(s['origin'],s['feed']) for s in b['sitemaps']}=={(o,feed) for o in ROOTS for feed in ('/sitemap.xml','/sitemap-bing-football.xml')},'exact sitemap feeds')
 check(all(s['locCount']>0 and s['workerVersion']==p['workerVersion'] for s in b['sitemaps']),'exact sitemap provenance')
 paths=set(p['heldPaths'])
 check({(x['origin'],x['width'],x['path']) for x in b['checks']}=={(o,w,path) for o in ROOTS for w in (320,390,1366) for path in paths},'exact all held/support cases')
 for x in b['checks']:
  if x['disposition']=='STATUS_ONLY_NOT_REVIEWED':
   check(x['slug'] in p['heldSources'] and x['sourceUrls']==p['heldSources'][x['slug']] and x['globalNoindex'] and x['googleNoindex'] and not any(x[k] for k in ('activeSeason','teamSchema','faqSchema')),'exact held source and no active payload')
   check(isinstance(x['rawHash'],str) and len(x['rawHash'])==64,'exact held raw SSR hash')
 check({x['slug'] for x in b['checks'] if x['disposition']=='STATUS_ONLY_NOT_REVIEWED'}==set(p['heldSources']),'both distinct holds')

verify_semantics(a,b,p)
from copy import deepcopy
for side,key,field,value in [('a','identityChecks','mascot','forged'),('a','identityChecks','visibleOfficialSourceUrl','https://invalid.invalid'),('a','schoolChecks','county','/county/forged'),('b','sitemaps','feed','/forged.xml'),('a','googleDeliveryChecks','robots','noindex'),('b','checks','path','/forged')]:
 aa,bb=deepcopy(a),deepcopy(b)
 (aa if side=='a' else bb)[key][0][field]=value
 try:
  verify_semantics(aa,bb,p)
 except AssertionError: continue
 raise AssertionError('mutation accepted: '+field)

p=a['manifestPolicy']; assert len(p['eligible'])==15 and len(p['staged'])==8 and set(s)==set(p['eligible'])|set(p['staged'])
assert len(a['googleDeliveryChecks'])==23 and {x['slug'] for x in a['googleDeliveryChecks']}==set(s) and all(x['indexableForGoogle']==(x['slug'] in p['eligible']) for x in a['googleDeliveryChecks'])
assert len(b['checks'])==36 and {(x['origin'],x['width']) for x in b['checks']}=={(o,w) for o in origins for w in widths}
assert len({(x['origin'],x['width'],x['path']) for x in b['checks']})==36 and all(x['pass'] and x['status']==200 and x['workerVersion']==w for x in b['checks'])
held=[x for x in b['checks'] if x['disposition']=='STATUS_ONLY_NOT_REVIEWED']; assert len(held)==12 and all(x['slug'] in ('san-antonio-legacy','san-perlita') and x['googleNoindex'] and x['globalNoindex'] and not any(x[k] for k in ('activeSeason','teamSchema','faqSchema')) for x in held)
assert len(b['sitemaps'])==4
normal=set(); all_names=set()
for row,key,unique in [(x,'path',True) for x in a['screenshots']]+[(x,'screenshot',False) for x in b['checks']]:
 path=row[key].replace('artifacts/','',1); opts=[x for x in n if x.endswith(path)]
 assert len(opts)==1 and opts[0] not in all_names; all_names.add(opts[0]); data=z.read(opts[0])
 im=Image.open(io.BytesIO(data)); assert im.format=='PNG' and im.width==row['width'] and im.height>=900; im.verify()
 im=Image.open(io.BytesIO(data)); im.load()
 if unique: normal.add(hashlib.sha256(im.tobytes()).hexdigest())
assert len(all_names)==105 and len(normal)==69
assert set(n)==all_names|{next(x for x in n if x.endswith('b045-chrome-report.json')),next(x for x in n if x.endswith('b045-held-chrome-report.json'))}
print(json.dumps(dict(bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),worker=w,ledger=a['ledgerId'],normal=69,holds=12,support=24,eligible=p['eligible'],staged=p['staged'])))
