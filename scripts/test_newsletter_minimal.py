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
        self.assertIn('margin:0 auto;padding:0;',html)
        self.assertIn('padding:28px 32px 0;height:auto;',html)
        self.assertIn('padding:24px 16px 0!important',html)
        self.assertIn('margin:0;border-top:1px solid #e6e6e6;padding:16px 0 0',html)
        self.assertNotIn('padding:28px 32px 36px',html)
        self.assertEqual(html,d.render(edition,test=False)[1])
        self.assertEqual(plain,d.render(edition,test=False)[0])
        self.assertEqual(d.message_for(edition,'guilhermeodsgn@gmail.com',test=True)['Subject'],'☕ Dose Do Dia [TESTE]')
        self.assertNotIn('Ouvir Dose Do Dia',d.render(dict(edition,video_url=None))[1])
    def test_mobile_footer_structure(self):
        from html.parser import HTMLParser
        class Structure(HTMLParser):
            def __init__(self):
                super().__init__()
                self.tables=0
                self.depth=0
                self.footer_depth=None
                self.article_depths=[]
                self.closed=False
            def handle_starttag(self,tag,attrs):
                attrs=dict(attrs)
                if tag=='table':
                    self.tables+=1
                    self.depth+=1
                if tag=='td':
                    if 'footer-cell' in attrs.get('class',''):
                        self.footer_depth=self.depth
                    if 'article-cell' in attrs.get('class',''):
                        self.article_depths.append(self.depth)
            def handle_endtag(self,tag):
                if tag=='table':
                    self.depth-=1
                if tag=='html':
                    self.closed=True
        edition={'edition_date':'2026-12-10','banner_bytes':b'abc','video_url':None,'items':[{'title':'Notícia '+str(i),'slug':str(i),'paragraphs':['Texto completo']} for i in range(8)]}
        _,html,_=d.render(edition)
        p=Structure()
        p.feed(html)
        self.assertEqual(p.tables,1)
        self.assertEqual(p.depth,0)
        self.assertEqual(p.footer_depth,1)
        self.assertEqual(p.article_depths,[1]*8)
        self.assertTrue(p.closed)
        self.assertTrue(html.endswith('</p></td></tr></table></body></html>'))
        self.assertNotIn('min-height',html)
        self.assertNotIn('height:100%',html)
        self.assertIn('.footer-cell{padding:0 16px 0!important}',html)
    def test_production_eligibility(self):
        import inspect
        code=inspect.getsource(d.production)
        self.assertEqual(code.count('consented_at=not.is.null'),2)
        self.assertEqual(code.count('and(source.eq.site,or(newsletter_consent.eq.true,newsletter_consent.is.null))'),2)
        self.assertEqual(code.count('and(confirmation_method.eq.verified_account,newsletter_consent.eq.true)'),2)
        self.assertEqual(code.count('active=eq.true&confirmed_at=not.is.null'),2)
if __name__=='__main__':unittest.main()
