"""Revise only three approved cards; preserve the original encoded AAC audio."""
import hashlib, io, json, pathlib, subprocess
from PIL import Image
from youtube_metadata import EPISODE_002_LINES,build_metadata

def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()

def audio_hash(path):
    return subprocess.check_output(["ffmpeg","-v","error","-i",str(path),"-map","0:a:0","-c:a","copy","-f","hash","-hash","sha256","-"],text=True).strip()

def prepare_revision(m):
    e=m.e; e.preflight(); e.design_font()
    src=m.PREFIX
    dst=src+"/approved-visual-r1"
    edition=m.read("articles.json",src)
    script=m.read("script.json",src)
    if len(script["segments"])!=7 or not set(EPISODE_002_LINES)<=set(x["slug"] for x in script["segments"]):
        raise RuntimeError("Approved seven-story edition mismatch")
    if [i for i,x in enumerate(script["segments"]) if x["slug"] in EPISODE_002_LINES]!=[0,3,4]:
        raise RuntimeError("Approved card order mismatch")
    m.stage("articles.json",lambda:e.jsonbytes(edition),dst)
    m.stage("script.json",lambda:e.jsonbytes(script),dst)
    for i,segment in enumerate(script["segments"]):
        name=f"cards/{i:02d}.png"
        original=e.restore(name,True,src)
        original_bytes=original.read_bytes()
        if segment["slug"] in EPISODE_002_LINES:
            def redraw(original_bytes=original_bytes,segment=segment,i=i):
                lines=EPISODE_002_LINES[segment["slug"]]
                revised={**segment,"thumbnail_title":" ".join(lines),"explicit_lines":lines}
                result=m.card(edition,revised,i)
                # Replace only the text rectangle. Every other pixel is from the approved card.
                with Image.open(io.BytesIO(original_bytes)) as old, Image.open(io.BytesIO(result)) as new:
                    old=old.convert("RGB");new=new.convert("RGB")
                    if old.size!=(1920,1080) or new.size!=old.size:raise RuntimeError("Card dimension mismatch")
                    area=(115,280,1006,760)
                    old.paste(new.crop(area),area[:2])
                    buf=io.BytesIO();old.save(buf,"PNG");return buf.getvalue()
            m.stage(name,redraw,dst)
            print("Revised card",i+1,segment["slug"],flush=True)
        else:
            p=m.stage(name,lambda:original_bytes,dst)
            if p.read_bytes()!=original_bytes:raise RuntimeError("Approved card altered")
            print("Unchanged card",i+1,digest(p),flush=True)
    primary=(m.OUT/"cards/00.png").read_bytes()
    m.stage("thumbnail.png",lambda:primary,dst)
    def jpg():
        with Image.open(io.BytesIO(primary)) as im:
            b=io.BytesIO();im.convert("RGB").resize((1280,720),Image.Resampling.LANCZOS).save(b,"JPEG",quality=93);return b.getvalue()
    m.stage("thumbnail.jpg",jpg,dst)

def render_revision(m):
    e=m.e; e.preflight(); src=m.PREFIX; dst=src+"/approved-visual-r1"
    edition=m.read("articles.json",dst); script=m.read("script.json",dst)
    timeline=m.read("timeline.json",src)
    original=e.restore("video.mp4",True,src)
    work=m.OUT/"approved-revision";work.mkdir(exist_ok=True)
    old=work/"approved.mp4";original.replace(old)
    original_package=m.read("youtube-package.json",src)
    if digest(old)!=original_package["video_sha256"]:raise RuntimeError("Original approved video hash mismatch")
    original_audio=audio_hash(old);duration=e.duration(old)
    for i in range(len(script["segments"])):e.restore(f"cards/{i:02d}.png",True,dst)
    for name in ("thumbnail.png","thumbnail.jpg"):e.restore(name,True,dst)
    # Use the original scene boundaries. Never invoke the speech synthesizer.
    def recompile():
        concat=work/"scenes.ffconcat"
        lines=["ffconcat version 1.0"]
        for i,scene in enumerate(timeline):
            p=m.OUT/scene["image"]
            dur=float(scene["end"])-float(scene["start"])
            if dur<=0 or not p.exists():raise RuntimeError("Invalid original timeline")
            lines.extend(["file '"+str(p.resolve())+"'","duration "+f"{dur:.6f}"])
        lines.append("file '"+str((m.OUT/timeline[-1]["image"]).resolve())+"'")
        concat.write_text("\n".join(lines)+"\n")
        tmp=work/"revised.mp4"
        m.run("ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",str(concat),"-i",str(old),"-map","0:v:0","-map","1:a:0","-vf","fps=25,scale=1920:1080,setsar=1","-c:v","libx264","-preset","veryfast","-tune","stillimage","-crf","18","-pix_fmt","yuv420p","-c:a","copy","-t",f"{duration:.6f}","-movflags","+faststart",str(tmp))
        if audio_hash(tmp)!=original_audio:raise RuntimeError("Audio stream changed; refusing revised video")
        if abs(e.duration(tmp)-duration)>.15:raise RuntimeError("Revised duration changed")
        return tmp.read_bytes()
    video=m.stage("video.mp4",recompile,dst)
    if audio_hash(video)!=original_audio:raise RuntimeError("Approved narration hash mismatch")
    m.stage("timeline.json",lambda:e.jsonbytes(timeline),dst)
    # Copy the approved review recording, not a newly generated narration.
    m.stage("audio-review.mp3",lambda:e.restore("audio-review.mp3",False,src).read_bytes() if e.get(src+"/audio-review.mp3.enc") is not None else extract_review(m,old,work),dst)
    md=build_metadata(edition,script,timeline,e.duration(video))
    m.stage("youtube-metadata.json",lambda:e.jsonbytes(md),dst)
    package={**original_package,"title":md["title"],"description":md["description"],"video_sha256":digest(video),"duration_seconds":e.duration(video),"approved_audio_sha256":original_audio,"revision":"approved-visual-r1","publication":False}
    m.stage("youtube-package.json",lambda:e.jsonbytes(package),dst)
    print("REVISED VIDEO READY; unchanged AAC hash",original_audio,"duration",e.duration(video),"new TTS requests: 0",flush=True)

def extract_review(m,old,work):
    p=work/"review.mp3"
    m.run("ffmpeg","-y","-v","error","-i",str(old),"-vn","-c:a","libmp3lame","-b:a","192k",str(p))
    return p.read_bytes()
