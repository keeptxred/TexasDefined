#!/usr/bin/env python3
"""B040 original GitHub artifact audit. No production fetches or registry writes."""
import copy, hashlib, io, json, re, sys, zipfile
from PIL import Image
ROOTS=('https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev')
WIDTHS=(1366,390,320)
REPORT='b040-chrome-report.json'
PREFIX='b040-chrome-screenshots/'
ROSTER=["pettus","pflugerville","pflugerville-connally","pflugerville-hendrickson","pflugerville-weiss","pharr-san-juan-alamo","pharr-valley-view","pilot-point","pittsburg","plains","plainview","plano","plano-east","plano-west","pleasanton","ponder","port-arthur-memorial","port-isabel","port-lavaca-calhoun","port-neches-groves","post","poteet","poth","pottsboro","prairie-lea"]
ELIGIBLE=["pflugerville-connally","pflugerville-hendrickson","pflugerville-weiss","pharr-san-juan-alamo","pilot-point","pittsburg","plains","plainview","plano","plano-east","plano-west","pleasanton","ponder","port-arthur-memorial","port-isabel","port-lavaca-calhoun","port-neches-groves","post","pottsboro"]
STAGED=["pettus","pflugerville","pharr-valley-view","poteet","poth","prairie-lea"]
EXPECTED_IDENTITIES={"pettus":{"mascot":"Eagles","sourceUrl":"https://www.pettusisd.org/221130_2","verifiedAt":"2026-12-17"},"pflugerville":{"mascot":"Panthers","sourceUrl":"https://phs.pfisd.net/about-us","verifiedAt":"2026-12-17"},"pflugerville-connally":{"mascot":"Cougars","sourceUrl":"https://chs.pfisd.net/","verifiedAt":"2026-12-17"},"pflugerville-hendrickson":{"mascot":"Hawks","sourceUrl":"https://hhs.pfisd.net/","verifiedAt":"2026-12-17"},"pflugerville-weiss":{"mascot":"Wolves","sourceUrl":"https://whs.pfisd.net/","verifiedAt":"2026-12-17"},"pharr-san-juan-alamo":{"mascot":"Bears","sourceUrl":"https://bears.psjaisd.us/about-us","verifiedAt":"2026-12-17"},"pharr-valley-view":{"mascot":"Tigers","sourceUrl":"https://vvhs.vviewisd.net/","verifiedAt":"2026-12-17"},"pilot-point":{"mascot":"Bearcats","sourceUrl":"https://hs.pilotpointisd.com/","verifiedAt":"2026-12-17"},"pittsburg":{"mascot":"Pirates","sourceUrl":"https://www.pittsburgisd.net/about-clone","verifiedAt":"2026-12-17"},"plains":{"mascot":"Cowboys","sourceUrl":"https://www.plainsisd.net/live-feed/?page_no=1","verifiedAt":"2026-12-17"},"plainview":{"mascot":"Bulldogs","sourceUrl":"https://www.plainviewisd.org/o/phs/","verifiedAt":"2026-12-17"},"plano":{"mascot":"Wildcats","sourceUrl":"https://pshs.pisd.edu/about-us","verifiedAt":"2026-09-20"},"plano-east":{"mascot":"Panthers","sourceUrl":"https://pesh.pisd.edu/about-us","verifiedAt":"2026-09-20"},"plano-west":{"mascot":"Wolves","sourceUrl":"https://pwsh.pisd.edu/about-us","verifiedAt":"2026-09-20"},"pleasanton":{"mascot":"Eagles","sourceUrl":"https://www.pisd.us/page/athletics","verifiedAt":"2026-12-17"},"ponder":{"mascot":"Lions","sourceUrl":"https://www.ponderisd.net/article/3205219","verifiedAt":"2026-12-17"},"port-arthur-memorial":{"mascot":"Titans","sourceUrl":"https://memorial.paisd.org/our-school/about-us","verifiedAt":"2026-12-17"},"port-isabel":{"mascot":"Tarpons","sourceUrl":"https://www.pi-isd.net/o/pihs/live_feeds/12782344","verifiedAt":"2026-12-17"},"port-lavaca-calhoun":{"mascot":"Sandcrabs","sourceUrl":"https://calcoisd.org/chs","verifiedAt":"2026-12-17"},"port-neches-groves":{"mascot":"Indians","sourceUrl":"https://pnghs.pngisd.org/student-life/athletics/indian-athletics","verifiedAt":"2026-12-17"},"post":{"mascot":"Antelopes","sourceUrl":"https://www.postisd.net/140575_2","verifiedAt":"2026-12-17"},"poteet":{"mascot":"Aggies","sourceUrl":"https://www.poteetisd.org/about/superintendent","verifiedAt":"2026-12-17"},"poth":{"mascot":"Pirates","sourceUrl":"https://resources.finalsite.net/images/v1783626883/pothisdus/p0z63w9nkraqpw76qdt0/2026-2027PothFootballSchedules.pdf","verifiedAt":"2026-12-17"},"pottsboro":{"mascot":"Cardinals","sourceUrl":"https://www.pottsboroisd.org/_files/ugd/689986_bcca78b538614a09ad45270adb223245.pdf#page=1","verifiedAt":"2026-12-17"},"prairie-lea":{"mascot":"Indians","sourceUrl":"https://www.plisd.net/page/about-prairie-lea-isd/","verifiedAt":"2026-12-17"}}
EXPECTED_COUNTIES={"pettus":"bee","pflugerville":"travis","pflugerville-connally":"travis","pflugerville-hendrickson":"travis","pflugerville-weiss":"travis","pharr-san-juan-alamo":"hidalgo","pharr-valley-view":"hidalgo","pilot-point":"denton","pittsburg":"camp","plains":"yoakum","plainview":"hale","plano":"collin","plano-east":"collin","plano-west":"collin","pleasanton":"atascosa","ponder":"denton","port-arthur-memorial":"jefferson","port-isabel":"cameron","port-lavaca-calhoun":"calhoun","port-neches-groves":"jefferson","post":"garza","poteet":"atascosa","poth":"wilson","pottsboro":"grayson","prairie-lea":"caldwell"}
SOURCE_BLOBS={"docs/football-authority/REGISTRY.json":"f12b1c75b95671b2f98e48aa9a4f5d142f2f0428","docs/football-authority/official-source-watch.json":"1caed9969b9717e95ce585abd855f0683d92bce4",".github/workflows/check-football-authority-official-sources.yml":"31cd7622f8461baebeba08f23a18dc54cca81aa3","scripts/editorial/sitewide-rewrite-target.mjs":"d653bddf778e75018d613c7756e0e3edc31e68c7","scripts/ci/football-b040-intake.mjs":"620dba32b87d5a381efd834d778d34bde4c90234","scripts/ci/verify-football-b040-production.mjs":"be2e7cb09c742c682ec440cf351b5b4d53c2c9be",".github/workflows/verify-football-b040-production.yml":"bdc68d7895944d2971ff41c078f2ea158f212bc8","scripts/ci/football-b040-title-control.mjs":"195e39653c59b8081bc27f7ffd5680068f7dd6d2","src/data/high-school-football/batch040-county-edges.ts":"89422e851a3b832dbcd43f62ee9c0aebb76d5210","src/data/high-school-football/google-index-eligibility.generated.json":"23b64dbdc2787f597a9a8bf3d0a15354f66081a7","src/data/high-school-football/school-identities.ts":"d3a3740416cb0e402c6fc5b1647a66d4c81d88ce","src/data/high-school-football/program-editorial-b040.ts":"0fad9f456a7c9999466e9ccf42ea730d85124b18","src/data/high-school-football/football-program-profile.server.ts":"12fa36da6bc47dbb6f0d51e96331154cabbc8c8b","src/data/high-school-football/football-manually-verified-finals-2026.snapshot.json":"0afceb186bf2106f4cbf0977c159697c70021732","src/routes/$kind.$slug.lazy.tsx":"c6fcae4fdfe15b2bf985b0c0a14f75f415db7eb3","src/routes/texas-high-school-football-teams_.$slug.lazy.tsx":"3b6a314b89d8187283ca2e078d47c4208cddb7e9","src/data/high-school-football/batch040-authority-first-five.ts":"05cbdcd85b43b29da08ba895b822d04bb95ab302","src/data/high-school-football/batch040-authority-second-five.ts":"e618b6adbcb256d5934f6c71c64d54e5d23e6cf5","src/data/high-school-football/batch040-authority-third-five.ts":"d91443b7dc00263d34c6cb9f6f38079423d8175e","src/data/high-school-football/batch040-authority-fourth-five.ts":"51420c17b84c1b2e2ed833d329d2c599185e0c0c","src/data/high-school-football/batch040-authority-fifth-five.ts":"991449c89d82e0e4aec2eb94f683f9b20b71b312"}
SOURCE='029f87a2bc181080da446dcfe6a4d84697beb1ac'
def check(condition,msg):
 if not condition: raise AssertionError(msg)
def sha(data):return hashlib.sha256(data).hexdigest()
def blob(data):return hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
def load(data):
 def unique(items):
  obj=dict(items);check(len(obj)==len(items),'duplicate JSON keys');return obj
 return json.loads(data,object_pairs_hook=unique)
def eqkeys(got,expected):
 a,b=list(got),list(expected)
 check(len(a)==len(b) and len(a)==len(set(a)) and set(a)==set(b),'missing, duplicate, or foreign cases')
def origin(rows,worker):
 eqkeys((x['origin'] for x in rows),ROOTS)
 check(all(x['status']==200 and x['workerVersion']==worker for x in rows),'origin identity')
def validate_pins(p):
 check(p['sourceCommit']==SOURCE and p['assigned']==ROSTER and p['eligible']==ELIGIBLE and p['staged']==STAGED and p['sourceBlobs']==SOURCE_BLOBS,'source pin and exact cohort')
 check(p['county']==EXPECTED_COUNTIES and {slug:{k:v[k] for k in EXPECTED_IDENTITIES[slug]} for slug,v in p['identities'].items()}==EXPECTED_IDENTITIES,'exact county/identity source pins')
 check(len(ROSTER)==len(set(ROSTER))==25 and len(ELIGIBLE)==19 and len(STAGED)==6 and set(ROSTER)==set(ELIGIBLE+STAGED),'roster integrity')
 for key in ('deployRun','deployAttempt','ledgerId','evidenceRun','evidenceAttempt','chromeJobId','artifactId','bytes'):
  check(re.fullmatch(r'[1-9][0-9]*',str(p[key])) is not None,'unresolved/invalid exact pin: '+key)
 check(re.fullmatch(r'[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}',p['workerVersion'] or '') is not None,'Worker pin')
 check(re.fullmatch(r'[a-f0-9]{64}',p['sha256'] or '') is not None,'ZIP hash pin')
def metadata(p,m):
 validate_pins(p)
 source=p['sourceCommit'];worker=p['workerVersion']
 for k,name,rid,attempt in [('deploy','Deploy TexasDefined production',p['deployRun'],p['deployAttempt']),('chrome','Football Batch040 25-school Chrome evidence (no graduation)',p['evidenceRun'],p['evidenceAttempt'])]:
  row=m[k]
  check((str(row['id']),str(row['run_attempt']),row['name'],row['head_sha'],row['head_branch'],row['status'],row['conclusion'],row['head_repository']['full_name'].lower())==(str(rid),str(attempt),name,source,'main','completed','success','keeptxred/texasdefined'),'exact current signed native run '+k)
 c=m['chrome'];event=c['event']
 check(event in ('workflow_run','workflow_dispatch') and c['path'].split('@')[0]=='.github/workflows/verify-football-b040-production.yml','Chrome workflow provenance')
 j=m['chromeJob'];check((str(j['id']),str(j['run_id']),str(j['run_attempt']),j['name'],j['conclusion'])==(str(p['chromeJobId']),str(p['evidenceRun']),str(p['evidenceAttempt']),'chrome','success'),'exact Chrome job')
 steps={x['name']:x['conclusion'] for x in j['steps']}
 check(len(steps)==len(j['steps']),'duplicate job steps')
 for k in ('Require 25 exact schools without registry promotion','Resolve exact live Worker to verified GitHub source SHA','Check out exact published source','Exercise the exact Chrome startup path offline before installing Chrome','Install isolated real Chrome driver','Verify 25 assigned Batch040 programs in real Chrome','Upload compact Batch040 machine evidence','Record original evidence artifact identity'):
  check(steps.get(k)=='success','step not passed: '+k)
 check(steps.get('Prevent repeat automatic evidence on unchanged pending registry')==('success' if event=='workflow_run' else 'skipped'),'exact auto/manual guard')
 check(steps.get('Require protected current main for evidence-only recovery')==('skipped' if event=='workflow_run' else 'success'),'exact manual guard')
 check(m['main']['commit']['sha']==source,'current main changed')
 led=m['ledger'];payload=load(led['payload']) if isinstance(led['payload'],str) else led['payload']
 check((str(led['id']),led['sha'],led['task'],led['environment'],payload['commit_sha'],payload['worker_version'],str(payload['source_run_id']),str(payload['source_run_attempt']))==(str(p['ledgerId']),source,'verified-worker-ledger','texasdefined-verified-worker',source,worker,str(p['deployRun']),str(p['deployAttempt'])),'signed Worker ledger binding')
 st=m['ledgerStatuses'][0]
 check((st['state'],st['environment'],st['environment_url'],st['description'])==('success','texasdefined-verified-worker',ROOTS[1],'Complete TexasDefined production verification passed'),'signed ledger status')
 art=m['artifact'];run=art['workflow_run']
 check((str(art['id']),art['name'],str(art['size_in_bytes']),art['digest'],art['expired'],str(run['id']),run['head_sha'],run['head_branch'])==(str(p['artifactId']),'football-b040-live-chrome-evidence',str(p['bytes']),'sha256:'+p['sha256'],False,str(p['evidenceRun']),source,'main'),'exact original artifact metadata')
 check(m['sourceBlobs']==SOURCE_BLOBS,'current source blob drift')
def verify_report(r,p):
 check(r['batch']==40 and r['schoolSlugs']==ROSTER and r['technicalOnly'] is True and r['noGraduation'] is True and r['failures']==[],'exact pending technical-only cohort')
 for k in ('sourceCommit','workerVersion','deployRun','deployAttempt','ledgerId','evidenceRun','evidenceAttempt'):check(str(r[k])==str(p[k]),'report pin '+k)
 for k in ('openingOriginProof','closingOriginProof'):origin(r[k],p['workerVersion'])
 check(r['closingProof']['status']==200 and r['closingProof']['workerVersion']==p['workerVersion'],'closing Worker')
 eqkeys((x['origin'] for x in r['allenScoreControl']),ROOTS)
 check(all(x['slug']=='allen' and x['opponent']=='Odessa Permian' and x['score']=='W 59-21' and x['workerVersion']==p['workerVersion'] for x in r['allenScoreControl']),'Allen control')
 keys=[(s,w) for s in ROSTER for w in WIDTHS]
 for k in ('schoolChecks','identityChecks','screenshots'):eqkeys(((x['slug'],x['width']) for x in r[k]),keys)
 eqkeys((x['slug'] for x in r['countyChecks']),ROSTER)
 for k in ('schoolChecks','countyChecks'):check(all(x['pass'] is True and x['county']=='/county/'+EXPECTED_COUNTIES[x['slug']] for x in r[k]),'county/viewport check '+k)
 names={}
 for x in r['identityChecks']:
  s=x['slug'];e=EXPECTED_IDENTITIES[s]
  check(x['pass'] is True and x['mascot']==e['mascot'] and x['verifiedAt']==e['verifiedAt'] and x['visibleOfficialSourceUrl']==e['sourceUrl'] and x['heading'].endswith(' '+e['mascot']+' Football') and x['teamName'].endswith(' '+e['mascot']),'exact mascot source '+s)
  check(names.setdefault(s,(x['heading'],x['teamName']))==(x['heading'],x['teamName']),'identity drift across viewports '+s)
 eqkeys((x['slug'] for x in r['googleDeliveryChecks']),ROSTER)
 for x in r['googleDeliveryChecks']:
  ok=x['slug'] in ELIGIBLE
  check(x['indexableForGoogle'] is ok and bool(re.search(r'\bnoindex\b',x['googlebot'],re.I)) is (not ok) and not re.search(r'\bnoindex\b',x['robots'],re.I),'Google policy '+x['slug'])
  for part in x['xRobots'].split(','):
   if re.search(r'\bnoindex\b',part,re.I):check(not ok and re.fullmatch(r'\s*googlebot:\s*noindex\s*',part,re.I) is not None,'generic X-Robots noindex')
 check(r['manifestPolicy']=={'eligible':ELIGIBLE,'staged':STAGED} and r['eligibilityManifestGitBlob']==SOURCE_BLOBS['src/data/high-school-football/google-index-eligibility.generated.json'],'manifest drift')
 s=r['sitemapPolicy'];check((s['googleEligible'],s['googleStaged'],s['googleFeed'],s['bingFeed'])==(19,6,'/sitemap.xml','/sitemap-bing-football.xml'),'sitemap policy')
 index={}
 for x in r['screenshots']:
  f=PREFIX+x['slug']+'-'+str(x['width'])+'.png'
  check(x['path']=='artifacts/'+f and f not in index,'screenshot path')
  index[f]=(x['slug'],x['width'])
 return index
def inspect(data,p,m):
 metadata(p,m)
 check(len(data)==int(p['bytes']) and sha(data)==p['sha256'],'original ZIP SHA256/bytes')
 with zipfile.ZipFile(io.BytesIO(data)) as z:
  files=z.infolist();names=z.namelist()
  check(len(names)==len(set(names))==76 and all(not f.is_dir() and not(f.flag_bits&1) and not f.filename.startswith('/') and '\\' not in f.filename and '..' not in f.filename.split('/') for f in files),'unsafe/duplicate ZIP paths or incorrect member count')
  check(z.testzip() is None,'ZIP CRC')
  index=verify_report(load(z.read(REPORT)),p)
  check(set(names)=={REPORT}|set(index),'unexpected ZIP path')
  raw_hashes=set();pixels=set()
  for name,key in index.items():
   raw=z.read(name);h=sha(raw)
   check(raw.startswith(b'\x89PNG\r\n\x1a\n') and h not in raw_hashes,'duplicate/non-PNG byte stream');raw_hashes.add(h)
   with Image.open(io.BytesIO(raw)) as im: im.verify()
   with Image.open(io.BytesIO(raw)) as im:
    im.load();check(im.format=='PNG' and im.width==key[1] and im.height>=900,'decoded PNG viewport '+name)
    token=sha(im.convert('RGBA').tobytes()+repr(im.size).encode())
    check(token not in pixels,'duplicate decoded pixel content');pixels.add(token)
  check(len(raw_hashes)==len(pixels)==75,'unique full decode')
 return {'verified':True,'technicalOnly':True,'certifiedCountAdded':0,'viewports':75,'decodedPNGs':75,'uniquePixelHashes':75,'identities':25,'countyReciprocals':25,'policyRows':25,'eligible':19,'staged':6,'artifact':p['artifactId'],'sha256':p['sha256']}
def reject(fn):
 try:fn()
 except (AssertionError,ValueError,KeyError,TypeError,zipfile.BadZipFile):return
 raise AssertionError('negative control accepted')
def controls(data,p,m):
 with zipfile.ZipFile(io.BytesIO(data)) as z:r=load(z.read(REPORT))
 n=0
 for k,v in [('sourceCommit','0'),('workerVersion','0'),('noGraduation',False),('schoolSlugs',ROSTER[:-1]),('schoolChecks',r['schoolChecks'][:-1]),('screenshots',[r['screenshots'][0]]*75),('identityChecks',[dict(r['identityChecks'][0],mascot='Fake'),*r['identityChecks'][1:]]),('countyChecks',[dict(r['countyChecks'][0],county='/county/fake'),*r['countyChecks'][1:]]),('googleDeliveryChecks',[dict(r['googleDeliveryChecks'][0],indexableForGoogle=not r['googleDeliveryChecks'][0]['indexableForGoogle']),*r['googleDeliveryChecks'][1:]]),('googleDeliveryChecks',[dict(r['googleDeliveryChecks'][0],xRobots='noindex'),*r['googleDeliveryChecks'][1:]]),('manifestPolicy',{'eligible':ELIGIBLE[:-1],'staged':STAGED}),('closingOriginProof',r['closingOriginProof'][:-1]),('allenScoreControl',[dict(r['allenScoreControl'][0],score='W 58-21'),*r['allenScoreControl'][1:]])]:
  a=copy.deepcopy(r);a[k]=v;reject(lambda:verify_report(a,p));n+=1
 for k,sub,bad in [('main','commit',{'sha':'wrong'}),('deploy','conclusion','failure'),('chrome','event','push'),('chromeJob','conclusion','failure'),('ledger','sha','wrong'),('artifact','digest','wrong'),('sourceBlobs','docs/football-authority/official-source-watch.json','wrong')]:
  a=copy.deepcopy(m);a[k][sub]=bad;reject(lambda:metadata(p,a));n+=1
 for key in ('sha256','artifactId','workerVersion','evidenceRun','ledgerId','bytes'):
  a=copy.deepcopy(p);a[key]=None;reject(lambda:metadata(a,m));n+=1
 return n
def check_registry(r,p):
 check(r['batch']==r['completedBatches'][-1] and len(r['completedBatches'])==40,'40th certificate immutable')
 c=r['batch'];check(c['state']=='VERIFIED_BATCH_040_COMPLETE' and c['slugs']==ROSTER and c['individuallyVerified']==25 and c['remainingAssigned']==0 and c['noNextBatchAssigned'] is True,'exact 25 only')
 check([r['counts'][k] for k in ('VERIFIED','NOT_REVIEWED','IMPLEMENTED')]==[977,315,0],'registry exact count')
 roles={x['slug']:(x['batch'],x['status']) for x in r['schoolRecords']};check(len(roles)==1292,'registry unique')
 check(all(roles[x]==(40,'VERIFIED') for x in ROSTER) and all(roles[x]==(b,'NOT_REVIEWED') for x,b in [('mesquite-ptaa',34),('pathway-academy',39),('pawnee',39)]),'prior holds and exact 25')
 t=c['technicalAcceptance']
 for k,l in [('sourceCommit','sourceCommit'),('worker','workerVersion'),('deploymentRunId','deployRun'),('deploymentRunAttempt','deployAttempt'),('ledgerId','ledgerId'),('chromeRunId','evidenceRun'),('chromeRunAttempt','evidenceAttempt'),('chromeJobId','chromeJobId'),('artifactId','artifactId'),('artifactBytes','bytes'),('artifactSha256','sha256')]:check(str(t[k])==str(p[l]),'certificate pin '+k)
if __name__=='__main__':
 check(len(sys.argv) in (4,5),'usage ZIP PINS METADATA [PROPOSED_CERTIFIED_REGISTRY]')
 d=open(sys.argv[1],'rb').read();p,m=[load(open(x,'rb').read()) for x in sys.argv[2:4]]
 result=inspect(d,p,m);n=controls(d,p,m)
 if len(sys.argv)==5:check_registry(load(open(sys.argv[4],'rb').read()),p)
 print(json.dumps(dict(result,negativeControls=n,registryChecked=len(sys.argv)==5)))
