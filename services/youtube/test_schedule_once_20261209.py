"""One-off authorized scheduling test. No production edition or paid TTS."""
import datetime as dt
import os, pathlib, subprocess, tempfile
from urllib.parse import urlparse
import requests
from daily import oauth

BASE="https://www.googleapis.com/youtube/v3/videos"
TITLE="[TESTE TÉCNICO] Café com IA — agendamento 09/12/2026"
TARGET=dt.datetime.fromisoformat("2026-12-09T23:50:00-03:00")
def check(r,operation):
    if not r.ok:
        try:
            details=r.json().get("error",{})
            reasons=[x.get("reason","unknown") for x in details.get("errors",[])]
            print(operation,"HTTP",r.status_code,"reasons:",reasons,"message:",details.get("message",""),flush=True)
        except ValueError:print(operation,"HTTP",r.status_code,flush=True)
        raise RuntimeError(operation+" failed")
    return r
def main():
    if TARGET<=dt.datetime.now(dt.timezone.utc):raise RuntimeError("Test deadline expired")
    h=oauth()
    print("Correct channel verified",flush=True)
    with tempfile.TemporaryDirectory() as tmp:
        path=pathlib.Path(tmp)/"test.mp4"
        subprocess.run(["ffmpeg","-y","-v","error","-f","lavfi","-i","color=c=0x151515:s=1280x720:r=25:d=12","-f","lavfi","-i","anullsrc=r=48000:cl=stereo","-vf","drawtext=text='Cafe com IA - Teste tecnico':fontcolor=white:fontsize=52:x=(w-tw)/2:y=(h-th)/2","-t","12","-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac","-movflags","+faststart",str(path)],check=True)
        body={"snippet":{"title":TITLE,"description":"Vídeo temporário para validar o agendamento automático do Café com IA. Não é uma edição editorial.","categoryId":"28","defaultLanguage":"pt-BR"},"status":{"privacyStatus":"private","publishAt":TARGET.isoformat(),"selfDeclaredMadeForKids":False}}
        r=check(requests.post("https://www.googleapis.com/upload/youtube/v3/videos",params={"uploadType":"resumable","part":"snippet,status","notifySubscribers":"false"},headers={**h,"X-Upload-Content-Type":"video/mp4","X-Upload-Content-Length":str(path.stat().st_size)},json=body,timeout=30,allow_redirects=False),"Create test upload")
        location=r.headers["Location"];u=urlparse(location)
        if u.scheme!="https" or u.hostname not in ("www.googleapis.com","youtube.googleapis.com"):raise RuntimeError("Unexpected upload endpoint")
        with path.open("rb") as f:
            r=check(requests.put(location,headers={**h,"Content-Type":"video/mp4"},data=f,timeout=180,allow_redirects=False),"Upload test video")
        video=r.json()["id"]
        print("TEST VIDEO ID:",video,"Studio: https://studio.youtube.com/video/"+video+"/edit",flush=True)
    def read_status():
        r=check(requests.get(BASE,params={"part":"status","id":video},headers=h,timeout=30),"Read test status")
        items=r.json().get("items",[])
        if len(items)!=1 or items[0]["id"]!=video:raise RuntimeError("Test video not found")
        return items[0]["status"]
    def verify(status):
        if status.get("privacyStatus")!="private" or not status.get("publishAt") or dt.datetime.fromisoformat(status["publishAt"].replace("Z","+00:00"))!=TARGET:raise RuntimeError("Scheduling not confirmed: "+str({k:status.get(k) for k in ("privacyStatus","publishAt","uploadStatus")}))
    before=read_status()
    print("INSERT STATUS", {k:before.get(k) for k in ("privacyStatus","publishAt","uploadStatus")},flush=True)
    # Also verify the previously failing update endpoint, only on this test video.
    payload={"id":video,"status":{"privacyStatus":"private","publishAt":TARGET.isoformat(),"selfDeclaredMadeForKids":False,"embeddable":before.get("embeddable",True),"publicStatsViewable":before.get("publicStatsViewable",True),"license":before.get("license","youtube")}}
    r=requests.put(BASE,params={"part":"status"},headers=h,json=payload,timeout=30)
    if not r.ok:
        try:verify(before);print("Original upload scheduling confirmed, status update permission not confirmed",flush=True)
        except RuntimeError:pass
        check(r,"Update test schedule")
    verify(read_status())
    print("TEST SCHEDULE CONFIRMED:",video,TARGET.isoformat(),"insert and update verified; zero ElevenLabs calls",flush=True)
if __name__=="__main__":main()
