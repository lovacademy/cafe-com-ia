import datetime as dt,unittest
from youtube_watchdog import due,decision,TZ
class WatchdogTest(unittest.TestCase):
    def test_window(self):
        self.assertTrue(due(dt.datetime(2026,12,10,0,25,tzinfo=TZ)))
        self.assertTrue(due(dt.datetime(2026,12,12,0,25,tzinfo=TZ)))
        self.assertFalse(due(dt.datetime(2026,12,10,7,0,tzinfo=TZ)))
    def test_active(self):
        now=dt.datetime(2026,12,10,0,25,tzinfo=TZ)
        self.assertEqual(decision([{"event":"schedule","created_at":"2026-12-10T03:19:00Z","status":"in_progress"}],now),"active")
        self.assertEqual(decision([{"event":"push","created_at":"2026-12-10T03:19:00Z","status":"in_progress"}],now),"dispatch")
if __name__=="__main__":unittest.main()
