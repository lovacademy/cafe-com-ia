import unittest
from unittest.mock import patch
import send_daily

class DailyTests(unittest.TestCase):
    def test_template(self):
        edition=send_daily.sample()
        edition["items"][0]["title"]="<script>test</script>"
        plain, rich=send_daily.render(edition,test=True)
        self.assertIn("&lt;script&gt;",rich)
        self.assertNotIn("<script>",rich)
        self.assertIn(send_daily.BG,rich)
        self.assertIn("max-width:640px",rich)
        self.assertIn("TESTE INTERNO",plain)
    def test_only_explicit_publication_covers(self):
        edition=send_daily.sample()
        edition["items"]=[
            {"slug":"a","title":"Com capa","summary":"Resumo A","image_url":"https://assets.cafecomia.cc/news/test.png","image_alt":"Capa A"},
            {"slug":"b","title":"Sem capa","summary":"Resumo B","topic":"claude"},
            {"slug":"c","title":"Capa invalida","summary":"Resumo C","image_url":"javascript:alert(1)"},
        ]
        html=send_daily.render(edition,test=True)[1]
        self.assertEqual(html.count('width="560"'),1)
        self.assertIn("https://assets.cafecomia.cc/news/test.png",html)
        self.assertIn("Sem capa",html)
        self.assertNotIn("/news/dose-",html)
        self.assertNotIn("welcome-cover.png",html)
        self.assertNotIn("javascript:alert",html)
    def test_edition_fallback_replaced_by_actual_post(self):
        edition={"items":[{"slug":"a","title":"A","image_url":"/news/dose-chatgpt.png"},{"slug":"b","title":"B"}]}
        with patch("send_daily.rest",side_effect=[[{"image_url":None,"image_alt":None}],[{"image_url":"https://example.com/cover.png","image_alt":"Cover"}]]) as rest:
            actual=send_daily.with_publication_covers(edition)
            self.assertEqual(rest.call_count,2)
            self.assertIsNone(actual["items"][0]["image_url"])
            self.assertEqual(actual["items"][1]["image_url"],"https://example.com/cover.png")
            self.assertEqual(edition["items"][0]["image_url"],"/news/dose-chatgpt.png")
    def test_no_cover_and_withdrawn_articles(self):
        edition={"items":[{"slug":"a","title":"Sem capa","summary":"Resumo A"},{"slug":"b","title":"Retirada","summary":"Resumo B"},{"slug":"c","title":"Fallback","summary":"Resumo C"}]}
        with patch("send_daily.rest",side_effect=[[{"image_url":None,"image_alt":None}],[],[{"image_url":"https://cafecomia.cc/news/dose-claude.png","image_alt":"Fallback"}]]):
            actual=send_daily.with_publication_covers(edition)
        self.assertEqual([x["slug"] for x in actual["items"]],["a","c"])
        self.assertTrue(all(x["image_url"] is None for x in actual["items"]))
        plain, html=send_daily.render(actual)
        self.assertIn("Sem capa",plain)
        self.assertIn("Fallback",html)
        self.assertNotIn("Retirada",html)
        self.assertNotIn('width="560"',html)
    def test_daily_subject_and_brand(self):
        msg=send_daily.message_for(send_daily.sample(),"test@example.com")
        self.assertEqual(str(msg["Subject"]),"☕ Dose Do Dia")
        html=msg.get_payload()[1].get_payload(decode=True).decode("utf-8")
        for kind in ("light","dark","safe"):
            self.assertIn("https://cafecomia.cc/cafe/daily-logo-"+kind+".png",html)
        self.assertNotIn("email-logo-adaptive.png",html)
        self.assertIn('width="79"',html)
        self.assertRegex(html,r'<h1[^>]+font-size:30px')
        self.assertRegex(html,r'<h2[^>]+font-size:22px')
        self.assertIn("font-size:15px;line-height:1.6",html)
    def test_fixed_greeting(self):
        edition=send_daily.sample()
        edition["title"]="OLD EDITION TITLE"
        plain, html=send_daily.render(edition)
        self.assertTrue(plain.startswith("☀️ Booooom diaaa!\nCafézinho com IA servido\n\n"))
        self.assertIn('☀️ Booooom diaaa!</h1><p class="cafe-copy" style="color:#080808;font-size:15px;line-height:1.6;font-weight:400;margin:0 0 24px;">Cafézinho com IA servido</p><table',html)
        self.assertNotIn("☕ Cafézinho",html)
        self.assertNotIn("☕ Cafézinho",plain)
        for text in (plain,html):
            self.assertNotIn("OLD EDITION TITLE",text)
            self.assertNotIn("DOSE DO DIA ·",text)
            self.assertNotIn("Seu café da manhã com uma dose de IA.",text)
        self.assertNotIn(edition["edition_date"],html)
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
