import os,pathlib,tempfile,unittest
from unittest.mock import patch
import reader_adapter as a
class ReaderTest(unittest.TestCase):
    def test_denied_without_permission(self):
        with patch.dict(os.environ,{"CAFE_READER_EXPORT_AUTHORIZED":""}),self.assertRaises(RuntimeError):
            a.synthesize("script.txt","audio.mp3")
    def test_authorized_launcher_interface(self):
        with tempfile.TemporaryDirectory() as d:
            p=pathlib.Path(d); launcher=p/"reader";launcher.touch(mode=0o700)
            script=p/"script.txt";script.write_text("Teste")
            out=p/"audio.mp3"
            def fake(args,**kwargs):
                if args[0]==str(launcher):out.write_bytes(b"x"*2048)
            with patch.dict(os.environ,{"CAFE_READER_EXPORT_AUTHORIZED":"true","CAFE_READER_CLI_EXECUTABLE":str(launcher),"ELEVENLABS_VOICE_ID":"voice1"}),patch.object(a.subprocess,"run",side_effect=fake) as call:
                a.synthesize(script,out)
            self.assertEqual(call.call_args_list[0].args[0],[str(launcher),"--file",str(script),"--output",str(out),"--voice-id","voice1","--method","reader"])
if __name__=="__main__":unittest.main()
