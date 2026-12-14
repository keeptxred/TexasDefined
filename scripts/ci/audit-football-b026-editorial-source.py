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
 "src/data/high-school-football/program-editorial-b026-first-five.ts":"6756266bda6eca3497589d2a9bd36bfc70c9aa7b",
 "src/data/high-school-football/program-editorial-b026-second-five.ts":"0947149b5e0b66ba7948a0fe0a2fc4d9546ecbc0",
 "src/data/high-school-football/program-editorial-b026-third-five.ts":"49bd5320b25a8ed4b8b41e01a65681eca17918ab",
 "src/data/high-school-football/program-editorial-b026-fourth-five.ts":"96d4022567c3a3612e749747408c9037894ce1ae",
 "src/data/high-school-football/program-editorial-b026-fifth-five.ts":"01df8dde6ff3c7f1731d122bfb01e28d8bf78ad6",
 "src/data/high-school-football/uil-football-all-time-history.server.ts":"5ff7543d6a30ce6e249286f99dce69d151ef9b06"
}
profiles={}
for path,sha in expected.items():
    data=(root/path).read_bytes()
    actual=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
    assert actual==sha,('Reviewed editorial blob mismatch; review new revision before accepting',path,actual,sha)
    if 'program-editorial-b026' in path:
        raw=data.decode('utf-8')
        group=json.loads(raw[raw.index('= {')+2:raw.index('\n};')+2])
        assert len(group)==5 and not set(group)&set(profiles)
        profiles.update(group)
assert len(profiles)==25
reg=json.loads((root/'docs/football-authority/REGISTRY.json').read_text())
assert reg['batch']['number']==26 and reg['batch']['slugs']==list(profiles)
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
    assert p['intro'] and p['venue']['name'] and p['venue']['note']
    assert len(p['milestones'])>=3 and all(m['date'] and m['title'] and m['body'] and is_https(m['sourceUrl']) for m in p['milestones'])
    assert all(f['question'] and f['answer'] for f in p['faq'])
    urls={p['campus']['sourceUrl'],p['schedule']['sourceUrl'],p['notice']['sourceUrl'],p['venue']['sourceUrl'],*(m['sourceUrl'] for m in p['milestones'])}
    assert all(is_https(u) for u in urls) and len(urls)>=4
    assert not p.get('photo') and not p.get('season')
    paragraphs.extend(p['overview'])
    questions.extend(f['question'] for f in p['faq'])
    grams[slug]=shingles(' '.join(p['overview']))
    rows.append({'slug':slug,'overviewWordCount':len(words(' '.join(p['overview']))),'distinctAttributedUrls':len(urls),'milestones':len(p['milestones']),'venue':p['venue']['name']})
assert len(paragraphs)==len(set(paragraphs))==125
assert len(questions)==len(set(questions))==150
assert sum(r['milestones'] for r in rows)==102
overlaps=[]
for a,b in itertools.combinations(grams,2):
    overlap=len(grams[a]&grams[b])/len(grams[a]|grams[b])
    overlaps.append({'pair':[a,b],'fiveWordJaccard':overlap})
result={'sourceSha':pins['sourceSha'],'reviewedRevision':'e917f4f1dd8cd76bf8e2cf53014d8c4db40a5277','reviewedBlobs':expected,'schools':rows,'uniqueOverviewParagraphs':125,'uniqueFaqQuestions':150,'milestones':102,'venueCoverage':25,'largestInternalOverviewOverlap':max(overlaps,key=lambda x:x['fiveWordJaccard']),'limitations':'Internal distinctness and exact reviewed-source integrity only; no external plagiarism check, universal factual certification, human editorial signoff, or Google quality guarantee.'}
Path('b026-independent-editorial-source-audit.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
