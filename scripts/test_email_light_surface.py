import unittest
from html.parser import HTMLParser
import send_contacts
import send_daily
import send_welcome

class CardCheck(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tables=[]
        self.card_text=[]
        self.card_images=[]
    def handle_starttag(self, tag, attrs):
        attrs=dict(attrs)
        if tag=="table":
            self.tables.append("cafe-paper" in attrs.get("class","").split())
        if tag=="img" and any(self.tables):
            self.card_images.append(attrs.get("src",""))
    def handle_endtag(self, tag):
        if tag=="table":
            if not self.tables:
                raise AssertionError("Unmatched table")
            self.tables.pop()
    def handle_data(self, data):
        if any(self.tables):
            self.card_text.append(data)

class LightEmailTests(unittest.TestCase):
    def test_light_surface(self):
        row={"name":"Test","email":"reader@example.invalid","subject":"Subject","message":"Message"}
        contact=send_contacts.render_contact_html(row)
        daily=send_daily.render(send_daily.sample(),test=True)[1]
        welcome=send_welcome.build_message("reader@example.invalid",None,True).get_payload()[1].get_payload(decode=True).decode("utf-8")
        for html in (contact,daily,welcome):
            self.assertIn('class="cafe-mail"',html)
            self.assertIn('name="color-scheme" content="light dark"',html)
            self.assertIn('@media(prefers-color-scheme:dark)',html)
            self.assertIn('background-color:#131313!important;color:#ffffff!important',html)
            self.assertNotIn('light only',html)
            self.assertNotIn('mix-blend-mode',html)
            self.assertNotIn('background-image:linear-gradient(#ffffff,#ffffff)',html)
            if html == welcome:
                self.assertIn('https://assets.cafecomia.cc/email/welcome-cover.png',html)
                self.assertIn('width="560"',html)
                self.assertIn('max-width:560px;height:auto;',html)
                self.assertNotIn('class="cafe-logo-wrap"',html)
            elif html == daily:
                self.assertIn('class="cafe-logo-wrap"',html)
                self.assertIn('https://cafecomia.cc/cafe/daily-logo-safe.png',html)
                self.assertIn('https://cafecomia.cc/cafe/daily-logo-light.png',html)
                self.assertIn('https://cafecomia.cc/cafe/daily-logo-dark.png',html)
                self.assertIn('width="79"',html)
                self.assertNotIn('email-logo-adaptive.png',html)
            else:
                self.assertIn('class="cafe-logo-wrap"',html)
                self.assertIn('padding:10px;overflow:visible;',html)
                self.assertIn('https://cafecomia.cc/cafe/email-logo-white.png',html)
                self.assertIn('https://cafecomia.cc/cafe/email-logo-adaptive.png',html)
                self.assertIn('@media(prefers-color-scheme:light)',html)
                self.assertIn('class="cafe-logo-fallback" style="display:block;overflow:visible;"',html)
                self.assertIn('class="cafe-logo-light" style="display:none;',html)
                self.assertIn('class="cafe-logo-dark" style="display:none;',html)
                self.assertIn('class="cafe-logo-light"',html)
                self.assertIn('class="cafe-logo-dark"',html)
                self.assertIn('width="60"',html)
            self.assertRegex(html,r'<h1[^>]+font-size:30px' if html == daily else r'<h1[^>]+font-size:2[23]px')
            self.assertIn('padding:25px 20px',html)
            self.assertEqual(html.count('class="cafe-paper"'),1)
            self.assertNotIn('background-clip:text',html)
            self.assertNotIn('color:transparent',html)
            self.assertIn('max-width:640px',html)
            self.assertIn(send_daily.BG,html)
            if html == contact:
                self.assertIn('https://assets.cafecomia.cc/email/Logo.png',html)
        for html, title, footer in (
            (contact,"Nova mensagem recebida.","Notificação interna"),
            (daily,"Booooom diaaa!","Cancelar assinatura"),
            (welcome,"Sua Dose de IA Diária","Cancelar inscrição"),
        ):
            parser=CardCheck()
            parser.feed(html)
            self.assertEqual(parser.tables,[])
            self.assertIn(title.lower()," ".join(parser.card_text).lower())
            self.assertIn(footer," ".join(parser.card_text))
            self.assertIn("https://assets.cafecomia.cc/email/welcome-cover.png" if html == welcome else ("https://cafecomia.cc/cafe/daily-logo-safe.png" if html == daily else send_daily.LOGO),parser.card_images)

    def test_unique_preview_subjects(self):
        for factory in (
            lambda: send_welcome.build_message("reader@example.invalid",None,True),
            lambda: send_daily.message_for(send_daily.sample(),"reader@example.invalid",test=True),
        ):
            self.assertNotEqual(factory()["Subject"],factory()["Subject"])

if __name__=="__main__":
    unittest.main()
