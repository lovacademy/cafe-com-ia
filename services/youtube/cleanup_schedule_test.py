"""Authorized cleanup of the exact temporary test, plus readback of the approved episode."""
import datetime as dt
import os
import time
import requests
from daily import oauth
BASE="https://www.googleapis.com/youtube/v3/videos"
TEST_ID="Scq2U20mre0"
TEST_TITLE="[TESTE TÉCNICO] Café com IA — agendamento 09/12/2026"
PRODUCTION_ID="P_Swxv-7qCo"
CHANNEL="UCveb44IWl0rD0L39FqEDPOA"
TARGET=dt.datetime.fromisoformat("2026-12-08T07:00:00-03:00")

def get(h,video_id):
    r=requests.get(BASE,params={"part":"snippet,status","id":video_id},headers=h,timeout=30)
    r.raise_for_status()
    items=r.json().get("items",[])
    if not items:return None
    if len(items)!=1 or items[0]["id"]!=video_id or items[0]["snippet"]["channelId"]!=CHANNEL:
        raise RuntimeError("Video identity mismatch")
    return items[0]

def cleanup():
    h=oauth()
    test=get(h,TEST_ID)
    if test and test["status"].get("uploadStatus")!="deleted":
        if test["snippet"]["title"]!=TEST_TITLE or TEST_ID==PRODUCTION_ID:
            raise RuntimeError("Refuse deletion: test title or ID mismatch")
        r=requests.delete(BASE,params={"id":TEST_ID},headers=h,timeout=30)
        r.raise_for_status()
    for _ in range(10):
        current=get(h,TEST_ID)
        if current is None or current["status"].get("uploadStatus")=="deleted":break
        time.sleep(5)
    else:raise RuntimeError("Test deletion not confirmed after polling")
    print("TEST DELETION VERIFIED:",TEST_ID,flush=True)
    prod=get(h,PRODUCTION_ID)
    if not prod:raise RuntimeError("Approved episode not found; do not upload again")
    print("APPROVED EPISODE:",PRODUCTION_ID,{k:prod["status"].get(k) for k in ("privacyStatus","publishAt","uploadStatus")},flush=True)

def reconcile():
    h=oauth()
    prod=get(h,PRODUCTION_ID)
    if not prod:raise RuntimeError("Approved episode missing; no new upload")
    status=prod["status"]
    if status.get("privacyStatus")=="public":
        print("Approved episode already public; no change",flush=True);return
    if status.get("privacyStatus")!="private":raise RuntimeError("Unexpected visibility; no change")
    if TARGET<=dt.datetime.now(dt.timezone.utc):raise RuntimeError("Publication deadline passed; no surprise upload")
    if status.get("publishAt") and dt.datetime.fromisoformat(status["publishAt"].replace("Z","+00:00"))==TARGET:
        print("APPROVED SCHEDULE VERIFIED:",PRODUCTION_ID,TARGET.isoformat(),flush=True)
        return
    # Only modify the exact existing approved video, never upload or synthesize.
    body={"id":PRODUCTION_ID,"status":{"privacyStatus":"private","publishAt":TARGET.isoformat(),"selfDeclaredMadeForKids":False,"embeddable":status.get("embeddable",True),"publicStatsViewable":status.get("publicStatsViewable",True),"license":status.get("license","youtube")}}
    r=requests.put(BASE,params={"part":"status"},headers=h,json=body,timeout=30)
    r.raise_for_status()
    actual=get(h,PRODUCTION_ID)["status"]
    if actual.get("privacyStatus")!="private" or not actual.get("publishAt") or dt.datetime.fromisoformat(actual["publishAt"].replace("Z","+00:00"))!=TARGET:
        raise RuntimeError("Approved schedule not confirmed")
    print("APPROVED SCHEDULE VERIFIED:",PRODUCTION_ID,TARGET.isoformat(),flush=True)

if __name__=="__main__":
    import sys
    {"cleanup":cleanup,"reconcile":reconcile}[sys.argv[1]]()
