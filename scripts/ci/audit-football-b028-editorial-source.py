#!/usr/bin/env python3
"""Check that the independent browser evidence is tied to the reviewed editorial revision.
This checks source integrity and internal duplication, not truth of every external claim.
"""
import hashlib, itertools, json, re, sys
from pathlib import Path
from urllib.parse import urlsplit
root=Path(sys.argv[1])
pins=json.loads(Path(sys.argv[2]).read_text())
expected={
  "src/data/high-school-football/batch028-fifth-five-county-edges.ts": "d4bf2f9880213c1c4b1c5aebc0e7bdb1c8616061",
  "src/data/high-school-football/batch028-first-five-county-edges.ts": "671981ee94c154a3d33817359790fccc566e416a",
  "src/data/high-school-football/batch028-fourth-five-county-edges.ts": "f91cac666df8c22ac4928e0b9efcd90ca336981b",
  "src/data/high-school-football/batch028-second-five-county-edges.ts": "3824fa761cfd89e6eb4e5a2baa03e592e85fbf3d",
  "src/data/high-school-football/batch028-third-five-county-edges.ts": "ac595cf777f5c624bba3ecc8d28f8474d36cc9cc",
  "src/data/high-school-football/google-index-eligibility.generated.json": "23b64dbdc2787f597a9a8bf3d0a15354f66081a7",
  "src/data/high-school-football/program-editorial-b028-fifth-five.ts": "e2e1cda864efd1559d7f035fd0f008621634bef4",
  "src/data/high-school-football/program-editorial-b028-first-five.ts": "39107d44de341192c23c540d4c98ae24f19350a9",
  "src/data/high-school-football/program-editorial-b028-fourth-five.ts": "dba506950cf97e558cf4910fa5116feb0a1d5093",
  "src/data/high-school-football/program-editorial-b028-second-five.ts": "f3c91ba1444277927477ecc9aba174053c8f336c",
  "src/data/high-school-football/program-editorial-b028-third-five.ts": "af114ac17126a48302d6d5b0a9f9c98e2a92baf9"
}
profiles={}
for path,sha in expected.items():
    data=(root/path).read_bytes()
    actual=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
    assert actual==sha,('Reviewed editorial blob mismatch; review new revision before accepting',path,actual,sha)
    if 'program-editorial-b028' in path:
        raw=data.decode('utf-8')
        group=json.loads(raw[raw.index('= {')+2:raw.index('\n};')+2])
        assert len(group)==5 and not set(group)&set(profiles)
        profiles.update(group)
profiles={k:profiles[k] for k in ["kaufman","keene","keller","keller-central","keller-fossil-ridge","keller-timber-creek","kemp","kenedy","kennedale","kerens","kermit","kerrville-tivy","kilgore","killeen","killeen-chaparral","killeen-ellison","killeen-harker-heights","killeen-shoemaker","kingsville-king","kinkaid","kirbyville","klein","klein-cain","klein-collins","klein-forest"]}
assert len(profiles)==25
reg=json.loads((root/'docs/football-authority/REGISTRY.json').read_text())
assert reg['batch']['number']==28 and reg['batch']['slugs']==list(profiles)
assert all(x['status']=='IMPLEMENTED' for x in reg['schoolRecords'] if x['slug'] in profiles)
assert len([x for x in reg['schoolRecords'] if x['slug'] in profiles])==25
def words(text):
    return re.findall(r'[^\W_]+',text.casefold(),flags=re.UNICODE)
def shingles(text):
    tokens=words(text)
    return {tuple(tokens[i:i+5]) for i in range(len(tokens)-4)}
def is_https(url):
    u=urlsplit(url)
    return u.scheme=='https' and bool(u.hostname)
rows=[]; paragraphs=[]; questions=[]; grams={}
for slug,p in profiles.items():
    assert p['slug']==slug and len(p['overview'])==5 and len(p['faq'])==6
    assert p['intro']
    if slug in {'keene','kemp'}: assert not p.get('venue')
    else: assert p['venue']['name'] and p['venue']['note']
    assert len(p['milestones'])>=3 and all(m['date'] and m['title'] and m['body'] and is_https(m['sourceUrl']) for m in p['milestones'])
    assert all(f['question'] and f['answer'] for f in p['faq'])
    urls={p['campus']['sourceUrl'],p['schedule']['sourceUrl'],*( [p['venue']['sourceUrl']] if p.get('venue') else [] ),*(m['sourceUrl'] for m in p['milestones'])}
    assert all(is_https(u) for u in urls) and len(urls)>=(3 if slug=='keene' else 4)
    assert not p.get('photo') and not p.get('season')
    paragraphs.extend(p['overview'])
    questions.extend(f['question'] for f in p['faq'])
    grams[slug]=shingles(' '.join(p['overview']))
    rows.append({'slug':slug,'overviewWordCount':len(words(' '.join(p['overview']))),'distinctAttributedUrls':len(urls),'milestones':len(p['milestones']),'venue':p.get('venue',{}).get('name')})
assert len(paragraphs)==len(set(paragraphs))==125
assert len(questions)==len(set(questions))==150
assert sum(r['milestones'] for r in rows)==99
overlaps=[]
for a,b in itertools.combinations(grams,2):
    overlap=len(grams[a]&grams[b])/len(grams[a]|grams[b])
    overlaps.append({'pair':[a,b],'fiveWordJaccard':overlap})
result={'sourceSha':pins['sourceSha'],'reviewedRevision':pins['sourceSha'],'reviewedBlobs':expected,'schools':rows,'uniqueOverviewParagraphs':125,'uniqueFaqQuestions':150,'milestones':99,'venueCoverage':23,'largestInternalOverviewOverlap':max(overlaps,key=lambda x:x['fiveWordJaccard']),'limitations':'Internal distinctness and exact reviewed-source integrity only; no external plagiarism check, universal factual certification, human editorial signoff, or Google quality guarantee.'}
Path('b028-independent-editorial-source-audit.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
