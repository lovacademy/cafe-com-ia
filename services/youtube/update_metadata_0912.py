"""Update only the existing authorized December 09 upload's metadata."""
import os,requests
from daily import oauth,env
import episode_pipeline as e
from youtube_metadata import build_metadata
VIDEO="Xn3Qpx3m7wg"
PREFIX=e.ROOTKEY+"/episodes/2026-12-08/003/multi-story-v3"
EXPECTED="UCgAXuYNjB7C9ltsLMChcROg"
if env("YOUTUBE_CHANNEL_ID")!=EXPECTED:
    raise SystemExit("Unexpected LovAcademy channel")
headers=oauth()
url="https://www.googleapis.com/youtube/v3/videos"
def get():
    r=requests.get(url,params={"part":"snippet,status","id":VIDEO},headers=headers,timeout=30)
    r.raise_for_status()
    items=r.json()["items"]
    if len(items)!=1 or items[0]["id"]!=VIDEO or items[0]["snippet"]["channelId"]!=EXPECTED:
        raise RuntimeError("Video ownership mismatch")
    return items[0]
def read(name):
    return e.readjson(e.restore(name,True,PREFIX))
edition,script,timeline,package=[read(name) for name in ("articles.json","script.json","timeline.json","youtube-package.json")]
if edition["date"]!="2026-12-08" or package["date"]!="2026-12-08" or package["article_count"]!=9:
    raise RuntimeError("Edition mismatch")
metadata=build_metadata(edition,script,timeline,package["duration_seconds"])
before=get()
snippet=before["snippet"]
body={k:snippet[k] for k in ("categoryId","defaultLanguage","defaultAudioLanguage") if k in snippet}
body.update(title=metadata["title"],description=metadata["description"],tags=metadata["tags"])
r=requests.put(url,params={"part":"snippet"},headers=headers,json={"id":VIDEO,"snippet":body},timeout=30)
r.raise_for_status()
after=get()
if after["snippet"]["title"]!=body["title"] or after["snippet"]["description"]!=body["description"]:
    raise RuntimeError("Metadata readback mismatch")
if any(after["status"].get(k)!=before["status"].get(k) for k in ("privacyStatus","publishAt")):
    raise RuntimeError("Unexpected publication status change")
print("METADATA VERIFIED",VIDEO,body["title"],flush=True)
print("PUBLICATION PRESERVED",after["status"].get("privacyStatus"),after["status"].get("publishAt"),flush=True)
print("DESCRIPTION VERIFIED:\n"+after["snippet"]["description"],flush=True)
