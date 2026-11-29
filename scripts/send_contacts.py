"""Private contact delivery runner. Run from a trusted host, never the web root."""
import os
import json
import ssl
import smtplib
import urllib.request
import uuid
from html import escape
from email.message import EmailMessage
from email.utils import formataddr, formatdate
from datetime import datetime, timezone

def now():
    return datetime.now(timezone.utc).isoformat()

def rest(path, method="GET", data=None, prefer=None):
    key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    base = os.environ["SUPABASE_URL"].rstrip("/")
    if not base.startswith("https://"):
        raise ValueError("HTTPS required")
    headers = {"apikey": key, "Authorization": "Bearer " + key, "Content-Type": "application/json"}
    if prefer:
        headers["Prefer"] = prefer
    req = urllib.request.Request(base + "/rest/v1/" + path, headers=headers,
        data=None if data is None else json.dumps(data).encode(), method=method)
    with urllib.request.urlopen(req, timeout=20) as response:
        raw = response.read()
        return json.loads(raw) if raw else None

def address(value):
    value = value.strip()
    if not value or any(c.isspace() or c in "<>,;" for c in value) or value.count("@") != 1:
        raise ValueError("Invalid address")
    return value

def render_contact_html(row):
    # All visitor-provided content is text, never markup or an attribute.
    name = escape(row["name"])
    email = escape(row["email"])
    subject = escape(row["subject"])
    body = escape(row["message"]).replace("\r\n", "\n").replace("\r", "\n").replace("\n", "<br>")
    return """<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">

<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><style>.cafe-paper{{background-color:#ffffff;background-image:linear-gradient(#ffffff,#ffffff);color:#080808}}.cafe-copy{{color:#080808}}.cafe-accent{{color:#FD2683}}@media(prefers-color-scheme:dark){{.cafe-paper{{background-color:#ffffff!important;background-image:linear-gradient(#ffffff,#ffffff)!important;color:#080808!important}}.cafe-copy{{color:#080808!important;-webkit-text-fill-color:#080808!important}}.cafe-accent{{color:#FD2683!important;-webkit-text-fill-color:#FD2683!important}}}}@media only screen and (max-width:480px){{.email-edge{{padding:12px!important}}.email-content{{padding:32px 22px!important}}.email-title{{font-size:25px!important;line-height:1.12!important}}}}u + .cafe-mail .cafe-ink-outer{{background-color:#000000;mix-blend-mode:exclusion}}u + .cafe-mail .cafe-ink-inner{{background-color:#000000;mix-blend-mode:difference;color:#ffffff}}u + .cafe-mail .cafe-ink-inner a,u + .cafe-mail .cafe-ink-inner strong{{color:#ffffff!important}}</style>
</head><body class="cafe-mail" style="color-scheme:only light;margin:0;padding:0;background:#131313;font-family:Arial,Helvetica,sans-serif;color:#131313;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Uma nova mensagem chegou pelo Fale Conosco.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#131313" style="width:100%;border-collapse:collapse;background-color:#131313;">
<tr><td class="email-edge" align="center" valign="top" bgcolor="#131313" background="https://extensaoo.lovable.app/email/figma-background.png" style="padding:25px 20px;background-color:#131313;background-image:url('https://extensaoo.lovable.app/email/figma-background.png');background-size:cover;background-position:center;">
<table role="presentation" class="cafe-paper" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="width:100%;max-width:640px;margin:0 auto;background-color:#ffffff;color:#131313;border-collapse:collapse;background-color:#ffffff;background-image:linear-gradient(#ffffff,#ffffff);color:#080808;">
<tr><td class="email-content cafe-paper" bgcolor="#ffffff" style="padding:44px 40px 42px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.48;color:#131313;background-color:#ffffff;background-color:#ffffff;background-image:linear-gradient(#ffffff,#ffffff);color:#080808;">
<p style="margin:0 0 30px;text-align:center;color:#131313;font-weight:700;"><img src="https://assets.cafecomia.cc/email/Logo.png" width="76" alt="Café com IA" style="display:block;width:76px;height:auto;max-width:100%;margin:0 auto;border:0;color:#131313;"></p>
<h1 class="email-title cafe-copy" style="margin:0 auto 38px;max-width:440px;text-align:center;font-size:31px;line-height:1.08;letter-spacing:-1.4px;font-weight:600;color:#080808;"><span class="cafe-ink-outer"><span class="cafe-ink-inner">Nova mensagem recebida.</span></span></h1>
<p class="cafe-copy" style="color:#080808;margin:0 0 24px;"><span class="cafe-ink-outer"><span class="cafe-ink-inner">Uma nova mensagem foi enviada pelo formulário Fale Conosco do Café com IA.</span></span></p>
<p class="cafe-copy" style="color:#080808;margin:0 0 6px;"><span class="cafe-ink-outer"><span class="cafe-ink-inner"><strong>Nome:</strong> {name}</span></span></p>
<p class="cafe-copy" style="color:#080808;margin:0 0 6px;word-break:break-word;"><span class="cafe-ink-outer"><span class="cafe-ink-inner"><strong>E-mail:</strong> {email}</span></span></p>
<p class="cafe-copy" style="color:#080808;margin:0 0 24px;word-break:break-word;"><span class="cafe-ink-outer"><span class="cafe-ink-inner"><strong>Assunto:</strong> {subject}</span></span></p>
<p class="cafe-copy" style="color:#080808;margin:0 0 8px;font-weight:700;"><span class="cafe-ink-outer"><span class="cafe-ink-inner">Mensagem</span></span></p>
<p class="cafe-copy" style="color:#080808;margin:0 0 28px;overflow-wrap:anywhere;word-break:break-word;"><span class="cafe-ink-outer"><span class="cafe-ink-inner">{body}</span></span></p>
<p class="cafe-copy" style="margin:0 0 20px;font-size:13px;color:#080808;"><span class="cafe-ink-outer"><span class="cafe-ink-inner">Para responder ao visitante, utilize a opção Responder do seu e-mail.</span></span></p>
<hr style="border:0;border-top:1px solid #eee;margin:28px 0 16px;">
<p class="cafe-copy" style="font-size:12px;color:#080808;line-height:1.5;margin:0;"><span class="cafe-ink-outer"><span class="cafe-ink-inner">Notificação interna do formulário Fale Conosco.<br><a class="cafe-copy" href="https://cafecomia.cc" style="color:#080808;text-decoration:none;">cafecomia.cc</a> · Uma iniciativa LovAcademy.</span></span></p>
</td></tr></table></td></tr></table></body></html>""".format(name=name, email=email, subject=subject, body=body)

def build_message(row, sender, to, cc):
    message = EmailMessage()
    message["From"] = formataddr(("Café com IA", sender))
    message["To"] = to
    message["Cc"] = ", ".join(cc)
    message["Reply-To"] = address(row["email"])
    message["Subject"] = "Fale Conosco | Café com IA — nova mensagem"
    message["Date"] = formatdate(localtime=False)
    message["Message-ID"] = "<contact-" + str(uuid.UUID(row["id"])) + "@cafecomia.cc>"
    message.set_content("Nova mensagem recebida pelo Fale Conosco.\n\nNome: " + row["name"] +
        "\nE-mail: " + row["email"] + "\nAssunto: " + row["subject"] + "\n\nMensagem:\n" + row["message"])
    message.add_alternative(render_contact_html(row), subtype="html")
    return message

def run():
    if os.environ.get("CAFE_CONTACT_SMTP_ENABLED") != "true":
        return
    sender = address(os.environ["SMTP_USER"])
    if sender.lower() != "newsletter@cafecomia.cc":
        raise ValueError("Unexpected sender")
    to = address(os.environ["CAFE_CONTACT_TO"])
    cc = [address(v) for v in os.environ["CAFE_CONTACT_CC"].split(",")]
    recipients = list(dict.fromkeys([to, *cc]))
    host = os.environ["SMTP_HOST"]
    port = int(os.environ.get("SMTP_PORT", "465"))
    if port not in (465, 587):
        raise ValueError("Use SMTP TLS port 465 or 587")
    password = os.environ["SMTP_PASSWORD"]
    rows = rest("cafe_contacts?email_status=eq.pending&select=id,name,email,subject,message&order=created_at.asc&limit=20") or []
    if not rows:
        return
    context = ssl.create_default_context()
    if port == 465:
        smtp = smtplib.SMTP_SSL(host, port, context=context, timeout=20)
    else:
        smtp = smtplib.SMTP(host, port, timeout=20)
    with smtp:
        if port == 587:
            smtp.ehlo()
            smtp.starttls(context=context)
            smtp.ehlo()
        smtp.login(sender, password)
        for row in rows:
            target = "cafe_contacts?id=eq." + str(uuid.UUID(row["id"]))
            claim = rest(target + "&email_status=eq.pending", "PATCH",
                {"email_status": "sending", "email_updated_at": now()}, "return=representation")
            if not claim:
                continue
            try:
                message = build_message(row, sender, to, cc)
                refused = smtp.send_message(message, from_addr=sender, to_addrs=recipients)
                status = "partial" if refused else "sent"
            except Exception:
                status = "failed"
            # No automatic replay after an uncertain SMTP outcome; review before retry.
            rest(target + "&email_status=eq.sending", "PATCH",
                {"email_status": status, "email_updated_at": now()}, "return=minimal")
            print("Contact delivery status: " + status)

if __name__ == "__main__":
    try:
        run()
    except Exception:
        print("Contact runner failed; review private configuration and delivery states.")
        raise SystemExit(1)
