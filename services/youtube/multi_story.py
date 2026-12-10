"""Four-minute multi-story bulletin. Immutable R2 checkpoints; no duplicate TTS."""
import base64, datetime as dt, hashlib, io, json, math, os, pathlib, re, subprocess, wave
import requests
from PIL import Image, ImageDraw
import episode_pipeline as e

LOCAL_DAY=dt.datetime.now(e.TZ).date()
EDITION_DAY=dt.date.fromisoformat(os.environ["CAFE_PREPRODUCE_DATE"]) if os.environ.get("CAFE_PREPRODUCE_DATE") else LOCAL_DAY-dt.timedelta(days=1)
DATE=EDITION_DAY.isoformat()
NUMBER=max(2,2+(EDITION_DAY-dt.date(2026,12,7)).days)
PREFIX=f"{e.ROOTKEY}/episodes/{DATE}/{NUMBER:03d}/multi-story-v3"
FIXED=e.ROOTKEY+"/fixed/"+e.VOICE+"/"+e.MODEL+"/v1"
e.DATE=DATE
e.NUMBER=NUMBER
e.RATE=0.5
e.CAP=2000
e.RESERVE=2000
OUT=e.OUT
ROOT=e.ROOT
def stage(name,fn,prefix=PREFIX):
    return e.stage(name,fn,prefix)
def save(name,data,prefix=PREFIX):
    return e.save(name,data,prefix)
def read(name,prefix=PREFIX):
    return e.readjson(e.restore(name,True,prefix))
def collect():
    if EDITION_DAY==LOCAL_DAY and os.environ.get("CAFE_PREPRODUCE_DATE"):
        live=json.loads((ROOT/"editions"/(DATE+".json")).read_text())
    else:
        live=e.api("edition",{})
    if live.get("date")!=DATE:
        raise RuntimeError("Edition API returned an unexpected date; no substitution")
    posts=live.get("posts") or []
    if not posts:
        raise RuntimeError("No published articles in the closed daily edition; no paid narration")
    posts.sort(key=lambda p:(-(p.get("editorial_score") or 0),p.get("published_at") or "",p["slug"]))
    slugs=[p["slug"] for p in posts]
    if len(slugs)!=len(set(slugs)):
        raise RuntimeError("Duplicate articles")
    for p in posts:
        timestamp=dt.datetime.fromisoformat(p["published_at"].replace("Z","+00:00"))
        if timestamp.astimezone(e.TZ).date().isoformat()!=DATE:
            raise RuntimeError("Article date mismatch")
    if (live.get("state") or {}).get("state") in ("scheduled","uploading","uploaded") and not ((live.get("state") or {}).get("state")=="uploaded" and (live.get("state") or {}).get("video_id")):
        raise RuntimeError("Edition already scheduled or upload needs reconciliation")
    live["publish_at"]=dt.datetime.combine(EDITION_DAY+dt.timedelta(days=1),dt.time(7),e.TZ).isoformat()
    print("Closed daily edition:",DATE,"articles:",len(posts),flush=True)
    return e.jsonbytes(live)

from editorial_budget import allocate,bounded_story
from speech_normalize import normalize,named_transition,ENTITIES
from duration_budget import estimate,body_budget,approved,preflight_approved,publishable,speed_for,profile,BOOTSTRAP_CHARS_PER_SECOND

def timing_profile():
    # No ElevenLabs call: read duration measurements from completed prior editions.
    for offset in range(1,8):
        day=EDITION_DAY-dt.timedelta(days=offset)
        number=2+(day-dt.date(2026,12,7)).days
        if number<2:break
        key=f"{e.ROOTKEY}/episodes/{day.isoformat()}/{number:03d}/multi-story-v3/duration-profile.json.enc"
        raw=e.get(key) or e.get(key.replace("multi-story-v3","multi-story-v2"))
        if raw:
            prior=json.loads(raw)
            if prior.get("voice")==e.VOICE and prior.get("model")==e.MODEL and 8<=prior.get("chars_per_second",0)<=25:
                return prior["chars_per_second"]
    return BOOTSTRAP_CHARS_PER_SECOND

def fixed_duration(rate):
    total=0.0
    for name,text in (("opening.mp3",e.OPEN),("closing.mp3",e.CLOSE)):
        p=e.restore(name,prefix=FIXED)
        total+=e.duration(p) if p else len(text)/rate
    return total

def plan_timing(script,rate,fixed):
    return estimate([x["narration"] for x in script["segments"]],rate,fixed)



def editorial(edition):
    import textwrap
    posts=edition["posts"]
    facts=[{k:p.get(k) for k in ("slug","title","summary","paragraphs")} for p in posts]
    rate=timing_profile()
    fixed=fixed_duration(rate)
    budget=body_budget(len(facts),rate,fixed,e.CAP,e.RATE,len(e.OPEN)+len(e.CLOSE))
    limits=allocate(len(facts),budget)
    print('Estimated speech rate chars/s',round(rate,2),'fixed seconds',round(fixed,1),'target body budget',budget,flush=True)
    print("Character plan (before Claude):",limits,"total",sum(limits),flush=True)
    def claude(system,payload):
        req={"model":"claude-haiku-5-5","thinking":{"type":"disabled"},"max_tokens":600,"system":system,"messages":[{"role":"user","content":json.dumps(payload,ensure_ascii=False)}]}
        r=requests.post("https://api.anthropic.com/v1/messages",headers={"x-api-key":e.env("ANTHROPIC_API_KEY"),"anthropic-version":"2023-06-01"},json=req,timeout=100,allow_redirects=False)
        r.raise_for_status();d=r.json()
        t="".join(x["text"] for x in d["content"] if x["type"]=="text")
        return json.loads(t[t.index("{"):t.rindex("}")+1])
    seg=[];main_title=None
    for i,(article,limit) in enumerate(zip(facts,limits)):
        previous=facts[i-1]["title"] if i else None
        fingerprint=hashlib.sha256(e.jsonbytes({"version":5,"article":article,"limit":limit,"previous":previous,"position":i,"count":len(facts)})).hexdigest()[:24]
        name=f"editorial-stories/{fingerprint}.json"
        def generate():
            return e.jsonbytes(bounded_story(claude,article,i,len(facts),limit,previous))
        meta=e.readjson(stage(name,generate))
        narration=meta["narration"]
        if meta["slug"]!=article["slug"] or not narration or len(narration)>limit or narration[-1] not in ".!?":
            raise RuntimeError("Invalid cached editorial story")
        raw_lines=meta.get("thumbnail_lines") or []
        if not isinstance(raw_lines,list):raw_lines=[]
        lines=[" ".join(str(x).split()) for x in raw_lines]
        if len(lines)!=3 or not all(1<=len(x)<=16 for x in lines):
            candidate=" ".join(lines).strip() or article["title"]
            lines=textwrap.wrap(candidate,width=16,break_long_words=True,break_on_hyphens=False)
            lines=(lines+["CAFÉ COM IA","DOSE DIÁRIA","NOTÍCIAS"])[:3]
        headline=" ".join(str(meta.get("thumbnail_title") or meta.get("title") or article["title"]).split())
        if headline.isupper():
            headline=headline.lower().capitalize()
        for entity in ENTITIES:
            headline=re.sub(r"(?<!\w)"+re.escape(entity)+r"(?!\w)",entity,headline,flags=re.I)
        headline=re.sub(r"\bia\b","IA",headline,flags=re.I)
        if len(headline)>85 or re.search(r"\b(?:com|de|do|da|a|o|para|em|e|\d+)\s*$",headline,flags=re.I):
            headline=article["title"]
        if i==0:
            candidate=" ".join(str(meta.get("title") or article["title"]).split())
            suffix=" | Dose Diária"
            main_title=candidate[:85-len(suffix)].rstrip()+suffix
        seg.append({"slug":article["slug"],"narration":narration,"thumbnail_lines":lines,"thumbnail_title":headline,"maximum_characters":limit,"actual_characters":len(narration),"repair_calls":meta.get("repair_calls",0)})
        print("Claude story",i+1,"/",len(facts),"chars",len(narration),"limit",limit,"repairs",meta.get("repair_calls",0),flush=True)
    # Only rework underfilled stories, before the first paid audio call.
    seconds=estimate([x["narration"] for x in seg],rate,fixed)
    if seconds<210:
        for i,(article,limit) in enumerate(zip(facts,limits)):
            current=seg[i]["narration"];room=limit-len(current)-1
            if room<45:continue
            def expand():
                payload={"article":article,"current_narration":current,"minimum_characters":max(len(current)+1,int(limit*.86)),"target_characters":limit-12,"maximum_characters":limit}
                instruction=("Reescreva somente esta notícia para preencher o tempo de narração. "
                    "Use os fatos do artigo fornecido, sem pesquisa, sem inventar ou repetir fatos. "
                    "Preserve o conector, o sentido e limitações. "
                    f"O texto atual tem {len(current)} caracteres; alvo {limit-12}, máximo {limit}. "
                    "Retorne JSON com narration, com frases completas.")
                from editorial_budget import connected,complete,fit_sentences
                candidate=current
                for attempt in range(2):
                    payload.update(actual_characters=len(candidate),excess_characters=max(0,len(candidate)-limit))
                    obj=claude(instruction,payload)
                    text=normalize(named_transition(connected(obj.get("narration"),i),article,i))
                    if len(text)>limit:
                        payload["oversized_narration"]=text
                        payload["excess_characters"]=len(text)-limit
                        text=fit_sentences(text,limit)
                    if complete(text) and len(candidate)<len(text)<=limit:candidate=text
                    if len(candidate)>=int(limit*.86):break
                return e.jsonbytes({"narration":candidate})
            fingerprint=hashlib.sha256(e.jsonbytes({"article":article,"current":current,"limit":limit})).hexdigest()[:24]
            candidate=e.readjson(stage(f"editorial-expansion/{fingerprint}.json",expand))["narration"]
            if len(current)<len(candidate)<=limit and candidate[-1] in ".!?":
                seg[i]["narration"]=candidate
                seg[i]["actual_characters"]=len(candidate)
            seconds=estimate([x["narration"] for x in seg],rate,fixed)
            if seconds>=225:break
    seconds=estimate([x["narration"] for x in seg],rate,fixed)
    print("Pre-TTS estimated duration",round(seconds,1),"seconds",flush=True)
    if not preflight_approved(seconds):
        raise RuntimeError("Estimated duration outside 3m20–4m25; no ElevenLabs request")
    chars=sum(len(x["narration"]) for x in seg)
    words=sum(len(x["narration"].split()) for x in seg)
    if len(seg)!=len(facts) or len({x["slug"] for x in seg})!=len(facts) or not 0<chars<=budget:
        raise RuntimeError("Coverage or credit validation failed")
    print("Claude validated coverage",len(seg),"of",len(facts),"words",words,"chars",chars,flush=True)
    return e.jsonbytes({"title":main_title,"cover_slug":seg[0]["slug"],"segments":seg,"date":DATE,"episode":NUMBER,"word_count":words,"characters":chars,"character_budget":budget,"character_limits":limits,"estimated_duration_seconds":round(seconds,1),"speech_rate_chars_per_second":rate,"fixed_duration_seconds":fixed})

def cover(edition,script):
    try:return ORIGINAL_COVER(edition,script)
    except (ValueError,OSError,RuntimeError,requests.RequestException):
        # No fabricated photo: keep brand typography on a plain neutral panel.
        im=Image.new("RGB",(900,900),(25,25,30));d=ImageDraw.Draw(im)
        d.rounded_rectangle((45,45,855,855),radius=40,outline=(253,38,131),width=8)
        b=io.BytesIO();im.save(b,"JPEG",quality=90);return b.getvalue()
ORIGINAL_COVER=e.cover_bytes
ORIGINAL_STAGE=e.stage
def card(edition,segment,index):
    card_prefix=PREFIX+f"/cards/{index:02d}"
    # The existing Figma-derived visual renderer loads its shared design assets
    # from their immutable R2 checkpoints. Only the story image is per-card.
    e.cover_bytes=cover
    e.stage=lambda name,fn,prefix=None: ORIGINAL_STAGE(name,fn,prefix or card_prefix)
    try:
        data=e.thumbnail(edition,{"cover_slug":segment["slug"],"thumbnail_lines":segment["thumbnail_lines"],"thumbnail_title":segment["thumbnail_title"],"explicit_lines":segment.get("explicit_lines")})
        return data
    finally:
        e.stage=ORIGINAL_STAGE
        e.cover_bytes=ORIGINAL_COVER

# Daily YouTube thumbnail only; individual story cards and video remain intact.
DAILY_GLOBE_URL="https://assets.cafecomia.cc/covers/f05bf9d3a742bf1682f0d4723f398b4793583b5ae62cfe943cfcbbefecdd2570.webp"
def daily_publication_cover(edition):
    prefix=PREFIX+"/publication-cover-v1"
    e.stage=lambda name,fn,prefix_override=None: ORIGINAL_STAGE(name,fn,prefix_override or prefix)
    try:
        synthetic={"posts":[{"slug":"daily-globe","image_url":DAILY_GLOBE_URL}]}
        lines=["Novidades","Mundo da IA","Últimas 24h"]
        return e.thumbnail(synthetic,{"cover_slug":"daily-globe","thumbnail_lines":lines,"thumbnail_title":" ".join(lines),"explicit_lines":lines,"daily_publication_cover":True})
    finally:
        e.stage=ORIGINAL_STAGE

def prepare_publication_cover(edition):
    primary=stage("publication-thumbnail-v1.png",lambda:daily_publication_cover(edition)).read_bytes()
    def jpg():
        with Image.open(io.BytesIO(primary)) as im:
            b=io.BytesIO();im.convert("RGB").resize((1280,720),Image.Resampling.LANCZOS).save(b,"JPEG",quality=93);return b.getvalue()
    stage("publication-thumbnail-v1.jpg",jpg)
    print("MUNDO IA publication thumbnail prepared",flush=True)

def prepare():
    if DATE=="2026-12-07":
        import episode_revision,sys
        return episode_revision.prepare_revision(sys.modules[__name__])
    e.design_font()
    e.preflight()
    edition=e.readjson(stage("articles.json",collect))
    script=e.readjson(stage("script.json",lambda:editorial(edition)))
    if set(s["slug"] for s in script["segments"])!={p["slug"] for p in edition["posts"]}:
        raise RuntimeError("Coverage mismatch")
    for i,s in enumerate(script["segments"]):
        stage(f"cards/{i:02d}.png",lambda s=s,i=i:card(edition,s,i))
    primary=(OUT/"cards/00.png").read_bytes()
    stage("thumbnail.png",lambda:primary)
    def jpg():
        with Image.open(io.BytesIO(primary)) as im:
            b=io.BytesIO();im.convert("RGB").resize((1280,720),Image.Resampling.LANCZOS).save(b,"JPEG",quality=93);return b.getvalue()
    stage("thumbnail.jpg",jpg)
    prepare_publication_cover(edition)
    print("All visual cards prepared:",len(script["segments"]),flush=True)

def run(*args):
    subprocess.run(args,check=True)
def fit_and_render(script,audio):
    # Each scene duration is measured from its own actual audio; no guessed timestamps.
    raw=[e.duration(p) for p in audio]
    raw_total=sum(raw)
    factor=speed_for(raw_total)
    print("Recorded seconds",round(raw_total,2),"natural speed factor",factor,flush=True)
    work=OUT/"timeline";work.mkdir(exist_ok=True)
    frames=[];scene_durations=[];wav_files=[]
    for i,p in enumerate(audio):
        w=work/f"{i:02d}.wav"
        run("ffmpeg","-y","-v","error","-i",str(p),"-af",f"atempo={factor:.8f},loudnorm=I=-16:TP=-1.5:LRA=7","-ac","1","-ar","48000","-c:a","pcm_s16le",str(w))
        with wave.open(str(w),"rb") as f:
            n=f.getnframes();frames.append(n);scene_durations.append(n/48000)
        wav_files.append(w)
    master=OUT/"audio.wav"
    with wave.open(str(master),"wb") as out:
        out.setnchannels(1);out.setsampwidth(2);out.setframerate(48000)
        for w in wav_files:
            with wave.open(str(w),"rb") as f:out.writeframes(f.readframes(f.getnframes()))
    total=sum(scene_durations)
    if not approved(total):
        print("Duration outside preferred window; preserve natural narration for review",round(total,2),flush=True)
    # Intro and outro use the official thumbnail. Every news segment uses its own card.
    images=[OUT/"thumbnail.png"]+[OUT/f"cards/{i:02d}.png" for i in range(len(script["segments"]))]+[OUT/f"cards/{len(script['segments'])-1:02d}.png"]
    concat=work/"scenes.ffconcat"
    lines=["ffconcat version 1.0"]
    timeline=[];t=0.0
    for i,(p,dur) in enumerate(zip(images,scene_durations)):
        lines.extend(["file '"+str(p.resolve())+"'","duration "+f"{dur:.8f}"])
        timeline.append({"slug":("opening" if i==0 else "closing" if i==len(images)-1 else script["segments"][i-1]["slug"]),"start":round(t,3),"end":round(t+dur,3),"image":str(p.relative_to(OUT))});t+=dur
    lines.append("file '"+str(images[-1].resolve())+"'")
    concat.write_text("\n".join(lines)+"\n")
    save("timeline.json",e.jsonbytes(timeline))
    run("ffmpeg","-y","-v","error","-i",str(master),"-c:a","libmp3lame","-b:a","192k",str(OUT/"audio-review.mp3"))
    tmp=OUT/"video.tmp.mp4"
    run("ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",str(concat),"-i",str(master),"-map","0:v:0","-map","1:a:0","-vf","fps=25,scale=1920:1080,setsar=1","-c:v","libx264","-preset","veryfast","-tune","stillimage","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-t",f"{total:.6f}","-movflags","+faststart",str(tmp))
    if abs(e.duration(tmp)-total)>0.3:raise RuntimeError("Final video/audio duration mismatch")
    return tmp.read_bytes()

def complete_short_episode(edition,script,audio):
    # Recover the already paid recordings. Only request genuinely new details
    # within unused character budgets; the original audio is never regenerated.
    initial=sum(e.duration(p) for p in audio)
    print("Original recorded duration:",round(initial,2),flush=True)
    if initial>=205:
        return audio
    lookup={p["slug"]:p for p in edition["posts"]}
    segments=script["segments"]
    limits=allocate(len(segments),3450)
    def plan():
        extra=[]
        for i,(segment,limit) in enumerate(zip(segments,limits)):
            room=limit-len(segment["narration"])-1
            if room<70:
                extra.append("");continue
            article=lookup[segment["slug"]]
            prompt=("Complete a notícia já narrada com informações adicionais úteis e verificáveis presentes no artigo. "
                "Não repita fatos, não faça nova abertura, não pesquise, não invente. "
                "Produza uma continuação fluida em português brasileiro falado, com frases completas. "
                f"Alvo {room-10} caracteres; máximo absoluto {room} incluindo espaços e pontuação. "
                "Se não houver informação nova suficiente, retorne uma string vazia. Retorne exclusivamente JSON com narration.")
            payload={"article":{k:article.get(k) for k in ("title","summary","paragraphs")},"already_narrated":segment["narration"],"maximum_characters":room}
            text=""
            for attempt in range(2):
                req={"model":"claude-haiku-5-5","thinking":{"type":"disabled"},"max_tokens":400,"system":prompt,"messages":[{"role":"user","content":json.dumps(payload,ensure_ascii=False)}]}
                response=requests.post("https://api.anthropic.com/v1/messages",headers={"x-api-key":e.env("ANTHROPIC_API_KEY"),"anthropic-version":"2023-06-01"},json=req,timeout=100,allow_redirects=False)
                response.raise_for_status()
                raw="".join(x["text"] for x in response.json()["content"] if x["type"]=="text")
                try:
                    text=" ".join(json.loads(raw[raw.index("{"):raw.rindex("}")+1]).get("narration","").split())
                except (TypeError,ValueError,KeyError):
                    text=""
                if not text or (len(text)<=room and text[-1] in ".!?"):break
                payload={"original_source":payload.get("article",{"summary":article.get("summary")}),"already_narrated":segment["narration"],"oversized_text":text,"actual_characters":len(text),"excess_characters":max(0,len(text)-room),"maximum_characters":room}
            if len(text)>room or (text and text[-1] not in ".!?"):
                from editorial_budget import fit_sentences
                text=fit_sentences(text,room)
            if text and text.casefold() in segment["narration"].casefold():text=""
            extra.append(text)
            print("Supplement",i+1,"characters",len(text),"remaining allowance",room,flush=True)
        return e.jsonbytes(extra)
    additions=e.readjson(stage("supplements-v1.json",plan))
    if len(additions)!=len(segments):raise RuntimeError("Supplement plan mismatch")
    original_cost=sum(math.ceil(len(x["narration"])*e.RATE) for x in segments)
    extra_cost=sum(math.ceil(len(x)*e.RATE) for x in additions if x)
    if original_cost+extra_cost+math.ceil(len(e.OPEN)*e.RATE)+math.ceil(len(e.CLOSE)*e.RATE)>e.CAP:
        raise RuntimeError("Total episode budget exceeded")
    print("Supplement maximum estimated credits:",extra_cost,flush=True)
    merged=[audio[0]]
    work=OUT/"supplement-merge";work.mkdir(exist_ok=True)
    for i,text in enumerate(additions):
        base=audio[i+1]
        if not text:
            merged.append(base);continue
        more=e.paid(f"supplement-{i:02d}.mp3",text,PREFIX)
        wav=work/f"{i:02d}.wav"
        run("ffmpeg","-y","-v","error","-i",str(base),"-i",str(more),"-filter_complex","[0:a]aformat=sample_rates=48000:channel_layouts=mono[a];[1:a]aformat=sample_rates=48000:channel_layouts=mono[b];[a][b]concat=n=2:v=0:a=1[out]","-map","[out]","-c:a","pcm_s16le",str(wav))
        merged.append(wav)
    merged.append(audio[-1])
    save("narration-final.json",e.jsonbytes({"segments":[{"slug":x["slug"],"narration":(x["narration"]+" "+additions[i]).strip()} for i,x in enumerate(segments)],"estimated_total_story_credits":original_cost+extra_cost}))
    print("Expanded audio duration:",round(sum(e.duration(p) for p in merged),2),flush=True)
    return merged

def render():
    if DATE=="2026-12-07":
        import episode_revision,sys
        return episode_revision.render_revision(sys.modules[__name__])
    e.preflight()
    edition=read("articles.json");script=read("script.json")
    segments=script["segments"]
    if any(normalize(x["narration"])!=x["narration"] for x in segments):raise RuntimeError("Unnormalized speech; no paid requests")
    if len(segments)!=len(edition["posts"]) or {s["slug"] for s in segments}!={p["slug"] for p in edition["posts"]}:
        raise RuntimeError("Coverage mismatch before TTS")
    for i in range(len(segments)):e.restore(f"cards/{i:02d}.png",True,PREFIX)
    for f in ("thumbnail.png","thumbnail.jpg"):e.restore(f,True,PREFIX)
    requests_to_make=[("opening.mp3",e.OPEN,FIXED)]+[(f"news-{i:02d}.mp3",s["narration"],PREFIX) for i,s in enumerate(segments)]+[("closing.mp3",e.CLOSE,FIXED)]
    estimate=sum(math.ceil(len(txt)*e.RATE) for name,txt,prefix in requests_to_make if e.get(prefix+"/"+name+".enc") is None)
    if estimate>e.CAP:raise RuntimeError("Credit ceiling exceeded before any paid request")
    if estimate:
        existing_story=any(e.get(PREFIX+f"/news-{i:02d}.mp3.enc") is not None for i in range(len(segments)))
        if not existing_story:
            rate=script.get("speech_rate_chars_per_second") or timing_profile()
            predicted=plan_timing(script,rate,fixed_duration(rate))
            print("Final pre-TTS predicted duration",round(predicted,1),flush=True)
            if not preflight_approved(predicted):
                raise RuntimeError("Estimated audio duration outside safe preflight window; no paid request")
        e.check_subscription(estimate)
    print("Total new audio estimated ceiling",estimate,flush=True)
    audio=[e.paid(name,txt,prefix) for name,txt,prefix in requests_to_make]
    # All v3 speech is normalized before the first paid request. No post-TTS rewriting.
    if e.get(PREFIX+"/duration-profile.json.enc") is None:
        texts=[x["narration"] for x in segments]
        additions=e.get(PREFIX+"/supplements-v1.json.enc")
        if additions:
            texts=[x+" "+y for x,y in zip(texts,json.loads(additions))]
        rate=profile(sum(len(x) for x in texts),sum(e.duration(p) for p in audio[1:-1]))
        if rate:
            save("duration-profile.json",e.jsonbytes({"voice":e.VOICE,"model":e.MODEL,"chars_per_second":rate,"source_date":DATE}))
    video=stage("video.mp4",lambda:fit_and_render(script,audio))
    if not (OUT/"timeline.json").exists():e.restore("timeline.json",True,PREFIX)
    if not (OUT/"audio-review.mp3").exists():
        # Existing video can be resumed without new TTS.
        run("ffmpeg","-y","-v","error","-i",str(video),"-vn","-c:a","libmp3lame","-b:a","192k",str(OUT/"audio-review.mp3"))
    desc="Dose Diária — notícias de "+DATE+"\n\n"+"\n".join(p["title"]+"\nhttps://cafecomia.cc/noticia/"+p["slug"] for p in edition["posts"])
    from youtube_metadata import build_metadata
    md=build_metadata(edition,script,e.readjson(OUT/"timeline.json"),e.duration(video))
    # Do not overwrite an immutable metadata checkpoint on a resumed episode.
    if not e.restore("youtube-metadata.json",prefix=PREFIX):
        save("youtube-metadata.json",e.jsonbytes(md))
    e.local(OUT/"youtube-metadata.json",e.jsonbytes(md))
    package={"episode":NUMBER,"date":DATE,"title":md["title"],"description":md["description"],"cover_slug":script["cover_slug"],"article_count":len(segments),"duration_seconds":e.duration(video),"publish_at":edition["publish_at"],"video_sha256":hashlib.sha256(video.read_bytes()).hexdigest(),"status":"ready_for_review","publication":False}
    if not e.restore("youtube-package.json",prefix=PREFIX):
        save("youtube-package.json",e.jsonbytes(package))
    e.local(OUT/"youtube-package.json",e.jsonbytes(package))
    print("VIDEO READY",package["duration_seconds"],"seconds",package["article_count"],"stories; no upload",flush=True)

def publish():
    from daily import oauth, upload
    import shutil
    selected=PREFIX+"/approved-visual-r1" if DATE=="2026-12-07" else PREFIX
    edition=read("articles.json",selected)
    script=read("script.json",selected)
    package=read("youtube-package.json",selected)
    if package["date"]!=DATE or package["article_count"]!=len(edition["posts"]):
        raise RuntimeError("Incomplete publication package")
    video=e.restore("video.mp4",True,selected)
    e.restore("thumbnail.jpg",True,selected)
    if DATE!="2026-12-07":
        e.restore("publication-thumbnail-v1.jpg",True,selected)
    from youtube_metadata import build_metadata
    timeline=read("timeline.json",selected)
    md=build_metadata(edition,script,timeline,e.duration(video))
    script={**script,**md}
    if hashlib.sha256(video.read_bytes()).hexdigest()!=package["video_sha256"]:
        raise RuntimeError("Video integrity mismatch")
    actual_duration=e.duration(video)
    if not publishable(actual_duration):
        raise RuntimeError("Video shorter than 3 minutes; artifact retained for review")
    if not approved(actual_duration):
        print("Natural narration accepted within duration tolerance:",actual_duration,flush=True)
    if EDITION_DAY>=dt.datetime.now(e.TZ).date():
        raise RuntimeError("Edition not yet closed; wait for the midnight scheduled workflow")
    target=dt.datetime.fromisoformat(edition["publish_at"])
    live=e.api("edition",{})
    if live.get("date")!=DATE or {p["slug"] for p in live.get("posts",[])}!={p["slug"] for p in edition["posts"]}:
        raise RuntimeError("Closed edition changed; refuse incomplete publication")
    if target<=dt.datetime.now(e.TZ):
        raise RuntimeError("07:00 deadline passed; no surprise public upload")
    shutil.copyfile(OUT/("thumbnail.jpg" if DATE=="2026-12-07" else "publication-thumbnail-v1.jpg"),OUT/"thumb.jpg")
    upload(edition,script,oauth())

if __name__=="__main__":
    import sys
    {"prepare":prepare,"render":render,"publish":publish}[sys.argv[1]]()
