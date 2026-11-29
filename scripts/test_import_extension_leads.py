import unittest
from import_extension_leads import prepare

class ImportTests(unittest.TestCase):
    def test_dedupe_and_optouts(self):
        row={"email":"person@example.invalid","consent":True,"eligible":True,"optout":None}
        approved,rejected=prepare([row,dict(row,email="PERSON@example.invalid"),dict(row,optout="all"),dict(row,consent=False),dict(row,email="broken")])
        self.assertEqual(len(approved),1)
        self.assertEqual(rejected,3)
    def test_missing_optout_rejected(self):
        approved,rejected=prepare([{"email":"person@example.invalid","consent":True,"eligible":True}])
        self.assertEqual(approved,[])
        self.assertEqual(rejected,1)

if __name__=="__main__":
    unittest.main()
