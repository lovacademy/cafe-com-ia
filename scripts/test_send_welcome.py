import unittest
from unittest.mock import patch
import send_welcome

class WelcomeTests(unittest.TestCase):
    def test_welcome_after_confirmation(self):
        token="a1111111-1111-4111-8111-111111111111"
        cancel="b2222222-2222-4222-8222-222222222222"
        msg=send_welcome.build_message("reader@example.invalid",cancel)
        self.assertTrue(msg.is_multipart())
        self.assertNotIn("#confirm="+token,msg.get_payload()[0].get_payload(decode=True).decode("utf-8"))
        self.assertIn("#token="+cancel,msg.get_payload()[1].get_payload(decode=True).decode("utf-8"))
    def test_preview(self):
        msg=send_welcome.build_message("reader@example.invalid",None,True)
        self.assertIn("[TESTE]",msg["Subject"])
        self.assertNotIn("#confirm=",msg.get_payload()[0].get_payload(decode=True).decode("utf-8"))
    def test_approved_copy(self):
        msg=send_welcome.build_message("reader@example.invalid",None,True)
        plain=msg.get_payload()[0].get_payload(decode=True).decode("utf-8")
        rich=msg.get_payload()[1].get_payload(decode=True).decode("utf-8")
        for body in (plain,rich):
            self.assertIn("Sua Dose de IA Diária",body)
            self.assertIn("By LovAcademy.",body)
            self.assertNotIn("Seu lugar à mesa",body)
            self.assertNotIn("Confirmar minha Dose Diária de IA",body)
        self.assertTrue(msg["Message-ID"].endswith("@cafecomia.cc>"))
    def test_welcome_cover(self):
        msg=send_welcome.build_message("reader@example.invalid",None,True)
        html=msg.get_payload()[1].get_payload(decode=True).decode("utf-8")
        self.assertEqual(html.count('https://assets.cafecomia.cc/email/welcome-cover.png'),1)
        self.assertLess(html.index('https://assets.cafecomia.cc/email/welcome-cover.png'),html.index('<h1'))
        self.assertNotIn('class="cafe-logo-fallback"',html)
        self.assertIn('max-width:560px;height:auto;',html)
    def test_disabled(self):
        with patch.dict("os.environ",{"CAFE_NEWSLETTER_WELCOME_ENABLED":"false"}),patch("send_welcome.rest") as rest:
            send_welcome.run()
            rest.assert_not_called()
    def test_external_test_rejected(self):
        with self.assertRaises(ValueError):
            send_welcome.test_send("reader@example.invalid")

if __name__=="__main__":
    unittest.main()
