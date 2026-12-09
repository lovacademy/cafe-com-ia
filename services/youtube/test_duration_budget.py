import unittest
from duration_budget import estimate,body_budget,approved,preflight_approved,publishable,speed_for,profile
class DurationTest(unittest.TestCase):
    def test_approximate_window(self):
        self.assertTrue(approved(211))
        self.assertTrue(approved(260))
        self.assertFalse(approved(136))
    def test_publication_tolerance(self):
        self.assertFalse(approved(209.6))
        self.assertTrue(publishable(209.6))
        self.assertTrue(publishable(269))
        self.assertTrue(publishable(180))
        self.assertFalse(publishable(179.9))
        self.assertTrue(publishable(275.1))
        self.assertFalse(publishable(float("nan")))
    def test_preflight_tolerance(self):
        self.assertTrue(preflight_approved(206.6))
        self.assertTrue(preflight_approved(200))
        self.assertFalse(preflight_approved(199.9))
        self.assertFalse(preflight_approved(265.1))
        self.assertFalse(preflight_approved(float("nan")))
    def test_budget(self):
        b=body_budget(7,15.5,14,2000,0.5,220)
        self.assertEqual(b,3503)
        self.assertAlmostEqual(estimate(["a"*b],15.5,14),240,places=0)
    def test_natural_speed(self):
        self.assertEqual(speed_for(136),.95)
        self.assertEqual(speed_for(238),1)
        self.assertEqual(speed_for(400),1.05)
    def test_measured_rate(self):
        self.assertEqual(profile(1800,120),15)
        self.assertIsNone(profile(10,120))
if __name__=="__main__":unittest.main()
