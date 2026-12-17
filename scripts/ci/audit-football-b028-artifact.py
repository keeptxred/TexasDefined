#!/usr/bin/env python3
"""Independent acceptance audit for the exact published Batch028 Chrome ZIP.
Never changes the registry. Downloads are obtained by a separate Actions job.
"""
import hashlib, io, json, re, sys, zipfile
from pathlib import Path
from PIL import Image
p=Path(sys.argv[1])
# Explicit independent evidence pins are supplied by the future protected audit workflow.
# Do not derive expected identity from the archive being audited.
pins=json.loads(Path(sys.argv[8]).read_text())
assert set(pins)=={'sha256','sourceSha','worker','chromeRun','artifactId','ledgerId','deploymentRun'}
expected_hash=pins['sha256']
expected_sha=pins['sourceSha']
expected_worker=pins['worker']
run_id=pins['chromeRun']
artifact_id=pins['artifactId']
ledger_id=pins['ledgerId']
deploy_run=pins['deploymentRun']
assert re.fullmatch(r'[0-9a-f]{64}',expected_hash)
assert re.fullmatch(r'[0-9a-f]{40}',expected_sha)
assert re.fullmatch(r'[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}',expected_worker)
assert all(type(x) is int and x>0 for x in [run_id,artifact_id,ledger_id,deploy_run])
slugs=["kaufman","keene","keller","keller-central","keller-fossil-ridge","keller-timber-creek","kemp","kenedy","kennedale","kerens","kermit","kerrville-tivy","kilgore","killeen","killeen-chaparral","killeen-ellison","killeen-harker-heights","killeen-shoemaker","kingsville-king","kinkaid","kirbyville","klein","klein-cain","klein-collins","klein-forest"]
counties={"kaufman":"/county/kaufman","keene":"/county/johnson","keller":"/county/tarrant","keller-central":"/county/tarrant","keller-fossil-ridge":"/county/tarrant","keller-timber-creek":"/county/tarrant","kemp":"/county/kaufman","kenedy":"/county/karnes","kennedale":"/county/tarrant","kerens":"/county/navarro","kermit":"/county/winkler","kerrville-tivy":"/county/kerr","kilgore":"/county/gregg","killeen":"/county/bell","killeen-chaparral":"/county/bell","killeen-ellison":"/county/bell","killeen-harker-heights":"/county/bell","killeen-shoemaker":"/county/bell","kingsville-king":"/county/kleberg","kinkaid":"/county/harris","kirbyville":"/county/jasper","klein":"/county/harris","klein-cain":"/county/harris","klein-collins":"/county/harris","klein-forest":"/county/harris"}
ready=set(["keene","keller","keller-central","keller-timber-creek","kennedale","kerens","kermit","kerrville-tivy","killeen","killeen-chaparral","killeen-ellison","killeen-harker-heights","kingsville-king","kinkaid","klein-cain","klein-collins","klein-forest"])
assert len(slugs)==25 and len(set(slugs))==25 and len(ready)==17 and ready.issubset(slugs)
meta,chrome,deployment,statuses,deploy,jobs=(json.loads(Path(f).read_text()) for f in sys.argv[2:8])
assert meta['name']=='football-b028-25-school-live-chrome-evidence'
assert meta['id']==artifact_id and not meta['expired'] and meta['digest']=='sha256:'+expected_hash
assert meta['workflow_run']['id']==run_id and meta['workflow_run']['head_sha']==expected_sha
assert chrome['event']=='workflow_run'
assert chrome['path']=='.github/workflows/verify-football-b028-production.yml'
assert chrome['head_branch']=='main'
assert chrome['id']==run_id and chrome['head_sha']==expected_sha and chrome['conclusion']=='success' and chrome['status']=='completed'
assert deploy['name']=='Deploy TexasDefined production'
assert deploy['id']==deploy_run and deploy['head_sha']==expected_sha and deploy['head_branch']=='main' and deploy['status']=='completed' and deploy['conclusion']=='success'
assert deployment['id']==ledger_id and deployment['sha']==expected_sha and deployment['environment']=='texasdefined-verified-worker'
payload=deployment['payload']
if isinstance(payload,str):payload=json.loads(payload)
assert payload['commit_sha']==expected_sha and payload['worker_version']==expected_worker and int(payload['source_run_id'])==deploy_run
assert statuses[0]['state']=='success'
job=next(j for j in jobs['jobs'] if j['name']=='chrome')
assert job['conclusion']=='success'
steps={s['name']:s['conclusion'] for s in job['steps']}
for step in ['Require 25 authored Batch028 guides without premature registry promotion','Resolve exact live Worker to verified GitHub source SHA','Check out exact published source','Install isolated real Chrome driver','Verify all Batch028 schools and counties in real Chrome','Upload compact Batch028 machine evidence']:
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
    reports=[n for n in names if n.endswith('b028-chrome-report.json')]
    assert len(reports)==1
    r=json.loads(z.read(reports[0]))
    assert r['batch']==28 and r['sourceCommit']==expected_sha and r['workerVersion']==expected_worker and r['technicalOnly'] is True
    assert r['schoolSlugs']==slugs and r['failures']==[]
    expected={(slug,width) for slug in slugs for width in [1366,390,320]}
    school=r['schoolChecks']
    assert len(school)==75 and {(i['slug'],i['width']) for i in school}==expected
    assert all(i['pass'] is True and i['county']==counties[i['slug']] for i in school)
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
result={'auditPass':True,'batch':28,'sha256':actual_hash,'sourceSha':expected_sha,'worker':expected_worker,'ledgerId':ledger_id,'deploymentRun':deploy_run,'chromeRun':run_id,'artifactId':artifact_id,'schoolCases':len(school),'countyCases':len(county),'googlePolicyCases':len(policy),'screenshots':len(verified),'sitemap':s,'closingProof':r['closingProof']}
print(json.dumps(result,indent=2))
Path('b028-independent-audit.json').write_text(json.dumps(result,indent=2)+'\n')
