import unittest
from edition_images import edition_image
class EditionImageTests(unittest.TestCase):
    def test_legacy(self):
        self.assertEqual(edition_image({"slug":"claude-teste","title":"Teste"},"https://example.com"),("https://example.com/news/dose-claude.png","Ilustração editorial sobre Claude"))
    def test_external(self):
        self.assertEqual(edition_image({"slug":"claude-teste","title":"Teste","image_url":"https://example.com/a.png","image_alt":"Foto"},"https://example.com"),("https://example.com/a.png","Foto"))
    def test_invalid(self):
        for image_url in ["javascript:alert(1)","http://example.com/a.png","https://example.com/a.svg","https://example.com/a.webp","//other.example/a.png"]:
            self.assertEqual(edition_image({"slug":"claude-teste","title":"Teste","image_url":image_url},"https://example.com")[0],"https://example.com/news/dose-claude.png")
if __name__=="__main__": unittest.main()
