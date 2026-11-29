import unittest
from send_contacts import build_message
class ContactTests(unittest.TestCase):
    def test_headers(self):
        row={"id":"00000000-0000-0000-0000-000000000001","name":"Teste","email":"reader@example.com","subject":"Sugestão","message":"Olá"}
        message=build_message(row,"newsletter@cafecomia.cc","main@example.com",["copy1@example.com","copy2@example.com"])
        self.assertEqual(message["Reply-To"],"reader@example.com")
        self.assertEqual(message["To"],"main@example.com")
        self.assertEqual(message["Cc"],"copy1@example.com, copy2@example.com")
        self.assertIn("Sugestão",message.get_content())
    def test_reject_header_injection(self):
        with self.assertRaises(ValueError):
            build_message({"email":"a@example.com\nBcc: b@example.com"},"newsletter@cafecomia.cc","main@example.com",[])
if __name__=="__main__": unittest.main()
