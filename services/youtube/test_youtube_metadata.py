import unittest
from youtube_metadata import build_metadata,stamp,EPISODE_002_LINES,PROMOTION_BLOCK
class MetadataTest(unittest.TestCase):
    def test_chapters(self):
        edition={"date":"2026-12-08","publish_at":"2026-12-09T07:00:00-03:00","posts":[{"slug":"a","title":"Claude atualiza app"},{"slug":"b","title":"Codex ganha função"}]}
        script={"title":"Novidades do dia","cover_slug":"a","segments":[{"slug":"a"},{"slug":"b"}]}
        timeline=[{"slug":"opening","start":0,"end":12.2},{"slug":"a","start":12.2,"end":65.6},{"slug":"b","start":65.6,"end":180.5},{"slug":"closing","start":180.5,"end":187}]
        out=build_metadata(edition,script,timeline,187)
        self.assertEqual(out["title"],"Claude atualiza app, Codex ganha função | Café com IA | 09/12")
        self.assertNotIn("Dose Diária",out["title"])
        self.assertIn("00:12 Claude",out["description"])
        self.assertIn("01:05 Codex",out["description"])
        self.assertIn("Encerramento",out["description"])
        self.assertIn("#Claude",out["description"])
        description=out["description"]
        self.assertTrue(description.startswith("Claude atualiza app. Codex ganha função."))
        self.assertIn("\n\n----------\n\n"+PROMOTION_BLOCK+"\n\n--------------------------\n\n",description)
        self.assertEqual(description.count(PROMOTION_BLOCK),1)
        self.assertIn("Código: 3QGUDX\nhttps://muse.ai/joi",description)
        self.assertNotIn("Leia as notícias completas:",description)
        self.assertNotIn("cafecomia.cc/noticia/",description)
        self.assertTrue(description.endswith(out["hashtags"].strip()))
        self.assertLess(description.index("Capítulos:"),description.index("🇧🇷 GRUPO LOVABLE BRASIL"))
        self.assertLess(len(description.encode()),4900)
        self.assertEqual(stamp(65.9),"01:05")
        self.assertEqual(len(EPISODE_002_LINES),3)
    def test_two_ranked_stories_and_brand(self):
        from youtube_metadata import edition_title
        edition={"date":"2026-12-10","posts":[{"slug":"a","title":"Gemini cria novos recursos de edição de imagens e vídeo"},{"slug":"b","title":"Grok recebe novas funções de pesquisa avançada e compras"},{"slug":"c","title":"Claude lança novidades"}]}
        script={"segments":[{"slug":"b"},{"slug":"a"},{"slug":"c"}]}
        title=edition_title(edition,script,"11/12")
        self.assertTrue(title.startswith("Grok"))
        self.assertIn("Gemini",title)
        self.assertTrue(title.endswith(" e mais | Café com IA | 11/12"))
        self.assertLessEqual(len(title),100)
if __name__=="__main__":unittest.main()
