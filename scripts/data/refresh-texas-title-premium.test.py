import copy, datetime as dt, json, runpy, unittest
from pathlib import Path
M=runpy.run_path('scripts/data/refresh-texas-title-premium.py')
OLD=json.loads(Path('src/data/property/title-premium-source.receipt.json').read_text())
SOURCE=Path('src/lib/financial/texas-title-premium.ts').read_text()
TODAY=dt.date.fromisoformat(OLD['effective'])
class TestRefresh(unittest.TestCase):
    def test_unchanged_and_verify(self):
        self.assertIsNone(M['apply_candidate'](OLD,OLD,SOURCE,TODAY))
        self.assertIsNone(M['apply_candidate'](OLD,OLD,SOURCE,TODAY,True))
    def test_safe_material_candidate(self):
        new=copy.deepcopy(OLD); new['small'][0]+=1
        out=M['apply_candidate'](new,OLD,SOURCE,TODAY)
        self.assertIsNotNone(out)
        self.assertIn('['+str(new['small'][0])+', ',out)
    def test_date_regression_refusal(self):
        new=copy.deepcopy(OLD); new['effective']='1900-01-01'
        with self.assertRaises(ValueError):M['apply_candidate'](new,OLD,SOURCE,TODAY)
    def test_partial_table_refusal(self):
        with self.assertRaises(ValueError):M['validate']([(25000,OLD['small'][0])],OLD['bands'],OLD['examples'])
    def test_missing_bands_refusal(self):
        with self.assertRaises(ValueError):M['validate'](list(zip(range(25000,100001,500),OLD['small'])),[],OLD['examples'])
    def test_source_drift_refusal(self):
        import re
        bad=re.sub(r'(TITLE_SMALL_PREMIUMS = \[)\d+',r'\g<1>999999',SOURCE,count=1)
        with self.assertRaises(ValueError):M['apply_candidate'](OLD,OLD,bad,TODAY)
    def test_landing_effective_date(self):
        landing='<a href="titlerates2026.html">March 1, 2026</a><a href="titlerates2027.html">January 1, 2027</a>'
        self.assertEqual(M['resolve'](landing,dt.date(2026,12,24))[0],dt.date(2026,3,1))
        self.assertEqual(M['resolve'](landing,dt.date(2027,1,1))[0],dt.date(2027,1,1))
    def test_unrecognized_undated_future_chart(self):
        with self.assertRaises(ValueError):M['resolve']('<a href="titlerates2026.html">March 1, 2026</a><a href="titlerates2027.html">New schedule</a>',dt.date(2026,12,24))
    def test_unrecognized_dated_chart(self):
        with self.assertRaises(ValueError):M['resolve']('<a href="special-new-rate-chart.html">March 1, 2026</a>',dt.date(2026,12,24))
if __name__=='__main__':unittest.main()
