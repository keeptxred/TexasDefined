#!/usr/bin/env python3
"""Independent acceptance audit for the exact published Batch031 Chrome ZIP.
Never changes the registry. Downloads are obtained by a separate Actions job.
"""
import hashlib, io, json, re, sys, zipfile
from pathlib import Path
from PIL import Image
from audit_football_b031_identity import verify_identity_rows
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
slugs=["lewisville-flower-mound","lewisville-hebron","lewisville-marcus","lewisville-the-colony","lexington","lh-legacy-ranch","liberty","liberty-christian-argyle","liberty-hill","lindale","linden-kildare","lindsay","lingleville","little-elm","little-river-academy","littlefield","livingston","llano","lockhart","lockney","lohn","lometa","lone-oak","longview","longview-pine-tree"]
counties={"lewisville-flower-mound":"/county/denton","lewisville-hebron":"/county/denton","lewisville-marcus":"/county/denton","lewisville-the-colony":"/county/denton","lexington":"/county/lee","lh-legacy-ranch":"/county/williamson","liberty":"/county/liberty","liberty-christian-argyle":"/county/denton","liberty-hill":"/county/williamson","lindale":"/county/smith","linden-kildare":"/county/cass","lindsay":"/county/cooke","lingleville":"/county/erath","little-elm":"/county/denton","little-river-academy":"/county/bell","littlefield":"/county/lamb","livingston":"/county/polk","llano":"/county/llano","lockhart":"/county/caldwell","lockney":"/county/floyd","lohn":"/county/mcculloch","lometa":"/county/lampasas","lone-oak":"/county/hunt","longview":"/county/gregg","longview-pine-tree":"/county/gregg"}
ready=set(["lewisville-flower-mound","lewisville-hebron","lewisville-marcus","lewisville-the-colony","liberty","liberty-hill","lindale","linden-kildare","little-elm","little-river-academy","littlefield","livingston","llano","lockhart","lockney","lone-oak","longview","longview-pine-tree"])
assert len(slugs)==25 and len(set(slugs))==25 and len(ready)==18 and ready.issubset(slugs)
meta,chrome,deployment,statuses,deploy,jobs=(json.loads(Path(f).read_text()) for f in sys.argv[2:8])
assert meta['name']=='football-b031-25-school-live-chrome-evidence'
assert meta['id']==artifact_id and not meta['expired'] and meta['digest']=='sha256:'+expected_hash
assert meta['workflow_run']['id']==run_id and meta['workflow_run']['head_sha']==expected_sha
assert expected_sha=='d333414469b5f05c33179574b91d797765fc4e2a'
assert chrome['event']=='workflow_run'
assert chrome['path']=='.github/workflows/verify-football-b031-production.yml'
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
for step in ['Require 25 authored Batch031 guides without premature registry promotion','Resolve exact live Worker to verified GitHub source SHA','Check out exact published source','Install isolated real Chrome driver','Verify all Batch031 schools and counties in real Chrome','Upload compact Batch031 machine evidence']:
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
    reports=[n for n in names if n.endswith('b031-chrome-report.json')]
    assert len(reports)==1
    r=json.loads(z.read(reports[0]))
    assert r['batch']==31 and r['sourceCommit']==expected_sha and r['workerVersion']==expected_worker and r['technicalOnly'] is True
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
    expected_identity={"lewisville-flower-mound":{"mascot":"Jaguars","sourceUrl":"https://www.lisd.net/cms/lib/TX01918037/Centricity/Domain/10384/fmhsgradprogram.pdf","verifiedAt":"2026-09-19"},"lewisville-hebron":{"mascot":"Hawks","sourceUrl":"https://hhs.lisd.net/our-school","verifiedAt":"2026-09-20"},"lewisville-marcus":{"mascot":"Marauders","sourceUrl":"https://mhs9.lisd.net/our-school/general-information/school-song","verifiedAt":"2026-09-20"},"lewisville-the-colony":{"mascot":"Cougars","sourceUrl":"https://tchs.lisd.net/","verifiedAt":"2026-12-17"},"lexington":{"mascot":"Eagles","sourceUrl":"https://lhs.lexingtonisd.net/","verifiedAt":"2026-12-17"},"lh-legacy-ranch":{"mascot":"Wranglers","sourceUrl":"https://lrhs.lhisd.org/about","verifiedAt":"2026-12-17"},"liberty":{"mascot":"Panthers","sourceUrl":"https://drive.google.com/file/d/1eaeWodzO9XcqrfDlTtic5FtT5UTKgQTU/view","verifiedAt":"2026-12-17"},"liberty-christian-argyle":{"mascot":"Warriors","sourceUrl":"https://www.libertychristian.com/student-life/athletics","verifiedAt":"2026-12-17"},"liberty-hill":{"mascot":"Panthers","sourceUrl":"https://lhhs.lhisd.org/about","verifiedAt":"2026-12-17"},"lindale":{"mascot":"Eagles","sourceUrl":"https://www.lindaleathletics.org/news/103476","verifiedAt":"2026-12-17"},"linden-kildare":{"mascot":"Tigers","sourceUrl":"https://www.lkcisd.net/38424_3","verifiedAt":"2026-12-17"},"lindsay":{"mascot":"Knights","sourceUrl":"https://www.lindsayisd.org/apps/pages/index.jsp?pREC_ID=1060487&termREC_ID=&type=d&uREC_ID=553425","verifiedAt":"2026-12-17"},"lingleville":{"mascot":"Cardinals","sourceUrl":"https://www.lingleville.us/o/lingleville-isd/page/football","verifiedAt":"2026-12-17"},"little-elm":{"mascot":"Lobos","sourceUrl":"https://lehs.littleelmisd.net/our-school/lehs-profile","verifiedAt":"2026-09-19"},"little-river-academy":{"mascot":"Bumblebees","sourceUrl":"https://www.academyisd.net/athletics/athletics-a-z-page/academy-isd-athletics","verifiedAt":"2026-12-17"},"littlefield":{"mascot":"Wildcats","sourceUrl":"https://www.lfdisd.org/","verifiedAt":"2026-12-17"},"livingston":{"mascot":"Lions","sourceUrl":"https://www.livingstonisd.com/73234_2","verifiedAt":"2026-12-17"},"llano":{"mascot":"Yellow Jackets","sourceUrl":"https://hs.llanoisd.org/index.jsp","verifiedAt":"2026-12-17"},"lockhart":{"mascot":"Lions","sourceUrl":"https://www.lockhartisd.org/news/1828639/50th-anniversary-of-1971-magical-football-season","verifiedAt":"2026-12-17"},"lockney":{"mascot":"Longhorns","sourceUrl":"https://www.lockneyisd.net/apps/events/2026/10/23/54404136/?REC_ID=54404136&id=0","verifiedAt":"2026-12-17"},"lohn":{"mascot":"Eagles","sourceUrl":"https://www.lohnisd.net/athletics","verifiedAt":"2026-12-17"},"lometa":{"mascot":"Hornets","sourceUrl":"https://www.lometaisd.org/","verifiedAt":"2026-12-17"},"lone-oak":{"mascot":"Buffaloes","sourceUrl":"https://hs.loneoakisd.net/about-us","verifiedAt":"2026-12-17"},"longview":{"mascot":"Lobos","sourceUrl":"https://w3.lisd.org/sites/default/files/2024-08/LISD%20Student%20Handbook%20ENGLISH.pdf","verifiedAt":"2026-09-20"},"longview-pine-tree":{"mascot":"Pirates","sourceUrl":"https://www.ptisd.org/page/about-pine-tree-isd","verifiedAt":"2026-12-17"}}
    identity=r['identityChecks']
    verify_identity_rows(identity,expected_identity)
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
result={'auditPass':True,'batch':31,'sha256':actual_hash,'sourceSha':expected_sha,'worker':expected_worker,'ledgerId':ledger_id,'deploymentRun':deploy_run,'deploymentAttempt':deploy_attempt,'chromeRun':run_id,'artifactId':artifact_id,'schoolCases':len(school),'verifiedSportsTeamIdentities':25,'nativeIdentityGatedViewportCases':75,'independentRenderedIdentityViewportCases':len(identity),'mobileIdentityValuesSeparatelySerialized':True,'countyCases':len(county),'googlePolicyCases':len(policy),'screenshots':len(verified),'sitemap':s,'closingProof':r['closingProof']}
print(json.dumps(result,indent=2))
Path('b031-independent-audit.json').write_text(json.dumps(result,indent=2)+'\n')
