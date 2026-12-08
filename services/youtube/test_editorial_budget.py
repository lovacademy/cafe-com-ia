import unittest
from editorial_budget import allocate,bounded_story

class EditorialBudgetTest(unittest.TestCase):
    def test_allocation(self):
        for count in (1,3,7,10,20):
            limits=allocate(count)
            self.assertEqual(sum(limits),3450)
            self.assertEqual(len(limits),count)
            self.assertGreaterEqual(limits[0],limits[-1])
    def test_valid_first_response(self):
        calls=[]
        def call(system,payload):
            calls.append(payload)
            return {"narration":"A ferramenta ganhou uma função que permite editar vídeos diretamente na interface.","title":"Nova função","thumbnail_lines":["NOVA","FUNÇÃO","DE IA"]}
        s=bounded_story(call,{"slug":"teste","summary":"A ferramenta ganhou uma função."},0,7,100,None)
        self.assertEqual(len(calls),1)
        self.assertEqual(s["repair_calls"],0)
    def test_targeted_repair(self):
        calls=[]
        def call(system,payload):
            calls.append(payload)
            if len(calls)==1:
                return {"narration":"Enquanto isso, "+"Uma notícia extensa. "*20,"title":"Original","thumbnail_lines":["UM","DOIS","TRÊS"]}
            return {"narration":"Enquanto isso, a ferramenta ganhou uma função para editar vídeos na interface."}
        s=bounded_story(call,{"slug":"teste","summary":"A ferramenta ganhou uma função."},1,7,100,"Notícia anterior")
        self.assertEqual(len(calls),2)
        self.assertEqual(calls[1]["excess_characters"],calls[1]["actual_characters"]-100)
        self.assertNotIn("article",calls[1])
        self.assertEqual(s["title"],"Original")
        self.assertLessEqual(len(s["narration"]),100)
        self.assertEqual(s["repair_calls"],1)
    def test_bounded_fallback(self):
        calls=[]
        def call(system,payload):
            calls.append(payload)
            return {"narration":"Texto exageradamente longo sem pontuação "*50}
        s=bounded_story(call,{"slug":"teste","summary":"A ferramenta ganhou uma função que permite editar vídeos."},0,7,100,None)
        self.assertEqual(len(calls),3)
        self.assertEqual(s["narration"],"A ferramenta ganhou uma função que permite editar vídeos.")
        self.assertLessEqual(len(s["narration"]),100)
if __name__=="__main__":unittest.main()
