import hashlib, io, json, re, sys, zipfile
from PIL import Image
ROOTS=['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev']
WIDTHS=(1366,390,320)
PREFIX='/texas-high-school-football-teams/'
HELD=['pathway-academy','pawnee']
SUPPORT=['/county/howard','/county/bee','/texas-high-school-football-districts/2a-division-ii-district-3','/texas-high-school-football-districts/1a-division-ii-district-16',PREFIX+'mesquite-ptaa','/texas-high-school-football-teams']
ELIGIBLE="panhandle paradise paris paris-chisum parish-episcopal pasadena pasadena-dobie pasadena-memorial pasadena-rayburn pasadena-south-houston pattonville-prairiland pearland pearland-dawson pearsall peaster pecos penelope perryton petersburg".split()
STAGED="pampa paris-north-lamar perrin-whitt petrolia".split()
REPORTS={'b039-chrome-report.json','b039-held-chrome-report.json','b039-combined-evidence.json'}
def sha(b): return hashlib.sha256(b).hexdigest()
def check(x,text):
 if not x: raise AssertionError(text)
def load(b):
 def keys(seq):
  d=dict(seq); check(len(d)==len(seq),'duplicate JSON keys');return d
 return json.loads(b,object_pairs_hook=keys)
def eqkeys(g,e):
 g=list(g);e=list(e);check(len(g)==len(set(g)) and set(g)==set(e),'missing, duplicate or foreign case')
def proof(rows,worker):
 eqkeys((x['origin'] for x in rows),ROOTS);check(all(x['status']==200 and x['workerVersion']==worker for x in rows),'origin drift')
def metadata(p,m):
 source=p['sourceCommit'];w=p['workerVersion']
 for k, name, id, attempt in [('deploy','Deploy TexasDefined production',p['deployRun'],p['deployAttempt']),('chrome','Football Batch039 normal and held-status Chrome evidence (no graduation)',p['evidenceRun'],p['evidenceAttempt'])]:
  row=m[k];check((str(row['id']),str(row['run_attempt']),row['name'],row['head_sha'],row['head_branch'],row['status'],row['conclusion'],row['head_repository']['full_name'].lower())==(str(id),str(attempt),name,source,'main','completed','success','keeptxred/texasdefined'),'run identity '+k)
 check(m['chrome']['event']=='workflow_dispatch' and m['chrome']['path'].split('@')[0]=='.github/workflows/verify-football-b039-production.yml','manual exact protected Chrome only')
 j=m['chromeJob'];check((str(j['id']),str(j['run_id']),str(j['run_attempt']),j['name'],j['conclusion'])==(str(p['chromeJobId']),str(p['evidenceRun']),str(p['evidenceAttempt']),'chrome','success'),'job identity')
 required={'Require 23 normal guides and two held status candidates without registry promotion','Require protected current main for evidence-only recovery','Resolve exact live Worker to verified GitHub source SHA','Check out exact published source','Exercise the exact Chrome startup path offline before installing Chrome','Verify 23 normal and two held Batch039 programs in real Chrome','Upload compact Batch039 machine evidence','Record original evidence artifact identity'}
 check(next((x['conclusion'] for x in j['steps'] if x['name']=='Prevent repeat automatic evidence on unchanged pending registry'),None)=='skipped','expected manual auto-only skip')
 check(m['main']['commit']['sha']==source,'current main')
 check(required <= {x['name'] for x in j['steps'] if x['conclusion']=='success'},'required workflow steps')
 led=m['ledger'];lp=load(led['payload']) if isinstance(led['payload'],str) else led['payload']
 check((str(led['id']),led['sha'],led['task'],led['environment'],lp['commit_sha'],lp['worker_version'],str(lp['source_run_id']),str(lp['source_run_attempt']))==(str(p['ledgerId']),source,'verified-worker-ledger','texasdefined-verified-worker',source,w,str(p['deployRun']),str(p['deployAttempt'])),'ledger binding')
 st=m['ledgerStatuses'][0]
 check(st['state']=='success' and st['environment']=='texasdefined-verified-worker' and st['environment_url']==ROOTS[1] and st['description']=='Complete TexasDefined production verification passed','signed ledger status')
 t=m['artifact']; ar=t['workflow_run']
 check((t['id'],t['name'],t['size_in_bytes'],t['digest'],t['expired'],str(ar['id']),ar['head_sha'],ar['head_branch'])==(p['artifactId'],'football-b039-normal-and-held-live-chrome-evidence',p['bytes'],'sha256:'+p['sha256'],False,str(p['evidenceRun']),source,'main'),'exact original artifact metadata')
 check(m['sourceBlobs']==p['sourceBlobs'],'source immutable blobs')
def verify_reports(a,b,c,p):
 roster=p['assigned']; ordinary=[s for s in roster if s not in HELD];need=[(s,w) for s in ordinary for w in WIDTHS]
 check(len(set(roster))==25 and len(ordinary)==23 and set(ordinary)==set(ELIGIBLE+STAGED),'roster/eligibility')
 check(a['batch']==39 and a['assignedSlugs']==roster and a['schoolSlugs']==ordinary and a['heldSlugs']==HELD,'exact ordered cohort')
 check(a['scope']=='23 normal candidates only; held evidence separate' and b['scope']=='B039-held-status-only','scope')
 for report in (a,b,c):
  check(report['technicalOnly'] is True and report['noGraduation'] is True,'no graduation waiver')
  for key in ('sourceCommit','workerVersion','deployRun','deployAttempt','ledgerId','evidenceRun','evidenceAttempt'):
   check(str(report[key])==str(p[key]),'report pin '+key)
 check(a['failures']==[] and b['failures']==[],'report failures')
 for rows in (a['openingOriginProof'],a['closingOriginProof'],b['opening'],b['closing']):proof(rows,p['workerVersion'])
 eqkeys((x['origin'] for x in a['allenScoreControl']),ROOTS)
 check(all(x['slug']=='allen' and x['score']=='W 59-21' and x['opponent']=='Odessa Permian' and x['workerVersion']==p['workerVersion'] for x in a['allenScoreControl']),'Allen continuity')
 for k in ('schoolChecks','identityChecks','screenshots'):eqkeys(((x['slug'],x['width']) for x in a[k]),need)
 for x in a['identityChecks']:
  y=p['identities'][x['slug']]
  check(x['pass'] is True and x['mascot']==y['mascot'] and x['visibleOfficialSourceUrl']==y['sourceUrl'] and x['verifiedAt']==y['verifiedAt'] and x['heading'].endswith(' '+y['mascot']+' Football') and x['teamName'].endswith(' '+y['mascot']),'identity '+x['slug'])
 for k in ('schoolChecks','countyChecks'):
  if k=='countyChecks':eqkeys((x['slug'] for x in a[k]),ordinary)
  check(all(x['pass'] is True and x['county']=='/county/'+p['counties'][x['slug']] for x in a[k]),'county/viewport '+k)
 eqkeys((x['slug'] for x in a['googleDeliveryChecks']),ordinary)
 for x in a['googleDeliveryChecks']:
  ok=x['slug'] in ELIGIBLE
  check(x['indexableForGoogle'] is ok and ('noindex' in x['googlebot'].lower()) is (not ok) and 'noindex' not in x['robots'].lower(),'Google classification')
  check('noindex' not in x['xRobots'].lower() or (not ok and re.search(r'googlebot:\s*noindex',x['xRobots'],re.I)),'generic X-robots noindex')
 check(a['eligibilityManifestGitBlob']=='23b64dbdc2787f597a9a8bf3d0a15354f66081a7' and a['manifestPolicy']=={'eligible':ELIGIBLE,'staged':STAGED},'manifest policy')
 eqkeys(((x['origin'],x['path'],x['width']) for x in b['checks']),((o,s,w) for o in ROOTS for s in [*(PREFIX+t for t in HELD),*SUPPORT] for w in WIDTHS))
 for x in b['checks']:
  check(x['pass'] is True and x['status']==200 and x['workerVersion']==p['workerVersion'] and (bool(re.fullmatch(r'[a-f0-9]{64}',x['rawHash'] or '')) if x['path'] in (PREFIX+t for t in HELD) else x['rawHash'] is None),'held/support live check')
  if x['path'] in (PREFIX+t for t in HELD):
   h=x['slug'];check(x['path']==PREFIX+h and h in HELD and x['disposition']=='STATUS_ONLY_NOT_REVIEWED' and x['globalNoindex'] is (h=='pathway-academy') and x['googleNoindex'] is True and all(x[k] is False for k in ('activeSeason','teamSchema','faqSchema')) and x['sourceUrls']==p['heldSources'][h],'status-only hold')
  else: check(x['disposition']=='SUPPORT_CONTROL' and 'slug' not in x,'support not certification')
 eqkeys(((x['origin'],x['feed']) for x in b['sitemaps']),((o,f) for o in ROOTS for f in ('/sitemap.xml','/sitemap-bing-football.xml')))
 check(all(x['workerVersion']==p['workerVersion'] and x['locCount']>0 for x in b['sitemaps']),'held sitemap controls')
 check(c['scope']=='Technical evidence only; no registry changes or graduation' and c['certifiedCountAdded']==0 and c['normalCandidates']==ordinary and c['heldCandidates']==HELD and [c[k] for k in ('normalViewportChecks','heldPublicViewportChecks','heldDirectViewportChecks','additionalHeldSupportControls')]==[69,6,6,36],'combined totals')
 index={}
 for x in a['screenshots']:
  path='b039-chrome-screenshots/'+x['slug']+'-'+str(x['width'])+'.png'
  check(x['path']=='artifacts/'+path and path not in index,'ordinary screenshot path')
  index[path]=(PREFIX+x['slug'],x['width'])
 for x in b['checks']:
  path='b039-held-chrome-screenshots/'+x['origin'].split('/')[2]+'-'+x['path'][1:].replace('/','-')+'-'+str(x['width'])+'.png'
  check(x['screenshot']=='artifacts/'+path and path not in index,'held/support screenshot path')
  index[path]=(x['path'],x['width'])
 return index
def inspect(data,p,m):
 metadata(p,m);check(len(data)==p['bytes'] and sha(data)==p['sha256'],'original archive digest')
 with zipfile.ZipFile(io.BytesIO(data)) as z:
  check(z.testzip() is None,'full CRC'); names=z.namelist();check(len(names)==120 and len(set(names))==120,'exact unique 120 members')
  check(all(not t.is_dir() and not(t.flag_bits & 1) and not t.filename.startswith('/') and '\\' not in t.filename and '..' not in t.filename.split('/') for t in z.infolist()),'unsafe ZIP member')
  a,b,c=[load(z.read('b039-'+s+'.json')) for s in ('chrome-report','held-chrome-report','combined-evidence')]
  index=verify_reports(a,b,c,p);check(set(names)==set(index)|REPORTS and len(index)==117,'archive paths')
  pixels={}
  for name,key in index.items():
   raw=z.read(name)
   with Image.open(io.BytesIO(raw)) as image:
    image.load();check(image.format=='PNG' and image.width==key[1] and image.height>=900,'PNG decode/viewport '+name)
    token=sha(image.convert('RGBA').tobytes()+repr(image.size).encode());check(token not in pixels or pixels[token]==key,'reused decoded image across different routes/widths');pixels[token]=key
 return {'verified':True,'technicalOnly':True,'certifiedCountAdded':0,'ordinaryViewports':69,'heldStatusViewports':12,'supportViewports':36,'decodedPNGs':117,'ordinaryIdentities':23,'ordinaryCountyReciprocals':23,'ordinaryPolicyRows':23,'artifact':p['artifactId'],'sha256':p['sha256']}

def reject(fn):
 try: fn()
 except (AssertionError, ValueError, KeyError): return
 raise AssertionError('negative control was accepted')
if __name__=='__main__':
 import copy
 check(len(sys.argv)==5,'usage ZIP PINS_JSON METADATA_JSON CERTIFIED_REGISTRY')
 d,p,m,r=open(sys.argv[1],'rb').read(),*[load(open(x,'rb').read()) for x in sys.argv[2:]]
 cert=r['batch']
 check(r['completedBatches'][-1]==cert and len(r['completedBatches'])==39,'immutable completed certificate')
 check(cert['state']=='VERIFIED_BATCH_039_COMPLETE_WITH_TWO_RESERVED_HOLDS' and cert['individuallyVerified']==23 and cert['remainingAssigned']==2 and cert['noNextBatchAssigned'] is True,'approved bounded split only')
 check(cert['oneTimeApproval']=={'questionMessageId':'Sentinel_3f3ad5a98ccc819185fc2a635287e490','responseMessageId':'Sentinel_09b93ebbb6fc8191a2cd57bad11ac6b3'},'exact owner approval receipt')
 check(cert['heldNotReviewed']==HELD and [r['counts'][k] for k in ('VERIFIED','NOT_REVIEWED','IMPLEMENTED')]==[952,340,0],'exact approved counters')
 roles={x['slug']:(x['batch'],x['status']) for x in r['schoolRecords']}
 check(roles['mesquite-ptaa']==(34,'NOT_REVIEWED'),'PTAA retained')
 check(all(roles[s]==(39,'NOT_REVIEWED' if s in HELD else 'VERIFIED') for s in p['assigned']),'exact registry statuses')
 t=cert['technicalAcceptance']
 for k,l in [('sourceCommit','sourceCommit'),('worker','workerVersion'),('deploymentRunId','deployRun'),('deploymentRunAttempt','deployAttempt'),('ledgerId','ledgerId'),('chromeRunId','evidenceRun'),('chromeRunAttempt','evidenceAttempt'),('chromeJobId','chromeJobId'),('artifactId','artifactId'),('artifactBytes','bytes'),('artifactSha256','sha256')]:check(str(t[k])==str(p[l]),'certificate evidence pin '+k)
 out=inspect(d,p,m)
 with zipfile.ZipFile(io.BytesIO(d)) as z:
  a,b,c=[load(z.read('b039-'+s+'.json')) for s in ('chrome-report','held-chrome-report','combined-evidence')]
 negatives=[(0,'sourceCommit','0'),(0,'workerVersion','0'),(0,'noGraduation',False),(0,'schoolChecks',a['schoolChecks'][:-1]),(0,'identityChecks',[dict(a['identityChecks'][0],mascot='fake')]+a['identityChecks'][1:]),(0,'googleDeliveryChecks',[dict(a['googleDeliveryChecks'][0],indexableForGoogle=not a['googleDeliveryChecks'][0]['indexableForGoogle'])]+a['googleDeliveryChecks'][1:]),(1,'checks',[dict(b['checks'][0],disposition='VERIFIED')]+b['checks'][1:]),(2,'certifiedCountAdded',2),(0,'countyChecks',[dict(a['countyChecks'][0],county='/county/fake')]+a['countyChecks'][1:])]
 for i,k,v in negatives:
  x=copy.deepcopy([a,b,c]);x[i][k]=v;reject(lambda:verify_reports(*x,p))
 for key,sub,bad in [('chrome','event','workflow_run'),('chromeJob','conclusion','failure'),('ledger','sha','wrong'),('artifact','digest','wrong'),('main','commit',{'sha':'wrong'})]:
  x=copy.deepcopy(m);x[key][sub]=bad;reject(lambda:metadata(p,x))
 print(json.dumps(dict(out,negativeControls=14,ownerApprovalReceipt=cert['oneTimeApproval'])))
