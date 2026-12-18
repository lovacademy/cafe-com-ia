"""Private Café com IA newsletter. Python 3.10+ and Pillow.
Tests send only to approved internal addresses and never claim deliveries.
Production preserves the existing two opt-ins, schedule, quota and deduplication.
"""
import argparse
import hashlib
import os
import time
import smtplib
import ssl
import uuid
import re
from html import escape
from datetime import datetime, timezone, timedelta, date, time as clock_time
from zoneinfo import ZoneInfo
from email.message import EmailMessage
from email.utils import formataddr, formatdate
from urllib.parse import quote
from pathlib import Path
from edition_images import prepare_cover
from send_contacts import rest, address

SITE = 'https://cafecomia.cc'
SENDER = 'newsletter@cafecomia.cc'
BANNER = Path(__file__).resolve().with_name('dose-banner.jpg')
APPROVED_TEST = {'cafecomia.cc@gmail.com', 'lovacademyoficial@gmail.com', 'guilhermeodsgn@gmail.com'}


def now():
    return datetime.now(timezone.utc).isoformat()


def local_clock():
    os.environ['TZ'] = 'America/Sao_Paulo'
    time.tzset()
    return datetime.now()


def cancel_url(token):
    return SITE + '/cancelar-newsletter' + ('#token=' + str(uuid.UUID(token)) if token else '')


def full_paragraphs(post):
    paragraphs = post.get('paragraphs')
    if not isinstance(paragraphs, list) or not all(isinstance(p, str) for p in paragraphs):
        raise ValueError('Corpo do artigo inválido')
    paragraphs = [p.strip() for p in paragraphs if p.strip()]
    if not paragraphs:
        raise ValueError('Artigo sem texto completo')
    return paragraphs


def previous_day_posts(day):
    """All live posts in the closed previous Brazilian calendar day, paginated."""
    edition_day = date.fromisoformat(day)
    tz = ZoneInfo('America/Sao_Paulo')
    start = datetime.combine(edition_day - timedelta(days=1), clock_time.min, tzinfo=tz)
    end = datetime.combine(edition_day, clock_time.min, tzinfo=tz)
    query = ('cafe_posts?select=id,slug,title,summary,topic,paragraphs,image_url,image_alt,published_at'
             '&status=eq.published&published_at=gte.' + quote(start.isoformat(), safe='')
             + '&published_at=lt.' + quote(end.isoformat(), safe='')
             + '&order=published_at.asc,id.asc&limit=100')
    rows, seen, offset = [], set(), 0
    while True:
        page = rest(query + '&offset=' + str(offset)) or []
        for post in page:
            if post['id'] in seen:
                raise RuntimeError('Duplicate article in paginated result; retry before sending')
            seen.add(post['id'])
            full_paragraphs(post)
            rows.append(post)
        if len(page) < 100:
            break
        offset += len(page)
    return rows


def with_publications(edition):
    # Never trust a historical, truncated selection of edition items.
    items = previous_day_posts(edition['edition_date'])
    if not items:
        raise ValueError('Nenhuma matéria publicada no dia anterior')
    print('Dose do Dia: {} matérias do dia anterior'.format(len(items)), flush=True)
    return dict(edition, items=items)


def prepare_edition(edition):
    banner = BANNER.read_bytes()
    if not banner.startswith(b'\xff\xd8') or len(banner) > 512 * 1024:
        raise ValueError('Banner JPEG inválido')
    prepared = []
    for item in edition['items']:
        paragraphs = full_paragraphs(item)
        try:
            image, alt = prepare_cover(item, SITE)
        except Exception as exc:
            # No unprocessed image or unrelated fallback: maintain schedule and report failure.
            print('Capa indisponível: {} ({})'.format(item['slug'], type(exc).__name__), flush=True)
            image, alt = None, None
        if image is None:
            print('Matéria será enviada sem imagem: ' + item['slug'], flush=True)
        prepared.append(dict(item, paragraphs=paragraphs, cover_bytes=image, cover_alt=alt))
    return dict(edition, items=prepared, banner_bytes=banner, video_url=video_link(edition))


def video_link(edition):
    # Exact daily edition only, never a stale video or a guessed YouTube ID.
    from datetime import date
    previous = (date.fromisoformat(edition['edition_date']) - timedelta(days=1)).isoformat()
    rows = rest('cafe_youtube_editions?edition_date=eq.'+previous+'&state=eq.scheduled&select=video_id&limit=1') or []
    video = rows[0].get('video_id') if rows else None
    return 'https://www.youtube.com/watch?v='+video if isinstance(video,str) and re.fullmatch(r'[A-Za-z0-9_-]{11}',video) else None

def render(edition, token=None, test=False):
    """Return text, HTML and CID image parts. All editorial text is escaped."""
    unsubscribe = cancel_url(token)
    plain = '☕ Dose Do Dia\nCafezinho com IA servido\n\n'
    listen = ''
    if edition.get('video_url'):
        url = escape(edition['video_url'], quote=True)
        listen = '<table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 24px;"><tr><td class="listen-cell" bgcolor="#c61b6b" style="border-radius:16px;border:1px solid #aa1256;border-bottom:2px solid #99104c;background-color:#c61b6b;background-image:radial-gradient(ellipse at top,#fb6eb2 0%,#ed2683 34%,#c51a69 70%,#a31151 100%);box-shadow:inset 0 1px 0 #ffadd2,0 4px 12px rgba(253,38,131,.20);"><a class="listen-link" href="{}" style="display:block;padding:13px 21px;border-radius:15px;color:#ffffff!important;font-size:15px;line-height:1.4;font-weight:700;text-decoration:none;"><span class="gmail-screen"><span class="gmail-difference" style="color:#ffffff!important;">&#9654;&#65038; Ouvir Dose Do Dia</span></span></a></td></tr></table>'.format(url)
        plain += 'Ouvir Dose Do Dia: '+edition['video_url']+'\n\n'
    blocks, images = [], [('banner@cafecomia.cc', 'dose-banner.jpg', edition['banner_bytes'])]
    for i, item in enumerate(edition['items'], 1):
        href = SITE + '/noticia/' + quote(item['slug'], safe='')
        title = escape(item['title'])
        url = escape(href, quote=True)
        paragraphs = full_paragraphs(item)
        cover = ''
        if item.get('cover_bytes'):
            cid = 'cover-{}@cafecomia.cc'.format(i)
            images.append((cid, 'capa-{:02d}.jpg'.format(i), item['cover_bytes']))
            cover = '<a href="{}" style="display:block;margin:0 0 18px;"><img src="cid:{}" width="560" alt="{}" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:12px;"></a>'.format(url, cid, escape(item.get('cover_alt') or item['title'], quote=True))
        body = ''.join('<p class="cafe-copy" style="margin:0 0 14px;color:#080808;font-size:15px;line-height:1.65;">{}</p>'.format(escape(p).replace('\n', '<br>')) for p in paragraphs)
        blocks.append('<tr><td class="article-cell cafe-paper" valign="top" style="padding:0 32px;height:auto;font-size:15px;line-height:1.6;color:#080808;text-align:left;"><div class="cafe-rule" style="padding:24px 0;border-top:1px solid #e6e6e6;"><h2 class="cafe-copy" style="margin:0 0 15px;font-size:22px;line-height:1.3;letter-spacing:-.3px;color:#080808;">{:02d}. {}</h2>{}{}<p style="margin:0;"><a class="cafe-copy" href="{}" style="font-size:14px;font-weight:700;color:#080808;text-decoration:underline;">Ler no site &#8599;</a></p></div></td></tr>'.format(i, title, cover, body, url))
        plain += '{}. {}\n{}\nLer no site: {}\n\n'.format(i, item['title'], '\n\n'.join(paragraphs), href)
    plain += 'Até a próxima dose.\n' + SITE + '/dose-do-dia\nCancelar assinatura: ' + unsubscribe
    rich = '''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><style>
.cafe-paper{color:#080808}.cafe-copy,.cafe-copy a{color:#080808}
.listen-link,.listen-link span{color:#ffffff!important}
u + .cafe-body .gmail-screen{display:inline-block;background:#000;mix-blend-mode:screen}u + .cafe-body .gmail-difference{display:inline-block;background:#000;mix-blend-mode:difference}
@media(prefers-color-scheme:dark){.cafe-paper{color:#fff!important}.cafe-copy,.cafe-copy a{color:#fff!important}.cafe-rule{border-top-color:#414141!important}}
[data-ogsc] .cafe-paper,[data-ogsb] .cafe-paper{color:#fff!important}[data-ogsc] .cafe-copy,[data-ogsc] .cafe-copy a{color:#fff!important}
@media only screen and (max-width:480px){.content{padding:24px 16px 0!important}.article-cell{padding:0 16px!important}.footer-cell{padding:0 16px 0!important}.dose-title{font-size:26px!important}}
</style></head><body class="cafe-body" style="margin:0;padding:0;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;"><table role="presentation" class="cafe-paper" align="center" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto;padding:0;width:100%;max-width:640px;height:auto;border-collapse:collapse;color:#080808;"><tr><td style="padding:0;"><a href="{site}"><img src="cid:banner@cafecomia.cc" width="640" alt="Café com IA" style="display:block;width:100%;max-width:640px;height:auto;border:0;"></a></td></tr><tr><td class="content cafe-paper" valign="top" style="padding:28px 32px 0;height:auto;font-size:15px;line-height:1.6;color:#080808;text-align:left;"><h1 class="dose-title cafe-copy" style="margin:0 0 8px;font-size:30px;line-height:1.25;color:#080808;font-weight:700;">☕ Dose Do Dia</h1><p class="cafe-copy" style="margin:0 0 24px;color:#080808;">Cafezinho com IA servido</p>{listen}</td></tr>{blocks}<tr><td class="footer-cell cafe-paper" valign="top" style="padding:0 32px;height:auto;font-size:15px;line-height:1.6;color:#080808;text-align:left;"><p class="cafe-copy" style="margin:24px 0;color:#080808;">Até a próxima dose.</p><p style="margin:0 0 28px;"><a class="cafe-copy" href="{site}/dose-do-dia" style="font-weight:bold;color:#080808;">Ver Dose do Dia no site &#8599;</a></p><p class="cafe-copy cafe-rule" style="margin:0;border-top:1px solid #e6e6e6;padding:16px 0 0;font-size:12px;line-height:1.6;color:#080808;">Café com IA · Uma iniciativa LovAcademy.<br>Você recebeu este e-mail por ter solicitado a newsletter.<br><a class="cafe-copy" href="{cancel}" style="color:#080808;">Cancelar assinatura</a></p></td></tr></table></body></html>'''
    values = dict(site=SITE, listen=listen, blocks=''.join(blocks), cancel=escape(unsubscribe, quote=True))
    rich = re.sub(r'\{(site|listen|blocks|cancel)\}', lambda m: values[m.group(1)], rich)
    return plain, rich, images


def message_for(edition, email, token=None, test=False):
    msg = EmailMessage()
    msg['From'] = formataddr(('Café com IA', SENDER))
    msg['To'] = address(email)
    msg['Subject'] = '☕ Dose Do Dia' + (' [TESTE]' if test else '')
    msg['Date'] = formatdate(localtime=False)
    if token:
        msg['List-Unsubscribe'] = '<' + cancel_url(token) + '>'
        msg['Message-ID'] = '<dose-{}-{}@cafecomia.cc>'.format(edition['edition_date'], hashlib.sha256(str(uuid.UUID(token)).encode('ascii')).hexdigest()[:32])
    plain, rich, images = render(edition, token, test)
    msg.set_content(plain)
    msg.add_alternative(rich, subtype='html')
    html_part = msg.get_payload()[-1]
    for cid, filename, content in images:
        html_part.add_related(content, maintype='image', subtype='jpeg', cid='<'+cid+'>', disposition='inline', filename=filename)
    return msg


def smtp_connection():
    user = os.environ['SMTP_USER'].strip()
    if user.lower() not in (SENDER, 'cafecomia'):
        raise ValueError('Usuário SMTP inesperado')
    port = int(os.environ.get('SMTP_PORT', '465'))
    context = ssl.create_default_context()
    if port == 465:
        smtp = smtplib.SMTP_SSL(os.environ['SMTP_HOST'], port, context=context, timeout=30)
    elif port == 587:
        smtp = smtplib.SMTP(os.environ['SMTP_HOST'], port, timeout=30)
        smtp.ehlo()
        smtp.starttls(context=context)
        smtp.ehlo()
    else:
        raise ValueError('Use SMTP TLS porta 465 ou 587')
    try:
        smtp.login(user, os.environ['SMTP_PASSWORD'])
    except Exception:
        smtp.close()
        raise
    return smtp


def get_edition(day):
    editions = rest('cafe_editions?edition_date=eq.' + day + '&published_at=lte.' + quote(now(), safe='')) or []
    return editions[0] if editions else None


def test_send(email, day=None):
    if address(email).lower() not in APPROVED_TEST:
        raise ValueError('Use um endereço interno aprovado')
    day = day or local_clock().date().isoformat()
    edition = get_edition(day)
    if not edition:
        raise ValueError('Não há edição publicada para o teste')
    edition = prepare_edition(with_publications(edition))
    message = message_for(edition, email, test=True)
    with smtp_connection() as smtp:
        if smtp.send_message(message):
            raise RuntimeError('SMTP recusou teste')
    print('Teste aceito pelo SMTP. Confira a caixa de entrada. Nenhuma entrega de produção foi registrada.')


def production():
    if os.environ.get('CAFE_NEWSLETTER_SMTP_ENABLED') != 'true':
        return
    clock = local_clock()
    day = clock.date().isoformat()
    cfg = rest('cafe_settings?id=eq.1&select=enabled,send_hour,sender_email')[0]
    if not cfg['enabled'] or cfg['sender_email'].lower() != SENDER:
        return
    hh, mm = map(int, cfg['send_hour'][:5].split(':'))
    if clock.hour * 60 + clock.minute < hh * 60 + mm:
        return
    edition = get_edition(day)
    if not edition:
        return
    # From 19 Dec, the scheduled newsletter may go out without a video.
    # Do not release the skipped 18 Dec edition when this code is deployed.
    video_optional = day >= '2026-12-19'
    if not video_optional and not video_link(edition):
        print('Dose do Dia: vídeo da edição ainda não confirmado; envio aguardando.', flush=True)
        return
    limit = int(os.environ.get('CAFE_NEWSLETTER_BATCH_SIZE', '10'))
    if not 1 <= limit <= 100:
        raise ValueError('Lote deve ter 1–100 destinatários')
    claimed, offset = set(), 0
    while True:
        rows = rest('cafe_newsletter_deliveries?edition_date=eq.'+day+'&select=subscriber_id&order=subscriber_id&limit=500&offset='+str(offset)) or []
        claimed.update(r['subscriber_id'] for r in rows)
        if len(rows) < 500:
            break
        offset += len(rows)
    # Conservative cap during reputation recovery, independent of the cron frequency.
    daily_cap = int(os.environ.get('CAFE_NEWSLETTER_DAILY_CAP','20'))
    if not 1 <= daily_cap <= 450:
        raise ValueError('Limite diário inválido')
    limit = min(limit, max(0, daily_cap-len(claimed)))
    if not limit:
        return
    pending, cursor = [], ''
    while len(pending) < limit:
        path = 'cafe_newsletter_subscriptions?active=eq.true&confirmed_at=not.is.null&consented_at=not.is.null&cancelled_at=is.null&or=(and(source.eq.site,or(newsletter_consent.eq.true,newsletter_consent.is.null)),and(confirmation_method.eq.verified_account,newsletter_consent.eq.true))&select=id,email,unsubscribe_token&order=id&limit=100'
        if cursor:
            path += '&id=gt.' + cursor
        rows = rest(path) or []
        pending.extend(r for r in rows if r['id'] not in claimed)
        if len(rows) < 100:
            break
        cursor = str(uuid.UUID(rows[-1]['id']))
    if not pending:
        return
    # Prepare before claiming any recipients; reuse cropped images across the batch.
    edition = prepare_edition(with_publications(edition))
    if not edition.get('video_url'):
        if not video_optional:
            return
        print('Dose do Dia: edição seguirá sem botão de vídeo.', flush=True)
    with smtp_connection() as smtp:
        for sub in pending[:limit]:
            uid = str(uuid.UUID(sub['id']))
            target = 'cafe_newsletter_deliveries?edition_date=eq.' + day + '&subscriber_id=eq.' + uid
            current = rest('cafe_newsletter_subscriptions?id=eq.'+uid+'&active=eq.true&confirmed_at=not.is.null&consented_at=not.is.null&cancelled_at=is.null&or=(and(source.eq.site,or(newsletter_consent.eq.true,newsletter_consent.is.null)),and(confirmation_method.eq.verified_account,newsletter_consent.eq.true))&select=email,unsubscribe_token') or []
            if not current:
                continue
            row = current[0]
            message = message_for(edition, row['email'], row['unsubscribe_token'])
            claim = rest('cafe_newsletter_deliveries?on_conflict=edition_date,subscriber_id', 'POST', {'edition_date':day,'subscriber_id':uid,'status':'claimed'}, 'resolution=ignore-duplicates,return=representation')
            if not claim:
                continue
            status = 'failed'
            try:
                if not smtp.send_message(message):
                    status = 'sent'
            except Exception as exc:
                print('SMTP: ' + type(exc).__name__, flush=True)
            # Never automatically retry failed or uncertain claims.
            rest(target+'&status=eq.claimed', 'PATCH', {'status':status,'updated_at':now()}, 'return=minimal')
            print('Newsletter delivery status: '+status, flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--test', metavar='EMAIL')
    parser.add_argument('--date', metavar='YYYY-MM-DD', help='Data da edição real (somente teste)')
    args = parser.parse_args()
    if args.date and not args.test:
        parser.error('--date exige --test')
    try:
        if args.test:
            if args.date:
                datetime.strptime(args.date, '%Y-%m-%d')
            test_send(args.test, args.date)
        else:
            production()
    except Exception as exc:
        print('Newsletter runner failed: '+type(exc).__name__+'. Confira a configuração privada e os registros de envio.', flush=True)
        raise SystemExit(1)