import csv,io,importlib.util,pathlib,unittest,hashlib,json,sys
from unittest.mock import patch
P=pathlib.Path(__file__).with_name('refresh-texas-investor-market.py')
S=importlib.util.spec_from_file_location('stock_refresh',P)
M=importlib.util.module_from_spec(S);S.loader.exec_module(M)
class RentalStockProjection(unittest.TestCase):
    def setUp(self):
        self.keys=['0400000US48']+[f'0500000US48{i:03d}' for i in range(1,255)]+['1600000US4800001']
        self.market={'year':2024,'release':'2020–2024 ACS 5-Year Estimates','rows':[[k] for k in self.keys]}
        self.url=M.source_paths(2024)['value'].replace('b25077','b25004')
        self.neutral={'vintage':'2020–2024 ACS 5-year detailed tables','sources':{'B25003':{'url':self.url.replace('b25004','b25003'),'bytes':1,'sha256':'a'*64,'fields':['B25003_'+x+f'{i:03d}' for i in range(1,4) for x in ('E','M')]}},'rows':{k:[0]*8+[100,10] for k in self.keys[1:]}}
        self.state=[200,20,100,10,100,10]
        self.header=['GEO_ID']+[f'B25004_{x}{i:03d}' for i in range(1,9) for x in ('E','M')]
        self.rows=[[k,30,6,20,5,10,4]+[0,0]*5 for k in self.keys]
    def blob(self,rows=None,header=None):
        out=io.StringIO();w=csv.writer(out,delimiter='|',lineterminator='\n')
        w.writerow(self.header if header is None else header);w.writerows(self.rows if rows is None else rows)
        return out.getvalue().encode()
    def project(self,blob=None):
        return M.project_rental_stock(self.market,self.neutral,self.state,blob if blob is not None else self.blob(),self.url)
    def test_exact_join_and_original_columns(self):
        blob=self.blob();s=self.project(blob)
        self.assertEqual(len(s['rows']),len(self.keys))
        self.assertEqual(s['rows'][0],['0400000US48',100,10,20,5,10,4])
        self.assertEqual(s['sources']['vacancy']['sha256'],hashlib.sha256(blob).hexdigest())
        self.assertEqual(s['sources']['tenure']['sha256'],'a'*64)
    def test_zero_missing_and_jam(self):
        rows=[x[:] for x in self.rows];rows[1][3:7]=[0,'',-666666666,-555555555]
        s=self.project(self.blob(rows))
        self.assertEqual(s['rows'][1][3:], [0,None,-666666666,-555555555])
    def test_reject_duplicate_missing_or_unknown_schema_cell(self):
        cases=[self.blob(self.rows+[self.rows[0]]),self.blob(self.rows[1:]),self.blob(header=['bad']+self.header[1:]),self.blob([self.rows[0][:3]+[-1]+self.rows[0][4:]]+self.rows[1:])]
        for blob in cases:
            with self.subTest(case=len(blob)):
                with self.assertRaises(ValueError):self.project(blob)
    def test_reject_vintage_geo_and_state_drift(self):
        self.market['year']=2025
        with self.assertRaises(ValueError):self.project()
        self.market['year']=2024
        old=self.neutral['rows'].pop(self.keys[1])
        with self.assertRaises(ValueError):self.project()
        self.neutral['rows'][self.keys[1]]=old;self.state[0]=201
        with self.assertRaises(ValueError):self.project()
    def test_reject_source_drift(self):
        self.neutral['sources']['B25003']['url']='https://example.invalid'
        with self.assertRaises(ValueError):self.project()
    def test_failed_or_mismatched_stock_projection_never_writes_any_output(self):
        prior=self.project(); writes=[]
        class FakePath:
            def __init__(self,label,obj):self.label=label;self.obj=obj
            def read_text(self):return json.dumps(self.obj)
            def write_text(self,text):writes.append(self.label)
        outputs={'OUTPUT':FakePath('market',self.market),'NEUTRAL':FakePath('neutral',self.neutral),'BANDS':FakePath('bands',{}),'RENTAL_STOCK':FakePath('stock',prior)}
        def check(blob,verify):
            writes.clear()
            fetch=lambda url,n: blob if url==self.url else b'fixture-other-table'
            with patch.multiple(M,**outputs),patch.object(M,'release_is_published',return_value=False),patch.object(M,'project',return_value=self.market),patch.object(M,'refresh_neutral',return_value=(self.neutral,self.state)),patch.object(M,'value_bands',return_value={}),patch.object(M,'fetch',side_effect=fetch),patch.object(sys,'argv',['refresh']+(['--verify-current'] if verify else [])):
                with self.assertRaises(ValueError):M.main()
            self.assertEqual(writes,[],'no partial source snapshot write allowed')
        check(self.blob(self.rows[1:]),False)
        changed=[r[:] for r in self.rows];changed[0][3]=21
        check(self.blob(changed),True)
if __name__=='__main__':unittest.main()
