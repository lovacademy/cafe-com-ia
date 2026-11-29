import unittest
from send_contacts import build_message
class ContactTests(unittest.TestCase):
    def test_headers(self):
        row={"id":"00000000-0000-0000-0000-000000000001","name":"Teste","email":"reader@example.com","subject":"Sugestão","message":"Olá"}
        message=build_message(row,"newsletter@cafecomia.cc","main@example.com",["copy1@example.com","copy2@example.com"])
        self.assertEqual(message["Reply-To"],"reader@example.com")
        self.assertEqual(message["To"],"main@example.com")
        self.assertEqual(message["Cc"],"copy1@example.com, copy2@example.com")
        self.assertIn("Sugestão",message.get_body(preferencelist=("plain",)).get_content())
    def test_html_alternative_and_escape(self):
        row={"id":"00000000-0000-0000-0000-000000000001","name":"<script>alert(1)</script>","email":"reader@example.com","subject":"A & B","message":"Olá\n<img src=x>"}
        message=build_message(row,"newsletter@cafecomia.cc","main@example.com",["copy@example.com"])
        self.assertTrue(message.is_multipart())
        html=message.get_body(preferencelist=("html",)).get_content()
        plain=message.get_body(preferencelist=("plain",)).get_content()
        self.assertIn("https://cafecomia.cc/cafe/email-logo-adaptive.png",html)
        self.assertIn("&lt;script&gt;",html)
        self.assertIn("A &amp; B",html)
        self.assertIn("Olá<br>&lt;img src=x&gt;",html)
        self.assertNotIn("<script>",html)
        self.assertIn("<img src=x>",plain)
        self.assertEqual(message["Reply-To"],"reader@example.com")
    def test_reject_header_injection(self):
        with self.assertRaises(ValueError):
            build_message({"email":"a@example.com\nBcc: b@example.com"},"newsletter@cafecomia.cc","main@example.com",[])
if __name__=="__main__": unittest.main()
