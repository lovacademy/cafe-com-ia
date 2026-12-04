import json,os,unittest
from unittest.mock import patch
import cover_worker as w
class GoogleTest(unittest.TestCase):
    def test_search_uses_google_and_keeps_non_commons(self):
        payload={"images_results":[{"title":"Official product","link":"https://example.com/news","original":"https://example.com/photo.png"}]}
        with patch.dict(os.environ,{"SERPAPI_API_KEY":"test"}),patch.object(w,"request",return_value=(json.dumps(payload).encode(),"application/json")) as req:
            result=w.google_images({"headline":"Claude update","topic":"Claude","event_key":"test"})
        self.assertIn("engine=google_images",req.call_args.args[0])
        self.assertEqual(result[0]["url"],"https://example.com/photo.png")
    def test_missing_key(self):
        with patch.dict(os.environ,{"SERPAPI_API_KEY":""}),self.assertRaises(SystemExit):
            w.google_images({})
if __name__=="__main__":unittest.main()
