import unittest
from podcast import select_podcast,CHANNEL,is_cafe_title
def pl(id,title,enabled=True,owner=CHANNEL):
    return {"id":id,"snippet":{"title":title,"channelId":owner},"status":{"podcastStatus":"enabled" if enabled else "disabled"}}
class PodcastTest(unittest.TestCase):
    def test_mundo_ia_title(self):
        self.assertTrue(is_cafe_title('MUNDO IA: O que aconteceu nas últimas 24 horas | 10/12'))
        self.assertTrue(is_cafe_title('Café com IA | 09/12'))
        self.assertFalse(is_cafe_title('Tutorial de Lovable'))
    def test_existing_cafe(self):
        self.assertEqual(select_podcast([pl("a","Café com IA"),pl("b","Outro podcast")])["id"],"a")
    def test_unique_existing(self):
        self.assertEqual(select_podcast([pl("a","LovAcademy Podcast"),pl("b","Café com IA",False)])["id"],"a")
    def test_ambiguous_or_wrong_owner(self):
        for items in ([pl("a","Outro"),pl("b","Outro 2")],[pl("a","Café com IA",owner="other")]):
            with self.assertRaises(RuntimeError):select_podcast(items)
    def test_override_must_be_podcast(self):
        with self.assertRaises(RuntimeError):select_podcast([pl("a","Café com IA",False)],"a")
if __name__=="__main__":unittest.main()
