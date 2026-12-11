"""Migrate the three explicitly authorized episodes, oldest first.
Do not delete or change original videos in this phase. No paid generation.
R2 authenticated checkpoints prevent automatic duplicate uploads.
"""
import datetime as dt,hashlib,os,re,time
from pathlib import Path
from urllib.parse import urlparse
import requests
from PIL import Image
import episode_pipeline as e
from daily import oauth
from youtube_metadata import build_metadata
CAFE="UCveb44IWl0rD0L39FqEDPOA"
LOVE="UCgAXuYNjB7C9ltsLMChcROg"
EPISODES=[("2026-12-08","Xn3Qpx3m7wg"),("2026-12-09","vKHEszvALU8"),("2026-12-10","-Uyd5bSwt9M")]
API="https://www.googleapis.com/youtube/v3/"
def headers(channel,prefix):
    for k in ("CLIENT_ID","CLIENT_SECRET","REFRESH_TOKEN"):
        os.environ["YOUTUBE_"+k]=e.env(prefix+k)
    os.environ["YOUTUBE_CHANNEL_ID"]=channel
    return oauth()
def get_video(h,vid,channel):
    r=requests.get(API+"videos",params={"part":"snippet,status,processingDetails","id":vid},headers=h,timeout=30)
    r.raise_for_status()
    items=r.json().get("items",[])
    if len(items)!=1 or items[0]["id"]!=vid or items[0]["snippet"]["channelId"]!=channel:
        raise RuntimeError("Video ownership mismatch: "+vid)
    return items[0]
def restore(prefix,name):
    return e.restore(name,True,prefix)
def insert(h,video,md):
    body={"snippet":{"title":md["title"],"description":md["description"],"tags":md["tags"],"categoryId":"28","defaultLanguage":"pt-BR"},"status":{"privacyStatus":"private","selfDeclaredMadeForKids":False}}
    r=requests.post("https://www.googleapis.com/upload/youtube/v3/videos",params={"uploadType":"resumable","part":"snippet,status"},headers={**h,"X-Upload-Content-Type":"video/mp4","X-Upload-Content-Length":str(video.stat().st_size)},json=body,timeout=30,allow_redirects=False)
    r.raise_for_status()
    location=r.headers["Location"]
    u=urlparse(location)
    if u.scheme!="https" or u.hostname not in ("www.googleapis.com","youtube.googleapis.com"):raise RuntimeError("Unexpected upload endpoint")
    with video.open("rb") as f:
        r=requests.put(location,headers={**h,"Content-Type":"video/mp4"},data=f,timeout=600,allow_redirects=False)
    r.raise_for_status()
    vid=r.json()["id"]
    if not re.fullmatch(r"[A-Za-z0-9_-]{11}",vid):raise RuntimeError("Invalid upload response")
    return vid
def publish(h,vid):
    current=get_video(h,vid,CAFE)
    if current["status"]["privacyStatus"]=="public":return current
    if current["status"]["privacyStatus"]!="private":raise RuntimeError("Unexpected destination visibility")
    for _ in range(60):
        current=get_video(h,vid,CAFE)
        state=current.get("processingDetails",{}).get("processingStatus")
        if current["status"].get("uploadStatus")=="processed" or state=="succeeded":break
        if state in ("failed","terminated") or current["status"].get("uploadStatus") in ("failed","rejected","deleted"):raise RuntimeError("Destination video processing failed")
        time.sleep(15)
    else:raise RuntimeError("Destination processing not yet confirmed; safe to resume recorded ID")
    status=current["status"]
    body={"id":vid,"status":{"privacyStatus":"public","selfDeclaredMadeForKids":False,"embeddable":status.get("embeddable",True),"publicStatsViewable":status.get("publicStatsViewable",True),"license":status.get("license","youtube")}}
    r=requests.put(API+"videos",params={"part":"status"},headers=h,json=body,timeout=30)
    r.raise_for_status()
    current=get_video(h,vid,CAFE)
    if current["status"]["privacyStatus"]!="public":raise RuntimeError("Public visibility not confirmed")
    return current
def main():
    source=headers(LOVE,"SOURCE_")
    dest=headers(CAFE,"DEST_")
    print("BOTH CHANNELS VERIFIED",flush=True)
    e.preflight()
    manifest=[]
    # Verify every source before the first upload.
    for day,old in EPISODES:
        get_video(source,old,LOVE)
    for day,old in EPISODES:
        n=2+(dt.date.fromisoformat(day)-dt.date(2026,12,7)).days
        prefix=f"{e.ROOTKEY}/episodes/{day}/{n:03d}/multi-story-v3"
        mark=prefix+"/channel-migration-v1"
        edition,script,timeline,package=[e.readjson(restore(prefix,x)) for x in ("articles.json","script.json","timeline.json","youtube-package.json")]
        video=restore(prefix,"video.mp4")
        thumb=restore(prefix,"thumbnail.jpg")
        if edition["date"]!=day or package["date"]!=day or package["article_count"]!=len(edition["posts"]) or hashlib.sha256(video.read_bytes()).hexdigest()!=package["video_sha256"]:raise RuntimeError("Archive verification failed")
        md=build_metadata(edition,script,timeline,package["duration_seconds"])
        if not 180<=package["duration_seconds"]:raise RuntimeError("Incomplete video")
        existing=e.get(mark+"/video-id.json.enc")
        if existing:
            import json
            vid=json.loads(existing)["video_id"]
        else:
            if e.get(mark+"/attempt.json.enc") is not None:raise RuntimeError("Previous upload uncertain; reconcile before retry")
            e.put(mark+"/attempt.json.enc",e.jsonbytes({"source":old,"date":day,"sha256":package["video_sha256"]}))
            vid=insert(dest,video,md)
            e.put(mark+"/video-id.json.enc",e.jsonbytes({"video_id":vid,"source":old,"date":day}))
        current=get_video(dest,vid,CAFE)
        if current["snippet"]["title"]!=md["title"]:raise RuntimeError("Destination title mismatch")
        with thumb.open("rb") as f:
            r=requests.post("https://www.googleapis.com/upload/youtube/v3/thumbnails/set",params={"videoId":vid,"uploadType":"media"},headers={**dest,"Content-Type":"image/jpeg"},data=f,timeout=60)
        r.raise_for_status()
        current=publish(dest,vid)
        if current["snippet"]["description"]!=md["description"]:raise RuntimeError("Destination description mismatch")
        row={"date":day,"old":old,"new":vid,"title":md["title"]}
        e.put(mark+"/public.json.enc",e.jsonbytes(row))
        manifest.append(row)
        print("MIGRATION_PUBLIC",e.jsonbytes(row).decode().replace("\n"," "),flush=True)
        e.local(e.OUT/"migration-manifest.json",e.jsonbytes(manifest))
    print("ALL THREE DESTINATION VIDEOS VERIFIED PUBLIC; originals unchanged",flush=True)
if __name__=="__main__":main()
