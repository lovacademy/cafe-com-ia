import unittest
from unittest.mock import patch
import send_daily as d
class NewsletterTest(unittest.TestCase):
    def test_exact_video(self):
        with patch.object(d,'rest',return_value=[{'video_id':'P_Swxv-7qCo'}]) as rest:
            self.assertEqual(d.video_link({'edition_date':'2026-12-08'}),'https://www.youtube.com/watch?v=P_Swxv-7qCo')
            self.assertIn('edition_date=eq.2026-12-07&state=eq.scheduled',rest.call_args.args[0])
    def test_no_video(self):
        with patch.object(d,'rest',return_value=[]):
            self.assertIsNone(d.video_link({'edition_date':'2026-12-08'}))
    def test_render_button(self):
        edition={'edition_date':'2026-12-08','banner_bytes':b'abc','video_url':'https://www.youtube.com/watch?v=P_Swxv-7qCo','items':[{'title':'Notícia','slug':'noticia','paragraphs':['Texto completo']} ]}
        plain,html,images=d.render(edition,test=True)
        self.assertIn('Ouvir Dose Do Dia',html)
        self.assertIn(edition['video_url'],plain)
        self.assertIn('cid:banner@cafecomia.cc',html)
        self.assertNotIn('{listen}',html)
        self.assertIn('Texto completo',html)
        self.assertNotIn('Ouvir Dose Do Dia',d.render(dict(edition,video_url=None))[1])
if __name__=='__main__':unittest.main()
