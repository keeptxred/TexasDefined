import io, unittest
import openpyxl
from importlib.util import spec_from_file_location,module_from_spec
spec=spec_from_file_location('fhfa','scripts/data/refresh-texas-fhfa-hpi.py')
fhfa=module_from_spec(spec);spec.loader.exec_module(fhfa)
from unittest.mock import patch
from types import SimpleNamespace
def fixture(rows):
 payload=[('Experimental Annual Appreciation',),(),('developmental',),('Last updated: March 31, 2026.',),(),('State','County','FIPS code','Year','Annual Change (%)','HPI','HPI with 1990 base','HPI with 2000 base'),*rows]
 return SimpleNamespace(sheetnames=['county'],active=SimpleNamespace(values=iter(payload)))
def parse(rows,allowed):
 with patch.object(fhfa.openpyxl,'load_workbook',return_value=fixture(rows)):
  return fhfa.workbook(b'fixture','county',allowed)
class Test(unittest.TestCase):
 def test_rows_and_missing(self):
  r=parse([('TX','A',48001,2025,0,101),('TX','B',48003,2025,'.','.'),('OK','C',40001,2025,4,120)],{'48001','48003','48005'})
  self.assertEqual(r['years'],list(range(2020,2026)));self.assertEqual(r['rows']['48001'][-1],[0,101]);self.assertEqual(r['rows']['48003'][-1],[None,None]);self.assertEqual(r['rows']['48005'][-1],[None,None])
  self.assertEqual(r['coverage'],{'possible':3,'anySourceRow':2,'latestIndex':1,'latestAnnualChange':1})
 def test_duplicate_and_invalid(self):
  for rows in [[('TX','A',48001,2025,1,100),('TX','A',48001,2025,2,101)],[('TX','A',48001,2025,-100,90)],[('TX','A',48001,2025,1,0)],[('TX','A',48001,2025,'garbage',1)]]:
   with self.assertRaises(ValueError):parse(rows,{'48001'})
 def test_zcta_not_prefix(self):
  b=b'GEOID_ZCTA5_20|GEOID_COUNTY_20|AREALAND_PART\n73949|48001|1\n73949|40001|3\n75556|48001|0\n75556|05001|100\n77002|48201|4\n'
  self.assertEqual(fhfa.select_zcta(b),{'73949':['40','48'],'77002':['48']})
 def test_refresh_noop_and_regression(self):
  import copy
  county={f'48{i:03d}':[[0,100]] for i in range(1,508,2)}
  def area(rows):return {'release':'2026-03-31','years':[2025],'coverage':{'possible':len(rows),'anySourceRow':len(rows),'latestIndex':len(rows),'latestAnnualChange':len(rows)},'rows':rows}
  old={'schema':1,'county':area(county),'zip5':area({'77002':[[0,100]]})}
  self.assertFalse(fhfa.refresh_needed(old,copy.deepcopy(old)))
  new=copy.deepcopy(old);new['county']['rows']['48001'][-1]=[1,101]
  self.assertTrue(fhfa.refresh_needed(old,new))
  for change in ('release','years','county','coverage'):
   bad=copy.deepcopy(old)
   if change=='release':bad['county']['release']='2025-01-01'
   if change=='years':bad['county']['years']=[2024]
   if change=='county':del bad['county']['rows']['48001']
   if change=='coverage':bad['zip5']['coverage']['latestIndex']=0
   with self.assertRaises(ValueError):fhfa.refresh_needed(old,bad)
if __name__=='__main__':unittest.main()
