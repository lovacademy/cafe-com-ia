import unittest
from speech_normalize import normalize,named_transition
class SpeechTest(unittest.TestCase):
    def test_versions(self):
        self.assertEqual(normalize("versão 0.0012."),"versão zero ponto zero zero um dois.")
        self.assertEqual(normalize("v0.174.0"),"versão zero ponto um sete quatro ponto zero")
    def test_values(self):
        self.assertEqual(normalize("R$ 3,5 milhões e 12,4%"),"três vírgula cinco milhões de reais e doze vírgula quatro por cento")
        self.assertEqual(normalize("US$ 299"),"duzentos e noventa e nove dólares")
    def test_dates(self):
        self.assertEqual(normalize("08/12/2026"),"oito de dezembro de dois mil e vinte e seis")
    def test_named_transition(self):
        self.assertIn("Muse",named_transition("Uma novidade chegou.",{"title":"Meta apresenta Muse"},1))
    def test_dimensions(self):
        self.assertEqual(normalize("2D e 3D"),"dois dê e três dê")
if __name__=="__main__":unittest.main()
