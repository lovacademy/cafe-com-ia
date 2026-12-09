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
    def test_all_previous_day_posts(self):
        posts=[{'id':str(i),'slug':str(i),'paragraphs':['Corpo']} for i in range(107)]
        with patch.object(d,'rest',side_effect=[posts[:100],posts[100:]]) as call:
            edition=d.with_publications({'edition_date':'2026-12-08','items':[{'slug':'old'}]})
            self.assertEqual(len(edition['items']),107)
            query=call.call_args_list[0].args[0]
            self.assertIn('published_at=gte.2026-12-07T00%3A00%3A00-03%3A00',query)
            self.assertIn('published_at=lt.2026-12-08T00%3A00%3A00-03%3A00',query)
            self.assertIn('offset=100',call.call_args_list[1].args[0])
            self.assertNotIn('editorial_score',query)
    def test_render_button(self):
        edition={'edition_date':'2026-12-08','banner_bytes':b'abc','video_url':'https://www.youtube.com/watch?v=P_Swxv-7qCo','items':[{'title':'Notícia','slug':'noticia','paragraphs':['Texto completo']} ]}
        plain,html,images=d.render(edition,test=True)
        self.assertIn('Ouvir Dose Do Dia',html)
        self.assertIn(edition['video_url'],plain)
        self.assertIn('cid:banner@cafecomia.cc',html)
        self.assertNotIn('{listen}',html)
        self.assertIn('Texto completo',html)
        self.assertNotIn('background-image:url',html)
        self.assertNotIn('figma-background',html)
        self.assertNotIn('TESTE INTERNO',html)
        self.assertIn('radial-gradient',html)
        self.assertIn('color:#ffffff!important',html)
        self.assertIn('padding:0;',html)
        self.assertEqual(html,d.render(edition,test=False)[1])
        self.assertEqual(plain,d.render(edition,test=False)[0])
        self.assertEqual(d.message_for(edition,'guilhermeodsgn@gmail.com',test=True)['Subject'],'☕ Dose Do Dia [TESTE]')
        self.assertNotIn('Ouvir Dose Do Dia',d.render(dict(edition,video_url=None))[1])
if __name__=='__main__':unittest.main()
