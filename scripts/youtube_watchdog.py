"""External cPanel trigger. Read-only status check; dispatch only if needed.
Requires a fine-grained GitHub token scoped to this repository with Actions write.
Never prints tokens or response bodies.
"""
import datetime as dt,json,os,re,sys,urllib.request,urllib.error
from zoneinfo import ZoneInfo
ROOT="https://api.github.com/repos/lovacademy/cafe-com-ia/actions/workflows/youtube-daily.yml"
TZ=ZoneInfo("America/Sao_Paulo")
def due(now):
    return dt.time(0,20)<=now.time()<dt.time(5,45) and (now.weekday()<5 or now.date().isoformat() in ("2026-12-12","2026-12-13") or os.environ.get("CAFE_YOUTUBE_WEEKENDS","").lower()=="true")
def decision(runs,now):
    # Ignore validation-only pushes and runs from previous Brazilian dates.
    today=now.date()
    for run in runs:
        if run.get("event") not in ("schedule","workflow_dispatch"):continue
        stamp=dt.datetime.fromisoformat(run["created_at"].replace("Z","+00:00")).astimezone(TZ)
        if stamp.date()!=today:continue
        if run.get("status") in ("queued","in_progress","pending","waiting","requested"):return "active"
    return "dispatch"
def request(url,token,data=None):
    req=urllib.request.Request(url,data=None if data is None else json.dumps(data).encode(),headers={"Authorization":"Bearer "+token,"Accept":"application/vnd.github+json","Content-Type":"application/json","X-GitHub-Api-Version":"2022-11-28"},method="GET" if data is None else "POST")
    with urllib.request.urlopen(req,timeout=30) as response:
        raw=response.read()
        return json.loads(raw) if raw else {}
def main():
    now=dt.datetime.now(TZ)
    if not due(now):return
    # The private local service role never leaves the host except for its own Supabase.
    from send_contacts import rest
    date=(now.date()-dt.timedelta(days=1)).isoformat()
    rows=rest("cafe_youtube_editions?edition_date=eq."+date+"&select=state,video_id") or []
    if rows and rows[0]["state"] in ("scheduled","uploading"):
        print(now.isoformat(),"Video already scheduled or upload uncertain; no dispatch",flush=True);return
    token=os.environ["CAFE_GITHUB_ACTIONS_TOKEN"]
    runs=request(ROOT+"/runs?per_page=50",token).get("workflow_runs",[])
    if decision(runs,now)=="active":
        print(now.isoformat(),"Production already active",flush=True);return
    request(ROOT+"/dispatches",token,{"ref":"main","inputs":{"edition_date":date,"publish":"true"}})
    print(now.isoformat(),"Dispatch accepted for",date,flush=True)
if __name__=="__main__":
    try:main()
    except Exception as exc:
        print("Watchdog failed:",type(exc).__name__,getattr(exc,"code",""),flush=True);sys.exit(1)
