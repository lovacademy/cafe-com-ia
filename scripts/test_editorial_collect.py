import unittest
from datetime import datetime, timezone
from editorial_collect import parse_feed,canonical

class EditorialCollectTests(unittest.TestCase):
    def setUp(self):
        self.source={"id":"test","name":"Test","tier":"official","topic":"chatgpt","url":"https://example.com/news/"}
        self.now=datetime(2026,11,29,12,0,tzinfo=timezone.utc)
    def test_rss_and_dates(self):
        xml=b'<rss><channel><item><title>New feature</title><link>https://example.com/news/a?utm_source=x</link><pubDate>Sun, 29 Nov 2026 10:00:00 GMT</pubDate><description>&lt;b&gt;New&lt;/b&gt;</description></item><item><title>Missing date</title><link>https://example.com/b</link></item><item><title>Old</title><link>https://example.com/old</link><pubDate>Sun, 01 Nov 2026 10:00:00 GMT</pubDate></item></channel></rss>'
        result=parse_feed(xml,self.source,self.now,48)
        self.assertEqual(len(result),1)
        self.assertEqual(result[0]["source_url"],"https://example.com/news/a")
        self.assertEqual(result[0]["source_excerpt"],"New")
    def test_atom(self):
        xml=b'<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Release</title><link href="https://example.com/release"/><published>2026-11-29T10:00:00Z</published></entry></feed>'
        self.assertEqual(len(parse_feed(xml,self.source,self.now,48)),1)
    def test_security(self):
        self.assertIsNone(canonical("javascript:alert(1)",self.source["url"]))
        with self.assertRaises(ValueError):
            parse_feed(b'<!DOCTYPE x [<!ENTITY y "bad">]><rss/>',self.source,self.now,48)

if __name__=="__main__":
    unittest.main()
