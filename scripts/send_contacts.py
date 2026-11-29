"""Private contact delivery runner. Run from a trusted host, never the web root."""
import os
import json
import ssl
import smtplib
import urllib.request
import uuid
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
