"""Independent newsletter welcome queue. Python 3.6+, no auth accounts created."""
import argparse
import os
import uuid
from html import escape
from urllib.parse import quote
from email.message import EmailMessage
from email.utils import formataddr, formatdate
from send_daily import SITE, LOGO, BG, SENDER, smtp_connection, now
from send_contacts import rest, address

SUBJECT = "Seu café da manhã acaba de ganhar uma dose de IA ☕"
TEST_ADDRESSES = {"cafecomia.cc@gmail.com","lovacademyoficial@gmail.com","guilhermeodsgn@gmail.com"}

def build_message(email, confirm_token, unsubscribe_token, test=False):
    confirm = SITE+"/dose-do-dia#confirm="+str(uuid.UUID(confirm_token)) if not test else SITE+"/dose-do-dia"
    cancel = SITE+"/cancelar-newsletter#token="+str(uuid.UUID(unsubscribe_token)) if not test else SITE+"/cancelar-newsletter"
    notice = '<p style="font-size:12px;font-weight:bold;color:#a81757;">TESTE INTERNO — botão demonstrativo</p>' if test else ""
    plain = ("TESTE INTERNO — botão demonstrativo\n\n" if test else "") + """Seu lugar à mesa está reservado. ☕

Boas-vindas ao Café com IA!

Que tal começar o dia com um café e alguns minutos de inteligência artificial?

Todos os dias, às 7h da manhã, você receberá as principais novidades, ferramentas, atualizações e dicas do universo da IA.

Uma leitura rápida, sem complicação e totalmente gratuita.

Só falta confirmar sua presença.
Confirmar minha Dose Diária de IA: """+confirm+"""

Uma pequena dica antes do primeiro café.

Para não perder nenhuma edição, adicione nosso e-mail aos seus contatos. Se esta mensagem chegou à aba Promoções ou ao Spam, mova-a para sua caixa de entrada principal.

A inteligência artificial muda todos os dias. Agora você pode acompanhar essas mudanças no tempo de um café.

Nos vemos na próxima dose!
Equipe Café com IA
Uma iniciativa LovAcademy.

Se você não solicitou a inscrição, ignore esta mensagem. O link de confirmação é válido por 48 horas.
Cancelar inscrição: """+cancel
    rich = """<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><style>@media only screen and (max-width:480px){.edge{padding:12px!important}.content{padding:32px 22px!important}}</style></head>
<body style="margin:0;padding:0;background:#131313;font-family:Arial,Helvetica,sans-serif;color:#080808;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#131313"><tr><td class="edge" align="center" background="{bg}" style="padding:25px 20px;background-color:#131313;background-image:url('{bg}');background-size:cover;background-position:center;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="width:100%;max-width:640px;background:#fff;"><tr><td class="content" style="padding:44px 40px;font-size:15px;line-height:1.6;color:#080808;">
<a href="{site}"><img src="{logo}" width="76" alt="Café com IA" style="display:block;width:76px;height:auto;margin:0 auto 30px;border:0;"></a>{notice}
<h1 style="font-size:30px;line-height:1.15;letter-spacing:-1px;text-align:center;margin:0 0 32px;">Seu lugar à mesa está reservado. ☕</h1>
<p style="margin:0 0 20px;"><strong>Boas-vindas ao Café com IA!</strong></p>
<p style="margin:0 0 20px;">Que tal começar o dia com um café e alguns minutos de inteligência artificial?</p>
<p style="margin:0 0 20px;">Todos os dias, <strong>às 7h da manhã</strong>, você receberá as principais novidades, ferramentas, atualizações e dicas do universo da IA.</p>
<p style="margin:0 0 24px;">Uma leitura rápida, sem complicação e <strong>totalmente gratuita.</strong></p>
<p style="margin:0 0 16px;"><strong>Só falta confirmar sua presença.</strong></p>
<table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td bgcolor="#080808" style="border-radius:6px;"><a href="{confirm}" style="display:inline-block;padding:14px 22px;color:#ffffff;font-weight:bold;text-decoration:none;font-size:14px;">Confirmar minha Dose Diária de IA</a></td></tr></table>
<hr style="border:0;border-top:1px solid #e5e5e5;margin:30px 0;">
<h2 style="font-size:22px;line-height:1.25;letter-spacing:-.4px;margin:0 0 16px;">Uma pequena dica antes do primeiro café.</h2>
<p style="margin:0 0 20px;">Para não perder nenhuma edição, adicione nosso e-mail aos seus contatos. Se esta mensagem chegou à aba Promoções ou ao Spam, mova-a para sua caixa de entrada principal.</p>
<p style="margin:0 0 20px;">A inteligência artificial muda todos os dias. Agora você pode acompanhar essas mudanças no tempo de um café.</p>
<p style="margin:0 0 20px;">Nos vemos na próxima dose!</p>
<p style="margin:0 0 28px;"><strong>Equipe Café com IA</strong><br>Uma iniciativa LovAcademy.</p>
<hr style="border:0;border-top:1px solid #e5e5e5;margin:28px 0 16px;">
<p style="font-size:12px;color:#666;line-height:1.5;margin:0;">Se você não solicitou a inscrição, ignore esta mensagem. O link de confirmação é válido por 48 horas.<br><a href="{cancel}" style="color:#555;">Cancelar inscrição</a></p>
</td></tr></table></td></tr></table></body></html>"""
    import re
    values={"bg":BG,"site":SITE,"logo":LOGO,"notice":notice,"confirm":escape(confirm,quote=True),"cancel":escape(cancel,quote=True)}
    rich=re.sub(r"\{(bg|site|logo|notice|confirm|cancel)\}",lambda m: values[m.group(1)],rich)
    msg=EmailMessage()
    msg["From"]=formataddr(("Café com IA",SENDER))
    msg["To"]=address(email)
    msg["Subject"]=("[TESTE] " if test else "")+SUBJECT
    msg["Date"]=formatdate(localtime=False)
    msg.set_content(plain)
    msg.add_alternative(rich,subtype="html")
    return msg

def test_send(email):
    if address(email).lower() not in TEST_ADDRESSES:
        raise ValueError("Internal test addresses only")
    with smtp_connection() as smtp:
        if smtp.send_message(build_message(email,None,None,True)):
            raise RuntimeError("SMTP refused test")
    print("Boas-vindas de teste aceitas pelo SMTP.")

def run():
    if os.environ.get("CAFE_NEWSLETTER_WELCOME_ENABLED")!="true":
        return
    rows=rest("cafe_newsletter_subscriptions?welcome_status=eq.pending&active=eq.false&cancelled_at=is.null&expires_at=gt."+quote(now(),safe="")+"&select=id,confirm_token&order=consented_at.asc&limit=10") or []
    if not rows:
        return
    with smtp_connection() as smtp:
        for row in rows:
            target="cafe_newsletter_subscriptions?id=eq."+str(uuid.UUID(row["id"]))+"&confirm_token=eq."+str(uuid.UUID(row["confirm_token"]))
            claim=rest(target+"&welcome_status=eq.pending&active=eq.false&cancelled_at=is.null&expires_at=gt."+quote(now(),safe=""),"PATCH",{"welcome_status":"sending","welcome_updated_at":now()},"return=representation")
            if not claim:
                continue
            current=claim[0]
            status="failed"
            try:
                msg=build_message(current["email"],current["confirm_token"],current["unsubscribe_token"])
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
