"""Private newsletter runner, Python 3.6+, standard library only.
Test is explicit and never reads or writes subscribers or delivery records.
Production requires both local opt-in and database enabled flag.
"""
import argparse
import hashlib
import os
import time
import smtplib
import ssl
import uuid
from html import escape
from datetime import datetime, timezone
from email.message import EmailMessage
from email.utils import formataddr, formatdate
from urllib.parse import quote
from edition_images import publication_image
from send_contacts import rest, address

SITE = "https://cafecomia.cc"
LOGO = "https://assets.cafecomia.cc/email/Logo.png"
BG = "https://extensaoo.lovable.app/email/figma-background.png"
SENDER = "newsletter@cafecomia.cc"

def now():
    return datetime.now(timezone.utc).isoformat()

def local_clock():
    os.environ["TZ"] = "America/Sao_Paulo"
    time.tzset()
    return datetime.now()

def cancel_url(token):
    return SITE + "/cancelar-newsletter" + ("#token=" + str(uuid.UUID(token)) if token else "")

def render(edition, token=None, test=False):
    unsubscribe = cancel_url(token)
    plain = "☀️ Booooom diaaa!\nCafézinho com IA servido\n\n"
    blocks = []
    for i, item in enumerate(edition["items"], 1):
        href = SITE + "/noticia/" + quote(item["slug"], safe="")
        image, alt = publication_image(item, SITE)
        cover = ''
        if image:
            cover = '<a href="{}"><img width="560" src="{}" alt="{}" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:12px;"></a>'.format(escape(href,quote=True),escape(image,quote=True),escape(alt,quote=True))
        plain += "{}. {}\n{}\n{}\n\n".format(i, item["title"], item["summary"], href)
        blocks.append('<tr><td style="padding:24px 0;border-top:1px solid #e6e6e6;"><h2 class="cafe-copy" style="margin:0 0 12px;font-size:22px;line-height:1.25;letter-spacing:-.3px;font-weight:700;color:#080808;">{}. {}</h2><p class="cafe-copy" style="color:#080808;margin:0 0 14px;line-height:1.6;font-size:15px;">{}</p><p class="cafe-copy" style="color:#080808;margin:0 0 {};"><a class="cafe-copy" style="color:#080808;font-weight:bold;" href="{}">Ler mais &#8599;</a></p>{}</td></tr>'.format(str(i).zfill(2),escape(item["title"]),escape(item["summary"]),"18px" if cover else "0",escape(href,quote=True),cover))
    if test:
        plain = "TESTE INTERNO — conteúdo demonstrativo.\n\n" + plain
    plain += "Até a próxima dose.\n" + SITE + "/dose-do-dia\nCancelar assinatura: " + unsubscribe
    notice = '<p class="cafe-accent" style="color:#a81757;font-size:12px;font-weight:bold;">TESTE INTERNO — conteúdo demonstrativo</p>' if test else ""
    rich = """<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><style>.cafe-paper{background-color:#ffffff;color:#080808;text-align:left}.cafe-copy,.cafe-copy a,.cafe-copy strong{color:#080808}.cafe-accent{color:#FD2683} .cafe-logo-light,.cafe-logo-dark{display:none;max-height:0;overflow:hidden;mso-hide:all;}@media(prefers-color-scheme:light){.cafe-logo-fallback{display:none!important;max-height:0!important;overflow:hidden!important}.cafe-logo-light{display:block!important;max-height:none!important;overflow:visible!important}}@media(prefers-color-scheme:dark){.cafe-paper{background-color:#131313!important;color:#ffffff!important}.cafe-copy,.cafe-copy a,.cafe-copy strong{color:#ffffff!important}.cafe-accent{color:#FD2683!important}.cafe-paper hr{border-top-color:#414141!important}.cafe-logo-light,.cafe-logo-fallback{display:none!important;max-height:0!important;overflow:hidden!important}.cafe-logo-dark{display:block!important;max-height:none!important;overflow:visible!important}}[data-ogsc] .cafe-paper,[data-ogsb] .cafe-paper{background-color:#131313!important;color:#ffffff!important}[data-ogsc] .cafe-copy,[data-ogsc] .cafe-copy a,[data-ogsc] .cafe-copy strong{color:#ffffff!important}[data-ogsc] .cafe-logo-light,[data-ogsc] .cafe-logo-fallback,[data-ogsb] .cafe-logo-light,[data-ogsb] .cafe-logo-fallback{display:none!important;max-height:0!important;overflow:hidden!important}[data-ogsc] .cafe-logo-dark,[data-ogsb] .cafe-logo-dark{display:block!important;max-height:none!important;overflow:visible!important}@media only screen and (max-width:480px){.edge{padding:12px!important}.content{padding:32px 22px!important}}</style></head><body class="cafe-mail" style="margin:0;padding:0;font-family:Arial,Helvetica,sans-serif;color:#080808;background:#131313;-webkit-text-size-adjust:100%;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#131313"><tr><td class="edge" align="center" background="{bg}" style="padding:25px 20px;background-color:#131313;background-image:url('{bg}');background-size:cover;background-position:center;"><table role="presentation" class="cafe-paper" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="width:100%;max-width:640px;background:#fff;background-color:#ffffff;color:#080808;"><tr><td class="content cafe-paper" bgcolor="#ffffff" style="padding:44px 40px;font-size:15px;line-height:1.6;background-color:#ffffff;color:#080808;text-align:left;"><a href="{site}"><span class="cafe-logo-wrap" style="display:block;text-align:center;margin:0 auto 30px;padding:1px;overflow:visible;"><span class="cafe-logo-fallback" style="display:block;overflow:visible;"><img src="https://cafecomia.cc/cafe/daily-logo-safe.png" width="79" alt="Café com IA" style="display:block;width:79px;height:auto;max-width:100%;margin:0 auto;border:0;outline:none;"></span><span class="cafe-logo-light" style="display:none;max-height:0;overflow:hidden;mso-hide:all;"><img src="https://cafecomia.cc/cafe/daily-logo-light.png" width="79" alt="Café com IA" style="display:block;width:79px;height:auto;max-width:100%;margin:0 auto;border:0;outline:none;"></span><span class="cafe-logo-dark" style="display:none;max-height:0;overflow:hidden;mso-hide:all;"><img src="https://cafecomia.cc/cafe/daily-logo-dark.png" width="79" alt="Café com IA" style="display:block;width:79px;height:auto;max-width:100%;margin:0 auto;border:0;outline:none;"></span></span></a>{notice}<h1 class="cafe-copy" style="color:#080808;font-size:30px;line-height:1.25;letter-spacing:0.001em;text-align:left;font-weight:700;margin:0 0 8px;">☀️ Booooom diaaa!</h1><p class="cafe-copy" style="color:#080808;font-size:15px;line-height:1.6;font-weight:400;margin:0 0 24px;">Cafézinho com IA servido</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0">{blocks}</table><p class="cafe-copy" style="color:#080808;margin:24px 0;">Até a próxima dose.</p><p class="cafe-copy" style="color:#080808;margin:0 0 28px;"><a class="cafe-copy" href="{site}/dose-do-dia" style="color:#080808;font-weight:bold;">Ver Dose do Dia no site &#8599;</a></p><hr style="border:0;border-top:1px solid #e6e6e6;"><p class="cafe-copy" style="font-size:12px;line-height:1.6;color:#080808;">Café com IA · Uma iniciativa LovAcademy.<br>Você recebeu este e-mail por ter solicitado a newsletter.<br><a class="cafe-copy" style="color:#080808;" href="{cancel}">Cancelar assinatura</a></p></td></tr></table></td></tr></table></body></html>"""
    values = dict(bg=BG,site=SITE,logo=LOGO,notice=notice,blocks="".join(blocks),cancel=escape(unsubscribe,quote=True))
    # Replace placeholders in a single pass; editorial text never becomes a template.
    import re
    rich = re.sub(r"\{(bg|site|logo|notice|blocks|cancel)\}", lambda m: values[m.group(1)], rich)
    return plain, rich

def message_for(edition, email, token=None, test=False):
    msg = EmailMessage()
    msg["From"] = formataddr(("Café com IA", SENDER))
    msg["To"] = address(email)
    msg["Subject"] = "☕ Dose Do Dia" + (" [TESTE " + uuid.uuid4().hex[:10] + "]" if test else "")
    msg["Date"] = formatdate(localtime=False)
    if token:
        msg["List-Unsubscribe"] = "<" + cancel_url(token) + ">"
        msg["Message-ID"] = "<dose-{}-{}@cafecomia.cc>".format(edition["edition_date"], hashlib.sha256(str(uuid.UUID(token)).encode("ascii")).hexdigest()[:32])
    plain, rich = render(edition, token, test)
    msg.set_content(plain)
    msg.add_alternative(rich, subtype="html")
    return msg

def smtp_connection():
    if address(os.environ["SMTP_USER"]).lower() != SENDER:
        raise ValueError("Unexpected sender")
    port = int(os.environ.get("SMTP_PORT", "465"))
    context = ssl.create_default_context()
    if port == 465:
        smtp = smtplib.SMTP_SSL(os.environ["SMTP_HOST"], port, context=context, timeout=30)
    elif port == 587:
        smtp = smtplib.SMTP(os.environ["SMTP_HOST"], port, timeout=30)
        smtp.ehlo()
        smtp.starttls(context=context)
        smtp.ehlo()
    else:
        raise ValueError("Use SMTP TLS port 465 or 587")
    smtp.login(SENDER, os.environ["SMTP_PASSWORD"])
    return smtp

def sample():
    return {"edition_date":local_clock().date().isoformat(),"title":"Bom dia! Seu café está servido.","items":[
        {"slug":"teste-chatgpt","topic":"chatgpt","image_url":"/news/dose-chatgpt.png","image_alt":"Capa demonstrativa do ChatGPT","title":"Organize seus projetos de IA","summary":"Exemplo de conteúdo para validar a apresentação da newsletter. Não é uma notícia publicada."},
        {"slug":"teste-claude","topic":"claude","title":"Revise suas instruções antes de enviar","summary":"Exemplo editorial de como uma dica curta será apresentada na Dose do Dia."},
        {"slug":"teste-lovable","topic":"lovable","image_url":"/news/dose-lovable.png","image_alt":"Capa demonstrativa do Lovable","title":"Comece pelo fluxo do usuário","summary":"Terceiro exemplo visual para conferir título, resumo, capa e espaçamento."}]}

def test_send(email):
    allowed = {"cafecomia.cc@gmail.com","lovacademyoficial@gmail.com","guilhermeodsgn@gmail.com"}
    if address(email).lower() not in allowed:
        raise ValueError("Use an approved internal test address")
    with smtp_connection() as smtp:
        if smtp.send_message(message_for(sample(), email, test=True)):
            raise RuntimeError("SMTP refused test")
    print("Teste aceito pelo SMTP. Confirme a caixa de entrada.")

def with_publication_covers(edition):
    # Old editions may contain generic topic illustrations. Read the real post
    # before any delivery is claimed, rather than treating the fallback as a cover.
    items=[]
    for item in edition["items"]:
        rows=rest("cafe_posts?select=image_url,image_alt&status=eq.published&slug=eq."+quote(item["slug"],safe="")+"&limit=1") or []
        if not rows:
            continue  # Never mail articles that are no longer published.
        source=rows[0]
        candidate=dict(item,image_url=source.get("image_url"),image_alt=source.get("image_alt"))
        image, alt=publication_image(candidate, SITE)
        from urllib.parse import urlsplit
        if image and urlsplit(image).path.startswith("/news/dose-"):
            image, alt=None, None
        items.append(dict(candidate,image_url=image,image_alt=alt))
    return dict(edition,items=items)

def production():
    if os.environ.get("CAFE_NEWSLETTER_SMTP_ENABLED") != "true":
        return
    clock = local_clock()
    day = clock.date().isoformat()
    cfg = rest("cafe_settings?id=eq.1&select=enabled,send_hour,sender_email")[0]
    if not cfg["enabled"] or cfg["sender_email"].lower() != SENDER:
        return
    hh, mm = map(int, cfg["send_hour"][:5].split(":"))
    minutes = clock.hour * 60 + clock.minute - (hh*60+mm)
    if minutes < 0:
        return
    editions = rest("cafe_editions?edition_date=eq."+day+"&published_at=lte."+quote(now(),safe="")) or []
    if not editions or not editions[0]["items"]:
        return
    edition = with_publication_covers(editions[0])
    if not edition["items"]:
        return  # No remaining published articles; missing covers never block delivery.
    limit = int(os.environ.get("CAFE_NEWSLETTER_BATCH_SIZE","400"))
    if not 1 <= limit <= 400:
        raise ValueError("Batch must be 1–400")
    # Existing claims, including failed/uncertain, are never replayed automatically.
    claimed = set()
    offset = 0
    while True:
        rows = rest("cafe_newsletter_deliveries?edition_date=eq."+day+"&select=subscriber_id&order=subscriber_id&limit=500&offset="+str(offset)) or []
        claimed.update(r["subscriber_id"] for r in rows)
        if len(rows)<500:
            break
        offset += len(rows)
    pending = []
    cursor = ""
    while len(pending)<limit:
        path = "cafe_newsletter_subscriptions?active=eq.true&confirmed_at=not.is.null&cancelled_at=is.null&select=id,email,unsubscribe_token&order=id&limit=100"
        if cursor:
            path += "&id=gt."+cursor
        rows = rest(path) or []
        pending.extend(r for r in rows if r["id"] not in claimed)
        if len(rows)<100:
            break
        cursor = str(uuid.UUID(rows[-1]["id"]))
    if not pending:
        return
    with smtp_connection() as smtp:
        for sub in pending[:limit]:
            uid = str(uuid.UUID(sub["id"]))
            target = "cafe_newsletter_deliveries?edition_date=eq."+day+"&subscriber_id=eq."+uid
            claim = rest("cafe_newsletter_deliveries?on_conflict=edition_date,subscriber_id","POST",{"edition_date":day,"subscriber_id":uid,"status":"claimed"},"resolution=ignore-duplicates,return=representation")
            if not claim:
                continue
            status = "failed"
            try:
                current = rest("cafe_newsletter_subscriptions?id=eq."+uid+"&active=eq.true&confirmed_at=not.is.null&cancelled_at=is.null&select=email,unsubscribe_token") or []
                if current:
                    row = current[0]
                    if not smtp.send_message(message_for(edition,row["email"],row["unsubscribe_token"])):
                        status = "sent"
            except Exception:
                pass
            rest(target+"&status=eq.claimed","PATCH",{"status":status,"updated_at":now()},"return=minimal")
            print("Newsletter delivery status: "+status)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--test", metavar="EMAIL")
    args = parser.parse_args()
    try:
        if args.test:
            test_send(args.test)
        else:
            production()
    except Exception:
        print("Newsletter runner failed. Review private configuration or delivery records.")
        raise SystemExit(1)
