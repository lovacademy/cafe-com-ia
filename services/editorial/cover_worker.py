"""Google Images discovery, Claude vision review, licensed R2 attachment."""
import base64, io, json, os, re, urllib.parse, urllib.request, urllib.error
from PIL import Image, ImageOps
Image.MAX_IMAGE_PIXELS = 30000000
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None
opener=urllib.request.build_opener(NoRedirect())
def request(url, data=None, headers=None, limit=2000000):
    req=urllib.request.Request(url,data=data,headers={"User-Agent":"CafeComIA/1.0 (https://cafecomia.cc)",**(headers or {})})
    with opener.open(req,timeout=45) as r:
        b=r.read(limit+1)
        if len(b)>limit: raise ValueError("Response too large")
        return b,r.headers.get_content_type()
def api(action,body,raw=False):
    data=body if raw else json.dumps(body).encode()
    b,_=request("https://cafecomia.cc/api/cafe/"+action,data,{"Authorization":"Bearer "+os.environ["CAFE_AUTOMATION_TOKEN"],"Content-Type":"image/webp" if raw else "application/json"})
    return json.loads(b)
def claude(content,system,search=False,max_tokens=400):
    p={"model":"claude-haiku-5-5","thinking":{"type":"disabled"},"max_tokens":max_tokens,"system":system,"messages":[{"role":"user","content":content}]}
    if search:p["max_tokens"]=max(max_tokens,1600);p["tools"]=[{"type":"web_search_20250305","name":"web_search","max_uses":2}]
    b,_=request("https://api.anthropic.com/v1/messages",json.dumps(p).encode(),{"x-api-key":os.environ["ANTHROPIC_API_KEY"],"anthropic-version":"2023-06-01","content-type":"application/json"})
    r=json.loads(b);print("Claude usage:",json.dumps(r.get("usage",{})))
    if r.get("stop_reason") not in ("end_turn","stop_sequence"):raise ValueError("Incomplete Claude response: "+str(r.get("stop_reason")))
    return "\n".join(x["text"] for x in r["content"] if x["type"]=="text")
def parsed(t):
    return json.loads(t[t.index("{"):t.rindex("}")+1])
def commons(params):
    b,_=request("https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode({"format":"json","formatversion":2,**params}))
    return json.loads(b).get("query",{})
def google_images(work):
    key=os.environ.get("SERPAPI_API_KEY")
    if not key:raise SystemExit("Configure SERPAPI_API_KEY before claiming work")
    query=work["headline"]+" "+work["topic"]
    params={"engine":"google_images","q":query[:200],"hl":"pt","gl":"br","api_key":key}
    try:
        b,_=request("https://serpapi.com/search.json?"+urllib.parse.urlencode(params))
    except urllib.error.HTTPError as e:
        raise RuntimeError("Google Images provider HTTP "+str(e.code)) from None
    result=json.loads(b)
    if result.get("error"):raise RuntimeError("Google Images provider returned an error")
    leads=[{"title":str(x.get("title",""))[:250],"source_page":str(x.get("link",""))[:2000],"url":str(x.get("original",""))[:2000]} for x in result.get("images_results",[])[:20]]
    os.makedirs("out/editorial",exist_ok=True)
    with open("out/editorial/google-image-leads.json","w") as f:json.dump({"event_key":work["event_key"],"query":query,"results":leads},f,ensure_ascii=False,indent=2)
    print("Google Images candidates:",len(leads))
    return leads
def candidates(work):
    leads=google_images(work)
    # Google searches the open web. Direct reuse is restricted to explicitly authorized
    # assets or sources whose license can be checked independently.
    titles=[]
    for lead in leads:
        u=urllib.parse.urlparse(lead["source_page"])
        if u.scheme=="https" and u.netloc=="commons.wikimedia.org" and u.path.startswith("/wiki/File:"):
            titles.append(urllib.parse.unquote(u.path[len("/wiki/"):]))
        # Other sources are retained for editorial review, not silently licensed.
    for title in list(dict.fromkeys(titles))[:12]:
        pages=commons({"action":"query","titles":title,"prop":"imageinfo","iiprop":"url|mime|size|extmetadata","iiurlwidth":1200}).get("pages",[])
        if not pages or not pages[0].get("imageinfo"):continue
        info=pages[0]["imageinfo"][0];md=info.get("extmetadata",{})
        license_name=md.get("LicenseShortName",{}).get("value","")
        if license_name not in ("CC0","Public domain"):continue
        src=info.get("thumburl") or info.get("url","")
        u=urllib.parse.urlparse(src)
        if u.scheme!="https" or u.netloc!="upload.wikimedia.org":continue
        if info.get("mime") not in ("image/jpeg","image/png","image/webp"):continue
        try:
            data,mime=request(src,limit=8000000)
            if not mime.startswith("image/"):continue
            with Image.open(io.BytesIO(data)) as im:
                im=ImageOps.exif_transpose(im).convert("RGB")
                if min(im.size)<300:continue
                im.thumbnail((1200,1200))
                result=None
                for q in (82,72,60,45):
                    buf=io.BytesIO();im.save(buf,"WEBP",quality=q)
                    if buf.tell()<=350*1024:result=buf.getvalue();break
                if result is None:continue
            source=info.get("descriptionurl","")
            if not source.startswith("https://commons.wikimedia.org/wiki/File:"):continue
            yield result,source,license_name,re.sub("<[^>]+>","",md.get("Artist",{}).get("value",""))[:300]
        except (ValueError,OSError,urllib.error.URLError):continue
def main():
    if not os.environ.get("SERPAPI_API_KEY"):raise SystemExit("Configure SERPAPI_API_KEY; no credits spent")
    if not os.environ.get("CAFE_AUTOMATION_TOKEN"):raise SystemExit("Configure CAFE_AUTOMATION_TOKEN; no credits spent")
    if not os.environ.get("ANTHROPIC_API_KEY"):raise SystemExit("Configure ANTHROPIC_API_KEY")
    work=api("automation-cover-claim",{})["work"]
    if not work:print("No eligible work or daily limit reached");return
    for image,source,license_name,artist in candidates(work):
        content=[{"type":"text","text":json.dumps(work,ensure_ascii=False)},{"type":"image","source":{"type":"base64","media_type":"image/webp","data":base64.b64encode(image).decode()}}]
        verdict=parsed(claude(content,"Avalie se esta imagem é visualmente relacionada à matéria, mesmo que ilustrativa. Rejeite imagens genéricas sem ligação clara ou enganosas. Retorne JSON puro {ok: boolean, alt: string}. Alt em português, descreva o que realmente aparece.",max_tokens=180))
        if verdict.get("ok") is not True:print("Image rejected");return
        alt=str(verdict.get("alt","")).strip()
        if not 5<=len(alt)<=300:return
        uploaded=api("automation-upload-image",image,True)["url"]
        outcome=api("automation-cover-attach",{"event_key":work["event_key"],"image_url":uploaded,"source_page":source,"license":license_name,"artist":artist,"alt":alt})
        print("Cover result:",json.dumps(outcome));return
    print("No licensed image found; publication remains unblocked")
if __name__=="__main__":main()
