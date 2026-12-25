import copy, hashlib, io, json, pathlib, runpy, unittest, xml.etree.ElementTree as E, zipfile
root=pathlib.Path(__file__).resolve().parents[2]
m=runpy.run_path(str(root/"scripts/data/refresh-hud-texas-fmr.py"))
parse_workbook=m["parse_workbook"];refresh=m["refresh"]
snapshot=json.loads((root/"src/data/hud-texas-fmr.snapshot.json").read_text())
HEADERS=list(m["HEADER"].values())
def make_workbook(rows,headers=HEADERS,comment=b''):
    ns="{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
    ss=E.Element(ns+"sst")
    sheet=E.Element(ns+"worksheet")
    sheet_data=E.SubElement(sheet,ns+"sheetData")
    content=[headers]+[["TX","48",r["areaCode"],r["county"],"",int(r["metro"]),r["areaName"],r["geoid"]+"99999",1,*r["rents"]] for r in rows]
    for i,vs in enumerate(content,1):
        row=E.SubElement(sheet_data,ns+"row",r=str(i))
        for j,value in enumerate(vs):
            ix=len(ss)
            E.SubElement(E.SubElement(ss,ns+"si"),ns+"t").text=str(value)
            E.SubElement(E.SubElement(row,ns+"c",r=chr(65+j)+str(i),t="s"),ns+"v").text=str(ix)
    buf=io.BytesIO()
    with zipfile.ZipFile(buf,"w",zipfile.ZIP_DEFLATED) as z:
        z.comment=comment
        z.writestr("xl/sharedStrings.xml",E.tostring(ss))
        z.writestr("xl/worksheets/sheet1.xml",E.tostring(sheet))
    return buf.getvalue()
class FakePath:
    def __init__(self,original):self.original=copy.deepcopy(original);self.new=None
    def read_text(self):return json.dumps(self.original)
    def write_text(self,v):self.new=json.loads(v)
class Tests(unittest.TestCase):
    def test_exact_roundtrip(self):
        self.assertEqual(parse_workbook(make_workbook(snapshot["rows"])),snapshot["rows"])
    def test_invalid_sources(self):
        for change in [lambda r:r.pop(),lambda r:r[1].update(geoid=r[0]["geoid"]),lambda r:r[0].update(geoid="48002"),lambda r:r[0].update(metro=True),lambda r:r[0]["rents"].__setitem__(2,0),lambda r:next(x for x in r if x["geoid"]=="48085")["rents"].__setitem__(2,1)]:
            rows=copy.deepcopy(snapshot["rows"]);change(rows)
            with self.assertRaises(ValueError):parse_workbook(make_workbook(rows))
        with self.assertRaises(ValueError):parse_workbook(make_workbook(snapshot["rows"],HEADERS[:-1]+["wrong"]))
    def fixture(self):
        data=copy.deepcopy(snapshot)
        h=lambda b:hashlib.sha256(b).hexdigest()
        source=make_workbook(data["rows"])
        data["sourceSha256"]=h(source);data["sourceBytes"]=len(source)
        replies={data["source"]:source,data["methodology"]:b"FY 2027 Fair Market Rent Documentation System"}
        for key in ["notice","reevaluation","schedule"]:
            value=("fixture "+key).encode();replies[data[key]]=value;data[key+"Sha256"]=h(value)
        return data,replies
    def test_unchanged_and_representation_update(self):
        data,replies=self.fixture()
        p=FakePath(data);self.assertFalse(refresh(p,fetch=replies.__getitem__));self.assertIsNone(p.new)
        replies[data["source"]]=make_workbook(data["rows"],comment=b"metadata only")
        with self.assertRaisesRegex(ValueError,"metadata changed"): refresh(p,fetch=replies.__getitem__)
        self.assertIsNone(p.new)
        self.assertTrue(refresh(p,True,replies.__getitem__));self.assertEqual(p.new["rows"],data["rows"]);self.assertNotEqual(p.new["sourceSha256"],data["sourceSha256"])
    def test_vintage_legal_or_semantic_change_holds(self):
        for source in ["notice","reevaluation","schedule","methodology","source"]:
            data,replies=self.fixture();p=FakePath(data)
            if source=="source":
                rows=copy.deepcopy(data["rows"]);rows[0]["rents"][2]+=1;replies[data[source]]=make_workbook(rows)
            elif source=="methodology":replies[data[source]]=b"FY 2028 Fair Market Rent Documentation System"
            else:replies[data[source]]=b"revised policy"
            with self.assertRaises(ValueError):refresh(p,True,replies.__getitem__)
            self.assertIsNone(p.new)
if __name__=="__main__":unittest.main()
