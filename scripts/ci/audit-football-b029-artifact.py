#!/usr/bin/env python3
"""Independent acceptance audit for the exact published Batch029 Chrome ZIP.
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
slugs=["klein-oak","knippa","knox-city","kopperl","kountze","kress","krum","kyle-lehman","la-feria","la-grange","la-joya","la-joya-juarez-lincoln","la-joya-palmview","la-marque","la-porte","la-pryor","la-vernia","la-villa","ladonia-fannindel","lago-vista","laird-hill-leveretts-chapel","lake-belton","lake-dallas","lake-worth","lamar-fulshear"]
counties={"klein-oak":"/county/harris","knippa":"/county/uvalde","knox-city":"/county/knox","kopperl":"/county/bosque","kountze":"/county/hardin","kress":"/county/swisher","krum":"/county/denton","kyle-lehman":"/county/hays","la-feria":"/county/cameron","la-grange":"/county/fayette","la-joya":"/county/hidalgo","la-joya-juarez-lincoln":"/county/hidalgo","la-joya-palmview":"/county/hidalgo","la-marque":"/county/galveston","la-porte":"/county/harris","la-pryor":"/county/zavala","la-vernia":"/county/wilson","la-villa":"/county/hidalgo","ladonia-fannindel":"/county/fannin","lago-vista":"/county/travis","laird-hill-leveretts-chapel":"/county/rusk","lake-belton":"/county/bell","lake-dallas":"/county/denton","lake-worth":"/county/tarrant","lamar-fulshear":"/county/fort-bend"}
ready=set(["klein-oak","krum","kyle-lehman","la-feria","la-joya","la-joya-juarez-lincoln","la-joya-palmview","la-marque","la-porte","la-vernia","la-villa","lago-vista","laird-hill-leveretts-chapel","lake-belton","lake-dallas","lake-worth"])
assert len(slugs)==25 and len(set(slugs))==25 and len(ready)==16 and ready.issubset(slugs)
meta,chrome,deployment,statuses,deploy,jobs=(json.loads(Path(f).read_text()) for f in sys.argv[2:8])
assert meta['name']=='football-b029-25-school-live-chrome-evidence'
assert meta['id']==artifact_id and not meta['expired'] and meta['digest']=='sha256:'+expected_hash
assert meta['workflow_run']['id']==run_id and meta['workflow_run']['head_sha']==expected_sha
assert chrome['event']=='workflow_run'
assert chrome['path']=='.github/workflows/verify-football-b029-production.yml'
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
for step in ['Require 25 authored Batch029 guides without premature registry promotion','Resolve exact live Worker to verified GitHub source SHA','Check out exact published source','Install isolated real Chrome driver','Verify all Batch029 schools and counties in real Chrome','Upload compact Batch029 machine evidence']:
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
    reports=[n for n in names if n.endswith('b029-chrome-report.json')]
    assert len(reports)==1
    r=json.loads(z.read(reports[0]))
    assert r['batch']==29 and r['sourceCommit']==expected_sha and r['workerVersion']==expected_worker and r['technicalOnly'] is True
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
    # Names are pinned from the actual runtime UIL directory and mascot source on ce70928b071fa31b1debaa06e803b667cbf00de4.
    expected_identity={"klein-oak":["Panthers","Klein Oak Panthers"],"knippa":["Rockcrushers","Knippa Rockcrushers"],"knox-city":["Greyhounds","Knox City Greyhounds"],"kopperl":["Eagles","Kopperl Eagles"],"kountze":["Lions","Kountze Lions"],"kress":["Kangaroos","Kress Kangaroos"],"krum":["Bobcats","Krum Bobcats"],"kyle-lehman":["Lobos","Kyle Lehman Lobos"],"la-feria":["Lions","La Feria Lions"],"la-grange":["Leopards","La Grange Leopards"],"la-joya":["Coyotes","La Joya Coyotes"],"la-joya-juarez-lincoln":["Huskies","La Joya Juarez-Lincoln Huskies"],"la-joya-palmview":["Lobos","La Joya Palmview Lobos"],"la-marque":["Cougars","La Marque Cougars"],"la-porte":["Bulldogs","La Porte Bulldogs"],"la-pryor":["Bulldogs","La Pryor Bulldogs"],"la-vernia":["Bears","La Vernia Bears"],"la-villa":["Cardinals","La Villa Cardinals"],"ladonia-fannindel":["Falcons","Ladonia Fannindel Falcons"],"lago-vista":["Vikings","Lago Vista Vikings"],"laird-hill-leveretts-chapel":["Lions","Laird Hill Leveretts Chapel Lions"],"lake-belton":["Broncos","Lake Belton Broncos"],"lake-dallas":["Falcons","Lake Dallas Falcons"],"lake-worth":["Bullfrogs","Lake Worth Bullfrogs"],"lamar-fulshear":["Chargers","Lamar Fulshear Chargers"]}
    assert len(expected_identity)==25 and set(expected_identity)==set(slugs)
    for i in school:
        assert [i['mascot'],i['sportsTeamName']]==expected_identity[i['slug']],(i['slug'],i['sportsTeamName'])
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
result={'auditPass':True,'batch':29,'sha256':actual_hash,'sourceSha':expected_sha,'worker':expected_worker,'ledgerId':ledger_id,'deploymentRun':deploy_run,'deploymentAttempt':deploy_attempt,'chromeRun':run_id,'artifactId':artifact_id,'schoolCases':len(school),'verifiedSportsTeamIdentities':25,'verifiedSportsTeamIdentityViewportCases':75,'countyCases':len(county),'googlePolicyCases':len(policy),'screenshots':len(verified),'sitemap':s,'closingProof':r['closingProof']}
print(json.dumps(result,indent=2))
Path('b029-independent-audit.json').write_text(json.dumps(result,indent=2)+'\n')
