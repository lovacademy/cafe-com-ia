"""Transactional moderation notices using existing private SMTP environment."""
import os, ssl, smtplib, uuid
from email.message import EmailMessage
from email.utils import formataddr, formatdate
from send_contacts import rest, address, now

def run():
    if os.environ.get("CAFE_MODERATION_SMTP_ENABLED") != "true":
        return
    sender = address(os.environ["SMTP_USER"])
    rows = rest("cafe_moderation_mail?status=eq.pending&order=created_at.asc&limit=20") or []
    for row in rows:
        key = str(uuid.UUID(row["id"]))
        claimed = rest("cafe_moderation_mail?id=eq."+key+"&status=eq.pending","PATCH",{"status":"sending","updated_at":now()},"return=representation")
        if not claimed:
            continue
        try:
            msg = EmailMessage()
            msg["From"] = formataddr(("Café com IA", sender))
            msg["To"] = address(row["email"])
            msg["Date"] = formatdate(localtime=False)
            msg["Message-ID"] = "<moderation-"+key+"@cafecomia.cc>"
            banned = row["kind"] == "banned"
            msg["Subject"] = "Sua conta foi banida | Café com IA" if banned else "Restrição temporária da sua conta | Café com IA"
            msg.set_content(("Sua conta foi banida." if banned else "Sua conta foi temporariamente restringida.")+"\n\nMotivo: "+row["reason"]+("\nAté: "+row["until_at"] if row.get("until_at") else "")+"\n\nSe considerar esta decisão incorreta, solicite revisão em https://cafecomia.cc/fale-conosco.\n\nEquipe Café com IA")
            port = int(os.environ.get("SMTP_PORT","465"))
            if port == 465:
                client = smtplib.SMTP_SSL(os.environ["SMTP_HOST"],port,context=ssl.create_default_context(),timeout=20)
            elif port == 587:
                client = smtplib.SMTP(os.environ["SMTP_HOST"],port,timeout=20)
            else:
                raise ValueError("SMTP TLS required")
            with client:
                if port == 587:
                    client.starttls(context=ssl.create_default_context())
                client.login(sender,os.environ["SMTP_PASSWORD"])
                client.send_message(msg)
            rest("cafe_moderation_mail?id=eq."+key,"PATCH",{"status":"sent","updated_at":now()})
        except Exception:
            rest("cafe_moderation_mail?id=eq."+key,"PATCH",{"status":"failed","updated_at":now()})
if __name__ == "__main__":
    run()
