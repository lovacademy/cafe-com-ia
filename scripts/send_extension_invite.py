"""Internal preview only. A production invitation requires verified extension
marketing consent, separate opt-out and a deduplicated delivery ledger."""
import argparse
from email.message import EmailMessage
from email.utils import formataddr, formatdate
from html import escape
from send_daily import BANNER, SENDER, APPROVED_TEST, smtp_connection, SITE
from send_contacts import address

def invitation(email, unsubscribe_url=None, test=True):
    if not test:
        raise ValueError("Production invitation disabled until consent, suppression and deduplication are integrated")
    if address(email).lower() not in APPROVED_TEST:
        raise ValueError("Use an approved internal test address")
    banner=BANNER.read_bytes()
    if not banner.startswith(b'\xff\xd8') or len(banner)>512*1024:
        raise ValueError("Invalid approved banner")
    msg=EmailMessage()
    msg['From']=formataddr(('Café com IA',SENDER))
    msg['To']=address(email)
    msg['Subject']='Que tal uma dose diária de IA? [TESTE]'
    msg['Date']=formatdate(localtime=False)
    msg.set_content('TESTE INTERNO\n\nConheça o Café com IA ☕\n\nAs principais novidades de inteligência artificial, todos os dias, em um só lugar.\nCrie sua conta gratuita e escolha receber a Dose do Dia.\n\nConhecer o Café com IA: '+SITE+'\n\nUma iniciativa LovAcademy.')
    html='''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><style>@media(prefers-color-scheme:dark){.paper{background:#131313!important;color:#fff!important}.copy{color:#fff!important}}@media(max-width:480px){.content{padding:24px 22px!important}}</style></head><body style="margin:0;background:#131313;font-family:Arial,Helvetica,sans-serif;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:12px;"><table role="presentation" class="paper" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="max-width:640px;background:#fff;color:#080808;"><tr><td><a href="https://cafecomia.cc"><img src="cid:banner@cafecomia.cc" width="640" alt="Café com IA" style="display:block;width:100%;height:auto;border:0;"></a></td></tr><tr><td class="content paper" style="padding:32px 40px;"><p style="color:#a81757;font-size:12px;margin:0 0 16px;">TESTE INTERNO</p><h1 class="copy" style="font-size:28px;margin:0 0 14px;line-height:1.25;color:#080808;">☕ Conheça o Café com IA</h1><p class="copy" style="font-size:15px;line-height:1.65;color:#080808;">As principais novidades de inteligência artificial, todos os dias, em um só lugar.</p><p class="copy" style="font-size:15px;line-height:1.65;color:#080808;">Crie sua conta gratuita e escolha receber a Dose do Dia.</p><table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0;"><tr><td bgcolor="#FD2683" style="border-radius:8px;"><a href="https://cafecomia.cc" style="display:inline-block;padding:13px 20px;font-weight:bold;font-size:15px;color:white;text-decoration:none;">Conhecer o Café com IA</a></td></tr></table><hr style="border:0;border-top:1px solid #7774;"><p class="copy" style="font-size:12px;line-height:1.5;color:#080808;">Uma iniciativa LovAcademy. Prévia interna: nenhum lead foi contatado.</p></td></tr></table></td></tr></table></body></html>'''
    msg.add_alternative(html,subtype='html')
    msg.get_payload()[-1].add_related(banner,maintype='image',subtype='jpeg',cid='<banner@cafecomia.cc>',disposition='inline',filename='dose-banner.jpg')
    return msg

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--test',required=True)
    args=p.parse_args()
    msg=invitation(args.test)
    with smtp_connection() as smtp:
        if smtp.send_message(msg):raise RuntimeError('SMTP refused internal test')
    print('Convite de teste aceito pelo SMTP. Nenhum lead foi contatado.')
