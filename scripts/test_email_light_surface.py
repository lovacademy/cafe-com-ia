import unittest
import send_contacts
import send_daily
import send_welcome

class LightEmailTests(unittest.TestCase):
    def test_light_surface(self):
        row={"name":"Test","email":"reader@example.invalid","subject":"Subject","message":"Message"}
        contact=send_contacts.render_contact_html(row)
        daily=send_daily.render(send_daily.sample(),test=True)[1]
        welcome=send_welcome.build_message("reader@example.invalid",None,True).get_payload()[1].get_payload(decode=True).decode("utf-8")
        for html in (contact,daily,welcome):
            self.assertIn('class="cafe-mail"',html)
            self.assertIn('background-image:linear-gradient(#ffffff,#ffffff)',html)
            self.assertIn('name="color-scheme" content="light only"',html)
            self.assertNotIn('background-clip:text',html)
            self.assertNotIn('color:transparent',html)
            self.assertIn('max-width:640px',html)
            self.assertIn(send_daily.BG,html)
            self.assertIn('https://assets.cafecomia.cc/email/Logo.png',html)

if __name__=="__main__":
    unittest.main()
