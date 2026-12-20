#!/usr/bin/env python3
"""Independent acceptance audit for the exact published Batch030 Chrome ZIP.
Never changes the registry. Downloads are obtained by a separate Actions job.
"""
import hashlib, io, json, re, sys, zipfile
from pathlib import Path
from PIL import Image
p=Path(sys.argv[1])
# Explicit independent evidence pins are supplied by the future protected audit workflow.
# Do not derive expected identity from the archive being audited.
pins=json.loads(Path(sys.argv[8]).read_text())
assert set(pins)=={'sha256','sourceSha','worker','chromeRun','artifactId','ledgerId','deploymentRun','deploymentAttempt'}
expected_hash=pins['sha256']
expected_sha=pins['sourceSha']
expected_worker=pins['worker']
run_id=pins['chromeRun']
artifact_id=pins['artifactId']
ledger_id=pins['ledgerId']
deploy_run=pins['deploymentRun']
deploy_attempt=pins['deploymentAttempt']
assert re.fullmatch(r'[0-9a-f]{64}',expected_hash)
assert re.fullmatch(r'[0-9a-f]{40}',expected_sha)
assert re.fullmatch(r'[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}',expected_worker)
assert all(type(x) is int and x>0 for x in [run_id,artifact_id,ledger_id,deploy_run,deploy_attempt])
slugs=["lamesa","lamesa-klondike","lampasas","lancaster","langham-creek","laredo-alexander","laredo-cigarroa","laredo-johnson","laredo-martin","laredo-nixon","laredo-united","laredo-united-south","lazbuddie","league-city-clear-creek","league-city-clear-falls","league-city-clear-springs","leakey","leander","leander-glenn","leander-rouse","lefors","lenorah-grady","leonard","levelland","lewisville"]
counties={"lamesa":"/county/dawson","lamesa-klondike":"/county/dawson","lampasas":"/county/lampasas","lancaster":"/county/dallas","langham-creek":"/county/harris","laredo-alexander":"/county/webb","laredo-cigarroa":"/county/webb","laredo-johnson":"/county/webb","laredo-martin":"/county/webb","laredo-nixon":"/county/webb","laredo-united":"/county/webb","laredo-united-south":"/county/webb","lazbuddie":"/county/parmer","league-city-clear-creek":"/county/galveston","league-city-clear-falls":"/county/galveston","league-city-clear-springs":"/county/galveston","leakey":"/county/real","leander":"/county/williamson","leander-glenn":"/county/williamson","leander-rouse":"/county/williamson","lefors":"/county/gray","lenorah-grady":"/county/martin","leonard":"/county/fannin","levelland":"/county/hockley","lewisville":"/county/denton"}
ready=set(["lamesa","lamesa-klondike","lampasas","lancaster","langham-creek","laredo-alexander","laredo-cigarroa","laredo-johnson","laredo-martin","laredo-united-south","league-city-clear-creek","league-city-clear-falls","league-city-clear-springs","leander","leander-glenn","lenorah-grady","leonard","levelland","lewisville"])
assert len(slugs)==25 and len(set(slugs))==25 and len(ready)==19 and ready.issubset(slugs)
meta,chrome,deployment,statuses,deploy,jobs=(json.loads(Path(f).read_text()) for f in sys.argv[2:8])
assert meta['name']=='football-b030-25-school-live-chrome-evidence'
assert meta['id']==artifact_id and not meta['expired'] and meta['digest']=='sha256:'+expected_hash
assert meta['workflow_run']['id']==run_id and meta['workflow_run']['head_sha']==expected_sha
assert expected_sha=='a1a00f1d136a2d621b05b460316d48754fc35b8c'
assert chrome['event']=='workflow_run'
assert chrome['path']=='.github/workflows/verify-football-b030-production.yml'
assert chrome['head_branch']=='main'
assert chrome['id']==run_id and chrome['head_sha']==expected_sha and chrome['conclusion']=='success' and chrome['status']=='completed'
assert deploy['name']=='Deploy TexasDefined production'
assert deploy['id']==deploy_run and deploy['head_sha']==expected_sha and deploy['head_branch']=='main' and deploy['run_attempt']==deploy_attempt and deploy['status']=='completed' and deploy['conclusion']=='success'
assert deployment['id']==ledger_id and deployment['sha']==expected_sha and deployment['environment']=='texasdefined-verified-worker'
payload=deployment['payload']
if isinstance(payload,str):payload=json.loads(payload)
assert payload['commit_sha']==expected_sha and payload['worker_version']==expected_worker and int(payload['source_run_id'])==deploy_run and int(payload['source_run_attempt'])==deploy_attempt
assert statuses[0]['state']=='success' and statuses[0]['description']=='Complete TexasDefined production verification passed'
assert statuses[0]['environment_url']=='https://texasdefined-site.freddy-coppola.workers.dev'
assert deployment['task']=='verified-worker-ledger'
job=next(j for j in jobs['jobs'] if j['name']=='chrome')
assert job['conclusion']=='success'
steps={s['name']:s['conclusion'] for s in job['steps']}
for step in ['Require 25 authored Batch030 guides without premature registry promotion','Resolve exact live Worker to verified GitHub source SHA','Check out exact published source','Install isolated real Chrome driver','Verify all Batch030 schools and counties in real Chrome','Upload compact Batch030 machine evidence']:
    assert steps[step]=='success',step
actual_hash=hashlib.sha256(p.read_bytes()).hexdigest()
assert actual_hash==expected_hash,(actual_hash,expected_hash)
with zipfile.ZipFile(p) as z:
    assert z.testzip() is None
    archive_names=z.namelist()
    assert len(archive_names)==len(set(archive_names))
    assert all(not n.startswith('/') and '..' not in Path(n).parts for n in archive_names)
    names=[i.filename for i in z.infolist() if not i.is_dir()]
    assert len(names)==76
    reports=[n for n in names if n.endswith('b030-chrome-report.json')]
    assert len(reports)==1
    r=json.loads(z.read(reports[0]))
    assert r['batch']==30 and r['sourceCommit']==expected_sha and r['workerVersion']==expected_worker and r['technicalOnly'] is True
    assert [int(r[x]) for x in ['deployRun','deployAttempt','ledgerId']]==[deploy_run,deploy_attempt,ledger_id]
    expected_origins={'https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'}
    for field in ('openingOriginProof','closingOriginProof'):
        proof=r[field]
        assert len(proof)==2 and {x['origin'] for x in proof}==expected_origins
        assert all(x['workerVersion']==expected_worker and x['status']==200 for x in proof)
    assert r['schoolSlugs']==slugs and r['failures']==[]
    expected={(slug,width) for slug in slugs for width in [1366,390,320]}
    school=r['schoolChecks']
    assert len(school)==75 and {(i['slug'],i['width']) for i in school}==expected
    assert all(i['pass'] is True and i['county']==counties[i['slug']] for i in school)
    # On this exact producer each pass row is added only after viewport-specific identity assertions.
    # Full identity details are serialized separately at desktop, not repeated in mobile rows.
    expected_identity={"lamesa":{"mascot":"Golden Tornadoes","sourceUrl":"https://www.lamesaisd.net/","verifiedAt":"2026-12-17"},"lamesa-klondike":{"mascot":"Cougars","sourceUrl":"https://klondike.esc17.net/page/athletics","verifiedAt":"2026-12-17"},"lampasas":{"mascot":"Badgers","sourceUrl":"https://www.lisdtx.org/Athletics/Football/","verifiedAt":"2026-12-17"},"lancaster":{"mascot":"Tigers","sourceUrl":"https://www.lancasterisd.org/article/2747027","verifiedAt":"2026-09-19"},"langham-creek":{"mascot":"Lobos","sourceUrl":"https://langhamcreek.cfisd.net/langhamcreek-post-details/~board/2026-2027-cfisd-district-news/post/six-cfisd-football-teams-qualify-for-playoffs","verifiedAt":"2026-12-17"},"laredo-alexander":{"mascot":"Bulldogs","sourceUrl":"https://ahs.uisd.net/296696_2","verifiedAt":"2026-12-17"},"laredo-cigarroa":{"mascot":"Toros","sourceUrl":"https://www.laredoisd.org/o/dlgchs/","verifiedAt":"2026-12-17"},"laredo-johnson":{"mascot":"Wolves","sourceUrl":"https://lbj.uisd.net/","verifiedAt":"2026-12-17"},"laredo-martin":{"mascot":"Tigers","sourceUrl":"https://www.laredoisd.org/article/2422561","verifiedAt":"2026-12-17"},"laredo-nixon":{"mascot":"Mustangs","sourceUrl":"https://www.laredoisd.org/live_feeds/13042626","verifiedAt":"2026-12-17"},"laredo-united":{"mascot":"Longhorns","sourceUrl":"https://uhs.uisd.net/175421_3","verifiedAt":"2026-12-17"},"laredo-united-south":{"mascot":"Panthers","sourceUrl":"https://ushs.uisd.net/athletics","verifiedAt":"2026-12-17"},"lazbuddie":{"mascot":"Longhorns","sourceUrl":"https://lazbuddieisd.org/","verifiedAt":"2026-12-17"},"league-city-clear-creek":{"mascot":"Wildcats","sourceUrl":"https://www.ccisd.net/schools","verifiedAt":"2026-12-17"},"league-city-clear-falls":{"mascot":"Knights","sourceUrl":"https://clearfalls.ccisd.net/our-campus/about-us","verifiedAt":"2026-12-17"},"league-city-clear-springs":{"mascot":"Chargers","sourceUrl":"https://www.ccisd.net/schools","verifiedAt":"2026-12-17"},"leakey":{"mascot":"Eagles","sourceUrl":"https://www.leakeyisd.org/","verifiedAt":"2026-12-17"},"leander":{"mascot":"Lions","sourceUrl":"https://www.leanderisd.org/wp-content/uploads/2025/03/Leander_ISD_HS_Course_Catalog_2025_2026_Spring_Update-1.pdf#page=2","verifiedAt":"2026-12-17"},"leander-glenn":{"mascot":"Grizzlies","sourceUrl":"https://ghs.leanderisd.org/","verifiedAt":"2026-12-17"},"leander-rouse":{"mascot":"Raiders","sourceUrl":"https://www.leanderisd.org/wp-content/uploads/2025/03/Leander_ISD_HS_Course_Catalog_2025_2026_Spring_Update-1.pdf#page=2","verifiedAt":"2026-12-17"},"lefors":{"mascot":"Pirates","sourceUrl":"https://www.leforsisd.net/article/1817043","verifiedAt":"2026-12-17"},"lenorah-grady":{"mascot":"Wildcats","sourceUrl":"https://www.gradyisd.org/athletics","verifiedAt":"2026-12-17"},"leonard":{"mascot":"Tigers","sourceUrl":"https://www.leonardisd.net/upload/page/0107/sept%2010%202025%20Football%20Master%20Schedule.pdf","verifiedAt":"2026-12-17"},"levelland":{"mascot":"Lobos","sourceUrl":"https://www.levellandisd.net/64241?articleID=74067","verifiedAt":"2026-12-17"},"lewisville":{"mascot":"Fighting Farmers","sourceUrl":"https://lhs.lisd.net/our-school/general-information/history-of-lhs-and-mascots","verifiedAt":"2026-09-19"}}
    identity=r['identityChecks']
    assert len(identity)==25 and {x['slug'] for x in identity}==set(slugs)
    for x in identity:
        assert x['pass'] is True and {k:x[k] for k in ('mascot','sourceUrl','verifiedAt')}==expected_identity[x['slug']]
    county=r['countyChecks']
    assert len(county)==25 and {i['slug']:i['county'] for i in county}==counties and all(i['pass'] is True for i in county)
    policy=r['googleDeliveryChecks']
    assert len(policy)==25 and {i['slug'] for i in policy}==set(slugs)
    for i in policy:
        eligible=i['slug'] in ready
        assert i['indexableForGoogle']==eligible
        assert ('noindex' in i['googlebot'].lower())==(not eligible)
        assert 'noindex' not in i['robots'].lower()
        if 'noindex' in i['xRobots'].lower():
            assert re.search(r'googlebot:\s*noindex',i['xRobots'],re.I) and not eligible
    assert r['eligibilityManifestGitBlob']=='23b64dbdc2787f597a9a8bf3d0a15354f66081a7'
    assert r['manifestPolicy']=={'eligible':[s for s in slugs if s in ready],'staged':[s for s in slugs if s not in ready]}
    s=r['sitemapPolicy']
    assert s['googleEligible']==len(ready) and s['googleStaged']==25-len(ready) and s['googleFeed']=='/sitemap.xml' and s['bingFeed']=='/sitemap-bing-football.xml'
    assert r['closingProof']['status']==200 and r['closingProof']['workerVersion']==expected_worker
    pngs=[n for n in names if n.endswith('.png')]
    assert len(pngs)==75 and len(r['screenshots'])==75
    assert {(i['slug'],i['width']) for i in r['screenshots']}==expected
    verified=[]; screenshot_hashes=set()
    for i in r['screenshots']:
        suffix=i['slug']+'-'+str(i['width'])+'.png'
        matches=[n for n in pngs if n.endswith('/'+suffix) or n==suffix]
        assert len(matches)==1 and i['path'].endswith(suffix)
        data=z.read(matches[0])
        assert data[:8]==bytes.fromhex('89504e470d0a1a0a')
        digest=hashlib.sha256(data).hexdigest()
        assert digest not in screenshot_hashes
        screenshot_hashes.add(digest)
        im=Image.open(io.BytesIO(data))
        assert im.size[0]==i['width'] and im.size[1]>=900
        im.verify()
        with Image.open(io.BytesIO(data)) as decoded: decoded.load()
        verified.append(matches[0])
    assert len(set(verified))==75 and len(screenshot_hashes)==75
result={'auditPass':True,'batch':30,'sha256':actual_hash,'sourceSha':expected_sha,'worker':expected_worker,'ledgerId':ledger_id,'deploymentRun':deploy_run,'deploymentAttempt':deploy_attempt,'chromeRun':run_id,'artifactId':artifact_id,'schoolCases':len(school),'verifiedSportsTeamIdentities':25,'nativeIdentityGatedViewportCases':75,'mobileIdentityValuesSeparatelySerialized':False,'countyCases':len(county),'googlePolicyCases':len(policy),'screenshots':len(verified),'sitemap':s,'closingProof':r['closingProof']}
print(json.dumps(result,indent=2))
Path('b030-independent-audit.json').write_text(json.dumps(result,indent=2)+'\n')
