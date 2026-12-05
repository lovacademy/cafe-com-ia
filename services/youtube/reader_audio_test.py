"""Standalone real Reader CLI audio test; never publishes to YouTube."""
import json, pathlib, subprocess
from reader_adapter import synthesize
ROOT=pathlib.Path(__file__).resolve().parent
OUT=pathlib.Path("out/reader-test")
OUT.mkdir(parents=True,exist_ok=True)
dest=OUT/"muse.mp3"
synthesize(ROOT/"reader-cli"/"muse-test.txt",dest)
info=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration,size:stream=codec_type,codec_name","-of","json",str(dest)],text=True,timeout=30))
if not any(x.get("codec_type")=="audio" for x in info.get("streams",[])) or float(info["format"]["duration"])<=0:
    dest.unlink(missing_ok=True)
    raise RuntimeError("Invalid audio output")
(OUT/"metadata.json").write_text(json.dumps(info,indent=2))
print("Reader CLI audio verified:",info["format"])
