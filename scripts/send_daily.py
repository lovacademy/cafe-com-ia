"""Opt-in SMTP runner. No default recipients, no schedule until operator enables it.
Run at the configured local hour; idempotency via unique delivery claims.
Requires actual Supabase and SMTP credentials in runtime secrets, never in Git.
"""
import os, json, ssl, smtplib, html, urllib.request, urllib.error, urllib.parse
from email.message import EmailMessage
from datetime import datetime
from zoneinfo import ZoneInfo
from edition_images import edition_image

BASE=os.environ["SUPABASE_URL"].rstrip("/")+"/rest/v1/"
KEY=os.environ["SUPABASE_SERVICE_ROLE_KEY"]
SITE=os.environ["CAFE_PUBLIC_URL"].rstrip("/")
def rest(path, method="GET", data=None, prefer=None):
    headers={"apikey":KEY,"Authorization":"Bearer "+KEY,"Content-Type":"application/json"}
    if prefer: headers["Prefer"]=prefer
    req=urllib.request.Request(BASE+path,data=None if data is None else json.dumps(data).encode(),headers=headers,method=method)
    with urllib.request.urlopen(req,timeout=30) as result:
        raw=result.read()
        return json.loads(raw) if raw else None
def run():
    if not SITE.startswith("https://"): raise RuntimeError("Public HTTPS URL required")
    now=datetime.now(ZoneInfo("America/Sao_Paulo")); day=now.date().isoformat()
    cfg=rest("cafe_settings?id=eq.1")[0]
    if not cfg["enabled"] or now.strftime("%H:%M")!=cfg["send_hour"][:5]: return
    editions=rest("cafe_editions?edition_date=eq."+day)
    if not editions: return
    edition=editions[0]; host=os.environ["SMTP_HOST"];port=int(os.environ.get("SMTP_PORT","465"))
    context=ssl.create_default_context()
    if port==465: smtp=smtplib.SMTP_SSL(host,port,context=context,timeout=30)
    else:
        smtp=smtplib.SMTP(host,port,timeout=30);smtp.ehlo();smtp.starttls(context=context);smtp.ehlo()
    with smtp:
        smtp.login(os.environ["SMTP_USER"],os.environ["SMTP_PASSWORD"])
        offset=0
        while True:
            subs=rest("cafe_subscribers?active=eq.true&select=user_id,email&order=user_id&limit=100&offset="+str(offset))
            if not subs: break
            offset+=len(subs)
            for sub in subs:
                uid=sub["user_id"]
                claim=rest("cafe_delivery?on_conflict=edition_date,user_id","POST",{"edition_date":day,"user_id":uid,"status":"claimed"},"resolution=ignore-duplicates,return=representation")
                if not claim: continue
                target="cafe_delivery?edition_date=eq."+day+"&user_id=eq."+uid
                try:
                    current=rest("cafe_subscribers?select=active&user_id=eq."+uid)
                    if not current or not current[0]["active"]:
                        rest(target,"PATCH",{"status":"failed"});continue
                    message=EmailMessage()
                    from email.utils import formataddr
                    message["From"]=formataddr((cfg["sender_name"],cfg["sender_email"]))
                    message["To"]=sub["email"];message["Subject"]="Café com IA — sua dose do dia"
                    unsubscribe=SITE+"/cancelar-newsletter"
                    message["List-Unsubscribe"]="<"+unsubscribe+">"
                    items=edition["items"]
                    plain="Seu café da manhã com uma dose de IA\n\n"+edition["title"]+"\n\n"
                    rich="<html><body><h1>Café com IA</h1><p>Seu café da manhã com uma dose de IA</p><h2>"+html.escape(edition["title"])+"</h2>"
                    for item in items:
                        href=SITE+"/noticia/"+urllib.parse.quote(item["slug"],safe="")
                        plain+=item["title"]+"\n"+item["summary"]+"\n"+href+"\n\n"
                        image_url,image_alt=edition_image(item,SITE)
                        safe_href=html.escape(href,quote=True)
                        rich+="<h3>"+html.escape(item["title"])+"</h3><p>"+html.escape(item["summary"])+"</p>"
                        rich+="<a href='"+safe_href+"'><img src='"+html.escape(image_url,quote=True)+"' alt='"+html.escape(image_alt,quote=True)+"' width='600' style='display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:12px;' /></a>"
                        rich+="<p><a href='"+safe_href+"'>Ler mais</a></p>"
                    plain+="Cancelar assinatura: "+unsubscribe
                    rich+="<p><a href='"+html.escape(unsubscribe,quote=True)+"'>Cancelar assinatura</a></p></body></html>"
                    message.set_content(plain);message.add_alternative(rich,subtype="html")
                    smtp.send_message(message)
                    rest(target,"PATCH",{"status":"sent","updated_at":datetime.now(ZoneInfo("UTC")).isoformat()})
                except Exception:
                    # Uncertain SMTP outcomes are never automatically retried; operator reviews.
                    rest(target,"PATCH",{"status":"failed","updated_at":datetime.now(ZoneInfo("UTC")).isoformat()})
                    print("Delivery failed; review delivery record without logging subscriber email.")
if __name__=="__main__": run()
