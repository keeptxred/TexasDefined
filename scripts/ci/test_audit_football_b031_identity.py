import copy, unittest
from audit_football_b031_identity import verify_identity_rows

class B031Identity(unittest.TestCase):
    def setUp(self):
        # Synthetic structure fixture only. Never live acceptance evidence.
        self.expected={str(i):dict(mascot='Hawks',verifiedAt='2026-12-17',sourceUrl='https://school.example/'+str(i)) for i in range(25)}
        self.rows=[dict(slug=s,width=w,heading='School '+s+' Hawks Football',teamName='School '+s+' Hawks',mascot='Hawks',verifiedAt=e['verifiedAt'],visibleOfficialSourceUrl=e['sourceUrl'],**{'pass':True}) for s,e in self.expected.items() for w in (1366,390,320)]
    def test_all_viewports(self):
        self.assertEqual(len(verify_identity_rows(self.rows,self.expected)),25)
    def test_each_mobile_value_is_checked(self):
        for field,bad in [('heading','Wrong Football'),('teamName','Wrong Falcons'),('visibleOfficialSourceUrl','https://wrong.example'),('mascot','Falcons'),('verifiedAt','2000-01-01'),('pass',False)]:
            rows=copy.deepcopy(self.rows)
            rows[2][field]=bad
            with self.subTest(field=field), self.assertRaises(AssertionError): verify_identity_rows(rows,self.expected)
    def test_no_duplicate_or_missing_viewports(self):
        for rows in (self.rows[:-1],self.rows[:-1]+[self.rows[0]]):
            with self.assertRaises(AssertionError): verify_identity_rows(rows,self.expected)
    def test_no_cross_viewport_name_drift(self):
        rows=copy.deepcopy(self.rows)
        rows[1]['heading']='Different School Hawks Football'
        with self.assertRaises(AssertionError): verify_identity_rows(rows,self.expected)

if __name__ == '__main__': unittest.main()
