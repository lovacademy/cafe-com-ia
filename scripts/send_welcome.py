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
    rich = """<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><style>.cafe-paper{background-color:#ffffff;color:#080808;text-align:left}.cafe-copy,.cafe-copy a,.cafe-copy strong{color:#080808}.cafe-accent{color:#FD2683} .cafe-logo-light,.cafe-logo-dark{display:none;max-height:0;overflow:hidden;mso-hide:all;}@media(prefers-color-scheme:light){.cafe-logo-fallback{display:none!important;max-height:0!important;overflow:hidden!important}.cafe-logo-light{display:block!important;max-height:none!important;overflow:visible!important}}@media(prefers-color-scheme:dark){.cafe-paper{background-color:#131313!important;color:#ffffff!important}.cafe-copy,.cafe-copy a,.cafe-copy strong{color:#ffffff!important}.cafe-accent{color:#FD2683!important}.cafe-paper hr{border-top-color:#414141!important}.cafe-logo-light,.cafe-logo-fallback{display:none!important;max-height:0!important;overflow:hidden!important}.cafe-logo-dark{display:block!important;max-height:none!important;overflow:visible!important}}[data-ogsc] .cafe-paper,[data-ogsb] .cafe-paper{background-color:#131313!important;color:#ffffff!important}[data-ogsc] .cafe-copy,[data-ogsc] .cafe-copy a,[data-ogsc] .cafe-copy strong{color:#ffffff!important}[data-ogsc] .cafe-logo-light,[data-ogsc] .cafe-logo-fallback,[data-ogsb] .cafe-logo-light,[data-ogsb] .cafe-logo-fallback{display:none!important;max-height:0!important;overflow:hidden!important}[data-ogsc] .cafe-logo-dark,[data-ogsb] .cafe-logo-dark{display:block!important;max-height:none!important;overflow:visible!important}@media only screen and (max-width:480px){.edge{padding:12px!important}.content{padding:32px 22px!important}}</style></head>
<body class="cafe-mail" style="margin:0;padding:0;background:#131313;font-family:Arial,Helvetica,sans-serif;color:#080808;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#131313"><tr><td class="edge" align="center" background="{bg}" style="padding:25px 20px;background-color:#131313;background-image:url('{bg}');background-size:cover;background-position:center;">
<table role="presentation" class="cafe-paper" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="width:100%;max-width:640px;background:#fff;background-color:#ffffff;color:#080808;"><tr><td class="content cafe-paper" bgcolor="#ffffff" style="padding:44px 40px;font-size:15px;line-height:1.6;color:#080808;background-color:#ffffff;color:#080808;text-align:left;">
<a href="{site}"><span class="cafe-logo-wrap" style="display:block;text-align:center;margin:0 auto 30px;padding:10px;overflow:visible;"><span class="cafe-logo-fallback" style="display:block;overflow:visible;"><img src="https://cafecomia.cc/cafe/email-logo-adaptive.png" width="60" alt="Café com IA" style="display:block;width:60px;height:auto;max-width:100%;margin:0 auto;border:0;outline:none;"></span><span class="cafe-logo-light" style="display:none;max-height:0;overflow:hidden;mso-hide:all;"><img src="https://assets.cafecomia.cc/email/Logo.png" width="60" alt="Café com IA" style="display:block;width:60px;height:auto;max-width:100%;margin:0 auto;border:0;outline:none;"></span><span class="cafe-logo-dark" style="display:none;max-height:0;overflow:hidden;mso-hide:all;"><img src="https://cafecomia.cc/cafe/email-logo-white.png" width="60" alt="Café com IA" style="display:block;width:60px;height:auto;max-width:100%;margin:0 auto;border:0;outline:none;"></span></span></a>{notice}
<h1 class="cafe-copy" style="color:#080808;font-size:22px;line-height:1.25;letter-spacing:-.3px;text-align:left;margin:0 0 32px;">Sua Dose de IA Diária</h1>
<p class="cafe-copy" style="color:#080808;margin:0 0 20px;"><strong>Boas-vindas ao Café com IA!</strong></p>
<p class="cafe-copy" style="color:#080808;margin:0 0 20px;">Que tal começar o dia com um café e alguns minutos de inteligência artificial?</p>
<p class="cafe-copy" style="color:#080808;margin:0 0 20px;">Todos os dias, <strong>às 7h da manhã</strong>, você receberá as principais novidades, ferramentas, atualizações e dicas do universo da IA.</p>
<p class="cafe-copy" style="color:#080808;margin:0 0 24px;">Uma leitura rápida, sem complicação e <strong>totalmente gratuita.</strong></p>
<hr style="border:0;border-top:1px solid #e5e5e5;margin:30px 0;">
<p class="cafe-copy" style="color:#080808;margin:0 0 20px;">Para não perder nenhuma edição, adicione nosso e-mail aos seus contatos. Se esta mensagem chegou à aba Promoções ou ao Spam, mova-a para sua caixa de entrada principal.</p>
<p class="cafe-copy" style="color:#080808;margin:0 0 20px;">Nos vemos na próxima dose!</p>
<p class="cafe-copy" style="color:#080808;margin:0 0 28px;"><strong>Equipe Café com IA</strong><br>By LovAcademy.</p>
<hr style="border:0;border-top:1px solid #e5e5e5;margin:28px 0 16px;">
<p class="cafe-copy" style="font-size:12px;color:#080808;line-height:1.5;margin:0;">Você está recebendo este e-mail porque assinou a newsletter do Café com IA.<br><a class="cafe-copy" href="{cancel}" style="color:#080808;">Cancelar inscrição</a></p>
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
