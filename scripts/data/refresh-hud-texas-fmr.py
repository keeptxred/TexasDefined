"""Build a Texas-only HUD FMR projection from current reviewed federal source files.
Called from existing monthly housing-data refresh, never from web requests.
Only the known policy/reevaluation documents may authorize a current effective vintage.
On a new FY or revised notice, stage a reviewed metadata revision before replacing data.
"""
import argparse, hashlib, io, json, pathlib, re, urllib.request, xml.etree.ElementTree as E, zipfile

NS={"m":"http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
HEADER={"A":"stusps","B":"state","C":"hud_area_code","D":"countyname","E":"county_town_name","F":"metro","G":"hud_area_name","H":"fips","I":"pop2024","J":"fmr_0","K":"fmr_1","L":"fmr_2","M":"fmr_3","N":"fmr_4"}
MAX_BYTES=3_000_000
def sha(b): return hashlib.sha256(b).hexdigest()
def get(url):
    if not re.fullmatch(r'https://(?:www\.huduser\.gov|www\.govinfo\.gov)/[A-Za-z0-9_./-]+',url): raise ValueError('unexpected official source URL')
    with urllib.request.urlopen(url,timeout=45) as r:
        if r.url!=url: raise ValueError('unexpected redirected source URL')
        data=r.read(MAX_BYTES+1)
        if len(data)>MAX_BYTES: raise ValueError('source exceeded bounded size')
        return data

def parse_workbook(b):
    with zipfile.ZipFile(io.BytesIO(b)) as z:
        if sum(i.file_size for i in z.infolist())>100_000_000 or z.testzip() is not None: raise ValueError('ZIP integrity/size')
        ss=["".join(t.itertext()) for t in E.fromstring(z.read("xl/sharedStrings.xml"))]
        rows=[]
        for row in E.fromstring(z.read("xl/worksheets/sheet1.xml")).findall("m:sheetData/m:row",NS):
            d={}
            for c in row:
                f=c.find("m:v",NS)
                if f is None: continue
                k=re.match(r"[A-Z]+",c.attrib["r"]).group()
                if k in d: raise ValueError("duplicate cell")
                d[k]=ss[int(f.text)] if c.attrib.get("t")=="s" else f.text
            if row.attrib.get("r")=="1" and d!=HEADER: raise ValueError("unreviewed HUD workbook header")
            if d.get("A")!="TX": continue
            if d["B"]!="48" or not re.fullmatch(r"48[0-9]{3}99999",d["H"]) or d["F"] not in {"0","1"}: raise ValueError("unexpected Texas geography")
            rows.append(dict(geoid=d["H"][:5],county=d["D"],areaCode=d["C"],areaName=d["G"],metro=d["F"]=="1",rents=[int(d[k]) for k in "JKLMN"]))
    rows.sort(key=lambda x:x["geoid"])
    expected=["48"+str(i).zfill(3) for i in range(1,508,2)]
    if [r["geoid"] for r in rows]!=expected: raise ValueError("not exactly all 254 Texas county FIPS")
    areas={}
    for r in rows:
        if not r["county"].endswith(" County") or not r["areaName"] or any(v<=0 for v in r["rents"]): raise ValueError("invalid published FMR")
        code=r["areaCode"]
        if r["metro"] != code.startswith("METRO") or not re.fullmatch(r"(METRO|NCNTY)[A-Z0-9]+",code): raise ValueError("unexpected area type")
        if not r["metro"] and code!="NCNTY"+r["geoid"]+"N"+r["geoid"]: raise ValueError("invalid nonmetro mapping")
        key=(r["areaName"],r["metro"],r["rents"])
        if code in areas and areas[code]!=key: raise ValueError("conflicting values inside a single HUD area")
        areas[code]=key
    return rows

def refresh(path,write=False,fetch=get):
    original=json.loads(path.read_text())
    current=original["fiscalYear"]
    page=fetch(original["methodology"]).decode("utf-8")
    years={int(x) for x in re.findall(r"FY\s+(20\d{2})\s+Fair Market Rent Documentation System",page)}
    if not years or max(years)!=current: raise ValueError("HUD annual vintage has changed or is unavailable; review effective notice and reevaluation list before updating")
    for key in ["notice","reevaluation","schedule"]:
        if sha(fetch(original[key]))!=original[key+"Sha256"]: raise ValueError("HUD "+key+" changed; review Texas applicability before updating")
    b=fetch(original["source"])
    rows=parse_workbook(b)
    if original["rows"]!=rows:
        # Numeric changes need agreement with a newly reviewed legal schedule, not simply a mutable spreadsheet.
        raise ValueError("HUD county rent or geography changed; reconcile current legal notice and revised schedule in protected source review")
    candidate={**original,"sourceBytes":len(b),"sourceSha256":sha(b),"rows":rows}
    if candidate==original:
        print("HUD Texas FY",current,": exact 254 counties unchanged")
        return False
    if not write: raise ValueError("HUD source metadata changed; run with --write and submit reviewed refresh")
    path.write_text(json.dumps(candidate,separators=(",",":"),ensure_ascii=False)+"\n")
    print("HUD workbook representation refreshed, all 1,270 published values identical")
    return True

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--snapshot",type=pathlib.Path,default=pathlib.Path("src/data/hud-texas-fmr.snapshot.json"))
    p.add_argument("--write",action="store_true")
    a=p.parse_args();refresh(a.snapshot,a.write)
