"""Explicitly authorized privacy change for the three migrated-series originals.
No deletion, upload, billing, or changes to any other video.
"""
import requests,time
from daily import oauth, env
CHANNEL="UCgAXuYNjB7C9ltsLMChcROg"
IDS=["Xn3Qpx3m7wg","vKHEszvALU8","-Uyd5bSwt9M"]
URL="https://www.googleapis.com/youtube/v3/videos"
def read(headers):
    r=requests.get(URL,params={"part":"snippet,status","id":",".join(IDS)},headers=headers,timeout=30)
    r.raise_for_status()
    items=r.json().get("items",[])
    if {v["id"] for v in items}!=set(IDS) or any(v["snippet"]["channelId"]!=CHANNEL for v in items):
        raise RuntimeError("Video identity/ownership validation failed; no changes")
    return {v["id"]:v for v in items}
def main():
    if env("YOUTUBE_CHANNEL_ID")!=CHANNEL:
        raise RuntimeError("Unexpected source channel")
    h=oauth()
    before=read(h)
    print("ALL THREE ORIGINALS VERIFIED",flush=True)
    for vid in IDS:
        v=before[vid]
        status=v["status"]
        if status["privacyStatus"]!="private" or status.get("publishAt"):
            # Do not retain publishAt, which could make a private video public later.
            body={"privacyStatus":"private"}
            for k in ("selfDeclaredMadeForKids","embeddable","publicStatsViewable","license","containsSyntheticMedia"):
                if k in status:body[k]=status[k]
            r=requests.put(URL,params={"part":"status"},headers=h,json={"id":vid,"status":body},timeout=30)
            r.raise_for_status()
        for attempt in range(12):
            check=read(h)[vid]["status"]
            print("Privacy readback",vid,check.get("privacyStatus"),"scheduled:",bool(check.get("publishAt")),flush=True)
            if check["privacyStatus"]=="private" and not check.get("publishAt"):break
            time.sleep(5)
        else:raise RuntimeError("Privacy readback failed: "+vid)
        print("PRIVATE VERIFIED",vid,flush=True)
    print("ALL THREE PRIVATE VERIFIED",flush=True)
if __name__=="__main__":main()
