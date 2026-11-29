"""Welcome queue for confirmed account subscribers. Python 3.6+."""
import argparse
import os
import uuid
from html import escape
from urllib.parse import quote
from email.message import EmailMessage
from email.utils import formataddr, formatdate, make_msgid
from send_daily import SITE, LOGO, BG, SENDER, smtp_connection, now
from send_contacts import rest, address

SUBJECT = "Sua Dose de IA Diária"
TEST_ADDRESSES = {"cafecomia.cc@gmail.com","lovacademyoficial@gmail.com","guilhermeodsgn@gmail.com"}

def build_message(email, unsubscribe_token, test=False):
    cancel = SITE+"/cancelar-newsletter#token="+str(uuid.UUID(unsubscribe_token)) if not test else SITE+"/cancelar-newsletter"
    notice = '<p class="cafe-accent" style="font-size:12px;font-weight:bold;color:#a81757;">TESTE INTERNO</p>' if test else ""
    plain = ("TESTE INTERNO\n\n" if test else "") + """Sua Dose de IA Diária

Boas-vindas ao Café com IA!

Que tal começar o dia com um café e alguns minutos de inteligência artificial?

Todos os dias, às 7h da manhã, você receberá as principais novidades, ferramentas, atualizações e dicas do universo da IA.

Uma leitura rápida, sem complicação e totalmente gratuita.

Para não perder nenhuma edição, adicione nosso e-mail aos seus contatos. Se esta mensagem chegou à aba Promoções ou ao Spam, mova-a para sua caixa de entrada principal.

Nos vemos na próxima dose!
Equipe Café com IA
By LovAcademy.

Você está recebendo este e-mail porque assinou a newsletter do Café com IA.
Cancelar inscrição: """+cancel
    rich = """<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><style>.cafe-paper{background-color:#ffffff;background-image:linear-gradient(#ffffff,#ffffff);color:#080808}.cafe-copy{color:#080808}.cafe-accent{color:#FD2683}@media(prefers-color-scheme:dark){.cafe-paper{background-color:#ffffff!important;background-image:linear-gradient(#ffffff,#ffffff)!important;color:#080808!important}.cafe-copy{color:#080808!important;-webkit-text-fill-color:#080808!important}.cafe-accent{color:#FD2683!important;-webkit-text-fill-color:#FD2683!important}}@media only screen and (max-width:480px){.edge{padding:12px!important}.content{padding:32px 22px!important}}u + .cafe-mail .cafe-ink-outer{background-color:#000000;mix-blend-mode:exclusion}u + .cafe-mail .cafe-ink-inner{background-color:#000000;mix-blend-mode:difference;color:#ffffff}u + .cafe-mail .cafe-ink-inner a,u + .cafe-mail .cafe-ink-inner strong{color:#ffffff!important}</style></head>
<body class="cafe-mail" style="color-scheme:only light;margin:0;padding:0;background:#131313;font-family:Arial,Helvetica,sans-serif;color:#080808;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#131313"><tr><td class="edge" align="center" background="{bg}" style="padding:25px 20px;background-color:#131313;background-image:url('{bg}');background-size:cover;background-position:center;">
<table role="presentation" class="cafe-paper" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="width:100%;max-width:640px;background:#fff;background-color:#ffffff;background-image:linear-gradient(#ffffff,#ffffff);color:#080808;"><tr><td class="content cafe-paper" bgcolor="#ffffff" style="padding:44px 40px;font-size:15px;line-height:1.6;color:#080808;background-color:#ffffff;background-image:linear-gradient(#ffffff,#ffffff);color:#080808;">
<a href="{site}"><img src="{logo}" width="76" alt="Café com IA" style="display:block;width:76px;height:auto;margin:0 auto 30px;border:0;"></a>{notice}
<h1 class="cafe-copy" style="color:#080808;font-size:30px;line-height:1.15;letter-spacing:-1px;text-align:center;margin:0 0 32px;"><span class="cafe-ink-outer"><span class="cafe-ink-inner">Sua Dose de IA Diária</span></span></h1>
<p class="cafe-copy" style="color:#080808;margin:0 0 20px;"><span class="cafe-ink-outer"><span class="cafe-ink-inner"><strong>Boas-vindas ao Café com IA!</strong></span></span></p>
<p class="cafe-copy" style="color:#080808;margin:0 0 20px;"><span class="cafe-ink-outer"><span class="cafe-ink-inner">Que tal começar o dia com um café e alguns minutos de inteligência artificial?</span></span></p>
<p class="cafe-copy" style="color:#080808;margin:0 0 20px;"><span class="cafe-ink-outer"><span class="cafe-ink-inner">Todos os dias, <strong>às 7h da manhã</strong>, você receberá as principais novidades, ferramentas, atualizações e dicas do universo da IA.</span></span></p>
<p class="cafe-copy" style="color:#080808;margin:0 0 24px;"><span class="cafe-ink-outer"><span class="cafe-ink-inner">Uma leitura rápida, sem complicação e <strong>totalmente gratuita.</strong></span></span></p>
<hr style="border:0;border-top:1px solid #e5e5e5;margin:30px 0;">
<p class="cafe-copy" style="color:#080808;margin:0 0 20px;"><span class="cafe-ink-outer"><span class="cafe-ink-inner">Para não perder nenhuma edição, adicione nosso e-mail aos seus contatos. Se esta mensagem chegou à aba Promoções ou ao Spam, mova-a para sua caixa de entrada principal.</span></span></p>
<p class="cafe-copy" style="color:#080808;margin:0 0 20px;"><span class="cafe-ink-outer"><span class="cafe-ink-inner">Nos vemos na próxima dose!</span></span></p>
<p class="cafe-copy" style="color:#080808;margin:0 0 28px;"><span class="cafe-ink-outer"><span class="cafe-ink-inner"><strong>Equipe Café com IA</strong><br>By LovAcademy.</span></span></p>
<hr style="border:0;border-top:1px solid #e5e5e5;margin:28px 0 16px;">
<p class="cafe-copy" style="font-size:12px;color:#080808;line-height:1.5;margin:0;"><span class="cafe-ink-outer"><span class="cafe-ink-inner">Você está recebendo este e-mail porque assinou a newsletter do Café com IA.<br><a class="cafe-copy" href="{cancel}" style="color:#080808;">Cancelar inscrição</a></span></span></p>
</td></tr></table></td></tr></table></body></html>"""
    import re
    values={"bg":BG,"site":SITE,"logo":LOGO,"notice":notice,"cancel":escape(cancel,quote=True)}
    rich=re.sub(r"\{(bg|site|logo|notice|cancel)\}",lambda m: values[m.group(1)],rich)
    msg=EmailMessage()
    msg["From"]=formataddr(("Café com IA",SENDER))
    msg["To"]=address(email)
    msg["Subject"]=("[TESTE] " + SUBJECT + " | " + uuid.uuid4().hex[:10]) if test else SUBJECT
    msg["Date"]=formatdate(localtime=False)
    msg["Message-ID"]=make_msgid(domain="cafecomia.cc")
    msg.set_content(plain)
    msg.add_alternative(rich,subtype="html")
    return msg

def test_send(email):
    if address(email).lower() not in TEST_ADDRESSES:
        raise ValueError("Internal test addresses only")
    with smtp_connection() as smtp:
        if smtp.send_message(build_message(email,None,True)):
            raise RuntimeError("SMTP refused test")
    print("Boas-vindas de teste aceitas pelo SMTP.")

def run():
    if os.environ.get("CAFE_NEWSLETTER_WELCOME_ENABLED")!="true":
        return
    rows=rest("cafe_newsletter_subscriptions?welcome_status=eq.pending&active=eq.true&cancelled_at=is.null&confirmed_at=not.is.null&select=id,unsubscribe_token&order=consented_at.asc&limit=10") or []
    if not rows:
        return
    with smtp_connection() as smtp:
        for row in rows:
            target="cafe_newsletter_subscriptions?id=eq."+str(uuid.UUID(row["id"]))+"&unsubscribe_token=eq."+str(uuid.UUID(row["unsubscribe_token"]))
            claim=rest(target+"&welcome_status=eq.pending&active=eq.true&cancelled_at=is.null&confirmed_at=not.is.null","PATCH",{"welcome_status":"sending","welcome_updated_at":now()},"return=representation")
            if not claim:
                continue
            current=claim[0]
            status="failed"
            try:
                msg=build_message(current["email"],current["unsubscribe_token"])
                if not smtp.send_message(msg):
                    status="sent"
            except Exception:
                pass
            rest(target+"&welcome_status=eq.sending","PATCH",{"welcome_status":status,"welcome_updated_at":now()},"return=minimal")
            print("Welcome delivery status: "+status)

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--test",metavar="EMAIL")
    args=parser.parse_args()
    try:
        if args.test:
            test_send(args.test)
        else:
            run()
    except Exception:
        print("Welcome runner failed. Review private configuration and delivery states.")
        raise SystemExit(1)
