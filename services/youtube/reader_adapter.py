"""External Reader CLI adapter. The launcher must be provisioned and authorized separately."""
import os,pathlib,re,subprocess
def synthesize(script_file,output_file):
    if os.environ.get("CAFE_READER_EXPORT_AUTHORIZED")!="true":
        raise RuntimeError("Reader audio export and publication permission must be confirmed by provider")
    launcher=os.environ.get("CAFE_READER_CLI_EXECUTABLE","")
    voice=os.environ.get("ELEVENLABS_VOICE_ID","")
    if not launcher or not pathlib.Path(launcher).is_file() or not os.access(launcher,os.X_OK):
        raise RuntimeError("Authorized Reader CLI launcher is not provisioned")
    if not re.fullmatch(r"[A-Za-z0-9_-]+",voice):
        raise RuntimeError("Configure a permitted Reader voice")
    dest=pathlib.Path(output_file).resolve()
    dest.unlink(missing_ok=True)
    # A preconfigured launcher handles its own permitted authentication. No credentials
    # are captured, extracted, or provided on the command line by this project.
    subprocess.run([launcher,"--file",str(pathlib.Path(script_file).resolve()),"--output",str(dest),"--voice-id",voice,"--method","reader"],check=True,timeout=900,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    if not dest.is_file() or dest.stat().st_size<1024:
        raise RuntimeError("Reader CLI did not produce audio")
    subprocess.run(["ffprobe","-v","error","-select_streams","a:0","-show_entries","stream=codec_name","-of","csv=p=0",str(dest)],check=True,timeout=30)
