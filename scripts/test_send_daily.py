import unittest
from unittest.mock import patch
import send_daily

class DailyTests(unittest.TestCase):
    def test_template(self):
        edition=send_daily.sample()
        edition["title"]="<script>test</script>"
        plain, rich=send_daily.render(edition,test=True)
        self.assertIn("&lt;script&gt;",rich)
        self.assertNotIn("<script>",rich)
        self.assertIn(send_daily.BG,rich)
        self.assertIn("max-width:640px",rich)
        self.assertIn("TESTE INTERNO",plain)
    def test_token(self):
        token="81565c46-8099-4b4a-bd47-bb06898fb10f"
        message=send_daily.message_for(send_daily.sample(),"test@example.com",token)
        self.assertIn("#token="+token,message["List-Unsubscribe"])
        self.assertTrue(message.is_multipart())
    def test_disabled(self):
        with patch.dict("os.environ",{"CAFE_NEWSLETTER_SMTP_ENABLED":"false"}), patch("send_daily.rest") as rest:
            send_daily.production()
            rest.assert_not_called()
    def test_reject_external_test(self):
        with self.assertRaises(ValueError):
            send_daily.test_send("test@example.com")

if __name__=="__main__":
    unittest.main()
