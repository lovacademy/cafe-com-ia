"""Idempotently attach a Cafe com IA upload to the existing LovAcademy podcast.
No playlist creation, changes to visibility, uploads, or paid speech.
"""
import os,re,sys,time,unicodedata
CHANNEL="UCgAXuYNjB7C9ltsLMChcROg"
BASE="https://www.googleapis.com/youtube/v3/"
def normalized(title):
    title=unicodedata.normalize("NFKD",title.casefold())
    return " ".join(re.findall(r"[a-z0-9]+","".join(c for c in title if not unicodedata.combining(c))))
def is_cafe_title(title):
    value=normalized(title)
    return "cafe com ia" in value or "dose diaria" in value or value.startswith("mundo ia ") or value.startswith("mundo da ia ")

def select_podcast(playlists,configured=""):
    podcasts=[p for p in playlists if p.get("snippet",{}).get("channelId")==CHANNEL and p.get("status",{}).get("podcastStatus")=="enabled"]
    if configured:
        matches=[p for p in podcasts if p["id"]==configured]
    else:
        named=[p for p in podcasts if "cafe com ia" in normalized(p["snippet"]["title"])]
        matches=named if named else podcasts
    if len(matches)!=1:
        raise RuntimeError("Cannot uniquely identify existing LovAcademy podcast; configure LOVACADEMY_PODCAST_PLAYLIST_ID")
    return matches[0]
def pages(http,headers,resource,params):
    token=None
    seen=set()
    while True:
        query=dict(params)
        if token:query["pageToken"]=token
        response=http.get(BASE+resource,params=query,headers=headers,timeout=30)
        response.raise_for_status()
        data=response.json()
        yield from data.get("items",[])
        token=data.get("nextPageToken")
        if not token:return
        if token in seen:raise RuntimeError("Repeated pagination token")
        seen.add(token)
def attach(http,headers,video,configured=""):
    if not re.fullmatch(r"[A-Za-z0-9_-]{11}",video):raise ValueError("Invalid video ID")
    response=http.get(BASE+"videos",params={"part":"snippet,status","id":video},headers=headers,timeout=30)
    response.raise_for_status()
    items=response.json().get("items",[])
    if len(items)!=1 or items[0]["id"]!=video or items[0]["snippet"]["channelId"]!=CHANNEL:
        raise RuntimeError("Video ownership mismatch")
    title=items[0]["snippet"]["title"]
    if not is_cafe_title(title):
        raise RuntimeError("Video is not identified as Cafe com IA")
    podcast=select_podcast(list(pages(http,headers,"playlists",{"part":"snippet,status","mine":"true","maxResults":50})),configured)
    pid=podcast["id"]
    def membership():
        return list(pages(http,headers,"playlistItems",{"part":"snippet","playlistId":pid,"videoId":video,"maxResults":50}))
    if not membership():
        response=http.post(BASE+"playlistItems",params={"part":"snippet"},headers=headers,json={"snippet":{"playlistId":pid,"resourceId":{"kind":"youtube#video","videoId":video}}},timeout=30)
        response.raise_for_status()
        for _ in range(5):
            if membership():break
            time.sleep(2)
        else:raise RuntimeError("Podcast membership not yet confirmed; retry will check before adding")
        result="ADDED"
    else:result="ALREADY_PRESENT"
    print("PODCAST VERIFIED",result,video,pid,podcast["snippet"]["title"],flush=True)
    return pid
def main():
    import requests
    from daily import oauth,api,env
    if env("YOUTUBE_CHANNEL_ID")!=CHANNEL:raise RuntimeError("Unexpected channel")
    video=sys.argv[1] if len(sys.argv)>1 else os.environ.get("CAFE_PODCAST_VIDEO_ID","")
    if not video:
        state=(api("edition",{}).get("state") or {})
        if state.get("state")!="scheduled" or not state.get("video_id"):raise RuntimeError("No confirmed scheduled edition")
        video=state["video_id"]
    attach(requests,oauth(),video,os.environ.get("CAFE_PODCAST_PLAYLIST_ID",""))
if __name__=="__main__":main()
